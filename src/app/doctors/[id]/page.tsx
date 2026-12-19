"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BadgeCheck, Building2, CalendarDays, Clock, CreditCard, GraduationCap, MapPin, ShieldCheck, Star, Video } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState, Skeleton } from "@/src/components/ui";
import DoctorAvatar, { deptGradient } from "@/src/components/DoctorAvatar";
import { PageEnter, Reveal } from "@/src/components/Animate";
import { apiGet, apiPost } from "@/src/lib/api";
import { useAuth } from "@/src/lib/auth";
import { useLang } from "@/src/lib/i18n";
import { formatBDT, formatDate, formatTime } from "@/src/lib/format";
import type { Doctor, Review, Slot } from "@/src/lib/types";
export default function DoctorDetailPage() {
  const { id } = useParams<{ id: string }>(); const router = useRouter(); const { user } = useAuth(); const { t } = useLang();
  const modeLabel = (m?: string) => m === "Online" || m === "video" ? t("mode.video") : m === "In-Person" || m === "in-clinic" ? t("mode.inClinic") : m;
  const [doctor, setDoctor] = useState<Doctor | null>(null); const [slots, setSlots] = useState<Slot[]>([]); const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [selected, setSelected] = useState<string>(""); const [symptoms, setSymptoms] = useState(""); const [phone, setPhone] = useState(""); const [booking, setBooking] = useState(false);
  useEffect(() => { if (user?.phone) setPhone(p => p || user.phone || ""); }, [user]);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const d = await apiGet(`/api/doctors/${id}`); setDoctor(d.doctor); setSlots(d.slots || []); setReviews(d.reviews || []); }
    catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);
  const grouped = useMemo(() => { const m = new Map<string, Slot[]>(); slots.forEach(s => { const k = s.date; m.set(k, [...(m.get(k) || []), s]); }); return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])); }, [slots]);
  const selectedSlot = slots.find(s => s.id === selected);
  const book = async () => {
    if (!user) { toast.info(t("doctor.loginToBook")); router.push("/login"); return; }
    if (user.role !== "patient") { toast.error(t("doctor.onlyPatientsBook")); return; }
    if (!selected) { toast.error(t("doctor.selectSlot")); return; }
    if (!phone.trim()) { toast.error(t("doctor.phoneRequired")); return; }
    if (phone.replace(/\D/g, "").length < 11) { toast.error(t("doctor.phoneValid")); return; }
    if (!symptoms.trim()) { toast.error(t("doctor.symptomsRequired")); return; }
    setBooking(true);
    try {
      const d = await apiPost("/api/appointments", { slotId: selected, symptoms: symptoms.trim(), phone: phone.trim() });
      toast.success(t("doctor.reserved"));
      if (d.paymentUrl) { if (d.paymentUrl.startsWith("http")) window.location.href = d.paymentUrl; else router.push(d.paymentUrl); }
      else router.push("/dashboard/patient");
    } catch (e: any) {
      if (e.status === 409) { toast.error(t("doctor.slotTaken")); setSelected(""); load(); }
      else toast.error(e.message);
    } finally { setBooking(false); }
  };
  if (loading) return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6"><Skeleton className="h-56 w-full" /><div className="mt-6 grid gap-6 lg:grid-cols-3"><Skeleton className="h-96 lg:col-span-2" /><Skeleton className="h-96" /></div></div>;
  if (error || !doctor) return <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6"><ErrorState message={error || t("doctor.notFound")} onRetry={load} /></div>;
  return <PageEnter className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    <Link href="/doctors" className="text-sm font-semibold text-teal-600 hover:underline dark:text-teal-400">{t("doctor.back")}</Link>
    <div className="card mt-4 overflow-hidden">
      <div className={`relative h-28 overflow-hidden bg-linear-to-r ${deptGradient(doctor.department, doctor.name)}`}><span aria-hidden className="absolute -right-8 -top-12 h-40 w-40 rounded-full bg-white/15" /><span aria-hidden className="absolute left-1/3 top-10 h-3 w-3 rounded-full bg-white/40" /></div>
      <div className="flex flex-col gap-6 px-6 pb-6 sm:px-8 md:flex-row">
        <div className="relative -mt-16 shrink-0"><DoctorAvatar name={doctor.name} department={doctor.department} image={doctor.image} rounded="rounded-3xl" className="h-36 w-36 border-4 border-white text-5xl shadow-lg dark:border-slate-900" /></div>
        <div className="min-w-0 flex-1 pt-2 md:pt-4">
          <div className="flex flex-wrap items-center gap-2.5"><h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">{doctor.name}</h1>
            {doctor.verified && <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-1 text-xs font-semibold text-white"><BadgeCheck className="h-3.5 w-3.5" /> {t("doctor.bmdcVerified")}</span>}</div>
          <p className="mt-1 text-lg font-medium text-teal-600 dark:text-teal-400">{doctor.specialty || doctor.department}</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /><strong className="text-slate-900 dark:text-white">{Number(doctor.avgRating ?? doctor.rating ?? 0).toFixed(1)}</strong> ({doctor.reviewCount ?? doctor.reviewsCount ?? reviews.length} {t("common.reviews")})</span>
            {doctor.clinic && <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4 text-teal-500" />{doctor.clinic}</span>}
            {(doctor.city || doctor.location) && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-teal-500" />{doctor.location || doctor.city}</span>}
            {doctor.experience && <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-teal-500" />{doctor.experience}{String(doctor.experience).match(/^\d+$/) ? ` ${t("common.yearsExperience")}` : ""}</span>}
          </div>
        </div>
        <div className="shrink-0 rounded-2xl bg-teal-50 p-5 text-center dark:bg-teal-900/20 md:self-center">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t("common.fee")}</p>
          <p className="text-3xl font-extrabold text-teal-700 dark:text-teal-300">{formatBDT(doctor.fee)}</p>
          <p className="mt-1 text-xs text-slate-500">{t("doctor.perAppointment")}</p>
        </div>
      </div>
    </div>

    <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Reveal><section className="card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t("doctor.about").replace("{name}", doctor.name)}</h2>
          <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">{doctor.about || t("doctor.aboutFallback").replace("{name}", doctor.name).replace("{department}", doctor.department || "").replace("{clinic}", doctor.clinic || t("doctor.partnerClinic")).replace("{cityPart}", doctor.city ? `, ${doctor.city}` : "")}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {doctor.qualifications && <div className="flex gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><GraduationCap className="h-6 w-6 shrink-0 text-teal-600" /><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t("common.qualifications")}</p><p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">{doctor.qualifications}</p></div></div>}
            {doctor.bmdc && <div className="flex gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><ShieldCheck className="h-6 w-6 shrink-0 text-teal-600" /><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t("doctor.bmdcReg")}</p><p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">{doctor.bmdc}</p></div></div>}
            <div className="flex gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><Building2 className="h-6 w-6 shrink-0 text-teal-600" /><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t("doctor.chamber")}</p><p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">{doctor.clinic || "—"}{doctor.city ? `, ${doctor.city}` : ""}</p></div></div>
            <div className="flex gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><Video className="h-6 w-6 shrink-0 text-teal-600" /><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t("doctor.modes")}</p><p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">{t("doctor.modesValue")}</p></div></div>
          </div>
        </section></Reveal>
        <Reveal><section className="card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t("doctor.reviewsTitle")}</h2>
          {reviews.length ? <div className="mt-5 space-y-5">{reviews.map((r, i) => <div key={r.id || i} className="border-b border-slate-100 pb-5 last:border-0 last:pb-0 dark:border-slate-800">
            <div className="flex items-center justify-between gap-3"><p className="font-semibold text-slate-900 dark:text-white">{r.patientName || r.name || t("doctor.patientFallback")}</p>
            <span className="flex gap-0.5">{Array.from({ length: 5 }).map((_, j) => <Star key={j} className={`h-4 w-4 ${j < (r.rating || 5) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />)}</span></div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{r.text || r.comment}</p>
            {r.createdAt && <p className="mt-1 text-xs text-slate-400">{formatDate(r.createdAt)}</p>}</div>)}</div>
          : <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{t("doctor.noReviews")}</p>}
        </section></Reveal>
      </div>

      <Reveal className="lg:sticky lg:top-24"><aside className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><CalendarDays className="h-5 w-5 text-teal-600" /> {t("doctor.slotsTitle")}</h2>
        {grouped.length ? <div className="mt-4 max-h-80 space-y-5 overflow-y-auto pr-1">
          {grouped.map(([date, daySlots]) => <div key={date}>
            <p className="mb-2 text-sm font-bold text-slate-800 dark:text-slate-100">{formatDate(date)}</p>
            <div className="grid grid-cols-2 gap-2">{daySlots.map(s => {
              const taken = s.status && s.status.toLowerCase() !== "available" && s.status.toLowerCase() !== "open";
              return <button key={s.id} disabled={!!taken} onClick={() => setSelected(s.id)}
                className={`rounded-xl border px-2 py-2.5 text-left text-xs transition ${selected === s.id ? "border-teal-600 bg-teal-600 text-white shadow-md" : taken ? "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through dark:border-slate-800 dark:bg-slate-800/50" : "border-slate-200 hover:border-teal-400 hover:bg-teal-50 dark:border-slate-700 dark:hover:bg-teal-900/20"}`}>
                <span className="block font-bold">{formatTime(s.startTime)} – {formatTime(s.endTime)}</span>
                <span className="mt-0.5 block capitalize opacity-80">{modeLabel(s.mode)} · {formatBDT(s.fee)}</span></button>;
            })}</div></div>)}
        </div> : <div className="mt-4"><EmptyState title={t("doctor.noSlotsTitle")} sub={t("doctor.noSlotsSub")} /></div>}
        <label className="label mt-5" htmlFor="phone">{t("common.phone")} <span className="text-rose-500">*</span></label>
        <input id="phone" type="tel" required value={phone} onChange={e => setPhone(e.target.value)} placeholder="01XXXXXXXXX" className="input" autoComplete="tel" />
        <label className="label mt-4" htmlFor="symptoms">{t("doctor.symptomsLabel")} <span className="text-rose-500">*</span></label>
        <textarea id="symptoms" required value={symptoms} onChange={e => setSymptoms(e.target.value)} rows={3} placeholder={t("doctor.symptomsPlaceholder")} className="input resize-none" />
        {selectedSlot && <div className="mt-4 rounded-xl bg-teal-50 p-3.5 text-sm dark:bg-teal-900/20">
          <p className="font-semibold text-teal-800 dark:text-teal-200">{formatDate(selectedSlot.date)} · {formatTime(selectedSlot.startTime)} – {formatTime(selectedSlot.endTime)}</p>
          <p className="mt-0.5 capitalize text-teal-700 dark:text-teal-300">{t("doctor.modeConsultation").replace("{mode}", modeLabel(selectedSlot.mode) || "")} · {formatBDT(selectedSlot.fee)}</p></div>}
        <button onClick={book} disabled={booking} className="btn-primary mt-5 w-full py-3!"><CreditCard className="h-5 w-5" /> {booking ? t("doctor.reserving") : t("doctor.bookPay")}</button>
        <p className="mt-3 text-center text-xs leading-relaxed text-slate-400">{t("doctor.paymentNote")}</p>
      </aside></Reveal>
    </div>
  </PageEnter>;
}
