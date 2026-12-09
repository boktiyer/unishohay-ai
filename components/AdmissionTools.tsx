"use client";

import clsx from "clsx";
import { ArrowUpRight, Calculator, CircleCheck, CircleX, GitCompare, GraduationCap, HelpCircle, Info, UserCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { ComparableProgram, FooterData, ToolsData } from "@/lib/admission-data";
import { bdt as formatBdt, evaluateEligibility, programName, toLangDigits, type Background, type EligibilityResult } from "@/lib/format";
import type { Program } from "@/types";
import AdmissionChecklist from "./AdmissionChecklist";
import PageShell, { Card } from "./PageShell";
import { useLang } from "./Providers";

function ProgramSelect({ programs, value, onChange, label }: { programs: Program[]; value: string; onChange: (v: string) => void; label: string }) {
  const { lang } = useLang();
  return (
    <label className="block text-sm font-medium">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input mt-1.5">
        {programs.map((p) => <option key={p.id} value={p.id}>{programName(p, lang)}</option>)}
      </select>
    </label>
  );
}

function EligibilityChecker({ data }: { data: ToolsData }) {
  const { t, lang } = useLang();
  const [program, setProgram] = useState("cse");
  const [ssc, setSsc] = useState("");
  const [hsc, setHsc] = useState("");
  const [bg, setBg] = useState<Background>("science");
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [error, setError] = useState("");

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    const s = parseFloat(ssc), h = parseFloat(hsc);
    if (!(s >= 1 && s <= 5 && h >= 1 && h <= 5)) {
      setError(t("gpa_range"));
      setResult(null);
      return;
    }
    setError("");
    setResult(evaluateEligibility(program, data.eligibility[program], data.directThresholds, s, h, bg));
  };

  const fmt = (n: number) => toLangDigits(n.toFixed(2), lang);
  const tone = result?.status === "eligible" ? "green" : result?.status === "not_eligible" ? "red" : "amber";
  const Icon = tone === "green" ? CircleCheck : tone === "red" ? CircleX : HelpCircle;

  const statusText = result
    ? result.status === "eligible"
      ? t("r_eligible")
      : result.status === "not_eligible"
        ? t("r_not")
        : result.status === "diploma_confirm"
          ? t("r_diploma")
          : result.status === "medium_confirm"
            ? t("r_medium")
            : t("r_unknown")
    : "";

  return (
    <Card icon={UserCheck} title={t("elig_checker")}>
      <form onSubmit={check} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <ProgramSelect programs={data.programs} label={t("program")} value={program} onChange={(v) => { setProgram(v); setResult(null); }} />
        </div>
        <label className="text-sm font-medium">{t("ssc_gpa")}
          <input className="input mt-1.5" type="number" inputMode="decimal" step="0.01" min="1" max="5" placeholder="4.50" value={ssc} onChange={(e) => { setSsc(e.target.value); setResult(null); }} required />
        </label>
        <label className="text-sm font-medium">{t("hsc_gpa")}
          <input className="input mt-1.5" type="number" inputMode="decimal" step="0.01" min="1" max="5" placeholder="4.25" value={hsc} onChange={(e) => { setHsc(e.target.value); setResult(null); }} required />
        </label>
        <label className="text-sm font-medium sm:col-span-2">{t("background")}
          <select className="input mt-1.5" value={bg} onChange={(e) => { setBg(e.target.value as Background); setResult(null); }}>
            <option value="science">{t("bg_science")}</option>
            <option value="commerce">{t("bg_commerce")}</option>
            <option value="arts">{t("bg_arts")}</option>
            <option value="diploma">{t("bg_diploma")}</option>
          </select>
        </label>
        <button className="btn-primary sm:col-span-2">{t("check")}</button>
      </form>

      {error && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
      {result && (
        <div className={clsx("mt-5 space-y-2 rounded-2xl border p-4 text-sm", {
          "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200": tone === "green",
          "border-red-200 bg-red-50 text-red-800 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200": tone === "red",
          "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200": tone === "amber",
        })}>
          <p className="flex gap-2 font-semibold"><Icon size={18} className="shrink-0" /> {statusText}</p>
          {result.needsScienceConfirm && <p>{t("r_science")}</p>}
          {(result.status === "eligible" || result.status === "medium_confirm") && (
            <p>{t(result.directAdmission ? "r_direct" : "r_test", { c: fmt(result.combined), t: fmt(result.directThreshold) })}</p>
          )}
          <p className="flex items-center gap-1.5 text-xs opacity-80"><Info size={13} /> {t("confirm_note")}</p>
        </div>
      )}
    </Card>
  );
}

function FeeCalculator({ data }: { data: ToolsData }) {
  const { t, lang } = useLang();
  const money = (n: number | null | undefined) => formatBdt(n, lang);
  const [program, setProgram] = useState("cse");
  const [bg, setBg] = useState<"hsc" | "diploma">("hsc");
  const f = data.fees[program];
  const total = bg === "diploma" ? f.total_fee_diploma : f.total_fee_hsc;

  return (
    <Card icon={Calculator} title={t("fee_calc")}>
      <div className="grid gap-4 sm:grid-cols-2">
        <ProgramSelect programs={data.programs} label={t("program")} value={program} onChange={setProgram} />
        <label className="text-sm font-medium">{t("background")}
          <select className="input mt-1.5" value={bg} onChange={(e) => setBg(e.target.value as "hsc" | "diploma")}>
            <option value="hsc">{t("bg_hsc")}</option>
            <option value="diploma">{t("bg_diploma")}</option>
          </select>
        </label>
      </div>
      <dl className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200 text-sm dark:divide-white/10 dark:border-white/10">
        <Row k={t("admission_fee")} v={`${money(data.admissionFee)} (${t("non_refundable")})`} />
        <Row k={t("form_price")} v={money(data.formPrice)} />
        {bg === "hsc" ? (
          <>
            <Row k={t("credits")} v={toLangDigits(f.total_credits, lang) + (f.credits_conflict_note ? " *" : "")} />
            <Row k={t("per_credit")} v={money(f.tuition_per_credit)} />
            <Row k={t("tuition_part")} v={money(f.total_credits * f.tuition_per_credit)} />
          </>
        ) : (
          <Row k={t("credits")} v={t("diploma_credits_note")} />
        )}
        <Row k={t("total")} v={total == null ? t("na") : money(total)} strong />
      </dl>
      {bg === "hsc" && f.credits_conflict_note && <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">* {f.credits_conflict_note}</p>}
      {bg === "diploma" && f.diploma_note && <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">⚠ {f.diploma_note}</p>}
      {total == null && <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">{t("fee_na")}</p>}
      <p className="mt-3 flex gap-1.5 text-xs text-slate-600 dark:text-slate-400"><Info size={13} className="mt-0.5 shrink-0" /> {t("fee_note")} {t("confirm_note")}.</p>
    </Card>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className={clsx("flex justify-between gap-4 px-4 py-3", strong && "bg-brand/5 font-bold")}>
      <dt className="text-slate-600 dark:text-slate-400">{k}</dt>
      <dd className={clsx("text-right", strong && "text-gradient text-base")}>{v}</dd>
    </div>
  );
}

function AnyProgramSelect({
  list,
  value,
  onChange,
  label,
  only,
}: {
  list: ComparableProgram[];
  value: string;
  onChange: (v: string) => void;
  label: string;
  only?: "bachelor" | "master";
}) {
  const { t, lang } = useLang();
  const groups = (["bachelor", "master"] as const).filter((g) => !only || g === only);
  return (
    <label className="block text-sm font-medium">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input mt-1.5">
        {groups.map((g) => (
          <optgroup key={g} label={t(g === "bachelor" ? "level_bachelor" : "level_master")}>
            {list.filter((p) => p.level === g).map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

function MastersFeeCalculator({ data }: { data: ToolsData }) {
  const { t, lang } = useLang();
  const money = (n: number | null | undefined) => formatBdt(n, lang);
  const first = data.comparablePrograms.find((p) => p.level === "master")!;
  const [id, setId] = useState(first.id);
  const p = data.comparablePrograms.find((x) => x.id === id) ?? first;
  return (
    <Card icon={GraduationCap} title={t("masters_calc")}>
      <AnyProgramSelect list={data.comparablePrograms} label={t("program")} value={id} onChange={setId} only="master" />
      <dl className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200 text-sm dark:divide-white/10 dark:border-white/10">
        <Row k={t("admission_fee")} v={`${money(data.mastersAdmissionFee)} (${t("non_refundable")})`} />
        <Row k={t("credits")} v={toLangDigits(p.credits, lang)} />
        <Row k={t("per_credit")} v={money(p.perCredit)} />
        <Row k={t("total")} v={money(p.total)} strong />
      </dl>
      <p className="mt-3 flex gap-1.5 text-xs text-slate-600 dark:text-slate-400">
        <Info size={13} className="mt-0.5 shrink-0" /> {t("masters_fees")}. {p.note ? t("job_note") : ""} {t("fee_not_pub")}: {data.mastersFeeNotPublished.join(", ")}. {t("confirm_note")}.
      </p>
    </Card>
  );
}

function DepartmentComparison({ data }: { data: ToolsData }) {
  const { t, lang } = useLang();
  const money = (n: number | null | undefined) => formatBdt(n, lang);
  const [a, setA] = useState("cse");
  const [b, setB] = useState("bba");
  const items = [a, b].map((id) => data.comparablePrograms.find((p) => p.id === id)!);
  const hasCreditConflict = (p: ComparableProgram) => p.level === "bachelor" && Boolean(data.fees[p.id]?.credits_conflict_note);
  const rows: [string, (p: ComparableProgram) => string][] = [
    [t("level"), (p) => t(p.level === "bachelor" ? "level_bachelor" : "level_master")],
    [t("credits"), (p) => toLangDigits(p.credits, lang) + (hasCreditConflict(p) ? " *" : "")],
    [t("per_credit"), (p) => money(p.perCredit)],
    [t("total"), (p) => money(p.total)],
    [t("total_diploma"), (p) => (p.level === "bachelor" ? money(p.totalDiploma) : "—")],
    [t("min_gpa"), (p) => (p.minGpa ? toLangDigits(p.minGpa, lang) : p.level === "master" ? t("masters_elig") + ": " + t("view_guide") : t("confirm_office"))],
  ];
  const notes = [...new Set(items.filter((p) => p.note && p.level === "bachelor").map((p) => p.note!))];

  return (
    <Card icon={GitCompare} title={t("compare")} className="lg:col-span-2">
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">{t("select_two")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <AnyProgramSelect list={data.comparablePrograms} label="A" value={a} onChange={setA} />
        <AnyProgramSelect list={data.comparablePrograms} label="B" value={b} onChange={setB} />
      </div>
      <div className="-mx-1 mt-5 overflow-x-auto px-1">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-white/10">
              <th className="py-2 pr-4" />
              {items.map((p, i) => <th key={i} className="py-2 pr-4 font-semibold text-brand dark:text-brand-violet">{p.name[lang]}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, fn]) => (
              <tr key={label} className="border-b border-slate-100 dark:border-white/5">
                <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">{label}</td>
                {items.map((p, i) => <td key={i} className="py-2.5 pr-4 font-medium">{fn(p)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {notes.map((n) => <p key={n} className="mt-2 text-xs text-amber-700 dark:text-amber-300">* {n}</p>)}
      <Link
        href={`/chat?q=${encodeURIComponent(lang === "bn" ? `${items[0].name.bn} এবং ${items[1].name.bn} এর মধ্যে তুলনা করুন` : `Compare ${items[0].name.en} and ${items[1].name.en}`)}`}
        className="btn-ghost mt-5 text-sm"
      >
        {t("ask_ai")} <ArrowUpRight size={15} />
      </Link>
    </Card>
  );
}

export default function AdmissionTools({ data, footer }: { data: ToolsData; footer: FooterData }) {
  const { t } = useLang();
  return (
    <PageShell title={t("tools_title")} sub={t("tools_sub")} footer={footer}>
      <div className="grid gap-6 lg:grid-cols-2">
        <EligibilityChecker data={data} />
        <FeeCalculator data={data} />
        <MastersFeeCalculator data={data} />
        <DepartmentComparison data={data} />
        <div className="min-w-0 lg:col-span-2"><AdmissionChecklist steps={data.steps} /></div>
      </div>
    </PageShell>
  );
}
