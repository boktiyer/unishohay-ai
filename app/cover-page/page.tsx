import type { Metadata } from "next";
import CoverGenerator from "@/components/CoverGenerator";

export const metadata: Metadata = { title: "Cover Page Generator" };

export default function Page() {
  return <CoverGenerator />;
}
