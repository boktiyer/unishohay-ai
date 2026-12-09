/**
 * Deterministic answer planner. Every number (fee, credit, GPA, date, phone) is looked up here from
 * data/admission-info.json. Gemini only rewrites the draft into a friendlier sentence.
 */
import { bdt, masters, toLangDigits, type Topic } from "./admission-data";
import { fallbackAnswer, officeReferral } from "./fallback";
import { SUGGESTED_QUESTIONS } from "./suggested-questions";
import type { Lang, MasterProgram } from "@/types";

export const NOT_PUBLISHED = {
  en: "This is not published on the official site. Please contact the PCIU Admission Office.",
  bn: "এই তথ্য অফিসিয়াল ওয়েবসাইটে প্রকাশিত নয়। অনুগ্রহ করে পিসিআইইউ ভর্তি অফিসে যোগাযোগ করুন।",
};

export interface AnswerPlan {
  /** fixed = send `text` as is (no Gemini); rewrite = Gemini rewrites `text` without changing facts */
  mode: "fixed" | "rewrite";
  text: string;
  sourced: boolean;
  confirm: boolean;
  topics: Topic[];
}

const fixed = (text: string, topics: Topic[] = [], sourced = false, confirm = false): AnswerPlan => ({ mode: "fixed", text, sourced, confirm, topics });
const notPublished = (lang: Lang): AnswerPlan => fixed(`${NOT_PUBLISHED[lang]}\n\n${officeReferral(lang)}`, ["contact"]);

const FEE = /fee|cost|tuition|taka|bdt|koto|khoroch|price|ফি|খরচ|টাকা|কত/i;
const PER_TERM = /per[- ]?(trimester|semester|term|year|month)|each (trimester|semester|year)|yearly|monthly|annual|প্রতি (ট্রাইমেস্টার|সেমিস্টার|বছর|মাস)|ট্রাইমেস্টারে|সেমিস্টারে|বছরে|মাসে/i;
const NULL_TOPICS = /orientation|ওরিয়েন্টেশন|hostel|হোস্টেল|transport|bus service|যাতায়াত|canteen|ক্যান্টিন/i;

/* ---------------- Master's programs ---------------- */

const M_KEYS: [string, RegExp][] = [
  ["exec_mba", /executive|emba/],
  ["mba", /\bmba\b|এমবিএ/],
  ["llm", /ll\.?\s?m|এলএলএম/],
  ["ma_english", /m\.?a\.?\s*(in\s*)?english/],
  ["mss_journalism", /m\.?s\.?s\.?.*journal/],
  ["mss_economics", /econom/],
  ["mcse", /mcse|m\.?sc\.?\s*(in\s*)?(cse|computer)/],
];

/** Master's entries the question is about (all of them when none is named). */
export function wantedMasters(q: string): MasterProgram[] {
  const t = q.toLowerCase();
  const prel = /prel|প্রিলি/.test(t);
  const finalOnly = !prel && /final|ফাইনাল/.test(t);
  let hit = M_KEYS.filter(([, re]) => re.test(t)).map(([k]) => k);
  if (hit.includes("exec_mba")) hit = hit.filter((h) => h !== "mba");
  if (!hit.length) return masters;
  return masters.filter((m) =>
    hit.some((h) => {
      if (m.id === h) return true;
      if (!m.id.startsWith(h + "_")) return false;
      if (prel) return m.id.endsWith("prel_final");
      if (finalOnly) return !m.id.endsWith("prel_final");
      return true;
    })
  );
}

export function masterLines(p: MasterProgram, lang: Lang): string[] {
  const d = (n: number) => toLangDigits(n, lang);
  const cr = lang === "bn" ? "ক্রেডিট" : "credits";
  const total = lang === "bn" ? "মোট" : "Total";
  if (p.fee_status === "not_published") return [`- **${p.name}**: ${NOT_PUBLISHED[lang]}${p.note ? ` (${p.note})` : ""}`];
  const out: string[] = [];
  if (p.credits_and_fees_by_background) {
    out.push(`- **${p.name}** (${bdt(p.tuition_per_credit_bdt, lang)} / credit, fresh graduates):`, ...p.credits_and_fees_by_background.map((b) => `  - ${b.background}: ${d(b.fresh.credits)} ${cr}, ${total} **${bdt(b.fresh.total_fee_bdt, lang)}**`));
  } else if (p.options_by_background) {
    out.push(`- **${p.name}** (${bdt(p.tuition_per_credit_bdt, lang)} / credit):`, ...p.options_by_background.map((b) => `  - ${b.background}: ${d(b.total_credits)} ${cr}, ${total} **${bdt(b.total_fee_bdt, lang)}**`));
  } else if (p.credits != null) {
    out.push(`- **${p.name}**: ${d(p.credits)} ${cr} × ${bdt(p.tuition_per_credit_bdt, lang)}, ${total} **${bdt(p.total_fee_bdt, lang)}** (${lang === "bn" ? "১৮,০০০ টাকা ভর্তি ফি সহ" : "includes the BDT 18,000 admission fee"})`);
  }
  if (p.eligibility?.length) out.push(`  - ${lang === "bn" ? "যোগ্যতা" : "Eligibility"}: ${p.eligibility.join("; ")}`);
  if (p.eligibility_conflict) {
    const c = p.eligibility_conflict;
    out.push(`  - ⚠ ${lang === "bn" ? "যোগ্যতার তথ্যে অমিল" : "Eligibility sources differ"}: Admission Requirement page: "${c.admission_requirement_page}"; Admission FAQ: "${c.your_knowledge_base_file_2.replace(/ \(cites.*\)$/, "")}". ${lang === "bn" ? "ভর্তি অফিসে নিশ্চিত হোন।" : "Please confirm with the Admission Office."}`);
  }
  if (p.majors) out.push(`  - Majors: ${p.majors.join(", ")}`);
  if (p.job_experience_rule) out.push(`  - ${p.job_experience_rule}`);
  return out;
}

