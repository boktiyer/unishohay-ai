import type { Metadata } from "next";
import AdmissionGuide from "@/components/AdmissionGuide";

export const metadata: Metadata = {
  title: "Admission Guide",
  alternates: { canonical: "/admission-guide" },
  openGraph: { title: "Admission Guide | UnishohayAI", url: "/admission-guide", images: ["/opengraph-image"] },
};

export default function Page() {
  return <AdmissionGuide />;
}
