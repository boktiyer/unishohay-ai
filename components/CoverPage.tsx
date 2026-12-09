"use client";

import { Noto_Sans, Noto_Serif } from "next/font/google";
import { forwardRef, useLayoutEffect, useRef } from "react";

// Self-hosted by next/font at build time (no runtime calls to Google). Bangla falls back to Hind Siliguri.
const serif = Noto_Serif({ subsets: ["latin"], weight: ["700"], display: "swap" });
const sans = Noto_Sans({ subsets: ["latin"], weight: ["400", "600", "700"], display: "swap" });

export const COVER_W = 794;
export const COVER_H = 1123;

const NAVY = "#0d2a7a";
const BLUE = "#1a3fa0";
const GOLD = "#e3a821";
const INK = "#111827";
const MUTED = "#9ca3af";

export interface CoverData {
  university: string;
  docType: string;
  docTitle: string;
  courseCode: string;
  courseTitle: string;
  number: string;
  submittedTo: string;
  department: string;
  studentName: string;
  studentId: string;
  program: string;
  batch: string;
  date: string; // YYYY-MM-DD
}

/** "36" / "CSE 36 B" / "36th" -> number gets st/nd/rd/th as superscript */
function Batch({ value }: { value: string }) {
  const m = value.match(/^(.*?)(\d+)(?:\s*(st|nd|rd|th)\b)?(.*)$/i);
  if (!m) return <>{value}</>;
  const n = Number(m[2]);
  const sfx = n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th";
  // positioned manually: html2canvas draws <sup>/vertical-align: super too high
  return <>{m[1]}{m[2]}<span style={{ fontSize: "0.6em", position: "relative", top: "-0.6em", verticalAlign: "baseline" }}>{sfx}</span>{m[4]}</>;
}

const ddmmyyyy = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split("-").reverse().join("-") : iso);

