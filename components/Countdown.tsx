"use client";

import { ArrowRight, CalendarClock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDate, toLangDigits } from "@/lib/format";
import { useLang } from "./Providers";

interface Props {
  deadlineIso: string;
  onlinePortal: string;
}

/** Live countdown to the direct-admission deadline (Asia/Dhaka UTC+6). */
export default function Countdown({ deadlineIso, onlinePortal }: Props) {
  const { t, lang } = useLang();
  const [now, setNow] = useState<number | null>(null); // null until mounted: prevents hydration mismatch
  const deadlineMs = new Date(`${deadlineIso}T23:59:59+06:00`).getTime();
  const dateLabel = formatDate(deadlineIso, lang, true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser-only clock after mount so server and client HTML match
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const left = now == null ? null : deadlineMs - now;
  const passed = left != null && left <= 0;
  const parts =
    left != null && left > 0
      ? [
          [Math.floor(left / 86_400_000), t("cd_days")],
          [Math.floor((left % 86_400_000) / 3_600_000), t("cd_hours")],
          [Math.floor((left % 3_600_000) / 60_000), t("cd_mins")],
        ]
      : [];

  return (
    <div className="bg-brand-gradient min-h-[44px] text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-2.5 text-sm sm:justify-between sm:px-6">
        <p className="flex flex-wrap items-center justify-center gap-2 font-medium">
          <CalendarClock size={17} className="shrink-0" aria-hidden />
          {passed ? (
            <>
              <span>{t("cd_passed", { date: dateLabel })}</span>
              <Link href="/admission-guide#dates" className="inline-flex items-center gap-1 underline underline-offset-2 hover:opacity-90">
                {t("cd_passed_link")} <ArrowRight size={14} />
              </Link>
            </>
          ) : (
            <span>{t("cd_title")}: {dateLabel}</span>
          )}
        </p>
        {!passed && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <div className="flex gap-1.5" role="timer" aria-label={t("cd_title")}>
              {(left == null ? [["–", t("cd_days")], ["–", t("cd_hours")], ["–", t("cd_mins")]] : parts).map(([v, label]) => (
                <span key={String(label)} className={`rounded-lg bg-white/15 px-2 py-0.5 tabular-nums ${left == null ? "animate-pulse" : ""}`}>
                  <b>{typeof v === "number" ? toLangDigits(String(v).padStart(2, "0"), lang) : v}</b> {label}
                </span>
              ))}
            </div>
            <a
              href={onlinePortal}
              target="_blank"
              rel="noopener noreferrer"
              title={t("portal_note")}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1 text-xs font-semibold text-brand sm:text-sm"
            >
              {t("cd_apply")} <ArrowRight size={14} />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
