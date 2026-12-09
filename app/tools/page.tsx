import type { Metadata } from "next";
import AdmissionTools from "@/components/AdmissionTools";
import { getFooterData, getToolsData } from "@/lib/admission-data";

export const metadata: Metadata = {
  title: "Admission Tools",
  description: "PCIU eligibility checker, bachelor & master fee calculator, program comparison tool, and step-by-step admission checklist.",
  alternates: { canonical: "/tools" },
  openGraph: { title: "Admission Tools | UnishohayAI", url: "/tools", images: ["/opengraph-image"] },
};

export default function Page() {
  return <AdmissionTools data={getToolsData()} footer={getFooterData()} />;
}
