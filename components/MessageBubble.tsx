"use client";

import clsx from "clsx";
import { ArrowUpRight, Check, Copy, Database, Info, RefreshCw, ThumbsDown, ThumbsUp, TriangleAlert, User, Zap } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import type { TopicMetaEntry } from "@/lib/admission-data";
import { formatDate } from "@/lib/format";
import { getFollowUps } from "@/lib/suggested-questions";
import type { ChatMessage } from "@/types";
import { LogoMark } from "./Logo";
import { useLang } from "./Providers";

const MarkdownBody = dynamic(() => import("./MarkdownBody"), {
  ssr: false,
  loading: () => <span className="sr-only">Loading</span>,
});

interface Props {
  message: ChatMessage;
  streaming: boolean;
  canRegenerate: boolean;
  showFollowUps: boolean;
  lastUserQuestion?: string;
  verified: string;
  topicMeta: Record<string, TopicMetaEntry>;
  onRegenerate: () => void;
  onRate: (rating: "up" | "down") => void;
  onFollowUp: (q: string) => void;
}

export default function MessageBubble({
  message,
  streaming,
  canRegenerate,
  showFollowUps,
  lastUserQuestion,
  verified,
  topicMeta,
  onRegenerate,
  onRate,
  onFollowUp,
}: Props) {
  const { t, lang } = useLang();
  const sources = (message.sources ?? []).filter((s) => s in topicMeta);
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: ignore */
    }
  };

  const followUps = !isUser && showFollowUps && !streaming && !message.error && message.content
    ? getFollowUps(message.sources, lang, lastUserQuestion)
    : [];

  return (
    <div className={clsx("anim-msg flex gap-3", isUser && "flex-row-reverse")}>
      {isUser ? (
        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center self-start rounded-lg bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300">
          <User size={16} />
        </span>
      ) : (
        <LogoMark size={32} className="mt-0.5 self-start" />
      )}

      <div className={clsx("min-w-0 max-w-[85%] sm:max-w-[75%]", isUser && "flex flex-col items-end")}>
        <div
          className={clsx(
            "rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
            isUser
              ? "bg-brand-gradient whitespace-pre-wrap rounded-tr-md text-white"
              : message.error
                ? "rounded-tl-md border border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
                : "glass rounded-tl-md"
          )}
        >
          {isUser ? (
            message.content
          ) : message.error ? (
            <span className="flex gap-2"><TriangleAlert size={17} className="mt-0.5 shrink-0" /> {message.content}</span>
          ) : message.content ? (
            <MarkdownBody content={message.content} />
          ) : (
            <div className="space-y-2 py-1" aria-label="Typing">
              <span className="flex items-center gap-1.5">
                <span className="dot h-2 w-2 rounded-full bg-brand-violet" />
                <span className="dot h-2 w-2 rounded-full bg-brand-violet" />
                <span className="dot h-2 w-2 rounded-full bg-brand-violet" />
              </span>
              <div className="h-2 w-36 animate-pulse rounded bg-slate-200/80 dark:bg-white/10" />
            </div>
          )}
        </div>

        {!isUser && message.content && !streaming && (
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
            {message.sourced && sources.length > 0 && !message.error && (
              <span className="inline-flex w-full flex-wrap items-center gap-1 text-[11px]">
                <Database size={12} className="text-brand dark:text-brand-violet" />
                <span>{t("source_label")}:</span>
                {sources.map((s, i) => (
                  <span key={s}>
                    <a href={topicMeta[s].url} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline-offset-2 hover:underline dark:text-brand-violet">
                      {topicMeta[s].label[lang]}
                    </a>
                    {i < sources.length - 1 ? "," : ""}
                  </span>
                ))}
                <span>· {t("verified")} {formatDate(verified, lang)}</span>
              </span>
            )}
            {message.fallback && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 font-medium text-sky-800 dark:bg-sky-500/15 dark:text-sky-300">
                <Zap size={12} /> {t("fallback_note")}
              </span>
            )}
            {message.confirm && !message.error && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                <Info size={12} /> {t("confirm_note")}
              </span>
            )}
            {!message.error && (
              <button onClick={copy} className="inline-flex items-center gap-1 py-1 hover:text-brand" aria-label={t("copy")}>
                {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? t("copied") : t("copy")}
              </button>
            )}
            {!message.error && (
              <span className="inline-flex items-center gap-1">
                {(["up", "down"] as const).map((r) => {
                  const Icon = r === "up" ? ThumbsUp : ThumbsDown;
                  return (
                    <button
                      key={r}
                      onClick={() => onRate(r)}
                      disabled={!!message.rating}
                      aria-label={t(r === "up" ? "helpful" : "not_helpful")}
                      title={t(r === "up" ? "helpful" : "not_helpful")}
                      className={clsx("rounded-lg p-1.5 transition hover:text-brand disabled:cursor-default", message.rating === r && "text-brand dark:text-brand-violet", message.rating && message.rating !== r && "opacity-30")}
                    >
                      <Icon size={14} fill={message.rating === r ? "currentColor" : "none"} />
                    </button>
                  );
                })}
                {message.rating && <span>{t("thanks_feedback")}</span>}
              </span>
            )}
            {canRegenerate && (
              <button onClick={onRegenerate} className="inline-flex items-center gap-1 py-1 hover:text-brand" aria-label={t("regenerate")}>
                <RefreshCw size={13} /> {t("regenerate")}
              </button>
            )}
          </div>
        )}

        {followUps.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5" aria-label={t("follow_up_label")}>
            {followUps.map((q) => (
              <button
                key={q}
                onClick={() => onFollowUp(q)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition hover:border-brand-violet/50 hover:text-brand dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
              >
                <span>{q}</span>
                <ArrowUpRight size={12} className="shrink-0 text-brand dark:text-brand-violet" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
