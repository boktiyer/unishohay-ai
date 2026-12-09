import type { Lang } from "@/types";

export interface SuggestedQuestion {
  id: string;
  topic: string;
  en: string;
  bn: string;
  shortEn: string;
  shortBn: string;
  /** Short verified answer for homepage FAQ preview (keeps SEO & zero-latency reading). */
  answerEn: string;
  answerBn: string;
}

/**
 * 18 verified popular questions — every single one is backed directly by data/admission-info.json.
 * Shared across Chat welcome chips, quick chips, follow-ups, and Homepage FAQ.
 */
export const SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: "departments",
    topic: "departments",
    en: "Which departments and programs are available at PCIU?",
    bn: "পিসিআইইউ-তে কোন কোন বিভাগ ও প্রোগ্রাম আছে?",
    shortEn: "Departments",
    shortBn: "বিভাগসমূহ",
    answerEn: "9 bachelor's programs (BBA, LL.B., B.A. English, B.S.S. Journalism, B.Sc. in CSE, Civil, EEE, Textile, Fashion Design) and master's programs (MBA, Executive MBA, LL.M., M.A. English, M.S.S. Journalism, M.S.S. Economics, MCSE).",
    answerBn: "৯টি ব্যাচেলর প্রোগ্রাম (BBA, LL.B., B.A. English, B.S.S. Journalism, B.Sc. CSE, Civil, EEE, Textile, Fashion Design) এবং মাস্টার্স প্রোগ্রাম (MBA, Executive MBA, LL.M., M.A. English, M.S.S. Journalism, M.S.S. Economics, MCSE)।",
  },
  {
    id: "cse-fee",
    topic: "tuition_fees",
    en: "What is the total fee for CSE?",
    bn: "সিএসই (CSE) পড়তে মোট খরচ কত?",
    shortEn: "CSE Fee",
    shortBn: "CSE ফি",
    answerEn: "CSE has 156 credits at BDT 2,300/credit. Total fee is BDT 3,76,800 (HSC) or BDT 3,42,300 (Diploma), including the non-refundable BDT 18,000 admission fee.",
    answerBn: "সিএসই-তে ১৫৬ ক্রেডিট, প্রতি ক্রেডিট ২,৩০০ টাকা। মোট ফি ৩,৭৬,৮০০ টাকা (এইচএসসি) বা ৩,৪২,৩০০ টাকা (ডিপ্লোমা), ১৮,০০০ টাকা অফেরতযোগ্য ভর্তি ফিসহ।",
  },
  {
    id: "bba-fee",
    topic: "tuition_fees",
    en: "What is the total fee and credits for BBA?",
    bn: "বিবিএ (BBA)-এর মোট ফি ও ক্রেডিট কত?",
    shortEn: "BBA Fee",
    shortBn: "BBA ফি",
    answerEn: "BBA tuition is BDT 2,300/credit and total HSC fee is BDT 3,17,000 (includes BDT 18,000 admission fee). Note: fee page lists 130 credits while program page says 127 — confirm with Admission Office.",
    answerBn: "বিবিএ-তে প্রতি ক্রেডিট ২,৩০০ টাকা এবং মোট ফি ৩,১৭,০০০ টাকা (১৮,০০০ টাকা ভর্তি ফিসহ)। নোট: ফি পেজে ১৩০ ক্রেডিট ও প্রোগ্রাম পেজে ১২৭ ক্রেডিট লেখা — ভর্তি অফিসে নিশ্চিত হোন।",
  },
  {
    id: "eee-fee",
    topic: "tuition_fees",
    en: "What is the total fee for EEE?",
    bn: "ইইই (EEE) পড়তে মোট কত টাকা লাগে?",
    shortEn: "EEE Fee",
    shortBn: "EEE ফি",
    answerEn: "EEE has 157 credits at BDT 2,200/credit. Total fee is BDT 3,63,400 (HSC) or BDT 3,30,400 (Diploma), including the BDT 18,000 admission fee.",
    answerBn: "ইইই-তে ১৫৭ ক্রেডিট, প্রতি ক্রেডিট ২,২০০ টাকা। মোট ফি ৩,৬৩,৪০০ টাকা (এইচএসসি) বা ৩,৩০,৪০০ টাকা (ডিপ্লোমা), ১৮,০০০ টাকা ভর্তি ফিসহ।",
  },
  {
    id: "admission-fee",
    topic: "tuition_fees",
    en: "How much are the admission fee and form price?",
    bn: "ভর্তি ফি ও ভর্তি ফর্মের দাম কত?",
    shortEn: "Admission Fee",
    shortBn: "ভর্তি ফি",
    answerEn: "The non-refundable admission fee is BDT 18,000 for all programs, and the admission form costs BDT 500.",
    answerBn: "সব প্রোগ্রামের অফেরতযোগ্য ভর্তি ফি ১৮,০০০ টাকা এবং ভর্তি ফর্মের দাম ৫০০ টাকা।",
  },
  {
    id: "deadline",
    topic: "admission_dates",
    en: "What is the last date to apply for admission?",
    bn: "ভর্তির আবেদনের শেষ তারিখ কবে?",
    shortEn: "Last Date",
    shortBn: "শেষ তারিখ",
    answerEn: "For the January 2027 intake: direct admission closes 9 December 2026; written test application closes 10 December 2026; written test is on 12 December 2026; admission & registration 13–15 December 2026.",
    answerBn: "জানুয়ারি ২০২৭ ইনটেকের জন্য: সরাসরি ভর্তির শেষ তারিখ ৯ ডিসেম্বর ২০২৬; লিখিত পরীক্ষার আবেদনের শেষ তারিখ ১০ ডিসেম্বর ২০২৬; লিখিত পরীক্ষা ১২ ডিসেম্বর ২০২৬; ভর্তি ও রেজিস্ট্রেশন ১৩–১৫ ডিসেম্বর ২০২৬।",
  },
  {
    id: "documents",
    topic: "required_documents",
    en: "What documents do I need for admission?",
    bn: "ভর্তির জন্য কী কী কাগজপত্র লাগবে?",
    shortEn: "Documents",
    shortBn: "কাগজপত্র",
    answerEn: "With form: attested copies of SSC & HSC mark sheets/certificates and NID/Birth Certificate/Passport. At admission: originals to show plus 4 passport-size and 3 stamp-size photos.",
    answerBn: "ফর্মের সাথে: এসএসসি ও এইচএসসি মার্কশিট/সার্টিফিকেটের সত্যায়িত কপি ও এনআইডি/জন্মসনদ/পাসপোর্ট। ভর্তির সময়: মূল কাগজ এবং ৪ কপি পাসপোর্ট ও ৩ কপি স্ট্যাম্প সাইজ ছবি।",
  },
  {
    id: "scholarships",
    topic: "scholarships",
    en: "Are there any scholarships or waivers?",
    bn: "কোনো বৃত্তি বা স্কলারশিপ আছে কি?",
    shortEn: "Scholarships",
    shortBn: "বৃত্তি",
    answerEn: "Yes: 6% of students receive scholarships (3% for children of freedom fighters, 3% for meritorious & poor students from remote areas), plus need-based financial aid. Exact GPA waiver percentages are not published.",
    answerBn: "হ্যাঁ: মোট শিক্ষার্থীর ৬% বৃত্তি পান (৩% মুক্তিযোদ্ধার সন্তান, ৩% প্রত্যন্ত অঞ্চলের মেধাবী ও দরিদ্র শিক্ষার্থী), সাথে প্রয়োজনভিত্তিক আর্থিক সহায়তা আছে। GPA অনুযায়ী নির্দিষ্ট ছাড়ের % প্রকাশিত নয়।",
  },
  {
    id: "eligibility-gpa",
    topic: "eligibility",
    en: "What SSC and HSC GPA is required for admission?",
    bn: "ভর্তির জন্য এসএসসি ও এইচএসসি-তে কত জিপিএ লাগবে?",
    shortEn: "Min GPA",
    shortBn: "ন্যূনতম জিপিএ",
    answerEn: "Minimum GPA 2.50 in both SSC and HSC (or equivalent). Engineering/science programs (CSE, Civil, EEE, Textile) require a science background. Confirm Fashion Design with the Admission Office.",
    answerBn: "এসএসসি ও এইচএসসি দুটোতেই ন্যূনতম জিপিএ ২.৫০ (বা সমমান)। ইঞ্জিনিয়ারিং/সায়েন্স প্রোগ্রামে (CSE, Civil, EEE, Textile) বিজ্ঞান বিভাগ লাগবে। Fashion Design-এর জন্য ভর্তি অফিসে নিশ্চিত হোন।",
  },
  {
    id: "direct-admission",
    topic: "admission_procedure",
    en: "Can I get direct admission without a written test?",
    bn: "লিখিত পরীক্ষা ছাড়া কি সরাসরি ভর্তি হওয়া যায়?",
    shortEn: "Direct Admission",
    shortBn: "সরাসরি ভর্তি",
    answerEn: "Yes, with combined SSC + HSC GPA 7.00 or above (8.00 or above for LL.B.). You still must attend the viva voce and the English Placement Test.",
    answerBn: "হ্যাঁ, এসএসসি + এইচএসসি মিলিয়ে জিপিএ ৭.০০ বা বেশি হলে (এলএল.বি-তে ৮.০০ বা বেশি)। তবে ভাইভা ও ইংরেজি প্লেসমেন্ট টেস্ট দিতে হবে।",
  },
  {
    id: "payment-methods",
    topic: "payment_policy",
    en: "How can I pay fees? Are installments available?",
    bn: "ফি কীভাবে পরিশোধ করব? কিস্তিতে দেওয়া যায় কি?",
    shortEn: "Payment",
    shortBn: "ফি পরিশোধ",
    answerEn: "Pay via Dutch Bangla Bank, Exim Bank, Rocket (Biller 2994), or bKash (Merchant 01881075020). Tuition is split 50% 10 days before midterm and 50% 10 days before final exam.",
    answerBn: "ডাচ-বাংলা ব্যাংক, এক্সিম ব্যাংক, রকেট (বিলার ২৯৯৪) বা বিকাশ (মার্চেন্ট ০১৮৮১০৭৫০২০)-এ দেওয়া যায়। প্রতি টার্মের টিউশন ফি ৫০% মিডটার্মের ১০ দিন আগে ও বাকি ৫০% ফাইনালের ১০ দিন আগে দিতে হয়।",
  },
  {
    id: "masters-eligibility",
    topic: "masters",
    en: "Who can apply for master's programs at PCIU?",
    bn: "মাস্টার্স প্রোগ্রামে কারা আবেদন করতে পারবে?",
    shortEn: "Master's",
    shortBn: "মাস্টার্স",
    answerEn: "Minimum GPA 2.50 (or 2nd division) in SSC & HSC and 2nd class/equivalent CGPA in graduation. MBA & Prel.+Final programs accept graduates from any discipline; Final programs require a relevant 4-year degree.",
    answerBn: "এসএসসি ও এইচএসসিতে ন্যূনতম জিপিএ ২.৫০ (বা ২য় বিভাগ) এবং স্নাতকে ২য় শ্রেণি বা সমমান CGPA। MBA ও Prel.+Final প্রোগ্রামে যেকোনো বিষয়ের স্নাতক আবেদন করতে পারেন; Final-এ সংশ্লিষ্ট ৪ বছরের ডিগ্রি লাগে।",
  },
  {
    id: "mba-fee",
    topic: "masters",
    en: "What is the tuition fee for MBA?",
    bn: "এমবিএ (MBA)-এর মোট ফি কত?",
    shortEn: "MBA Fee",
    shortBn: "MBA ফি",
    answerEn: "MBA tuition is BDT 1,700/credit. Total for fresh graduates ranges from BDT 89,400 (BBA, 42 credits) up to BDT 1,30,200 (Pass graduate, 66 credits), including the BDT 18,000 admission fee.",
    answerBn: "MBA-তে প্রতি ক্রেডিট ১,৭০০ টাকা। নতুন গ্র্যাজুয়েটদের মোট ফি ৮৯,৪০০ টাকা (BBA, ৪২ ক্রেডিট) থেকে ১,৩০,২০০ টাকা (পাস কোর্স, ৬৬ ক্রেডিট), ১৮,০০০ টাকা ভর্তি ফিসহ।",
  },
  {
    id: "written-test",
    topic: "admission_test",
    en: "What is the admission written test marks distribution?",
    bn: "লিখিত ভর্তি পরীক্ষার নম্বর বণ্টন কেমন?",
    shortEn: "Test Marks",
    shortBn: "ভর্তি পরীক্ষা",
    answerEn: "100 marks total for bachelor's: Engineering & Science (English 30, Physics/Chem 20, Math/Bio 20, SSC/HSC 30); BBA (English 40, Aptitude 10, Quantitative 20, SSC/HSC 30); B.A. English (English 70, Aptitude 30).",
    answerBn: "ব্যাচেলরে মোট ১০০ নম্বর: ইঞ্জিনিয়ারিং ও সায়েন্স (ইংরেজি ৩০, পদার্থ/রসায়ন ২০, গণিত/জীববিজ্ঞান ২০, SSC/HSC ৩০); BBA (ইংরেজি ৪০, অ্যাপটিটিউড ১০, কোয়ান্টিটেটিভ ২০, SSC/HSC ৩০); B.A. English (ইংরেজি ৭০, অ্যাপটিটিউড ৩০)।",
  },
  {
    id: "campus-contact",
    topic: "contact",
    en: "Where is PCIU campus and what are the phone numbers?",
    bn: "পিসিআইইউ ক্যাম্পাস কোথায় এবং ফোন নম্বর কত?",
    shortEn: "Campus & Phone",
    shortBn: "ঠিকানা ও ফোন",
    answerEn: "City Campus: 7-14, Nikunja Housing Society, South Khulshi, Chattogram. Permanent Campus: Plot# S-1, CDA Kolpolok R/A, Bakalia. Mobiles: 01851120791, 01773225500, 01773225511; Phone: +88 02333369877.",
    answerBn: "সিটি ক্যাম্পাস: ৭-১৪, নিকুঞ্জ হাউজিং সোসাইটি, দক্ষিণ খুলশী, চট্টগ্রাম। স্থায়ী ক্যাম্পাস: প্লট# এস-১, সিডিএ কল্পলোক আ/এ, বাকলিয়া। মোবাইল: ০১৮৫১১২০৭৯১, ০১৭৭৩২২৫৫০০, ০১৭৭৩২২৫৫১১; ফোন: +৮৮ ০২৩৩৩৩৬৯৮৭৭।",
  },
  {
    id: "evening-batch",
    topic: "batch_shifts",
    en: "Which programs have Evening Batch at PCIU?",
    bn: "পিসিআইইউ-তে কোন কোন প্রোগ্রামে ইভিনিং ব্যাচ আছে?",
    shortEn: "Evening Batch",
    shortBn: "ইভিনিং ব্যাচ",
    answerEn: "Official class and exam schedules list Evening Batches for CSE, EEE, Civil (CEN), Textile (BTE), MBA, and MCSE. Confirm current intake availability with the Admission Office.",
    answerBn: "অফিসিয়াল রুটিন অনুযায়ী CSE, EEE, Civil (CEN), Textile (BTE), MBA ও MCSE-তে ইভিনিং (সন্ধ্যাকালীন) ব্যাচ রয়েছে। বর্তমান ইনটেকের জন্য ভর্তি অফিসে নিশ্চিত হোন।",
  },
  {
    id: "labs-facilities",
    topic: "facilities",
    en: "What lab, library and medical facilities does PCIU have?",
    bn: "পিসিআইইউ-তে কী কী ল্যাব, লাইব্রেরি ও মেডিকেল সুবিধা আছে?",
    shortEn: "Labs & Campus",
    shortBn: "ল্যাব ও সুবিধা",
    answerEn: "Departmental labs across CSE (4), Civil (10), EEE (9), Textile (7), Fashion (5), Journalism (2) & Natural Science (2); Library (8:30 am–8:30 pm); Medical Center with ambulance (4th floor, SAC Building).",
    answerBn: "বিভাগভিত্তিক ল্যাব — CSE (৪), Civil (১০), EEE (৯), Textile (৭), Fashion (৫), Journalism (২) ও Natural Science (২); লাইব্রেরি (সকাল ৮:৩০–রাত ৮:৩০); অ্যাম্বুলেন্সসহ মেডিকেল সেন্টার (SAC ভবন ৪র্থ তলা)।",
  },
  {
    id: "attendance-grading",
    topic: "academic_rules",
    en: "What are the attendance rule and grading scale?",
    bn: "উপস্থিতির নিয়ম ও গ্রেডিং স্কেল কেমন?",
    shortEn: "Grading & Rules",
    shortBn: "গ্রেডিং ও নিয়ম",
    answerEn: "Minimum 70% attendance is required for exams. 80%+ is A+ (4.00), 40–44% is D (2.00), below 40% is F. Minimum CGPA 2.50 is required to graduate and avoid probation.",
    answerBn: "পরীক্ষায় বসতে ন্যূনতম ৭০% উপস্থিতি লাগে। ৮০%+ হলো A+ (৪.০০), ৪০–৪৪% D (২.০০), ৪০%-এর নিচে F। স্নাতক হতে ও প্রবেশন এড়াতে ন্যূনতম CGPA ২.৫০ লাগে।",
  },
];

