"use client";
import { Languages } from "lucide-react";
import { useLang } from "@/src/lib/i18n";
export default function LanguageToggle() {
  const { lang, toggle } = useLang();
  return <button onClick={toggle} aria-label="Switch language / ভাষা বদলান" title="English / বাংলা"
    className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-sm font-semibold text-slate-600 transition hover:border-teal-400 hover:text-teal-600 dark:border-slate-700 dark:text-slate-300 dark:hover:text-teal-400">
    <Languages className="h-4 w-4" />{lang === "en" ? "বাংলা" : "EN"}
  </button>;
}
