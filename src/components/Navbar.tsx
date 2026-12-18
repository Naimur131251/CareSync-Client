"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronDown, HeartPulse, LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/src/lib/auth";
import { dashboardPath } from "@/src/lib/types";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import NotificationBell from "./NotificationBell";
import { useLang } from "@/src/lib/i18n";
import { Avatar } from "./ui";
const LINKS = [
  { href: "/", labelKey: "nav.home" }, { href: "/doctors", labelKey: "nav.doctors" },
  { href: "/clinics", labelKey: "nav.clinics" }, { href: "/#how-it-works", labelKey: "nav.how" },
  { href: "/ai-assistant", labelKey: "nav.ai" },
];
export default function Navbar() {
  const { user, logout } = useAuth(); const { t } = useLang(); const pathname = usePathname(); const router = useRouter();
  const [open, setOpen] = useState(false); const [drop, setDrop] = useState(false); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { setOpen(false); setDrop(false); }, [pathname]);
  useEffect(() => { const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setDrop(false); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, []);
  const doLogout = () => { logout(); toast.success(t("nav.loggedOut")); router.push("/"); };
  const active = (href: string) => href === "/" ? pathname === "/" : href.startsWith("/#") ? false : pathname.startsWith(href);
  return <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/85">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
      <Link href="/" className="flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-600/25"><HeartPulse className="h-6 w-6" /></span>
        <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Sheba<span className="text-teal-600 dark:text-teal-400">Slot</span></span>
      </Link>
      <nav className="hidden items-center gap-1 lg:flex">{LINKS.map((l) => <Link key={l.href} href={l.href} className={`rounded-lg px-3 py-2 text-sm font-medium transition ${active(l.href) ? "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300" : "text-slate-600 hover:text-teal-600 dark:text-slate-300 dark:hover:text-teal-400"}`}>{t(l.labelKey)}</Link>)}</nav>
      <div className="flex items-center gap-2">
        <LanguageToggle />
        {user && <NotificationBell />}
        <ThemeToggle />
        {!user ? <div className="hidden items-center gap-2 sm:flex"><Link href="/login" className="btn-outline px-4!">{t("nav.login")}</Link><Link href="/register" className="btn-primary px-4!">{t("nav.register")}</Link></div>
        : <div className="relative" ref={ref}>
          <button onClick={() => setDrop(!drop)} className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-2.5 transition hover:border-teal-400 dark:border-slate-700">
            <Avatar name={user.name} image={user.image} size="h-8 w-8" />
            <span className="hidden max-w-27.5 truncate text-sm font-semibold text-slate-800 dark:text-slate-100 md:block">{user.name}</span>
            <span className="hidden rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-bold capitalize text-teal-700 dark:bg-teal-900/40 dark:text-teal-300 md:block">{user.role === "operator" ? t("nav.doctor") : t(`nav.${user.role}`)}</span>
            <ChevronDown className="h-4 w-4 text-slate-400" /></button>
          {drop && <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800"><p className="truncate font-bold text-slate-900 dark:text-white">{user.name}</p><p className="truncate text-xs text-slate-500">{user.email}</p></div>
            <Link href={dashboardPath(user.role)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700 dark:text-slate-200 dark:hover:bg-slate-800"><LayoutDashboard className="h-4 w-4" /> {t("nav.dashboard")}</Link>
            <Link href={dashboardPath(user.role)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700 dark:text-slate-200 dark:hover:bg-slate-800"><CalendarDays className="h-4 w-4" /> {user.role === "operator" ? t("nav.scheduleQueue") : user.role === "admin" ? t("nav.appointmentsAudit") : t("nav.myAppointments")}</Link>
            <Link href="/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700 dark:text-slate-200 dark:hover:bg-slate-800"><Settings className="h-4 w-4" /> {t("nav.profile")}</Link>
            <button onClick={doLogout} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"><LogOut className="h-4 w-4" /> {t("nav.logout")}</button>
          </div>}</div>}
        <button onClick={() => setOpen(!open)} aria-label={t("common.menu")} className="rounded-lg border border-slate-200 p-2.5 text-slate-600 dark:border-slate-700 dark:text-slate-300 lg:hidden">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
    </div>
    {open && <div className="border-t border-slate-100 px-4 py-3 dark:border-slate-800 lg:hidden">
      {LINKS.map((l) => <Link key={l.href} href={l.href} className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${active(l.href) ? "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300" : "text-slate-700 dark:text-slate-200"}`}>{t(l.labelKey)}</Link>)}
      {!user && <div className="mt-3 flex gap-2"><Link href="/login" className="btn-outline flex-1">{t("nav.login")}</Link><Link href="/register" className="btn-primary flex-1">{t("nav.register")}</Link></div>}
    </div>}
  </header>;
}