/** Text that shrinks from `max` to `min` px to fit `lines` lines, then clamps. */
function Fit({ text, max, min, lines = 1, height, style }: { text: React.ReactNode; max: number; min: number; lines?: number; height?: number; style?: React.CSSProperties }) {
  const h = height ?? Math.ceil(max * 1.2 * lines);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let size = max;
      el.style.fontSize = `${size}px`;
      while (size > min && el.scrollHeight > h + 1) el.style.fontSize = `${--size}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
  });
  return (
    <div
      ref={ref}
      data-fit=""
      style={{ lineHeight: 1.2, maxHeight: `${h}px`, overflow: "hidden", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: lines, overflowWrap: "anywhere", ...style }}
    >
      {text}
    </div>
  );
}

/** Render the cover to a canvas at full A4 size (ignores any CSS scale on its wrapper). */
export async function captureCover(el: HTMLElement, scale = 3): Promise<HTMLCanvasElement> {
  await document.fonts.ready;
  const { default: html2canvas } = await import("html2canvas");
  // html2canvas finds the text baseline with a test <img> it adds to THIS document. Tailwind's
  // preflight makes <img> display:block, which puts every line of text too low. Undo it while capturing.
  const fix = document.createElement("style");
  fix.textContent = "img:not([alt]) { display: inline !important; }";
  document.head.appendChild(fix);
  try {
    return await html2canvas(el, {
      scale,
      width: COVER_W,
      height: COVER_H,
      backgroundColor: "#ffffff",
      onclone: (doc, clone) => {
        let p = clone.parentElement; // drop the preview's scale transform
        while (p && p !== doc.body) {
          p.style.transform = "none";
          p = p.parentElement;
        }
        // text is already shrunk to fit: remove clipping so nothing is cut
        clone.querySelectorAll<HTMLElement>("[data-fit]").forEach((f) => {
          f.style.display = "block";
          f.style.overflow = "visible";
          f.style.maxHeight = "none";
        });
      },
    });
  } finally {
    fix.remove();
  }
}

const Dotted = ({ top, w = 420, diamond = false }: { top: number; w?: number; diamond?: boolean }) => (
  <div style={{ position: "absolute", top, left: (COVER_W - w) / 2, width: w, height: 10 }}>
    <div style={{ position: "absolute", top: 4, left: 0, right: 0, borderTop: `2px dotted ${INK}` }} />
    {diamond && <Diamond x={w / 2} y={5} s={9} />}
  </div>
);

const Diamond = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, background: NAVY, transform: "rotate(45deg)" }} />
);

/** ◆—◆—◆ ornament */
const Divider = ({ top, w = 260 }: { top: number; w?: number }) => (
  <div style={{ position: "absolute", top, left: (COVER_W - w) / 2, width: w, height: 14 }}>
    <div style={{ position: "absolute", top: 6, left: 0, width: w / 2 - 22, height: 2, background: NAVY }} />
    <div style={{ position: "absolute", top: 6, right: 0, width: w / 2 - 22, height: 2, background: NAVY }} />
    <Diamond x={3} y={7} s={6} />
    <Diamond x={w - 3} y={7} s={6} />
    <Diamond x={w / 2 - 14} y={7} s={6} />
    <Diamond x={w / 2 + 14} y={7} s={6} />
    <Diamond x={w / 2} y={7} s={13} />
  </div>
);

const Label = ({ top, children, color = INK, size = 15, weight = 400 }: { top: number; children: React.ReactNode; color?: string; size?: number; weight?: number }) => (
  <div style={{ position: "absolute", top, left: 120, right: 120, textAlign: "center", fontSize: size, color, fontWeight: weight, letterSpacing: 0.3, lineHeight: 1.2 }}>{children}</div>
);

/** Value box: centered vertically on `center`, fits in `lines` lines. */
const Value = ({ center, text, max, min, lines = 1, height = Math.ceil(max * 1.2 * lines), color = NAVY, weight = 700, w = 540, placeholder }: { center: number; text: React.ReactNode; max: number; min: number; lines?: number; height?: number; color?: string; weight?: number; w?: number; placeholder?: boolean }) => (
  <div style={{ position: "absolute", top: center - height / 2, left: (COVER_W - w) / 2, width: w, height, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
    <Fit text={text} max={max} min={min} lines={lines} height={height} style={{ color: placeholder ? MUTED : color, fontWeight: weight, width: "100%" }} />
  </div>
);

function Decorations() {
  const sq = (x: number, y: number, s: number, o: number) => <rect key={`${x}-${y}`} x={x} y={y} width={s} height={s} rx={10} transform={`rotate(45 ${x + s / 2} ${y + s / 2})`} fill="#c9d8f2" fillOpacity={o} stroke="#ffffff" strokeWidth={3} />;
  return (
    <svg width={COVER_W} height={COVER_H} viewBox={`0 0 ${COVER_W} ${COVER_H}`} style={{ position: "absolute", inset: 0 }} aria-hidden>
      {/* pale rotated squares */}
      {[sq(-80, 250, 150, 0.35), sq(-40, 380, 120, 0.3), sq(-90, 520, 160, 0.25), sq(-30, 690, 110, 0.3), sq(700, 470, 140, 0.3), sq(680, 620, 160, 0.35), sq(730, 790, 120, 0.3), sq(660, 860, 110, 0.25)]}
      {/* double vertical border lines */}
      {[16, 24, COVER_W - 24, COVER_W - 16].map((x) => <line key={x} x1={x} y1={110} x2={x} y2={COVER_H - 170} stroke="#5b7fd1" strokeWidth={1.4} />)}
      {/* top band: navy with curved bottom, light-blue + gold arcs */}
      <path d={`M0 0H${COVER_W}V92Q397 300 0 92Z`} fill="#e7eefb" />
      <path d={`M0 0H${COVER_W}V84Q397 292 0 84Z`} fill={GOLD} />
      <path d={`M0 0H${COVER_W}V74Q397 282 0 74Z`} fill={NAVY} />
      <path d={`M0 0H${COVER_W}V40Q397 220 0 40Z`} fill="#123494" />
      {/* ribbon behind the document type (in this SVG so html2canvas draws it) */}
      <g transform={`translate(${COVER_W / 2 - 210} 324)`}>
        <path d="M0 18H70V58H0L18 38Z" fill={NAVY} />
        <path d="M420 18H350V58H420L402 38Z" fill={NAVY} />
        <path d="M50 58L70 64V58Z M370 58L350 64V58Z" fill="#081a4d" />
        <rect x={44} y={6} width={332} height={52} fill={NAVY} />
        <rect x={51} y={12} width={318} height={40} fill="#ffffff" stroke={GOLD} strokeWidth={3} />
      </g>
      {/* bottom corners: navy triangles with gold outlines */}
      {[false, true].map((flip) => (
        <g key={String(flip)} transform={flip ? `translate(${COVER_W} 0) scale(-1 1)` : undefined}>
          <path d={`M0 ${COVER_H - 330}L250 ${COVER_H}H0Z`} fill="#2448a8" />
          <path d={`M0 ${COVER_H - 300}L210 ${COVER_H}`} stroke={GOLD} strokeWidth={6} fill="none" />
          <path d={`M0 ${COVER_H - 255}L170 ${COVER_H}H0Z`} fill={NAVY} />
          <path d={`M30 ${COVER_H}L150 ${COVER_H - 130}L270 ${COVER_H}`} stroke={GOLD} strokeWidth={5} fill="none" />
          <path d={`M60 ${COVER_H}L150 ${COVER_H - 95}L240 ${COVER_H}Z`} fill={NAVY} />
          <path d={`M0 ${COVER_H - 150}L95 ${COVER_H - 55}`} stroke="#ffffff" strokeWidth={8} />
        </g>
      ))}
    </svg>
  );
}

const CoverPage = forwardRef<HTMLDivElement, { data: CoverData }>(function CoverPage({ data }, ref) {
  const ph = (v: string, p: string) => (v.trim() ? { text: v, placeholder: false } : { text: p, placeholder: true });
  const type = data.docType.toUpperCase();
  const uni = ph(data.university, "UNIVERSITY NAME");
  const rows: [string, React.ReactNode, boolean][] = [
    ["PROGRAM", data.program || "—", !data.program],
    ["BATCH NO", data.batch ? <Batch value={data.batch} /> : "—", !data.batch],
    ["ID NO.", data.studentId || "—", !data.studentId],
    ["DATE OF SUBMISSION", data.date ? ddmmyyyy(data.date) : "DD-MM-YYYY", !data.date],
  ];

  return (
    <div
      ref={ref}
      data-cover=""
      className={sans.className}
      style={{ position: "relative", width: COVER_W, height: COVER_H, overflow: "hidden", background: "#ffffff", color: INK, fontFamily: `${sans.style.fontFamily}, var(--font-bangla), sans-serif` }}
    >
      <Decorations />

      {/* university name */}
      <div style={{ position: "absolute", top: 22, left: 40, right: 40, height: 64, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <Fit text={uni.text.toUpperCase()} max={36} min={18} lines={1} style={{ fontFamily: `${serif.style.fontFamily}, var(--font-bangla), serif`, fontWeight: 700, color: "#ffffff", letterSpacing: 0.5, width: "100%" }} />
      </div>

      {/* badge */}
      <div style={{ position: "absolute", top: 98, left: COVER_W / 2 - 118, width: 236, height: 236, borderRadius: "50%", background: NAVY, padding: 9, boxShadow: "0 6px 18px rgba(13,42,122,0.25)" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#ffffff", border: `2px solid ${BLUE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- html2canvas needs a plain img */}
          <img src="/pciu-logo.png" alt="PCIU logo" style={{ height: 168, width: "auto" }} />
        </div>
      </div>

      <div style={{ position: "absolute", top: 338, left: COVER_W / 2 - 150, width: 300, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Fit text={type} max={30} min={16} style={{ fontFamily: `${serif.style.fontFamily}, var(--font-bangla), serif`, fontWeight: 700, color: NAVY, letterSpacing: 1, textAlign: "center", width: "100%" }} />
      </div>

      <Label top={400}>COURSE CODE</Label>
      <Value center={433} max={31} min={18} {...ph(data.courseCode, "CSE 000")} />
      <Dotted top={452} />

      <Label top={466}>COURSE TITLE</Label>
      <Value center={507} max={27} min={15} lines={2} height={42} {...ph(data.courseTitle, "Course Title")} />
      <Dotted top={530} />

      {data.number.trim() && data.docTitle.trim() ? (
        <>
          <Label top={542} weight={600}>
            {type} NO. <span style={{ color: NAVY, fontWeight: 700 }}>{data.number.trim()}</span>
          </Label>
          <Value center={585} max={24} min={13} lines={2} height={40} text={data.docTitle.trim()} />
        </>
      ) : data.docTitle.trim() ? (
        <>
          <Label top={544}>{type} TITLE</Label>
          <Value center={585} max={25} min={14} lines={2} height={40} text={data.docTitle.trim()} />
        </>
      ) : (
        <>
          <Label top={554}>{type} NO.</Label>
          <Value center={585} max={29} min={18} {...ph(data.number, "00")} />
        </>
      )}
      <Dotted top={608} />

      <Divider top={619} />
      <Label top={642} color={NAVY} size={18} weight={700}>SUBMITTED TO</Label>
      <Value center={680} max={23} min={14} color={INK} weight={700} {...ph(data.submittedTo, "Teacher Name")} />
      <Dotted top={700} diamond />

      <div style={{ position: "absolute", top: 722, left: 110, right: 110, height: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Fit
          max={21}
          min={13}
          style={{ textAlign: "center", width: "100%" }}
          text={<><span style={{ color: BLUE, fontWeight: 700 }}>DEPARTMENT: </span><span style={{ color: data.department ? INK : MUTED, fontWeight: 700 }}>{data.department || "DEPT"}</span></>}
        />
      </div>
      <Value center={767} max={17} min={11} color={INK} weight={400} w={600} text={uni.text.toUpperCase()} placeholder={uni.placeholder} />

      <Label top={796} color={BLUE} size={18} weight={700}>SUBMITTED BY</Label>
      <Value center={834} max={18} min={12} color={INK} weight={400} {...ph(data.studentName, "NAME OF STUDENT")} />
      <div style={{ position: "absolute", top: 854, left: 240, right: 240, borderTop: `1.5px solid ${INK}` }} />
      <Value center={880} max={17} min={11} color={INK} weight={400} {...ph(data.studentId, "STUDENT ID")} />
      <div style={{ position: "absolute", top: 900, left: 240, right: 240, borderTop: `1.5px solid ${INK}` }} />

      {/* details table with aligned colons */}
      <div style={{ position: "absolute", top: 926, left: 210, width: 420 }}>
        {rows.map(([k, v, empty]) => (
          <div key={k} style={{ display: "flex", alignItems: "center", minHeight: 26 }}>
            <span style={{ width: 162, flexShrink: 0, fontSize: 13.5, fontWeight: 600 }}>{k}</span>
            <span style={{ width: 14, flexShrink: 0, fontSize: 17 }}>:</span>
            <Fit text={v} max={18} min={12} lines={1} height={24} style={{ flex: 1, minWidth: 0, color: empty ? MUTED : INK }} />
          </div>
        ))}
      </div>

      <Divider top={1074} w={300} />
    </div>
  );
});

export default CoverPage;
