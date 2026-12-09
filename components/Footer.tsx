"use client";

import { ExternalLink, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import type { FooterData } from "@/lib/admission-data";
import { LogoFull } from "./Logo";
import { useLang } from "./Providers";

export default function Footer({ data }: { data: FooterData }) {
  const { t } = useLang();
  const allPhones = [...data.phones, ...data.mobiles];
  return (
    <footer className="border-t border-slate-200/70 bg-white/50 dark:border-white/5 dark:bg-white/[0.02]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div className="space-y-3">
          <LogoFull width={176} className="h-auto w-44" />
          <p className="text-sm text-slate-600 dark:text-slate-400">{t("footer_note")}</p>
        </div>
        <div>
          <h3 className="mb-3 font-semibold">{t("footer_links")}</h3>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li><Link className="inline-block py-0.5 hover:text-brand" href="/chat">{t("nav_chat")}</Link></li>
            <li><Link className="inline-block py-0.5 hover:text-brand" href="/admission-guide">{t("nav_guide")}</Link></li>
            <li><Link className="inline-block py-0.5 hover:text-brand" href="/tools">{t("nav_tools")}</Link></li>
            <li><Link className="inline-block py-0.5 hover:text-brand" href="/cover-page">{t("nav_cover")}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-semibold">{t("footer_official")}</h3>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li><a className="inline-flex items-center gap-1.5 py-0.5 hover:text-brand" href={data.website} target="_blank" rel="noopener noreferrer">{t("website")} <ExternalLink size={13} /></a></li>
            <li>
              <a className="inline-flex items-center gap-1.5 py-0.5 hover:text-brand" href={data.onlinePortal} target="_blank" rel="noopener noreferrer">{t("portal")} <ExternalLink size={13} /></a>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t("portal_note")}</p>
            </li>
            <li className="flex gap-1.5"><MapPin size={15} className="mt-0.5 shrink-0" /> <span><b>{t("city_campus")}:</b> {data.cityCampus}</span></li>
            <li className="flex gap-1.5"><MapPin size={15} className="mt-0.5 shrink-0" /> <span><b>{t("permanent_campus")}:</b> {data.permanentCampus}</span></li>
            <li className="flex gap-1.5">
              <Phone size={15} className="mt-1 shrink-0" />
              <span className="flex flex-wrap gap-x-2 gap-y-1">
                {allPhones.map((n, i) => (
                  <span key={n}>
                    <a href={`tel:${n.replace(/\s/g, "")}`} className="inline-block py-0.5 hover:text-brand">{n}</a>
                    {i < allPhones.length - 1 ? "," : ""}
                  </span>
                ))}
              </span>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-slate-200/70 py-5 text-center text-xs text-slate-600 dark:border-white/5 dark:text-slate-400">
        © {new Date().getFullYear()} {t("credit")}
      </p>
    </footer>
  );
}
