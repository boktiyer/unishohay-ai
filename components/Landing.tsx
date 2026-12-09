"use client";

import clsx from "clsx";
import {
  ArrowRight, ArrowUpRight, BookOpen, Calculator, CalendarCheck, ChevronDown, Clock, Database, GraduationCap,
  Languages, MessageSquare, Search, ShieldCheck, Sparkles, Wallet,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { LandingData } from "@/lib/admission-data";
import { bdt, formatDate, toLangDigits } from "@/lib/format";
import type { DictKey } from "@/lib/i18n";
import { SUGGESTED_QUESTIONS } from "@/lib/suggested-questions";
import Countdown from "./Countdown";
import { LogoMark } from "./Logo";
import { useLang } from "./Providers";

export function GlowBg() {
  return (
    // Soft glow drawn with radial gradients (no blur filter: much cheaper to paint on phones)
    <div aria-hidden className="glow-bg pointer-events-none absolute inset-0 -z-10" />
  );
}

export function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-slate-600 dark:text-slate-400">{sub}</p>}
    </div>
  );
}

function ChatMockup({ credits, perCredit, total }: { credits: number; perCredit: number; total: number }) {
  const { lang } = useLang();
  const q = lang === "bn" ? "সিএসই পড়তে মোট খরচ কত?" : "What is the total fee for CSE?";
  const totalStr = bdt(total, lang);
  const perStr = bdt(perCredit, lang);
  const crStr = toLangDigits(credits, lang);
  return (
    <div style={{ animationDelay: "200ms" }} className="anim-up glass w-full max-w-md rounded-3xl p-5">
      <div className="mb-4 flex items-center gap-2 border-b border-slate-200/70 pb-3 dark:border-white/10">
        <LogoMark size={36} />
        <div className="text-sm font-semibold">UnishohayAI</div>
        <span className="ml-auto flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Online
        </span>
      </div>
      <div className="space-y-3 text-sm">
        <div className="bg-brand-gradient ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 text-white">{q}</div>
        <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 shadow-sm dark:bg-white/10">
          {lang === "bn" ? (
            <>সিএসই প্রোগ্রামে মোট {crStr} ক্রেডিট, প্রতি ক্রেডিট {perStr}। মোট ফি <strong>{totalStr}</strong> (এইচএসসি) — ভর্তি ফি সহ।</>
          ) : (
            <>CSE has {crStr} credits at {perStr} per credit. Total fee is <strong>{totalStr}</strong> (HSC background), including the admission fee.</>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-brand dark:text-brand-violet">
          <Database size={13} /> {lang === "bn" ? "সূত্র: অফিসিয়াল ভর্তি ডেটা" : "Source: Official Admission Data"}
        </div>
      </div>
    </div>
  );
}

const HERO_CHIP_IDS = ["cse-fee", "deadline", "scholarships", "direct-admission"] as const;

export default function Landing({ data }: { data: LandingData }) {
  const { t, lang } = useLang();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const stats: [typeof Clock, string, DictKey][] = [
    [Clock, "24/7", "stat_1"],
    [Languages, toLangDigits(2, lang), "stat_2"],
    [GraduationCap, toLangDigits(`${data.bachelorCount} + ${data.masterCount}`, lang), "stat_3"],
    [CalendarCheck, formatDate(data.verified, lang), "stat_4"],
  ];
  const features: [typeof Clock, DictKey, DictKey][] = [
    [GraduationCap, "f1_t", "f1_d"], [Wallet, "f2_t", "f2_d"], [BookOpen, "f3_t", "f3_d"],
    [Languages, "f4_t", "f4_d"], [ShieldCheck, "f5_t", "f5_d"], [Calculator, "f6_t", "f6_d"],
  ];
  const steps: [typeof Clock, DictKey, DictKey][] = [
    [MessageSquare, "h1_t", "h1_d"], [Search, "h2_t", "h2_d"], [Sparkles, "h3_t", "h3_d"],
  ];

  const heroChips = HERO_CHIP_IDS.map((id) => SUGGESTED_QUESTIONS.find((q) => q.id === id)!);
  const homeFaqs = SUGGESTED_QUESTIONS.slice(0, 12);

  return (
    <main>
      <Countdown deadlineIso={data.directDeadline} onlinePortal={data.onlinePortal} />

      {/* Hero */}
      <section className="relative isolate">
        <GlowBg />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-2 lg:pt-24">
          <div>
            <span className="anim-up glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium text-brand dark:text-brand-violet">
              <Sparkles size={15} /> {t("hero_badge")}
            </span>
            <h1 style={{ animationDelay: "60ms" }} className="anim-up mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {t("hero_title_1")} <span className="text-gradient">{t("hero_title_2")}</span>
            </h1>
            <p style={{ animationDelay: "120ms" }} className="anim-up mt-5 max-w-xl text-lg text-slate-600 dark:text-slate-300">{t("hero_sub")}</p>
            <div style={{ animationDelay: "180ms" }} className="anim-up mt-8 flex flex-wrap gap-3">
              <Link href="/chat" className="btn-primary px-6 py-3">{t("start_chat")} <ArrowRight size={18} /></Link>
              <Link href="/admission-guide" className="btn-ghost px-6 py-3">{t("view_guide")}</Link>
            </div>
            {/* Instant question chips -> launch /chat directly */}
            <div style={{ animationDelay: "220ms" }} className="anim-up mt-5 flex flex-wrap gap-2">
              {heroChips.map((chip) => (
                <Link
                  key={chip.id}
                  href={`/chat?q=${encodeURIComponent(chip[lang])}`}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-brand-violet/50 hover:text-brand dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  {lang === "bn" ? chip.shortBn : chip.shortEn} <ArrowUpRight size={13} className="text-brand dark:text-brand-violet" />
                </Link>
              ))}
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <ChatMockup credits={data.cseCredits} perCredit={data.csePerCredit} total={data.cseTotal} />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="glass grid grid-cols-2 gap-6 rounded-3xl p-6 md:grid-cols-4">
          {stats.map(([Icon, value, key]) => (
            <div key={key} className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand dark:text-brand-violet"><Icon size={20} /></span>
              <div>
                <div className="text-xl font-extrabold">{value}</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">{t(key)}</div>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-slate-600 dark:text-slate-400">
          {t("unofficial_badge")} · {t("data_note")}
        </p>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <SectionTitle title={t("features_title")} sub={t("features_sub")} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([Icon, title, desc]) => (
            <div key={title} className="glass group rounded-2xl p-6 transition hover:-translate-y-1">
              <span className="bg-brand-gradient grid h-12 w-12 place-items-center rounded-xl text-white shadow-lg shadow-brand/25"><Icon size={22} /></span>
              <h3 className="mt-5 text-lg font-bold">{t(title)}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t(desc)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <SectionTitle title={t("how_title")} />
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map(([Icon, title, desc], i) => (
            <div key={title} className="relative text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand/10 text-brand dark:text-brand-violet"><Icon size={26} /></div>
              <div className="mt-2 text-xs font-bold tracking-widest text-brand dark:text-brand-violet">0{i + 1}</div>
              <h3 className="mt-1 text-lg font-bold">{t(title)}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm text-slate-600 dark:text-slate-400">{t(desc)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ (shared verified questions, answers kept in SSR DOM for SEO + 1-click Chat link) */}
      <section className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
        <SectionTitle title={t("faq_title")} />
        <div className="space-y-3">
          {homeFaqs.map((f, i) => {
            const open = openFaq === i;
            const qText = f[lang];
            const aText = lang === "bn" ? f.answerBn : f.answerEn;
            return (
              <div key={f.id} className="glass overflow-hidden rounded-2xl">
                <button
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold"
                  aria-expanded={open}
                >
                  <span>{qText}</span>
                  <ChevronDown size={18} className={clsx("shrink-0 transition", open && "rotate-180")} />
                </button>
                <div className={clsx("px-5 pb-4", !open && "hidden")}>
                  <p className="text-slate-600 dark:text-slate-300">{aText}</p>
                  <Link
                    href={`/chat?q=${encodeURIComponent(qText)}`}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline dark:text-brand-violet"
                  >
                    {t("ask_in_chat")} <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="bg-brand-gradient relative overflow-hidden rounded-3xl px-6 py-14 text-center text-white shadow-2xl shadow-brand/30">
          <div aria-hidden className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <h2 className="text-3xl font-extrabold sm:text-4xl">{t("cta_title")}</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">{t("cta_sub")}</p>
          <Link href="/chat" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-brand shadow-lg transition hover:scale-[1.02]">
            {t("start_chat")} <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
