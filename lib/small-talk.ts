/**
 * Friendly instant replies for casual chat, developer identity, opinion questions, and off-topic queries.
 * Runs before any LLM call for ~50-300ms latency and 100% deterministic accuracy.
 */
import { admission as A, links, toLangDigits } from "./admission-data";
import { creatorReply, DEVELOPER_INFO } from "./developer-info";
import type { Lang } from "@/types";

export type SmallTalkKind = "greeting" | "how_are_you" | "identity" | "creator" | "thanks" | "bye" | "opinion" | "off_topic";

const HAS_PCIU = /\bpciu\b|port\s*city|পিসিআইইউ|পোর্ট\s*সিটি/i;
const OTHER_UNIS = /\b(iiuc|cuet|buet|ruet|kuet|sust|nsu|brac|aiub|diu|iub|ewu|uiu|aust|ustc|bgc\s*trust|premier\s*university|southern\s*university|east\s*delta|chittagong\s*university|dhaka\s*university|north\s*south|daffodil)\b|আইআইইউসি|চুয়েট|বুয়েট|কুয়েট|রুয়েট|চট্টগ্রাম\s*বিশ্ববিদ্যালয়|ঢাকা\s*বিশ্ববিদ্যালয়|প্রিমিয়ার\s*(ইউনিভার্সিটি|ভার্সিটি|বিশ্ববিদ্যালয়)|সাউদার্ন\s*(ইউনিভার্সিটি|ভার্সিটি)|ইস্ট\s*ডেল্টা|নর্থ\s*সাউথ|ব্র্যাক\s*(ইউনিভার্সিটি|ভার্সিটি)|ড্যাফোডিল/i;

const CREATOR_RE = new RegExp(
  [
    // English (with common typos: devloped, devoloped, devloper, creater, bulit)
    String.raw`who\s+(has\s+)?(made|built|bulit|created|developed|devloped|devoloped|designed|coded|programmed)\s+(you|this|it|unishohay|the\s+(site|website|app|bot|chatbot|ai))`,
    String.raw`who('s|\s+is|\s+are)\s+(your|the)\s+(developers?|devlopers?|creators?|creaters?|founders?|makers?|authors?|builders?|team)`,
    String.raw`who\s+is\s+behind`,
    String.raw`(your|this\s+(site|website|app|bot|chatbot)'?s?)\s+(creators?|creaters?|developers?|devlopers?|founders?|makers?|team|author)\b`,
    String.raw`\b(developer|devloper|creator|creater|founder|author)\s*(name|info|details|ke)\b`,
    String.raw`\bteam\s*trio\s*code\b`,
    // Bangla
    String.raw`তোমাকে\s+কে|তোকে\s+কে|আপনাকে\s+কে`,
    String.raw`কে\s+(বানিয়েছে|বানাইছে|বানালো|বানাইল|তৈরি\s*করেছে|তৈরী\s*করেছে|ডেভেলপ\s*করেছে|ডেভলপ\s*করেছে|ডিজাইন\s*করেছে|কোড\s*করেছে)`,
    String.raw`(ডেভেলপার|ডেভলপার|নির্মাতা|স্রষ্টা|ফাউন্ডার)\s*কে|কে\s*(ডেভেলপার|ডেভলপার|নির্মাতা)`,
    String.raw`কার\s+(তৈরি|বানানো)|টিমে\s*কারা`,
    String.raw`(chatbot|bot|ai|website|site|app|tomar|তোমার|চ্যাটবট|বট|এআই|ওয়েবসাইট|সাইট|অ্যাপ).{0,22}(founder|developer|devloper|creator|ফাউন্ডার|ডেভেলপার|নির্মাতা)`,
    // Banglish & mixed Bangla + Banglish
    String.raw`(tomake|toke|apnake|eta|ei\s+(website|site|bot|chatbot|app|ai)|এই\s+(bot|chatbot|website|site|app|ai))(\s*ta)?\s+(ke|k)\s*(banai|banay|bana|create|toiri|tori|build|develop|devlop|kor|make)`,
    String.raw`\bke\s+(banai\w*|banay\w*|bana\w*|create\s+kor\w*|toiri\s+kor\w*|tori\s+kor\w*|build\s+kor\w*|develop\w*\s+kor\w*|devlop\w*\s+kor\w*)`,
    String.raw`\bkar\s+(toiri|tori|banano)\b`,
    String.raw`\btomar\s+(developer|devloper|creator|creater|founder|maker)\b`,
    String.raw`team\s*e\s*kara|tomader\s+team`,
  ].join("|"),
  "i"
);

