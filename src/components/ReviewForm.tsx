"use client";
import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { apiPost } from "@/src/lib/api";
import { useLang } from "@/src/lib/i18n";
import type { Appointment } from "@/src/lib/types";

export default function ReviewForm({ appointment, onDone }: { appointment: Appointment; onDone: () => void }) {
  const { t } = useLang();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  if (appointment.myReview) {
    return <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm dark:bg-amber-900/20">
      <p className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
        {t("review.yours")}:
        <span className="flex text-amber-500">{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`h-4 w-4 ${n <= (appointment.myReview?.rating || 0) ? "fill-amber-500" : ""}`} />)}</span>
      </p>
      {appointment.myReview.comment && <p className="mt-1 text-slate-600 dark:text-slate-300">{appointment.myReview.comment}</p>}
    </div>;
  }
  const submit = async () => {
    setBusy(true);
    try {
      await apiPost("/api/reviews", { appointmentId: appointment.id, rating, comment });
      toast.success(t("review.thanks")); onDone();
    } catch (e: any) { toast.error(e.message || t("review.failed")); } finally { setBusy(false); }
  };
  return <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/40 dark:bg-amber-900/10">
    <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{t("review.title")}</p>
    <div className="mt-2 flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} star`} onClick={() => setRating(n)}
        className="rounded-lg p-1 text-amber-500 transition hover:scale-110">
        <Star className={`h-6 w-6 ${n <= rating ? "fill-amber-500" : "text-slate-300 dark:text-slate-600"}`} />
      </button>)}
    </div>
    <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2} maxLength={500}
      placeholder={t("review.placeholder")}
      className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-teal-900/40" />
    <button onClick={submit} disabled={busy} className="btn-primary mt-3 px-4! py-2!">{busy ? t("review.submitting") : t("review.submit")}</button>
  </div>;
}