/* ---- MBA / MCSE need the student's background before a total ---- */

const MBA_BG: [RegExp, number][] = [
  [/\bbba\b/, 5],
  [/m\.?\s?com.*(hons|honou?rs|অনার্স)/, 4],
  [/m\.?\s?com/, 3],
  [/engr|engineering|ইঞ্জিনিয়ার|b\.?\s?com.*(hons|honou?rs)|m\.?\s?sc/, 2],
  [/hons|honou?rs|অনার্স|\bm\.?\s?a\b|m\.?\s?s\.?\s?s/, 1],
  [/pass|পাস|b\.?\s?com|\bb\.?\s?a\b|b\.?\s?sc|b\.?\s?s\.?\s?s/, 0],
];
const MCSE_BG: [RegExp, number][] = [
  [/pass/, 3],
  [/(applied physics|ফলিত পদার্থ).*(3|৩)|(3|৩).*(applied physics)|m\.?\s?sc.*(physics|math)/, 2],
  [/(cse|cs|csi|computer).*(3|৩)[- ]?(year|yr|বছর)|(3|৩)[- ]?(year|yr|বছর).*(cse|cs|csi|computer)|\beee\b|applied physics/, 1],
  [/cse|\bcs\b|csi|computer/, 0],
];
const pickBg = (t: string, list: [RegExp, number][]) => list.find(([re]) => re.test(t))?.[1];
const bnToEn = (s: string) => s.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c)));

