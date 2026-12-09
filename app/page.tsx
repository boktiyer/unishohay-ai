import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Landing from "@/components/Landing";
import { getFooterData, getLandingData } from "@/lib/admission-data";
import { SUGGESTED_QUESTIONS } from "@/lib/suggested-questions";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  const landingData = getLandingData();
  const footerData = getFooterData();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "UnishohayAI - PCIU Admission Assistant",
        url: "https://unishohay-ai.vercel.app/",
        applicationCategory: "EducationalApplication",
        inLanguage: ["en", "bn"],
        description: "Unofficial AI-powered bilingual admission assistant for Port City International University (PCIU), Chattogram.",
      },
      {
        "@type": "FAQPage",
        mainEntity: SUGGESTED_QUESTIONS.slice(0, 10).map((q) => ({
          "@type": "Question",
          name: q.en,
          acceptedAnswer: { "@type": "Answer", text: q.answerEn },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Landing data={landingData} />
      <Footer data={footerData} />
    </>
  );
}
