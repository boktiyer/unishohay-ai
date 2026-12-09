import type { Lang, Program, ProgramEligibility } from "@/types";

export const detectLang = (text: string): Lang => (/[ঀ-৿]/.test(text) ? "bn" : "en");

const bnDigits = "০১২৩৪৫৬৭৮৯";

/** Format a BDT amount in the user's language, e.g. 3,17,000 / ৩,১৭,০০০ */
export function formatBDT(n: number, lang: Lang): string {
  const s = n.toLocaleString("en-IN");
  return lang === "bn" ? s.replace(/\d/g, (d) => bnDigits[+d]) : s;
}

export const toLangDigits = (s: string | number, lang: Lang) =>
  lang === "bn" ? String(s).replace(/\d/g, (d) => bnDigits[+d]) : String(s);

/** "BDT 3,76,800" / "৳৩,৭৬,৮০০" */
export const bdt = (n: number | null | undefined, lang: Lang) =>
  n == null ? "—" : `${lang === "bn" ? "৳" : "BDT "}${formatBDT(n, lang)}`;

export const programName = (p: Pick<Program, "name" | "name_bn">, lang: Lang) => (lang === "bn" ? p.name_bn : p.name);

const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  bn: ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"],
};

const MONTHS_LONG = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  bn: MONTHS.bn,
};

/** "2026-11-25" -> "25 Nov 2026" / "২৫ নভেম্বর ২০২৬" */
export function formatDate(iso: string, lang: Lang, longMonth = false): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const table = longMonth ? MONTHS_LONG[lang] : MONTHS[lang];
  return toLangDigits(`${d} ${table[m - 1]} ${y}`, lang);
}

/* ---------------- Pure Eligibility Checker (client-safe, zero JSON import) ---------------- */

export type Background = "science" | "commerce" | "arts" | "diploma";

export interface EligibilityResult {
  status: "eligible" | "not_eligible" | "medium_confirm" | "diploma_confirm" | "unknown";
  needsScienceConfirm: boolean;
  combined: number;
  directAdmission: boolean;
  directThreshold: number;
  note?: string;
}

export interface DirectThresholds {
  default: number;
  llb: number;
}

export function evaluateEligibility(
  programId: string,
  rule: ProgramEligibility | undefined,
  thresholds: DirectThresholds,
  ssc: number,
  hsc: number,
  bg: Background
): EligibilityResult {
  const combined = Math.round((ssc + hsc) * 100) / 100;
  const directThreshold = programId === "llb" ? thresholds.llb : thresholds.default;

  if (bg === "diploma") {
    return {
      status: "diploma_confirm",
      needsScienceConfirm: false,
      combined,
      directAdmission: false,
      directThreshold,
    };
  }

  if (!rule || rule.min_ssc_gpa == null || rule.min_hsc_gpa == null) {
    return { status: "unknown", needsScienceConfirm: false, combined, directAdmission: false, directThreshold };
  }

  if (rule.confidence === "medium") {
    const meets = ssc >= rule.min_ssc_gpa && hsc >= rule.min_hsc_gpa;
    return {
      status: meets ? "medium_confirm" : "not_eligible",
      needsScienceConfirm: meets && bg !== "science",
      combined,
      directAdmission: meets && combined >= directThreshold,
      directThreshold,
      note: rule.note,
    };
  }

  const meets = ssc >= rule.min_ssc_gpa && hsc >= rule.min_hsc_gpa;
  const needsScience = /science background/i.test(rule.published_text ?? "");
  return {
    status: meets ? "eligible" : "not_eligible",
    needsScienceConfirm: meets && needsScience && bg !== "science",
    combined,
    directAdmission: meets && combined >= directThreshold,
    directThreshold,
  };
}
