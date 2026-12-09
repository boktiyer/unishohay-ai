"use client";

import { Download, FileText, Printer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { FooterData } from "@/lib/admission-data";
import CoverPage, { captureCover, COVER_H, COVER_W, type CoverData } from "./CoverPage";
import PageShell, { Card } from "./PageShell";
import { useLang } from "./Providers";

const TYPES = ["Assignment", "Lab Report", "Report", "Project", "Presentation"];

type Key = Exclude<keyof CoverData, "docType" | "numberMode">;
/** key, English label, Bangla label, max length, input type */
const FIELDS: [Key, string, string, number, string?][] = [
  ["university", "University Name", "বিশ্ববিদ্যালয়ের নাম", 60],
  ["courseCode", "Course Code", "কোর্স কোড", 20],
  ["courseTitle", "Course Title", "কোর্সের নাম", 80],
  ["number", "Number", "নম্বর", 10],
  ["submittedTo", "Submitted To", "যাঁর কাছে জমা", 60],
  ["department", "Department", "বিভাগ", 40],
  ["studentName", "Student Name", "শিক্ষার্থীর নাম", 60],
  ["studentId", "Student ID", "স্টুডেন্ট আইডি", 30],
  ["program", "Program", "প্রোগ্রাম", 40],
  ["batch", "Batch", "ব্যাচ", 20],
  ["date", "Date", "তারিখ", 10, "date"],
];

const T = {
  en: { title: "Cover Page Generator", sub: "Make an A4 assignment or lab report cover page. Nothing you type is saved or sent anywhere.", form: "Cover details", type: "Document Type", modeNo: "No.", modeTitle: "Name / Title", titlePh: "e.g. Usability Evaluation", pdf: "Download PDF", print: "Print", req: "Required", fix: "Please fill in the required fields.", busy: "Preparing PDF…", preview: "Live preview", pdfErr: "Could not create PDF on this device. Please try Print → Save as PDF." },
  bn: { title: "কভার পেজ জেনারেটর", sub: "A4 অ্যাসাইনমেন্ট বা ল্যাব রিপোর্টের কভার পেজ তৈরি করুন। আপনার তথ্য কোথাও সংরক্ষণ বা পাঠানো হয় না।", form: "কভারের তথ্য", type: "ডকুমেন্টের ধরন", modeNo: "নম্বর", modeTitle: "নাম / টাইটেল", titlePh: "যেমন: Usability Evaluation", pdf: "PDF ডাউনলোড", print: "প্রিন্ট", req: "আবশ্যক", fix: "অনুগ্রহ করে আবশ্যক ঘরগুলো পূরণ করুন।", busy: "PDF তৈরি হচ্ছে…", preview: "লাইভ প্রিভিউ", pdfErr: "এই ডিভাইসে PDF তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে প্রিন্ট → Save as PDF চেষ্টা করুন।" },
};

const EMPTY: CoverData = { university: "Port City International University", docType: "Assignment", numberMode: "no", courseCode: "", courseTitle: "", number: "", submittedTo: "", department: "", studentName: "", studentId: "", program: "", batch: "", date: "" };

export default function CoverGenerator({ footer }: { footer: FooterData }) {
  const { lang } = useLang();
  const t = T[lang];
  const [data, setData] = useState<CoverData>(EMPTY);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const [scale, setScale] = useState(0.5);
  const [mounted, setMounted] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  // Scale the A4 preview to the available width.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      setScale(Math.min(1, e.contentRect.width / COVER_W));
      setMounted(true);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const missing = FIELDS.filter(([k]) => !data[k].trim()).map(([k]) => k);
  const valid = () => {
    setTried(true);
    return missing.length === 0;
  };

  async function downloadPdf() {
    if (!valid() || !sheet.current) return;
    setBusy(true);
    setPdfError("");
    try {
      let canvas: HTMLCanvasElement;
      try {
        canvas = await captureCover(sheet.current, 3);
      } catch {
        // Fallback to scale 2 on low-memory mobile devices
        canvas = await captureCover(sheet.current, 2);
      }
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 210, 297);
      const name = `${data.docType}-${data.courseCode || "cover"}`.replace(/[^\w\-]+/g, "_");
      pdf.save(`${name}.pdf`);
    } catch {
      setPdfError(t.pdfErr);
    } finally {
      setBusy(false);
    }
  }

  async function print() {
    if (!valid()) return;
    await document.fonts.ready;
    window.print();
  }

  const input = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-violet dark:border-white/10 dark:bg-white/5";

  return (
    <PageShell title={t.title} sub={t.sub} footer={footer}>
      <style>{`
        /* kept rendered off-screen (not display:none) so its text can measure and shrink to fit */
        #print-root { position: fixed; left: -10000px; top: 0; pointer-events: none; }
        @media print {
          @page { size: A4; margin: 0; }
          html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; min-height: 0 !important; }
          body > *:not(#print-root) { display: none !important; }
          #print-root { position: static; display: block; width: 210mm; height: 296.9mm; overflow: hidden; }
          #print-root * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>
      {/* full-size copy that only shows when printing */}
      {mounted && createPortal(<div id="print-root" aria-hidden><CoverPage data={data} /></div>, document.body)}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <Card icon={FileText} title={t.form}>
          <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); downloadPdf(); }} noValidate>
            <label className="grid gap-1 text-sm font-medium">
              {t.type}
              <select className={input} value={data.docType} onChange={(e) => setData({ ...data, docType: e.target.value })}>
                {TYPES.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
            {FIELDS.map(([k, en, bn, max, type]) => {
              const err = tried && missing.includes(k);
              const isNumber = k === "number";
              const isTitleMode = isNumber && data.numberMode === "title";
              const label = isNumber
                ? isTitleMode
                  ? lang === "bn"
                    ? `${data.docType} নাম / টাইটেল`
                    : `${data.docType} Name / Title`
                  : lang === "bn"
                    ? `${data.docType} নং`
                    : `${data.docType} No.`
                : lang === "bn"
                  ? bn
                  : en;
              const fieldMax = isTitleMode ? 90 : max;
              const placeholder = k === "batch" ? "CSE 36 B" : isNumber ? (isTitleMode ? t.titlePh : "01") : undefined;
              return (
                <div key={k} className="grid gap-1 text-sm font-medium">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor={`cover-${k}`}>
                      {label} <span className="text-red-500">*</span>
                    </label>
                    {isNumber && (
                      <div className="inline-flex rounded-lg border border-slate-200 bg-white/80 p-0.5 text-xs font-semibold dark:border-white/10 dark:bg-white/5" role="group" aria-label="Number or Title">
                        {(["no", "title"] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            aria-pressed={data.numberMode === m}
                            onClick={() => setData({ ...data, numberMode: m })}
                            className={`rounded-md px-2 py-0.5 transition ${data.numberMode === m ? "bg-brand-gradient text-white shadow-sm" : "text-slate-600 hover:text-brand dark:text-slate-300"}`}
                          >
                            {m === "no" ? t.modeNo : t.modeTitle}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <input
                    id={`cover-${k}`}
                    className={`${input} ${err ? "border-red-400" : ""}`}
                    type={type ?? "text"}
                    value={data[k]}
                    maxLength={fieldMax}
                    required
                    aria-invalid={err}
                    placeholder={placeholder}
                    onChange={(e) => setData({ ...data, [k]: e.target.value })}
                  />
                  {err && <span className="text-xs text-red-500">{t.req}</span>}
                </div>
              );
            })}
            {tried && missing.length > 0 && <p className="text-sm text-red-500" role="alert">{t.fix}</p>}
            {pdfError && <p className="text-sm text-red-500" role="alert">{pdfError}</p>}
            <div className="mt-2 flex flex-wrap gap-3">
              <button type="submit" className="btn-primary inline-flex items-center gap-2" disabled={busy}>
                <Download size={16} /> {busy ? t.busy : t.pdf}
              </button>
              <button type="button" onClick={print} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 font-semibold dark:border-white/10">
                <Printer size={16} /> {t.print}
              </button>
            </div>
          </form>
        </Card>

        <section aria-label={t.preview} className="min-w-0">
          <div ref={box} className="w-full">
            <div id="cover-print" className="mx-auto overflow-hidden rounded-md shadow-xl ring-1 ring-black/5" style={{ width: COVER_W * scale, height: COVER_H * scale }}>
              <div id="cover-scale" style={{ width: COVER_W, height: COVER_H, transform: `scale(${scale})`, transformOrigin: "top left" }}>
                <CoverPage ref={sheet} data={data} />
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
