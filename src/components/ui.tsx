"use client";
import { ReactNode } from "react";
import { AlertTriangle, RefreshCw, X, HeartPulse, Brain, Baby, Bone, Eye, Ear, Activity, Stethoscope, Pill, Syringe, Microscope, Heart, ShieldPlus, Sparkles } from "lucide-react";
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
export function ConfirmDialog({ open, title, message, confirmLabel, danger, busy, onCancel, onConfirm }: { open: boolean; title: string; message: string; confirmLabel?: string; danger?: boolean; busy?: boolean; onCancel: () => void; onConfirm: () => void }) {
  const { t } = useLang();
  if (!open) return null;
  return <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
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
