"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { BadgeCheck, BarChart3, CalendarCheck, CalendarPlus, Clock, FileBadge, Pencil, Save, ShieldAlert, Download, Star, Trash2, Users, Wallet, XCircle } from "lucide-react";
import { toast } from "sonner";
import DashboardShell, { BarChart, StatCard } from "@/src/components/DashboardShell";
import { PageEnter, Reveal, Stagger, StaggerItem } from "@/src/components/Animate";
import { ConfirmDialog, EmptyState, ErrorState, Skeleton, StatusBadge } from "@/src/components/ui";
import { apiDelete, apiGet, apiPost, apiPut } from "@/src/lib/api";
import { formatBDT, formatDate, formatTime } from "@/src/lib/format";
import type { Appointment, Doctor, Slot } from "@/src/lib/types";
import { useLang, dictionaries } from "@/src/lib/i18n";
import { downloadPrescriptionPdf } from "@/src/lib/prescription";
const NEXT: Record<string, string> = { pending: "Confirmed", confirmed: "In-Progress", "in-progress": "Completed" };
export default function OperatorDashboard() {
  const { t, lang } = useLang();
  const modeLabel = (m?: string) => m === "Online" || m === "video" ? t("mode.video") : m === "In-Person" || m === "in-clinic" ? t("mode.inClinic") : m;
  const statusLabel = (s: string) => lang === "bn" ? t(({ Confirmed: "status.confirmed", "In-Progress": "status.inProgress", Completed: "status.completed" } as Record<string, string>)[s] || s) : s;
  const [analytics, setAnalytics] = useState<any>(null);
  const [slots, setSlots] = useState<Slot[]>([]); const [queue, setQueue] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [form, setForm] = useState({ date: "", startTime: "10:00", endTime: "10:30", fee: "", mode: "Online" });
  const [editing, setEditing] = useState<Slot | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Slot | null>(null); const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, { prescription: string; notes: string }>>({});
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [cred, setCred] = useState({ bmdc: "", department: "", fee: "", clinic: "", city: "", qualifications: "", specialty: "", experience: "", certificateUrl: "" });
  const [credBusy, setCredBusy] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [a, s, q, me] = await Promise.all([apiGet("/api/analytics/operator"), apiGet("/api/slots/my"), apiGet("/api/appointments/queue"), apiGet("/api/auth/me")]);
      setAnalytics(a); setSlots(s.slots || []); setQueue(q.appointments || []);
      if (me.doctor) {
        setDoctor(me.doctor);
        setCred({ bmdc: me.doctor.bmdc || "", department: me.doctor.department || "", fee: String(me.doctor.fee ?? ""), clinic: me.doctor.clinic || "", city: me.doctor.city || "", qualifications: me.doctor.qualifications || "", specialty: me.doctor.specialty || "", experience: String(me.doctor.experience || ""), certificateUrl: me.doctor.certificateUrl || "" });
      }
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const submitSlot = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.date || !form.startTime || !form.endTime || !form.fee) { toast.error(t("operator.fillSlot")); return; }
    if (form.endTime <= form.startTime) { toast.error(t("operator.endAfterStart")); return; }
    setBusy(true);
    const payload = { date: form.date, startTime: form.startTime, endTime: form.endTime, fee: Number(form.fee), mode: form.mode };
    try {
      if (editing) { await apiPut(`/api/slots/${editing.id}`, payload); toast.success(t("operator.slotUpdated")); setEditing(null); }
      else { await apiPost("/api/slots", payload); toast.success(t("operator.slotPublished")); }
      setForm({ date: "", startTime: "10:00", endTime: "10:30", fee: "", mode: "Online" }); load();
    } catch (err: any) {
      if (err.status === 409) toast.error(t("operator.slotOverlap"));
      else toast.error(err.message);
    } finally { setBusy(false); }
  };
  const startEdit = (s: Slot) => { setEditing(s); setForm({ date: String(s.date).slice(0, 10), startTime: s.startTime, endTime: s.endTime, fee: String(s.fee), mode: s.mode }); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const doDelete = async () => {
    if (!deleteTarget) return; setBusy(true);
    try { await apiDelete(`/api/slots/${deleteTarget.id}`); toast.success(t("operator.slotDeleted")); setDeleteTarget(null); load(); }
    catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  };
  const updateAppt = async (appt: Appointment, body: Record<string, unknown>, msg: string) => {
    setBusy(true);
    try { await apiPut(`/api/appointments/${appt.id}/status`, body); toast.success(msg); load(); }
    catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  };
  const setCredField = (k: string, v: string) => setCred(f => ({ ...f, [k]: v }));
  const submitCred = async (e: FormEvent) => {
    e.preventDefault();
    if (!cred.bmdc.trim() || !cred.department || !cred.clinic.trim()) { toast.error(t("operator.credRequired")); return; }
    if (cred.fee === "" || Number(cred.fee) < 0) { toast.error(t("operator.feeValid")); return; }
    setCredBusy(true);
    try {
      const d = await apiPut("/api/operator/credentials", { ...cred, fee: Number(cred.fee) });
      setDoctor(d.doctor); toast.success(t("operator.credUpdated"));
    } catch (err: any) { toast.error(err.message); } finally { setCredBusy(false); }
  };
  const draftFor = (a: Appointment) => drafts[a.id] || { prescription: a.prescription || "", notes: a.notes || "" };
  const setDraft = (a: Appointment, k: "prescription" | "notes", v: string) => setDrafts(d => ({ ...d, [a.id]: { ...draftFor(a), [k]: v } }));
  return <DashboardShell role="operator" title={t("operator.title")} sub={t("operator.sub")}>
    {error ? <ErrorState message={error} onRetry={load} /> : <PageEnter>
    {doctor && (() => {
      const st = (doctor.status || "pending").toLowerCase();
      const banner = st === "approved"
        ? { cls: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-900/20 dark:text-emerald-100", Icon: BadgeCheck, title: doctor.verified ? t("operator.bannerVerifiedTitle") : t("operator.bannerApprovedTitle"), sub: t("operator.bannerApprovedSub") }
        : st === "rejected"
        ? { cls: "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/50 dark:bg-rose-900/20 dark:text-rose-100", Icon: XCircle, title: t("operator.bannerRejectedTitle"), sub: t("operator.bannerRejectedSub") }
        : st === "suspended"
        ? { cls: "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/50 dark:bg-rose-900/20 dark:text-rose-100", Icon: ShieldAlert, title: t("operator.bannerSuspendedTitle"), sub: t("operator.bannerSuspendedSub") }
        : { cls: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-100", Icon: Clock, title: t("operator.bannerPendingTitle"), sub: t("operator.bannerPendingSub") };
      return <Reveal><div className={`mb-6 flex gap-3.5 rounded-2xl border p-5 ${banner.cls}`}>
        <banner.Icon className="mt-0.5 h-6 w-6 shrink-0" />
        <div><p className="font-bold">{banner.title}</p><p className="mt-0.5 text-sm leading-relaxed opacity-90">{banner.sub}</p></div>
      </div></Reveal>;
    })()}
    <Stagger className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StaggerItem className="h-full *:h-full"><StatCard label={t("operator.statTotalAppts")} value={loading ? "…" : String(analytics?.totalAppointments ?? 0)} icon={<Users className="h-5 w-5" />} /></StaggerItem>
      <StaggerItem className="h-full *:h-full"><StatCard label={t("operator.statRevenue")} value={loading ? "…" : formatBDT(analytics?.revenue)} icon={<Wallet className="h-5 w-5" />} /></StaggerItem>
      <StaggerItem className="h-full *:h-full"><StatCard label={t("operator.statRating")} value={loading ? "…" : `${Number(analytics?.avgRating || 0).toFixed(1)} / 5`} icon={<Star className="h-5 w-5" />} /></StaggerItem>
      <StaggerItem className="h-full *:h-full"><StatCard label={t("dash.completedConsultations")} value={loading ? "…" : String(analytics?.completedCount ?? 0)} icon={<CalendarCheck className="h-5 w-5" />} /></StaggerItem>
    </Stagger>
    <div className="mt-6 grid items-start gap-6 xl:grid-cols-3">
      <Reveal className="xl:col-span-2"><section className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><BarChart3 className="h-5 w-5 text-teal-600" /> {t("operator.monthlyVolume")}</h2>
        {loading ? <Skeleton className="mt-5 h-52 w-full" /> : <div className="mt-5"><BarChart data={analytics?.monthlyVolume || []} /></div>}
        {!!analytics?.statusBreakdown?.length && <div className="mt-5 flex flex-wrap gap-2">{analytics.statusBreakdown.map((s: any) =>
          <span key={s.status} className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5 text-xs font-medium dark:bg-slate-800"><StatusBadge status={s.status} /> {s.count}</span>)}</div>}
      </section></Reveal>
      <section className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><CalendarPlus className="h-5 w-5 text-teal-600" /> {editing ? t("operator.editSlot") : t("operator.createSlot")}</h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t("operator.slotFormSub")}</p>
        <form onSubmit={submitSlot} className="mt-4 space-y-3.5">
          <div><label className="label" htmlFor="date">{t("common.date")}</label><input id="date" type="date" required value={form.date} onChange={e => set("date", e.target.value)} className="input" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="start">{t("operator.startTime")}</label><input id="start" type="time" required value={form.startTime} onChange={e => set("startTime", e.target.value)} className="input" /></div>
            <div><label className="label" htmlFor="end">{t("operator.endTime")}</label><input id="end" type="time" required value={form.endTime} onChange={e => set("endTime", e.target.value)} className="input" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="fee">{t("operator.feeBdtShort")}</label><input id="fee" type="number" min="0" required value={form.fee} onChange={e => set("fee", e.target.value)} placeholder="1000" className="input" /></div>
            <div><label className="label" htmlFor="mode">{t("operator.modeLabel")}</label>
              <select id="mode" value={form.mode} onChange={e => set("mode", e.target.value)} className="input"><option value="Online">{t("operator.videoCall")}</option><option value="In-Person">{t("operator.inClinic")}</option></select></div>
          </div>
          <div className="flex gap-2.5">
            <button disabled={busy} className="btn-primary flex-1">{busy ? t("common.saving") : editing ? t("operator.updateSlot") : t("operator.publishSlot")}</button>
            {editing && <button type="button" onClick={() => { setEditing(null); setForm({ date: "", startTime: "10:00", endTime: "10:30", fee: "", mode: "Online" }); }} className="btn-outline">{t("common.cancel")}</button>}
          </div>
        </form>
      </section>
    </div>

    <section className="card mt-10 p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><FileBadge className="h-5 w-5 text-teal-600" /> {t("operator.credentialsTitle")}</h2>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{t("operator.credentialsSub")}</p>
      <form onSubmit={submitCred} className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div><label className="label" htmlFor="cred-bmdc">{t("common.bmdcNo")} <span className="text-rose-500">*</span></label><input id="cred-bmdc" required value={cred.bmdc} onChange={e => setCredField("bmdc", e.target.value)} placeholder={t("operator.bmdcPlaceholder")} className="input" /></div>
        <div><label className="label" htmlFor="cred-department">{t("common.department")} <span className="text-rose-500">*</span></label>
          <select id="cred-department" required value={cred.department} onChange={e => setCredField("department", e.target.value)} className="input">
            {["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Gynecology", "Dermatology", "ENT", "Ophthalmology", "General Medicine", "Gastroenterology", "Psychiatry", "Dentistry"].map(d => <option key={d}>{d}</option>)}
          </select></div>
        <div><label className="label" htmlFor="cred-fee">{t("common.feeBdt")}</label><input id="cred-fee" type="number" min="0" required value={cred.fee} onChange={e => setCredField("fee", e.target.value)} placeholder="1000" className="input" /></div>
        <div><label className="label" htmlFor="cred-clinic">{t("common.clinicHospital")} <span className="text-rose-500">*</span></label><input id="cred-clinic" required value={cred.clinic} onChange={e => setCredField("clinic", e.target.value)} placeholder={t("auth.clinicPlaceholder")} className="input" /></div>
        <div><label className="label" htmlFor="cred-city">{t("common.city")}</label>
          <select id="cred-city" value={cred.city} onChange={e => setCredField("city", e.target.value)} className="input">
            {["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal", "Rangpur", "Cumilla", "Narayanganj", "Gazipur"].map(c => <option key={c}>{c}</option>)}
          </select></div>
        <div><label className="label" htmlFor="cred-specialty">{t("operator.specialty")}</label><input id="cred-specialty" value={cred.specialty} onChange={e => setCredField("specialty", e.target.value)} placeholder={t("operator.specialtyPlaceholder")} className="input" /></div>
        <div><label className="label" htmlFor="cred-qualifications">{t("common.qualifications")}</label><input id="cred-qualifications" value={cred.qualifications} onChange={e => setCredField("qualifications", e.target.value)} placeholder={t("auth.qualPlaceholder")} className="input" /></div>
        <div><label className="label" htmlFor="cred-experience">{t("operator.experience")}</label><input id="cred-experience" value={cred.experience} onChange={e => setCredField("experience", e.target.value)} placeholder={t("operator.experiencePlaceholder")} className="input" /></div>
        <div><label className="label" htmlFor="cred-certificate">{t("operator.certificateUrl")}</label><input id="cred-certificate" value={cred.certificateUrl} onChange={e => setCredField("certificateUrl", e.target.value)} placeholder={t("operator.certificatePlaceholder")} className="input" /></div>
        <div className="sm:col-span-2 xl:col-span-3"><button disabled={credBusy} className="btn-primary px-6! py-2!.5"><Save className="h-4 w-4" /> {credBusy ? t("common.saving") : t("operator.saveCredentials")}</button></div>
      </form>
    </section>

    <Reveal><section className="mt-10">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t("operator.manageSlots")}</h2>
      <div className="mt-4">
        {loading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1,2,3].map(i => <Skeleton key={i} className="h-32" />)}</div>
        : slots.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{slots.map(s =>
          <article key={s.id} className="card p-5">
            <div className="flex items-start justify-between gap-3"><div>
              <p className="font-bold text-slate-900 dark:text-white">{formatDate(s.date)}</p>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{formatTime(s.startTime)} – {formatTime(s.endTime)} · <span className="capitalize">{modeLabel(s.mode)}</span></p>
              <p className="mt-1 text-sm font-bold text-teal-600 dark:text-teal-400">{formatBDT(s.fee)}</p>
            </div><StatusBadge status={s.status || "Available"} /></div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => startEdit(s)} className="btn-outline flex-1 px-3! py-2!"><Pencil className="h-4 w-4" /> {t("common.edit")}</button>
              <button onClick={() => setDeleteTarget(s)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-900/20"><Trash2 className="h-4 w-4" /> {t("common.delete")}</button>
            </div>
          </article>)}</div>
        : <EmptyState title={t("operator.noSlotsTitle")} sub={t("operator.noSlotsSub")} />}
      </div>
    </section></Reveal>

    <section className="mt-10">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t("operator.queueTitle")}</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("operator.queueSub")}</p>
      <div className="mt-4 space-y-4">
        {loading ? [1,2].map(i => <Skeleton key={i} className="h-44 w-full" />)
        : queue.length ? queue.map(a => {
          const st = (a.status || "").toLowerCase(); const next = NEXT[st]; const draft = draftFor(a);
          const present = a.attendance === true || String(a.attendance).toLowerCase() === "present" || String(a.attendance).toLowerCase() === "true";
          return <article key={a.id} className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{a.patientName || t("common.patient")}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{a.patientEmail}{a.patientPhone ? ` · ${a.patientPhone}` : ""}</p>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{formatDate(a.date)} · {formatTime(a.startTime)} – {formatTime(a.endTime)} · <span className="capitalize">{modeLabel(a.mode)}</span> · {formatBDT(a.fee)}</p>
                {a.symptoms && <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300"><span className="font-semibold">{t("common.symptoms")}:</span> {a.symptoms}</p>}
              </div>
              <div className="flex flex-col items-end gap-1.5"><StatusBadge status={a.status} />{a.paymentStatus && <StatusBadge status={a.paymentStatus} />}</div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button onClick={() => updateAppt(a, { attendance: !present }, present ? t("operator.markedAbsent") : t("operator.markedPresent"))} disabled={busy}
                className={present ? "btn-primary px-4! py-2!" : "btn-outline px-4! py-2!"}>{present ? t("operator.present") : t("operator.markPresent")}</button>
              {next && <button onClick={() => updateAppt(a, { status: next }, t("operator.movedTo").replace("{status}", statusLabel(next)))} disabled={busy} className="btn-outline px-4! py-2!">{t("operator.advanceTo").replace("{status}", statusLabel(next))}</button>}
              {st === "completed" && <span className="text-sm font-semibold text-teal-600 dark:text-teal-400">{t("operator.consultationCompleted")}</span>}
              {st === "cancelled" && <span className="text-sm font-semibold text-rose-500">{t("operator.cancelledByPatient")}</span>}
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div><label className="label">{t("prescription.title")}</label>
                <textarea value={draft.prescription} onChange={e => setDraft(a, "prescription", e.target.value)} rows={3} placeholder={t("operator.prescriptionPlaceholder")} className="input resize-none" /></div>
              <div><label className="label">{t("operator.clinicalNotes")}</label>
                <textarea value={draft.notes} onChange={e => setDraft(a, "notes", e.target.value)} rows={3} placeholder={t("operator.notesPlaceholder")} className="input resize-none" /></div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button onClick={() => updateAppt(a, { prescription: draft.prescription, notes: draft.notes }, t("operator.prescriptionSaved"))} disabled={busy} className="btn-primary px-5! py-2!.5"><Save className="h-4 w-4" /> {t("operator.savePrescription")}</button>
              {a.prescription && <button onClick={async () => { try { await downloadPrescriptionPdf(a.id, { title: dictionaries.en["prescription.title"], patient: dictionaries.en["prescription.patient"], doctor: dictionaries.en["prescription.doctor"], date: dictionaries.en["prescription.date"], symptoms: dictionaries.en["prescription.symptoms"], medicines: dictionaries.en["prescription.medicines"], notes: dictionaries.en["prescription.notes"], disclaimer: dictionaries.en["prescription.disclaimer"] }); } catch (e: any) { toast.error(e.message || t("prescription.failed")); } }} className="btn-outline px-4! py-2!"><Download className="h-4 w-4" /> {t("prescription.download")}</button>}
            </div>
          </article>;
        }) : <EmptyState title={t("operator.queueEmptyTitle")} sub={t("operator.queueEmptySub")} />}
      </div>
    </section></PageEnter>}
    <ConfirmDialog open={!!deleteTarget} danger busy={busy} title={t("operator.deleteSlotTitle")}
      message={deleteTarget ? t("operator.deleteSlotMessage").replace("{date}", formatDate(deleteTarget.date)).replace("{time}", formatTime(deleteTarget.startTime)) : ""}
      confirmLabel={t("operator.yesDelete")} onCancel={() => setDeleteTarget(null)} onConfirm={doDelete} />
  </DashboardShell>;
}
