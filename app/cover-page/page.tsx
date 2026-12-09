import type { Metadata } from "next";
import CoverGenerator from "@/components/CoverGenerator";
import { getFooterData } from "@/lib/admission-data";

export const metadata: Metadata = {
  title: "Cover Page Generator",
  description: "Free A4 assignment and lab report cover page generator for Port City International University (PCIU) students with live preview, PDF download, and print.",
  alternates: { canonical: "/cover-page" },
  openGraph: { title: "Cover Page Generator | UnishohayAI", url: "/cover-page", images: ["/opengraph-image"] },
};

export default function Page() {
  return <CoverGenerator footer={getFooterData()} />;
}
