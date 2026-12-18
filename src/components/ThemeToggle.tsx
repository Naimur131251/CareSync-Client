"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useLang } from "@/src/lib/i18n";
export default function ThemeToggle() {
  const { t } = useLang();
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  const toggle = () => { const next = !dark; setDark(next); document.documentElement.classList.toggle("dark", next); localStorage.setItem("caresync-theme", next ? "dark" : "light"); };
  return <button onClick={toggle} aria-label={t("common.theme")} className="rounded-full border border-slate-200 p-2.5 text-slate-600 transition hover:border-teal-400 hover:text-teal-600 dark:border-slate-700 dark:text-slate-300">{dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>;
}