function backgroundPlan(q: string, recent: string[], lang: Lang): AnswerPlan | null {
  const now = q.toLowerCase();
  const prev = [...recent].reverse().find((m) => /\bmba\b|এমবিএ|mcse/i.test(m))?.toLowerCase() ?? "";
  const isExec = /executive|emba/.test(now);
  const isMba = !isExec && (/\bmba\b|এমবিএ/.test(now) || (!/mcse|m\.?sc/.test(now) && /\bmba\b|এমবিএ/.test(prev)));
  const isMcse = /mcse/.test(now) || (!isMba && /mcse/.test(prev));
  if (!isMba && !isMcse) return null;
  const aboutFee = FEE.test(now) || /experience|অভিজ্ঞতা|year|বছর/.test(now) || (prev !== "" && FEE.test(prev));
  if (!aboutFee) return null;
  // background must come from the student's own words in this or the MBA/MCSE message
  const said = bnToEn(`${now} ${prev}`).replace(/\bmba\b|mcse|m\.?sc\.? in cse/g, " ");
  const p = masters.find((m) => m.id === (isMba ? "mba" : "mcse"))!;
  const d = (n: number) => toLangDigits(n, lang);
  const bn = lang === "bn";

  if (isMba) {
    const bi = pickBg(said, MBA_BG);
    const rows = p.credits_and_fees_by_background!;
    if (bi == null) {
      return fixed(
        (bn
          ? "MBA-এর মোট ফি আপনার শিক্ষাগত ব্যাকগ্রাউন্ড ও চাকরির অভিজ্ঞতার উপর নির্ভর করে। আপনার শেষ ডিগ্রি কোনটি?\n"
          : "The MBA total depends on your academic background and job experience. Which is your last degree?\n") +
          rows.map((r) => `- ${r.background}`).join("\n") +
          (bn ? "\n\nব্যবসা-সংক্রান্ত চাকরির অভিজ্ঞতা কত বছর (শেষ ডিগ্রির ফলাফলের পর থেকে)?" : "\n\nAnd how many years of business-related job experience do you have (counted from your last degree result)?"),
        ["masters"], true, false
      );
    }
    const yrs = Number(said.match(/(\d)\s*\+?\s*(years?|yrs?|বছর)/)?.[1] ?? 0);
    const row = rows[bi];
    const key = yrs >= 4 ? "4_years" : yrs >= 2 ? (`${yrs}_years` as "2_years" | "3_years") : null;
    const exp = key ? row.with_experience[key] : null;
    const lines = [`**MBA** · ${row.background}`];
    if (key && exp) {
      lines.push(
        bn ? `- ${d(yrs >= 4 ? 4 : yrs)} বছর অভিজ্ঞতা: ${d(exp.credits)} ক্রেডিট, মোট **${bdt(exp.total_fee_bdt, lang)}**` : `- With ${d(yrs >= 4 ? 4 : yrs)} years of experience: ${d(exp.credits)} credits, total **${bdt(exp.total_fee_bdt, lang)}**`,
        bn ? "- ⚠ এই মোট ফি বিশ্ববিদ্যালয় ছাপেনি; ক্রেডিট × ১,৭০০ + ১৮,০০০ টাকা হিসাবে বের করা।" : "- ⚠ This total is not printed by the university; it is calculated as credits × BDT 1,700 + BDT 18,000."
      );
    } else if (key) {
      lines.push(bn ? "- এই ব্যাকগ্রাউন্ডে অভিজ্ঞতার জন্য ক্রেডিট কমানোর তথ্য প্রকাশিত নয়।" : "- A credit reduction for this experience is not published for this background.");
    }
    lines.push(bn ? `- নতুন গ্র্যাজুয়েট (অভিজ্ঞতা ছাড়া): ${d(row.fresh.credits)} ক্রেডিট, মোট **${bdt(row.fresh.total_fee_bdt, lang)}** (অফিসিয়াল সাইটে ছাপা)` : `- Fresh graduate (no experience): ${d(row.fresh.credits)} credits, total **${bdt(row.fresh.total_fee_bdt, lang)}** (printed on the official site)`);
    lines.push(`- ${p.job_experience_rule}`, "", bn ? "_ভর্তি অফিসে নিশ্চিত হোন।_" : "_Please confirm with the PCIU Admission Office._");
    return { mode: "rewrite", text: lines.join("\n"), sourced: true, confirm: true, topics: ["masters"] };
  }

  const bi = pickBg(said, MCSE_BG);
  const opts = p.options_by_background!;
  if (bi == null) {
    return fixed(
      (bn ? "MCSE-এর মোট ফি আপনার ব্যাকগ্রাউন্ডের উপর নির্ভর করে। আপনার ডিগ্রি কোনটি?\n" : "The MCSE total depends on your background. Which degree do you have?\n") + opts.map((o) => `- ${o.background}`).join("\n"),
      ["masters"], true, false
    );
  }
  const o = opts[bi];
  const tracks = Object.entries(o.tracks).map(([k, v]) => `${k}: ${Object.entries(v).map(([a, b]) => `${a} ${d(b)}`).join(" + ")}`).join("; ");
  return {
    mode: "rewrite",
    text: [`**MCSE** · ${o.background}`, `- ${d(o.total_credits)} ${bn ? "ক্রেডিট" : "credits"} (${bn ? "প্রি-রিকুইজিট" : "prerequisite"} ${d(o.prerequisite)}), ${bn ? "মোট" : "total"} **${bdt(o.total_fee_bdt, lang)}**`, `- ${tracks}`, "", bn ? "_ভর্তি অফিসে নিশ্চিত হোন।_" : "_Please confirm with the PCIU Admission Office._"].join("\n"),
    sourced: true, confirm: true, topics: ["masters"],
  };
}

/* ---------------- Main planner ---------------- */

const normQ = (s: string) => s.trim().toLowerCase().replace(/[?!.,।]+$/g, "").replace(/\s+/g, " ");
const SUGGESTED_SET = new Set(SUGGESTED_QUESTIONS.flatMap((q) => [normQ(q.en), normQ(q.bn)]));

export function planAnswer(question: string, recent: string[], lang: Lang): AnswerPlan {
  const q = question.toLowerCase();

  // Per-trimester / per-year fees and other unpublished items: fixed reply, never calculated.
  if ((FEE.test(q) && PER_TERM.test(q)) || NULL_TOPICS.test(q)) return notPublished(lang);
  const named = wantedMasters(q);
  if (FEE.test(q) && named.length && named.length < masters.length && named.every((m) => m.fee_status === "not_published")) return notPublished(lang);

  const bg = backgroundPlan(question, recent, lang);
  if (bg) return bg;

  const fb = fallbackAnswer(question, recent, lang);
  if (!fb.sourced) return fixed(fb.text, ["contact"], false, false);

  // Instant zero-LLM answers for suggested chips and direct official FAQ hits (always built live from admission-info.json).
  const isSuggested = SUGGESTED_SET.has(normQ(question));
  const isDirectFaq = fb.topics.length === 1 && fb.topics[0] === "faqs";
  if (isSuggested || isDirectFaq) {
    return fixed(fb.text, fb.topics, true, fb.confirm);
  }

  return { mode: "rewrite", text: fb.text, sourced: true, confirm: fb.confirm, topics: fb.topics };
}