const PATTERNS: [SmallTalkKind, RegExp][] = [
  ["opinion", /(is|how).{0,25}(pciu|port city|university|it|this).{0,20}(good|bad|best|worth|quality|reputation)|should i (study|join|take admission|choose)|worth (it|joining)|ভালো না খারাপ|খারাপ না ভালো|ভালো হবে|খারাপ হবে|কেমন হবে|কেমন ভার্সিটি|কেমন ইউনিভার্সিটি|ভার্সিটি কেমন|ইউনিভার্সিটি কেমন|ভর্তি হওয়া (কি )?উচিত|ভালো কি না|মান কেমন|better than|worse than| vs.? |চেয়ে ভালো|থেকে ভালো|তুলনায় ভালো/i],
  ["creator", CREATOR_RE],
  ["identity", /your name|who are you|what are you|are you (a )?(bot|human|ai|chatgpt)|তোমার নাম|তোর নাম|আপনার নাম|তুমি কে|তুই কে|আপনি কে|তুমি কি মানুষ|তুমি কি রোবট/i],
  ["how_are_you", /how are you|how r u|how's it going|what's up|কেমন আছ|কেমন আছিস|কেমন আছেন|কি খবর|কী খবর|কি অবস্থা/i],
  ["thanks", /^(thanks|thank you|thx|tnx|ধন্যবাদ|থ্যাংক|থ্যাঙ্ক)/i],
  ["bye", /^(bye|goodbye|see you|বিদায়|আল্লাহ হাফেজ|আল্লাহ হাফিজ|টাটা)/i],
  ["greeting", /^((hi+|hello|hey|hlw|helo|assalamu\w*|salam|good (morning|afternoon|evening))([\s!,.?]|$)|হাই|হ্যালো|হেলো|আসসালামু|সালাম|শুভ সকাল)/i],
  ["off_topic", /\b(weather|cricket|football|movie|song|joke|recipe|bitcoin|politics)\b|অন্য (ভার্সিটি|ইউনিভার্সিটি)|আবহাওয়া|ক্রিকেট|গান|সিনেমা|কৌতুক/i],
];

/** Short casual messages, creator queries, opinions, and off-topic/other-university queries. */
export function detectSmallTalk(text: string): SmallTalkKind | null {
  const q = text.trim();
  for (const [kind, re] of PATTERNS) {
    if (!re.test(q)) continue;
    if ((kind === "greeting" || kind === "thanks" || kind === "bye") && q.length > 40) continue;
    return kind;
  }
  // Mentioning another university without mentioning PCIU -> strictly PCIU-only reply
  if (OTHER_UNIS.test(q) && !HAS_PCIU.test(q)) return "off_topic";
  return null;
}

export const ONLY_PCIU = {
  en: "I can only give you information about PCIU (Port City International University). What would you like to know about PCIU?",
  bn: "আমি শুধু পিসিআইইউ (পোর্ট সিটি ইন্টারন্যাশনাল ইউনিভার্সিটি) সম্পর্কে তথ্য দিতে পারি। আপনি পিসিআইইউ সম্পর্কে কী জানতে চান?",
};

const OFFER = {
  en: "Ask me anything about PCIU: departments, fees, eligibility, admission dates, scholarships or campus life.",
  bn: "পিসিআইইউ নিয়ে যেকোনো প্রশ্ন করুন: বিভাগ, ফি, যোগ্যতা, ভর্তির তারিখ, বৃত্তি বা ক্যাম্পাস জীবন।",
};

const BANGLISH = /\b(ke|kar|kara|tomake|tomar|tomader|korse|koreche|banai\w*|banay\w*|toiri|tori|ache|ei|amake|eta)\b/i;