/** Deterministic topic -> relevant follow-up question IDs (zero extra LLM calls!). */
const FOLLOW_UP_MAP: Record<string, string[]> = {
  tuition_fees: ["scholarships", "payment-methods", "direct-admission"],
  eligibility: ["direct-admission", "written-test", "cse-fee"],
  admission_dates: ["documents", "direct-admission", "admission-fee"],
  admission_procedure: ["documents", "deadline", "payment-methods"],
  admission_test: ["direct-admission", "deadline", "eligibility-gpa"],
  required_documents: ["admission-fee", "deadline", "campus-contact"],
  scholarships: ["cse-fee", "payment-methods", "written-test"],
  payment_policy: ["admission-fee", "scholarships", "campus-contact"],
  masters: ["mba-fee", "evening-batch", "documents"],
  departments: ["cse-fee", "bba-fee", "eligibility-gpa"],
  contact: ["deadline", "documents", "departments"],
  facilities: ["departments", "cse-fee", "campus-contact"],
  batch_shifts: ["cse-fee", "mba-fee", "campus-contact"],
  academic_rules: ["labs-facilities", "payment-methods", "campus-contact"],
  other_fees: ["payment-methods", "attendance-grading", "campus-contact"],
  convocation: ["campus-contact", "payment-methods", "departments"],
  leadership: ["departments", "labs-facilities", "campus-contact"],
  about: ["departments", "labs-facilities", "campus-contact"],
  faqs: ["deadline", "scholarships", "payment-methods"],
};

const BY_ID = new Map(SUGGESTED_QUESTIONS.map((q) => [q.id, q]));

/** Pick 2-3 relevant follow-up questions based on the answer's topic headers (no LLM call). */
export function getFollowUps(sources: string[] | undefined, lang: Lang, excludeText = ""): string[] {
  const normExclude = excludeText.trim().toLowerCase();
  const ids: string[] = [];
  for (const s of sources ?? []) {
    for (const id of FOLLOW_UP_MAP[s] ?? []) {
      if (!ids.includes(id)) ids.push(id);
    }
  }
  if (!ids.length) ids.push("cse-fee", "deadline", "scholarships");
  const out: string[] = [];
  for (const id of ids) {
    const item = BY_ID.get(id);
    if (!item) continue;
    const text = item[lang];
    if (text.toLowerCase() === normExclude) continue;
    out.push(text);
    if (out.length === 3) break;
  }
  return out;
}
