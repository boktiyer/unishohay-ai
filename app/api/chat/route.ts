import { planAnswer } from "@/lib/answer";
import { detectLang } from "@/lib/format";
import { buildSystemInstruction, getGemini, MODELS } from "@/lib/gemini";
import { detectSmallTalk, smallTalkReply } from "@/lib/small-talk";
import type { Lang } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;
export const dynamic = "force-dynamic";

const MAX_HISTORY = 8;
const MAX_CHARS = 2000;
const MAX_HISTORY_ITEM_CHARS = 800;

/** Models that hit quota (429), overload (503), timeout, or 404 — remembered per warm instance. */
const exhaustedUntil = new Map<string, number>();

/** Lightweight sliding-window rate limiter per IP (25 requests / 60s). */
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 25;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anon";
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;
  const recent = (rateBuckets.get(ip) ?? []).filter((t) => t > cutoff);
  if (recent.length >= RATE_MAX) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  if (rateBuckets.size > 500) {
    for (const [k, v] of rateBuckets) {
      if (!v.length || v[v.length - 1] <= cutoff) rateBuckets.delete(k);
    }
  }
  return false;
}

const ERR = {
  empty: { en: "Please type a question first.", bn: "অনুগ্রহ করে আগে একটি প্রশ্ন লিখুন।" },
  long: { en: "Your message is too long. Please keep it under 2000 characters.", bn: "আপনার বার্তাটি অনেক বড়। অনুগ্রহ করে ২০০০ অক্ষরের মধ্যে রাখুন।" },
  rate: { en: "Too many requests right now. Please wait a minute and try again.", bn: "এই মুহূর্তে অনেক বেশি অনুরোধ আসছে। এক মিনিট অপেক্ষা করে আবার চেষ্টা করুন।" },
  generic: { en: "Sorry, something went wrong while generating the answer. Please try again.", bn: "দুঃখিত, উত্তর তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।" },
};

const fail = (key: keyof typeof ERR, lang: Lang, status: number) =>
  Response.json({ error: ERR[key][lang] }, { status });

interface InMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: Request) {
  let messages: InMessage[] = [];
  try {
    const body = await req.json();
    if (Array.isArray(body?.messages)) messages = body.messages;
  } catch {
    /* handled below */
  }
  messages = messages
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-MAX_HISTORY);
  while (messages.length && messages[0].role !== "user") messages.shift(); // Gemini history must start with user

  const last = messages[messages.length - 1];
  const lang = last ? detectLang(last.content) : "en";
  if (!last || last.role !== "user") return fail("empty", lang, 400);
  if (last.content.length > MAX_CHARS) return fail("long", lang, 400);
  if (isRateLimited(req)) return fail("rate", lang, 429);

  // Instant path 1: greetings, creator/developer identity, thanks, bye, off-topic/other universities.
  const smallTalk = detectSmallTalk(last.content);
  if (smallTalk && smallTalk !== "opinion") {
    return new Response(smallTalkReply(smallTalk, lang, last.content), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        "X-Mode": "instant",
        "X-Model": "instant",
        "X-Sourced": "0",
        "X-Confirm": "0",
        "X-Sources": "",
      },
    });
  }

  // Instant path 2: all facts are looked up in code. Suggested chips, direct FAQs, fixed replies skip Gemini.
  const previousUser = messages.slice(0, -1).filter((m) => m.role === "user").slice(-3).map((m) => m.content.slice(0, MAX_HISTORY_ITEM_CHARS));
  const plan = planAnswer(last.content, previousUser, lang);
  const planHeaders = (extra: Record<string, string> = {}) => ({
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-cache",
    "X-Sourced": plan.sourced ? "1" : "0",
    "X-Confirm": plan.confirm ? "1" : "0",
    "X-Sources": plan.sourced ? plan.topics.slice(0, 3).join(",") : "",
    ...extra,
  });
  if (plan.mode === "fixed") return new Response(plan.text, { headers: planHeaders({ "X-Mode": "fixed", "X-Model": "instant" }) });

  const ai = getGemini();
  if (!ai) return new Response(plan.text, { headers: planHeaders({ "X-Fallback": "1", "X-Mode": "draft", "X-Model": "fallback" }) });

  // Trim prior history entries to prevent prompt bloat / abuse
  const contents = messages.map((m, idx) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: idx === messages.length - 1 ? m.content : m.content.slice(0, MAX_HISTORY_ITEM_CHARS) }],
  }));
  const baseConfig = {
    systemInstruction: buildSystemInstruction(plan.text, lang),
    temperature: 0.1,
    maxOutputTokens: 1200,
  };

  let stream: AsyncGenerator<{ text?: string }> | null = null;
  let usedModel = "";
  let lastStatus: number | undefined;
  const now = Date.now();
  let candidates = MODELS.filter((m) => (exhaustedUntil.get(m) ?? 0) < now);
  if (!candidates.length) candidates = [...MODELS];

  // Fast fail-over: max 3.5s per model attempt, 6.5s total budget before instant dataset fallback.
  const started = Date.now();
  const DEADLINE_MS = 6500;
  const PER_MODEL_MS = 3500;

  for (const model of candidates) {
    const remaining = DEADLINE_MS - (Date.now() - started);
    if (remaining < 800) break;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), Math.min(PER_MODEL_MS, remaining));
    try {
      stream = await ai.models.generateContentStream({ model, contents, config: { ...baseConfig, abortSignal: ctrl.signal } });
      usedModel = model;
      clearTimeout(timer);
      break;
    } catch (err) {
      clearTimeout(timer);
      lastStatus = (err as { status?: number })?.status;
      const isAbort = (err as Error)?.name === "AbortError";
      console.error(`Gemini error [${model}]:`, lastStatus ?? (isAbort ? "TIMEOUT" : "ERR"), (err as Error)?.message?.slice(0, 160));
      if (lastStatus === 400 || lastStatus === 401 || lastStatus === 403) break;
      if (lastStatus === 404 || lastStatus === 429) {
        exhaustedUntil.set(model, Date.now() + 10 * 60_000);
      } else if (lastStatus === 503 || isAbort) {
        exhaustedUntil.set(model, Date.now() + 3 * 60_000); // cool down overloaded/slow model for 3 min
      }
    }
  }

  if (!stream) {
    if (lastStatus === 401 || lastStatus === 403) return fail("generic", lang, 502);
    return new Response(plan.text, { headers: planHeaders({ "X-Fallback": "1", "X-Mode": "draft", "X-Model": "fallback" }) });
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          if (chunk.text) controller.enqueue(encoder.encode(chunk.text));
        }
      } catch (err) {
        console.error("Gemini stream error:", (err as Error)?.message);
        const key = (err as { status?: number })?.status === 429 ? "rate" : "generic";
        controller.enqueue(encoder.encode(`\n\n> ${ERR[key][lang]}`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Mode": "rewrite",
      "X-Model": usedModel,
      "X-Sourced": plan.sourced ? "1" : "0",
      "X-Confirm": plan.confirm ? "1" : "0",
      "X-Sources": plan.topics.slice(0, 3).join(","),
    },
  });
}
