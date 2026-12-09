import type { Metadata } from "next";
import ChatWindow from "@/components/ChatWindow";
import { getChatMeta } from "@/lib/admission-data";

export const metadata: Metadata = {
  title: "AI Chat",
  description: "Chat in Bangla or English with UnishohayAI about PCIU departments, tuition fees, GPA eligibility, deadlines, scholarships, labs, and admission steps.",
  alternates: { canonical: "/chat" },
  openGraph: { title: "AI Chat | UnishohayAI", url: "/chat", images: ["/opengraph-image"] },
};

export default function ChatPage() {
  const { verified, topicMeta } = getChatMeta();
  return <ChatWindow verified={verified} topicMeta={topicMeta} />;
}
