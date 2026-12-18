"use client";
import { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, RefreshCw, X, HeartPulse, Brain, Baby, Bone, Eye, Ear, Activity, Stethoscope, Pill, Syringe, Microscope, Heart, ShieldPlus, Sparkles } from "lucide-react";
import { useLang } from "@/src/lib/i18n";
export function Skeleton({ className = "" }: { className?: string }) { return <div className={`animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800 ${className}`} />; }
export function CardSkeleton() { return <div className="card p-5 space-y-3"><Skeleton className="h-40 w-full" /><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-10 w-full" /></div>; }
export function SectionHeading({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub?: string }) {
  return <div className="mx-auto mb-10 max-w-2xl text-center">{eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">{eyebrow}</p>}<h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{title}</h2>{sub && <p className="mt-3 text-slate-600 dark:text-slate-400">{sub}</p>}</div>;
}
export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const { t } = useLang();
  return <div className="card mx-auto max-w-lg p-8 text-center"><AlertTriangle className="mx-auto mb-3 h-10 w-10 text-amber-500" /><h3 className="font-bold text-slate-900 dark:text-white">{t("ui.somethingWrong")}</h3><p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{message || t("ui.loadFailed")}</p>{onRetry && <button onClick={onRetry} className="btn-primary mt-5"><RefreshCw className="h-4 w-4" /> {t("ui.retry")}</button>}</div>;
}
export function EmptyState({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return <div className="card p-10 text-center"><Stethoscope className="mx-auto mb-3 h-10 w-10 text-teal-500" /><h3 className="font-bold text-slate-900 dark:text-white">{title}</h3>{sub && <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">{sub}</p>}{children && <div className="mt-5">{children}</div>}</div>;
}
const STATUS_KEYS: Record<string, string> = { pending: "status.pending", confirmed: "status.confirmed", completed: "status.completed", "in-progress": "status.inProgress", "in progress": "status.inProgress", cancelled: "status.cancelled", canceled: "status.canceled", paid: "status.paid", unpaid: "status.unpaid", approved: "status.approved", rejected: "status.rejected", suspended: "status.suspended", available: "status.available", open: "status.open", success: "status.success", failed: "status.failed", fail: "status.fail", booked: "status.booked", refunded: "status.refunded" };
export function StatusBadge({ status }: { status?: string }) {
  const { t, lang } = useLang();
  const s = (status || "").toLowerCase();
  const cls = s.includes("confirm") || s.includes("paid") || s.includes("approved") || s.includes("success") ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
    : s.includes("complete") ? "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300"
    : s.includes("progress") ? "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300"
    : s.includes("cancel") || s.includes("fail") || s.includes("reject") || s.includes("suspend") ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
    : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
  const known = STATUS_KEYS[s.trim()];
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${cls}`}>{lang === "bn" ? (known ? t(known) : status || t("status.pending")) : status || "Pending"}</span>;
}
const ICONS: Record<string, any> = { HeartPulse, Brain, Baby, Bone, Eye, Ear, Activity, Stethoscope, Pill, Syringe, Microscope, Heart, ShieldPlus, Sparkles, cardiology: HeartPulse, neurology: Brain, pediatrics: Baby, orthopedics: Bone, ophthalmology: Eye, ent: Ear };
export function DeptIcon({ name, className = "h-7 w-7" }: { name?: string; className?: string }) {
  const key = name || ""; const Icon = ICONS[key] || ICONS[key.toLowerCase()] || Stethoscope;
  return <Icon className={className} />;
}

// Shared colorful department card (home + clinics page use the same design).
export const DEPT_STYLE: Record<string, { chip: string; card: string; pill: string; glow: string; arrow: string }> = {
  Cardiology: { chip: "from-rose-500 to-red-600 shadow-rose-600/30", card: "from-rose-50 via-white to-white hover:border-rose-300 dark:from-rose-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-rose-500/50", pill: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300", glow: "bg-rose-400/25", arrow: "bg-rose-500 group-hover:bg-rose-600" },
  Neurology: { chip: "from-violet-500 to-purple-700 shadow-violet-600/30", card: "from-violet-50 via-white to-white hover:border-violet-300 dark:from-violet-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-violet-500/50", pill: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300", glow: "bg-violet-400/25", arrow: "bg-violet-500 group-hover:bg-violet-600" },
  Pediatrics: { chip: "from-amber-400 to-orange-500 shadow-orange-500/30", card: "from-amber-50 via-white to-white hover:border-amber-300 dark:from-amber-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-amber-500/50", pill: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300", glow: "bg-amber-400/25", arrow: "bg-amber-500 group-hover:bg-amber-600" },
  Dermatology: { chip: "from-pink-500 to-rose-500 shadow-pink-600/30", card: "from-pink-50 via-white to-white hover:border-pink-300 dark:from-pink-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-pink-500/50", pill: "bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300", glow: "bg-pink-400/25", arrow: "bg-pink-500 group-hover:bg-pink-600" },
  Orthopedics: { chip: "from-sky-500 to-blue-600 shadow-sky-600/30", card: "from-sky-50 via-white to-white hover:border-sky-300 dark:from-sky-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-sky-500/50", pill: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300", glow: "bg-sky-400/25", arrow: "bg-sky-500 group-hover:bg-sky-600" },
  "General Medicine": { chip: "from-teal-500 to-emerald-600 shadow-teal-600/30", card: "from-teal-50 via-white to-white hover:border-teal-300 dark:from-teal-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-teal-500/50", pill: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300", glow: "bg-teal-400/25", arrow: "bg-teal-500 group-hover:bg-teal-600" },
  Ophthalmology: { chip: "from-cyan-500 to-sky-600 shadow-cyan-600/30", card: "from-cyan-50 via-white to-white hover:border-cyan-300 dark:from-cyan-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-cyan-500/50", pill: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300", glow: "bg-cyan-400/25", arrow: "bg-cyan-500 group-hover:bg-cyan-600" },
  Dentistry: { chip: "from-indigo-500 to-blue-700 shadow-indigo-600/30", card: "from-indigo-50 via-white to-white hover:border-indigo-300 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-indigo-500/50", pill: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300", glow: "bg-indigo-400/25", arrow: "bg-indigo-500 group-hover:bg-indigo-600" },
  Gastroenterology: { chip: "from-emerald-500 to-green-600 shadow-emerald-600/30", card: "from-emerald-50 via-white to-white hover:border-emerald-300 dark:from-emerald-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-emerald-500/50", pill: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300", glow: "bg-emerald-400/25", arrow: "bg-emerald-500 group-hover:bg-emerald-600" },
  Gynecology: { chip: "from-fuchsia-500 to-purple-600 shadow-fuchsia-600/30", card: "from-fuchsia-50 via-white to-white hover:border-fuchsia-300 dark:from-fuchsia-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-fuchsia-500/50", pill: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300", glow: "bg-fuchsia-400/25", arrow: "bg-fuchsia-500 group-hover:bg-fuchsia-600" },
};
export function DeptCard({ dept }: { dept: { name: string; icon?: string; description?: string; doctorCount?: number } }) {
  const { t } = useLang();
  const st = DEPT_STYLE[dept.name] || DEPT_STYLE["General Medicine"];
  return <Link href={`/doctors?department=${encodeURIComponent(dept.name)}`} className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-b p-3.5 sm:rounded-3xl sm:p-5 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-800 ${st.card}`}>
    <span className={`absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl transition duration-300 group-hover:scale-150 ${st.glow}`} />
    <span className="absolute -bottom-4 -right-3 rotate-12 text-slate-900/5 transition duration-300 group-hover:rotate-6 group-hover:scale-110 dark:text-white/5"><DeptIcon name={dept.icon || dept.name} className="h-16 w-16 sm:h-24 sm:w-24" /></span>
    <span className={`relative flex h-11 w-11 items-center justify-center rounded-xl sm:h-16 sm:w-16 sm:rounded-2xl bg-linear-to-br text-white shadow-lg transition duration-300 group-hover:-rotate-6 group-hover:scale-110 ${st.chip}`}><DeptIcon name={dept.icon || dept.name} className="h-6 w-6 sm:h-8 sm:w-8" /></span>
    <h3 className="relative mt-2.5 wrap-break-word text-sm font-extrabold leading-snug sm:mt-4 sm:text-lg text-slate-900 dark:text-white">{dept.name}</h3>
    {dept.description && <p className="relative mt-1 line-clamp-2 text-xs leading-relaxed sm:mt-1.5 sm:line-clamp-3 sm:text-sm text-slate-500 dark:text-slate-400">{dept.description}</p>}
    <span className="relative mt-auto flex items-center justify-between gap-1.5 pt-3 sm:pt-5">
      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold sm:px-3 sm:py-1 sm:text-xs ${st.pill}`}>{dept.doctorCount ?? 0} {t("common.specialists")}</span>
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 text-white shadow-md transition duration-300 group-hover:translate-x-1 ${st.arrow}`}><ArrowRight className="h-4.5 w-4.5" /></span>
    </span>
  </Link>;
}

export function ConfirmDialog({ open, title, message, confirmLabel, danger, busy, onCancel, onConfirm }: { open: boolean; title: string; message: string; confirmLabel?: string; danger?: boolean; busy?: boolean; onCancel: () => void; onConfirm: () => void }) {
  const { t } = useLang();
  if (!open) return null;
  return <div className="fixed inset-0 z-90 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4"><h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3><button onClick={onCancel} aria-label={t("ui.close")} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button></div>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{message}</p>
      <div className="mt-6 flex justify-end gap-3"><button onClick={onCancel} className="btn-outline">{t("ui.keepIt")}</button>
      <button onClick={onConfirm} disabled={busy} className={danger ? "inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60" : "btn-primary"}>{busy ? t("ui.working") : confirmLabel ?? t("ui.yesContinue")}</button></div>
    </div></div>;
}
export function Avatar({ name, image, size = "h-10 w-10" }: { name?: string; image?: string; size?: string }) {
  const { t } = useLang();
  if (image) return <img src={image} alt={name || t("ui.user")} className={`${size} shrink-0 rounded-full object-cover ring-2 ring-teal-500/30`} />;
  const ini = (name || "C").split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
  return <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-linear-to-br from-teal-500 to-emerald-600 text-sm font-bold text-white`}>{ini}</span>;
}