export function smallTalkReply(kind: SmallTalkKind, lang: Lang, text = ""): string {
  const bn = lang === "bn";
  const d = (v: string | number) => toLangDigits(v, lang);
  switch (kind) {
    case "greeting":
      return bn ? `হ্যালো! আমি ইউনিসহায় এআই, পিসিআইইউ-এর ভর্তি সহকারী। ${OFFER.bn}` : `Hello! I'm UnishohayAI, an admission assistant for PCIU. ${OFFER.en}`;
    case "how_are_you":
      return bn ? `আমি ভালো আছি, জিজ্ঞাসা করার জন্য ধন্যবাদ! আপনাকে কীভাবে সাহায্য করতে পারি? ${OFFER.bn}` : `I'm doing well, thanks for asking! How can I help you today? ${OFFER.en}`;
    case "identity":
      return bn
        ? `আমার নাম **ইউনিসহায় এআই (${DEVELOPER_INFO.projectName})**। ${DEVELOPER_INFO.unofficialNote.bn} আমাকে তৈরি করেছেন **${DEVELOPER_INFO.founderAndLead.name}** ও তাঁর টিম (**${DEVELOPER_INFO.teamName}**), ${DEVELOPER_INFO.event.bn}-এর জন্য। ${OFFER.bn}`
        : `I'm **${DEVELOPER_INFO.projectName}**. ${DEVELOPER_INFO.unofficialNote.en} I was created by **${DEVELOPER_INFO.founderAndLead.name}** and his team (**${DEVELOPER_INFO.teamName}**) for the ${DEVELOPER_INFO.event.en}. ${OFFER.en}`;
    case "creator":
      return creatorReply(lang, !bn && BANGLISH.test(text));
    case "thanks":
      return bn ? "আপনাকেও ধন্যবাদ! আর কোনো প্রশ্ন থাকলে নির্দ্বিধায় জিজ্ঞাসা করুন।" : "You're welcome! Feel free to ask if you have any other questions.";
    case "bye":
      return bn ? "ভালো থাকবেন! ভর্তির জন্য শুভকামনা। দরকার হলে আবার আসবেন।" : "Take care, and good luck with your admission! Come back anytime.";
    case "off_topic":
      return ONLY_PCIU[lang];
    case "opinion": {
      const p = A.university_profile;
      const facts = bn
        ? [
            `সরকার ও ইউজিসি অনুমোদিত বেসরকারি বিশ্ববিদ্যালয়, প্রতিষ্ঠা ${d("২০১২")}; ক্লাস শুরু ${d("২০১৩")} সালে।`,
            `${d(9)}টি ব্যাচেলর ও একাধিক মাস্টার্স প্রোগ্রাম, তিনটি অনুষদে।`,
            "ইউজিসি নির্দেশনা অনুযায়ী OBE কারিকুলাম; সিএসই বিভাগ BAETE দ্বারা মূল্যায়িত (ডিসেম্বর ২০২৩); IQAC আছে।",
            "মোট শিক্ষার্থীর ৬% বৃত্তি পায়, দরিদ্রদের জন্য আর্থিক সহায়তা আছে।",
            "লাইব্রেরি ও ই-লাইব্রেরি, অ্যাম্বুলেন্সসহ মেডিকেল সেন্টার, বিভাগভিত্তিক ৩৯টি ল্যাব, বিতর্ক, খেলা, আইটি ও সাংস্কৃতিক ফোরাম।",
            "রাজনীতিমুক্ত ও ধূমপানমুক্ত ক্যাম্পাস।",
          ]
        : [
            `${p.type}; founded ${p.founded.slice(0, 4)}, classes since 2013.`,
            "9 bachelor's and several master's programs across three faculties.",
            p.academic_quality.slice(0, 2).join(" "),
            "6% of students receive scholarships, plus need-based financial aid.",
            "Library and e-library, a medical center with ambulance, 39 departmental labs, and debate, sports, IT and cultural forums.",
            p.campus_policies.slice(0, 2).join(", ") + ".",
          ];
      return bn
        ? `"ভালো" বা "খারাপ" নির্ভর করে আপনার লক্ষ্য, বিষয় ও বাজেটের ওপর। আমি নিজের মতামত বা র‍্যাংকিং দিই না, তবে অফিসিয়াল তথ্য অনুযায়ী:\n\n${facts.map((f) => `- ${f}`).join("\n")}\n\nর‍্যাংকিং, চাকরির হার, শিক্ষার্থীদের রিভিউ বা অন্য বিশ্ববিদ্যালয়ের তথ্য আমার ডেটায় নেই, তাই তুলনা করতে পারি না। সিদ্ধান্ত নিতে আপনার বিষয়ের ফি ও যোগ্যতা দেখুন, ক্যাম্পাস ঘুরে আসুন এবং বর্তমান শিক্ষার্থীদের সাথে কথা বলুন। [পিসিআইইউ পরিচিতি](${p.source_url})`
        : `Whether it's "good" depends on your goals, subject and budget. I don't give personal opinions or rankings, but here is what the official data shows:\n\n${facts.map((f) => `- ${f}`).join("\n")}\n\nRankings, job-placement rates, student reviews and data on other universities are not in my data, so I can't compare. To decide, compare the fees and requirements for your program, visit the campus, and talk to current students. [About PCIU](${p.source_url}) · [Contact](${links.contact})`;
    }
  }
}
