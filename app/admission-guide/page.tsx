import type { Metadata } from "next";
import AdmissionGuide from "@/components/AdmissionGuide";
import { getFooterData, getGuideData } from "@/lib/admission-data";

export const metadata: Metadata = {
  title: "Admission Guide",
  description: "Complete Port City International University (PCIU) admission guide: steps, schedule, eligibility, bachelor & master fees, payment policy, documents, and academic rules.",
  alternates: { canonical: "/admission-guide" },
  openGraph: { title: "Admission Guide | UnishohayAI", url: "/admission-guide", images: ["/opengraph-image"] },
};

export default function Page() {
  return <AdmissionGuide data={getGuideData()} footer={getFooterData()} />;
}
