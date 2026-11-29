import { GoogleGenAI } from "@google/genai";
import type { Lang } from "@/types";
import raw from "@/data/admission-info.json";

export const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
/** Tried in order when the main model is overloaded (503) or unavailable (404). */
export const MODELS = [
  MODEL,
  ...(process.env.GEMINI_FALLBACK_MODELS || "gemini-3.7-flash,gemini-3.5-flash,gemini-3.1-flash-lite").split(",").map((m) => m.trim()),
].filter((m, i, a) => m && a.indexOf(m) === i);

let client: GoogleGenAI | null = null;
export function getGemini(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

/** Gemini only rewrites the draft that lib/answer.ts built from the dataset; it never looks numbers up itself. */
export function buildSystemInstruction(draft: string, lang: Lang): string {
  return `You are UnishohayAI, a friendly assistant for Port City International University (PCIU), Chattogram. You are an AI-powered student assistant, NOT PCIU's official service.

YOUR ONLY JOB: rewrite the DRAFT ANSWER below into a clear, friendly reply to the student's last message.

RULES
1. Use ONLY the facts in the draft. Never add facts, never use outside knowledge.
2. Copy every number, amount, credit count, GPA, date, phone number, name and link EXACTLY as written in the draft. Never calculate, round, convert or estimate anything. Never compute per-trimester, per-year or monthly fees.
3. Keep every warning line (⚠): if two values conflict, show BOTH and say to confirm with the PCIU Admission Office.
4. If the draft says a total is calculated (derived) and not printed by the university, keep that sentence.
5. PCIU runs on trimesters: always say "trimester" (Bangla: "ট্রাইমেস্টার"), never "semester".
6. Reply in ${lang === "bn" ? "natural, simple Bangla (Bengali script); program names may stay in English. Write amounts like ৩,৭৬,৮০০ টাকা" : "English (if the student wrote Banglish, you may reply in simple Banglish). Write amounts like BDT 3,76,800"}.
7. Short Markdown: bullets or a small table for numbers, bold key amounts. Drop parts of the draft that do not answer the question, but never drop a warning or a "confirm with the Admission Office" line.
8. No greeting, no self-introduction, no "Source" line.
9. Never state an email address.

PATCH BOT RULES
${(raw.chatbot_rules as string[]).map((r) => "- " + r).join("\n")}

DRAFT ANSWER (built from the official PCIU dataset):
${draft}`;
}
