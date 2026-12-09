import type { Lang } from "@/types";

/**
 * Permanent developer & project attribution entry (sourced directly from the codebase).
 * Names and spellings are exact as written in the project — never alter or guess them.
 */
export const DEVELOPER_INFO = {
  projectName: "UniShohayAI",
  founderAndLead: {
    name: "Boktiyer Hossen",
    role: "Founder & Lead Developer",
    details: "CSE, Batch 36 B, Class Representative (CSE 36 B, CR)",
  },
  collaborators: ["Iftekhar Bin Nasim", "Tridip Chakraborty"] as const,
  teamName: "Team Trio Code",
  event: {
    en: "PCIU Computer Club Hackathon",
    bn: "পিসিআইইউ কম্পিউটার ক্লাব হ্যাকাথন (PCIU Computer Club Hackathon)",
  },
  unofficialNote: {
    en: "I am an AI-powered student assistant built by PCIU students — not an official Port City International University service.",
    bn: "আমি PCIU শিক্ষার্থীদের তৈরি একটি এআই (AI) সহকারী — এটি পোর্ট সিটি ইন্টারন্যাশনাল ইউনিভার্সিটির অফিসিয়াল ওয়েবসাইট বা সেবা নয়।",
  },
} as const;

export function creatorReply(lang: Lang, banglish = false): string {
  const { founderAndLead, collaborators, teamName, event, unofficialNote, projectName } = DEVELOPER_INFO;
  const teamLine = `- Team: **${teamName}** (${event.en})`;
  const bullets = [
    `- ${founderAndLead.role}: **${founderAndLead.name}** (${founderAndLead.details})`,
    `- Team Members & Collaborators: **${collaborators.join("**, **")}**`,
    teamLine,
  ].join("\n");

  if (lang === "bn") {
    return `আমাকে তৈরি করেছেন **${founderAndLead.name}** (CSE 36 B, CR) এবং তাঁর সহযোগী **${collaborators[0]}** ও **${collaborators[1]}** (**${teamName}**)। আমরা ${event.bn}-এর জন্য PCIU শিক্ষার্থীদের সহায়তার উদ্দেশ্যে **${projectName}** তৈরি করেছি।\n\n${bullets}\n\n_${unofficialNote.bn}_`;
  }
  if (banglish) {
    return `Amake toiri korechen **${founderAndLead.name}** (CSE 36 B, CR) ebong tar sohojogi **${collaborators[0]}** o **${collaborators[1]}** (**${teamName}**). Amra ${event.en}-er jonno PCIU students der help korar uddeshye **${projectName}** toiri korechi.\n\n${bullets}\n\n_Ami ekjon AI assistant — eta PCIU-r official website ba service noy, students der banano project._`;
  }
  return `I was created by **${founderAndLead.name}** (CSE 36 B, CR) along with collaborators **${collaborators[0]}** and **${collaborators[1]}** (**${teamName}**) for the **${event.en}** to help PCIU students.\n\n${bullets}\n\n_${unofficialNote.en}_`;
}
