"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { HeartPulse, LayoutDashboard, LogOut, Settings, Home } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/src/lib/auth";
import { dashboardPath, Role } from "@/src/lib/types";
import { Avatar, Skeleton } from "./ui";
import { useLang } from "@/src/lib/i18n";
export default function DashboardShell({ role, title, sub, children }: { role: Role; title: string; sub?: string; children: ReactNode }) {
  const { user, loading, logout } = useAuth(); const router = useRouter(); const { t } = useLang();
  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/login"); return; }
    if (user.role !== role) { toast.error(t("shell.wrongRole")); router.replace(dashboardPath(user.role)); }
  }, [user, loading, role, router]);
  if (loading || !user || user.role !== role) return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6"><Skeleton className="h-10 w-72" /><div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}</div><Skeleton className="mt-6 h-96 w-full" /></div>;
  const label = role === "operator" ? t("nav.doctor") : role === "patient" ? t("nav.patient") : t("nav.admin");
  return <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
    <div className="flex flex-col gap-6 lg:flex-row">
      <aside className="card h-fit shrink-0 p-5 lg:sticky lg:top-24 lg:w-64">
        <div className="flex items-center gap-3"><Avatar name={user.name} image={user.image} size="h-12 w-12" /><div className="min-w-0"><p className="truncate font-bold text-slate-900 dark:text-white">{user.name}</p><span className="rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-bold capitalize text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">{label}</span></div></div>
        <nav className="mt-6 space-y-1 text-sm">
          <Link href={dashboardPath(role)} className="flex items-center gap-2.5 rounded-xl bg-teal-50 px-3.5 py-2.5 font-semibold text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"><LayoutDashboard className="h-4 w-4" /> {title}</Link>
          <Link href="/profile" className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-teal-600 dark:text-slate-300 dark:hover:bg-slate-800"><Settings className="h-4 w-4" /> {t("nav.profile")}</Link>
          <Link href="/doctors" className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-teal-600 dark:text-slate-300 dark:hover:bg-slate-800"><HeartPulse className="h-4 w-4" /> {t("nav.doctors")}</Link>
          <Link href="/" className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-teal-600 dark:text-slate-300 dark:hover:bg-slate-800"><Home className="h-4 w-4" /> {t("shell.backHome")}</Link>
          <button onClick={() => { logout(); toast.success(t("nav.loggedOut")); router.push("/"); }} className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"><LogOut className="h-4 w-4" /> {t("nav.logout")}</button>
        </nav>
      </aside>
      <section className="min-w-0 flex-1">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{title}</h1>
        {sub && <p className="mt-1.5 text-slate-600 dark:text-slate-400">{sub}</p>}
        <div className="mt-7">{children}</div>
      </section>
    </div>
  </div>;
}
export function StatCard({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return <div className="card p-5"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300">{icon}</span></div><p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">{value}</p></div>;
}
export function BarChart({ data }: { data: { label: string; count: number; revenue?: number }[] }) {
  const { t } = useLang();
  const max = Math.max(1, ...data.map(d => d.count));
  if (!data.length) return <p className="py-8 text-center text-sm text-slate-500">{t("shell.noMonthly")}</p>;
  return <div className="flex h-52 items-end gap-2 sm:gap-3">{data.map((d, i) => <div key={i} className="flex flex-1 flex-col items-center gap-2" title={`${d.label}: ${d.count} ${t("shell.appointmentsWord")}${d.revenue != null ? `, ৳${d.revenue.toLocaleString()}` : ""}`}>
    <span className="text-xs font-bold text-teal-600 dark:text-teal-400">{d.count}</span>
    <div className="w-full max-w-12 rounded-t-lg bg-linear-to-t from-teal-600 to-emerald-400 transition-all" style={{ height: `${Math.max(4, (d.count / max) * 150)}px` }} />
    <span className="text-[11px] text-slate-500">{d.label}</span></div>)}</div>;
}
