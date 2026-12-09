/**
 * Thumbs up / down feedback. Logged to server logs for owner review; GET returns aggregate counts only (no user text leak).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Entry {
  at: string;
  rating: "up" | "down";
  question: string;
  answer: string;
  sources: string;
}

const entries: Entry[] = [];
const rateBuckets = new Map<string, number[]>();

function isRateLimited(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anon";
  const now = Date.now();
  const cutoff = now - 60_000;
  const recent = (rateBuckets.get(ip) ?? []).filter((t) => t > cutoff);
  if (recent.length >= 30) return true;
  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

export async function POST(req: Request) {
  if (isRateLimited(req)) return Response.json({ ok: false }, { status: 429 });
  try {
    const b = await req.json();
    if (b?.rating !== "up" && b?.rating !== "down") return Response.json({ ok: false }, { status: 400 });
    const entry: Entry = {
      at: new Date().toISOString(),
      rating: b.rating,
      question: String(b.question ?? "").slice(0, 300),
      answer: String(b.answer ?? "").slice(0, 300),
      sources: String(b.sources ?? "").slice(0, 100),
    };
    entries.push(entry);
    if (entries.length > 500) entries.shift();
    console.log("[feedback]", JSON.stringify(entry));
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
}

/** Aggregate counts only (never expose raw user questions/answers publicly). */
export async function GET() {
  const up = entries.filter((e) => e.rating === "up").length;
  return Response.json({ up, down: entries.length - up });
}
