"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BadgeCheck, Building2, CalendarDays, Clock, CreditCard, GraduationCap, MapPin, ShieldCheck, Star, Video } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState, Skeleton } from "@/src/components/ui";
import { apiGet, apiPost } from "@/src/lib/api";
import { useAuth } from "@/src/lib/auth";
import { formatBDT, formatDate, formatTime } from "@/src/lib/format";
import type { Doctor, Review, Slot } from "@/src/lib/types";
export default function DoctorDetailPage() {
  const { id } = useParams<{ id: string }>(); const router = useRouter(); const { user } = useAuth();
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
    if (!user) { toast.info("Please log in as a patient to book this slot."); router.push("/login"); return; }
    if (user.role !== "patient") { toast.error("Only patient accounts can book appointments. Doctor and admin accounts manage schedules instead."); return; }
    if (!selected) { toast.error("Please select an available slot first."); return; }
    if (!phone.trim()) { toast.error("Phone number is required to book an appointment."); return; }
    if (phone.replace(/\D/g, "").length < 11) { toast.error("Please provide a valid phone number (at least 11 digits)."); return; }
    if (!symptoms.trim()) { toast.error("Please describe your symptoms — this field is required."); return; }
    setBooking(true);
    try {
      const d = await apiPost("/api/appointments", { slotId: selected, symptoms: symptoms.trim(), phone: phone.trim() });
      toast.success("Slot reserved! Taking you to secure payment…");
      if (d.paymentUrl) { if (d.paymentUrl.startsWith("http")) window.location.href = d.paymentUrl; else router.push(d.paymentUrl); }
      else router.push("/dashboard/patient");
    } catch (e: any) {
      if (e.status === 409) { toast.error("Sorry — this slot was just booked by another patient. Please pick another time."); setSelected(""); load(); }
      else toast.error(e.message);
    } finally { setBooking(false); }
  };
  if (loading) return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6"><Skeleton className="h-56 w-full" /><div className="mt-6 grid gap-6 lg:grid-cols-3"><Skeleton className="h-96 lg:col-span-2" /><Skeleton className="h-96" /></div></div>;
  if (error || !doctor) return <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6"><ErrorState message={error || "Doctor not found."} onRetry={load} /></div>;
  return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    <Link href="/doctors" className="text-sm font-semibold text-teal-600 hover:underline dark:text-teal-400">← Back to specialists</Link>
    <div className="card mt-4 overflow-hidden">
      <div className="h-28 bg-linear-to-r from-[#0a1628] via-teal-800 to-emerald-600" />
      <div className="flex flex-col gap-6 px-6 pb-6 sm:px-8 md:flex-row">
        <div className="-mt-16 shrink-0">{doctor.image ? <img src={doctor.image} alt={doctor.name} className="h-36 w-36 rounded-3xl border-4 border-white object-cover object-top shadow-lg dark:border-slate-900" /> : <div className="flex h-36 w-36 items-center justify-center rounded-3xl border-4 border-white bg-teal-100 text-5xl font-extrabold text-teal-600 dark:border-slate-900">{doctor.name[0]}</div>}</div>
        <div className="min-w-0 flex-1 pt-2 md:pt-4">
          <div className="flex flex-wrap items-center gap-2.5"><h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">{doctor.name}</h1>
            {doctor.verified && <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-1 text-xs font-semibold text-white"><BadgeCheck className="h-3.5 w-3.5" /> BMDC Verified</span>}</div>
          <p className="mt-1 text-lg font-medium text-teal-600 dark:text-teal-400">{doctor.specialty || doctor.department}</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /><strong className="text-slate-900 dark:text-white">{Number(doctor.rating || 0).toFixed(1)}</strong> ({doctor.reviewsCount || reviews.length} reviews)</span>
            {doctor.clinic && <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4 text-teal-500" />{doctor.clinic}</span>}
            {(doctor.city || doctor.location) && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-teal-500" />{doctor.location || doctor.city}</span>}
            {doctor.experience && <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-teal-500" />{doctor.experience}{String(doctor.experience).match(/^\d+$/) ? " years experience" : ""}</span>}
          </div>
        </div>
        <div className="shrink-0 rounded-2xl bg-teal-50 p-5 text-center dark:bg-teal-900/20 md:self-center">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Consultation fee</p>
          <p className="text-3xl font-extrabold text-teal-700 dark:text-teal-300">{formatBDT(doctor.fee)}</p>
          <p className="mt-1 text-xs text-slate-500">per appointment</p>
        </div>
      </div>
    </div>

    <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <section className="card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">About {doctor.name}</h2>
          <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">{doctor.about || `${doctor.name} is a ${doctor.department} specialist practising at ${doctor.clinic || "a partner clinic"}${doctor.city ? `, ${doctor.city}` : ""}, offering both in-clinic and video consultations through CareSync.`}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {doctor.qualifications && <div className="flex gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><GraduationCap className="h-6 w-6 shrink-0 text-teal-600" /><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Qualifications</p><p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">{doctor.qualifications}</p></div></div>}
            {doctor.bmdc && <div className="flex gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><ShieldCheck className="h-6 w-6 shrink-0 text-teal-600" /><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">BMDC Registration</p><p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">{doctor.bmdc}</p></div></div>}
            <div className="flex gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><Building2 className="h-6 w-6 shrink-0 text-teal-600" /><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Chamber</p><p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">{doctor.clinic || "—"}{doctor.city ? `, ${doctor.city}` : ""}</p></div></div>
            <div className="flex gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><Video className="h-6 w-6 shrink-0 text-teal-600" /><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Consultation modes</p><p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">In-clinic & video call</p></div></div>
          </div>
        </section>
        <section className="card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Patient reviews</h2>
          {reviews.length ? <div className="mt-5 space-y-5">{reviews.map((r, i) => <div key={r.id || i} className="border-b border-slate-100 pb-5 last:border-0 last:pb-0 dark:border-slate-800">
            <div className="flex items-center justify-between gap-3"><p className="font-semibold text-slate-900 dark:text-white">{r.patientName || r.name || "CareSync patient"}</p>
            <span className="flex gap-0.5">{Array.from({ length: 5 }).map((_, j) => <Star key={j} className={`h-4 w-4 ${j < (r.rating || 5) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />)}</span></div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{r.text || r.comment}</p>
            {r.createdAt && <p className="mt-1 text-xs text-slate-400">{formatDate(r.createdAt)}</p>}</div>)}</div>
          : <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No written reviews yet. Completed consultations can be reviewed from the patient dashboard.</p>}
        </section>
      </div>

      <aside className="card p-6 lg:sticky lg:top-24">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><CalendarDays className="h-5 w-5 text-teal-600" /> Available slots</h2>
        {grouped.length ? <div className="mt-4 max-h-80 space-y-5 overflow-y-auto pr-1">
          {grouped.map(([date, daySlots]) => <div key={date}>
            <p className="mb-2 text-sm font-bold text-slate-800 dark:text-slate-100">{formatDate(date)}</p>
            <div className="grid grid-cols-2 gap-2">{daySlots.map(s => {
              const taken = s.status && s.status.toLowerCase() !== "available" && s.status.toLowerCase() !== "open";
              return <button key={s.id} disabled={!!taken} onClick={() => setSelected(s.id)}
                className={`rounded-xl border px-2 py-2.5 text-left text-xs transition ${selected === s.id ? "border-teal-600 bg-teal-600 text-white shadow-md" : taken ? "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through dark:border-slate-800 dark:bg-slate-800/50" : "border-slate-200 hover:border-teal-400 hover:bg-teal-50 dark:border-slate-700 dark:hover:bg-teal-900/20"}`}>
                <span className="block font-bold">{formatTime(s.startTime)} – {formatTime(s.endTime)}</span>
                <span className="mt-0.5 block capitalize opacity-80">{s.mode} · {formatBDT(s.fee)}</span></button>;
            })}</div></div>)}
        </div> : <div className="mt-4"><EmptyState title="No open slots right now" sub="This doctor has not published upcoming slots yet. Please check back soon or browse other specialists." /></div>}
        <label className="label mt-5" htmlFor="phone">Phone number <span className="text-rose-500">*</span></label>
        <input id="phone" type="tel" required value={phone} onChange={e => setPhone(e.target.value)} placeholder="01XXXXXXXXX" className="input" autoComplete="tel" />
        <label className="label mt-4" htmlFor="symptoms">Describe your symptoms <span className="text-rose-500">*</span></label>
        <textarea id="symptoms" required value={symptoms} onChange={e => setSymptoms(e.target.value)} rows={3} placeholder="e.g. Chest discomfort while climbing stairs for the last 2 weeks…" className="input resize-none" />
        {selectedSlot && <div className="mt-4 rounded-xl bg-teal-50 p-3.5 text-sm dark:bg-teal-900/20">
          <p className="font-semibold text-teal-800 dark:text-teal-200">{formatDate(selectedSlot.date)} · {formatTime(selectedSlot.startTime)} – {formatTime(selectedSlot.endTime)}</p>
          <p className="mt-0.5 capitalize text-teal-700 dark:text-teal-300">{selectedSlot.mode} consultation · {formatBDT(selectedSlot.fee)}</p></div>}
        <button onClick={book} disabled={booking} className="btn-primary mt-5 w-full py-3!"><CreditCard className="h-5 w-5" /> {booking ? "Reserving your slot…" : "Book & Pay"}</button>
        <p className="mt-3 text-center text-xs leading-relaxed text-slate-400">Secure payment via SSLCommerz — bKash, Nagad, cards & net banking. Your slot is confirmed as soon as payment succeeds.</p>
      </aside>
    </div>
  </div>;
}
