"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { BadgeCheck, BarChart3, CalendarCheck, CalendarPlus, Clock, FileBadge, Pencil, Save, ShieldAlert, Star, Trash2, Users, Wallet, XCircle } from "lucide-react";
import { toast } from "sonner";
import DashboardShell, { BarChart, StatCard } from "@/src/components/DashboardShell";
import { ConfirmDialog, EmptyState, ErrorState, Skeleton, StatusBadge } from "@/src/components/ui";
import { apiDelete, apiGet, apiPost, apiPut } from "@/src/lib/api";
import { formatBDT, formatDate, formatTime } from "@/src/lib/format";
import type { Appointment, Doctor, Slot } from "@/src/lib/types";
const NEXT: Record<string, string> = { pending: "Confirmed", confirmed: "In-Progress", "in-progress": "Completed" };
export default function OperatorDashboard() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [slots, setSlots] = useState<Slot[]>([]); const [queue, setQueue] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [form, setForm] = useState({ date: "", startTime: "10:00", endTime: "10:30", fee: "", mode: "video" });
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
    if (!form.date || !form.startTime || !form.endTime || !form.fee) { toast.error("Please fill date, start time, end time and fee."); return; }
    if (form.endTime <= form.startTime) { toast.error("End time must be after start time."); return; }
    setBusy(true);
    const payload = { date: form.date, startTime: form.startTime, endTime: form.endTime, fee: Number(form.fee), mode: form.mode };
    try {
      if (editing) { await apiPut(`/api/slots/${editing.id}`, payload); toast.success("Slot updated."); setEditing(null); }
      else { await apiPost("/api/slots", payload); toast.success("Slot published! Patients can book it now."); }
      setForm({ date: "", startTime: "10:00", endTime: "10:30", fee: "", mode: "video" }); load();
    } catch (err: any) {
      if (err.status === 409) toast.error("This slot overlaps one of your existing slots. Please choose a different time.");
      else toast.error(err.message);
    } finally { setBusy(false); }
  };
  const startEdit = (s: Slot) => { setEditing(s); setForm({ date: String(s.date).slice(0, 10), startTime: s.startTime, endTime: s.endTime, fee: String(s.fee), mode: s.mode }); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const doDelete = async () => {
    if (!deleteTarget) return; setBusy(true);
    try { await apiDelete(`/api/slots/${deleteTarget.id}`); toast.success("Slot deleted."); setDeleteTarget(null); load(); }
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
    if (!cred.bmdc.trim() || !cred.department || !cred.clinic.trim()) { toast.error("BMDC registration number, department and clinic are required."); return; }
    if (cred.fee === "" || Number(cred.fee) < 0) { toast.error("Please enter a valid consultation fee."); return; }
    setCredBusy(true);
    try {
      const d = await apiPut("/api/operator/credentials", { ...cred, fee: Number(cred.fee) });
      setDoctor(d.doctor); toast.success("Credentials updated successfully.");
    } catch (err: any) { toast.error(err.message); } finally { setCredBusy(false); }
  };
  const draftFor = (a: Appointment) => drafts[a.id] || { prescription: a.prescription || "", notes: a.notes || "" };
  const setDraft = (a: Appointment, k: "prescription" | "notes", v: string) => setDrafts(d => ({ ...d, [a.id]: { ...draftFor(a), [k]: v } }));
  return <DashboardShell role="operator" title="Doctor Dashboard" sub="Your analytics, appointment slots and patient queue.">
    {error ? <ErrorState message={error} onRetry={load} /> : <>
    {doctor && (() => {
      const st = (doctor.status || "pending").toLowerCase();
      const banner = st === "approved"
        ? { cls: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-900/20 dark:text-emerald-100", Icon: BadgeCheck, title: doctor.verified ? "Verified doctor — your profile is live" : "Approved — your profile is live", sub: "Patients can find and book you. Keep your credentials below up to date." }
        : st === "rejected"
        ? { cls: "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/50 dark:bg-rose-900/20 dark:text-rose-100", Icon: XCircle, title: "Verification rejected", sub: "Please correct your credentials/documents below and save — your profile will go back to admin for re-verification." }
        : st === "suspended"
        ? { cls: "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/50 dark:bg-rose-900/20 dark:text-rose-100", Icon: ShieldAlert, title: "Account suspended", sub: "Your profile is hidden from patients. Please contact CareSync support." }
        : { cls: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-100", Icon: Clock, title: "Verification pending", sub: "An admin is reviewing your BMDC registration and documents. Your profile becomes bookable once approved — you can update your credentials below meanwhile." };
      return <div className={`mb-6 flex gap-3.5 rounded-2xl border p-5 ${banner.cls}`}>
        <banner.Icon className="mt-0.5 h-6 w-6 shrink-0" />
        <div><p className="font-bold">{banner.title}</p><p className="mt-0.5 text-sm leading-relaxed opacity-90">{banner.sub}</p></div>
      </div>;
    })()}
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total appointments" value={loading ? "…" : String(analytics?.totalAppointments ?? 0)} icon={<Users className="h-5 w-5" />} />
      <StatCard label="Revenue earned" value={loading ? "…" : formatBDT(analytics?.revenue)} icon={<Wallet className="h-5 w-5" />} />
      <StatCard label="Average rating" value={loading ? "…" : `${Number(analytics?.avgRating || 0).toFixed(1)} / 5`} icon={<Star className="h-5 w-5" />} />
      <StatCard label="Completed consultations" value={loading ? "…" : String(analytics?.completedCount ?? 0)} icon={<CalendarCheck className="h-5 w-5" />} />
    </div>
    <div className="mt-6 grid items-start gap-6 xl:grid-cols-3">
      <section className="card p-6 xl:col-span-2">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><BarChart3 className="h-5 w-5 text-teal-600" /> Monthly appointment volume</h2>
        {loading ? <Skeleton className="mt-5 h-52 w-full" /> : <div className="mt-5"><BarChart data={analytics?.monthlyVolume || []} /></div>}
        {!!analytics?.statusBreakdown?.length && <div className="mt-5 flex flex-wrap gap-2">{analytics.statusBreakdown.map((s: any) =>
          <span key={s.status} className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5 text-xs font-medium dark:bg-slate-800"><StatusBadge status={s.status} /> {s.count}</span>)}</div>}
      </section>
      <section className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><CalendarPlus className="h-5 w-5 text-teal-600" /> {editing ? "Edit slot" : "Create a slot"}</h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">Doctor and clinic are taken automatically from your verified profile — just set the time, fee and mode.</p>
        <form onSubmit={submitSlot} className="mt-4 space-y-3.5">
          <div><label className="label" htmlFor="date">Date</label><input id="date" type="date" required value={form.date} onChange={e => set("date", e.target.value)} className="input" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="start">Start time</label><input id="start" type="time" required value={form.startTime} onChange={e => set("startTime", e.target.value)} className="input" /></div>
            <div><label className="label" htmlFor="end">End time</label><input id="end" type="time" required value={form.endTime} onChange={e => set("endTime", e.target.value)} className="input" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="fee">Fee (BDT)</label><input id="fee" type="number" min="0" required value={form.fee} onChange={e => set("fee", e.target.value)} placeholder="1000" className="input" /></div>
            <div><label className="label" htmlFor="mode">Mode</label>
              <select id="mode" value={form.mode} onChange={e => set("mode", e.target.value)} className="input"><option value="video">Video call</option><option value="in-clinic">In-clinic</option></select></div>
          </div>
          <div className="flex gap-2.5">
            <button disabled={busy} className="btn-primary flex-1">{busy ? "Saving…" : editing ? "Update Slot" : "Publish Slot"}</button>
            {editing && <button type="button" onClick={() => { setEditing(null); setForm({ date: "", startTime: "10:00", endTime: "10:30", fee: "", mode: "video" }); }} className="btn-outline">Cancel</button>}
          </div>
        </form>
      </section>
    </div>

    <section className="card mt-10 p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><FileBadge className="h-5 w-5 text-teal-600" /> My Credentials & Documents</h2>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Update your BMDC license, department, fee, clinic and certificate information. Admins use these details for verification.</p>
      <form onSubmit={submitCred} className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div><label className="label" htmlFor="cred-bmdc">BMDC registration no. <span className="text-rose-500">*</span></label><input id="cred-bmdc" required value={cred.bmdc} onChange={e => setCredField("bmdc", e.target.value)} placeholder="e.g. BMDC-A-12345" className="input" /></div>
        <div><label className="label" htmlFor="cred-department">Department <span className="text-rose-500">*</span></label>
          <select id="cred-department" required value={cred.department} onChange={e => setCredField("department", e.target.value)} className="input">
            {["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Gynecology", "Dermatology", "ENT", "Ophthalmology", "General Medicine", "Gastroenterology", "Psychiatry", "Dentistry"].map(d => <option key={d}>{d}</option>)}
          </select></div>
        <div><label className="label" htmlFor="cred-fee">Consultation fee (BDT)</label><input id="cred-fee" type="number" min="0" required value={cred.fee} onChange={e => setCredField("fee", e.target.value)} placeholder="1000" className="input" /></div>
        <div><label className="label" htmlFor="cred-clinic">Clinic / hospital <span className="text-rose-500">*</span></label><input id="cred-clinic" required value={cred.clinic} onChange={e => setCredField("clinic", e.target.value)} placeholder="e.g. Square Hospital" className="input" /></div>
        <div><label className="label" htmlFor="cred-city">City</label>
          <select id="cred-city" value={cred.city} onChange={e => setCredField("city", e.target.value)} className="input">
            {["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal", "Rangpur", "Cumilla", "Narayanganj", "Gazipur"].map(c => <option key={c}>{c}</option>)}
          </select></div>
        <div><label className="label" htmlFor="cred-specialty">Specialty</label><input id="cred-specialty" value={cred.specialty} onChange={e => setCredField("specialty", e.target.value)} placeholder="e.g. Interventional Cardiologist" className="input" /></div>
        <div><label className="label" htmlFor="cred-qualifications">Qualifications</label><input id="cred-qualifications" value={cred.qualifications} onChange={e => setCredField("qualifications", e.target.value)} placeholder="e.g. MBBS, MD (Cardiology)" className="input" /></div>
        <div><label className="label" htmlFor="cred-experience">Experience</label><input id="cred-experience" value={cred.experience} onChange={e => setCredField("experience", e.target.value)} placeholder="e.g. 10 years" className="input" /></div>
        <div><label className="label" htmlFor="cred-certificate">Certificate / license document URL</label><input id="cred-certificate" value={cred.certificateUrl} onChange={e => setCredField("certificateUrl", e.target.value)} placeholder="https://… document link" className="input" /></div>
        <div className="sm:col-span-2 xl:col-span-3"><button disabled={credBusy} className="btn-primary px-6! py-2!.5"><Save className="h-4 w-4" /> {credBusy ? "Saving…" : "Save Credentials"}</button></div>
      </form>
    </section>

    <section className="mt-10">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Manage Slots</h2>
      <div className="mt-4">
        {loading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1,2,3].map(i => <Skeleton key={i} className="h-32" />)}</div>
        : slots.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{slots.map(s =>
          <article key={s.id} className="card p-5">
            <div className="flex items-start justify-between gap-3"><div>
              <p className="font-bold text-slate-900 dark:text-white">{formatDate(s.date)}</p>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{formatTime(s.startTime)} – {formatTime(s.endTime)} · <span className="capitalize">{s.mode}</span></p>
              <p className="mt-1 text-sm font-bold text-teal-600 dark:text-teal-400">{formatBDT(s.fee)}</p>
            </div><StatusBadge status={s.status || "Available"} /></div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => startEdit(s)} className="btn-outline flex-1 px-3! py-2!"><Pencil className="h-4 w-4" /> Edit</button>
              <button onClick={() => setDeleteTarget(s)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-900/20"><Trash2 className="h-4 w-4" /> Delete</button>
            </div>
          </article>)}</div>
        : <EmptyState title="No slots published yet" sub="Create your first slot above — patients will be able to book it immediately." />}
      </div>
    </section>

    <section className="mt-10">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Patients Queue</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Advance each visit, mark attendance, and save the prescription so the patient sees it in their dashboard.</p>
      <div className="mt-4 space-y-4">
        {loading ? [1,2].map(i => <Skeleton key={i} className="h-44 w-full" />)
        : queue.length ? queue.map(a => {
          const st = (a.status || "").toLowerCase(); const next = NEXT[st]; const draft = draftFor(a);
          const present = a.attendance === true || String(a.attendance).toLowerCase() === "present" || String(a.attendance).toLowerCase() === "true";
          return <article key={a.id} className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{a.patientName || "Patient"}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{a.patientEmail}{a.patientPhone ? ` · ${a.patientPhone}` : ""}</p>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{formatDate(a.date)} · {formatTime(a.startTime)} – {formatTime(a.endTime)} · <span className="capitalize">{a.mode}</span> · {formatBDT(a.fee)}</p>
                {a.symptoms && <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300"><span className="font-semibold">Symptoms:</span> {a.symptoms}</p>}
              </div>
              <div className="flex flex-col items-end gap-1.5"><StatusBadge status={a.status} />{a.paymentStatus && <StatusBadge status={a.paymentStatus} />}</div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button onClick={() => updateAppt(a, { attendance: !present }, present ? "Marked as absent." : "Marked as present.")} disabled={busy}
                className={present ? "btn-primary px-4! py-2!" : "btn-outline px-4! py-2!"}>{present ? "✓ Present" : "Mark Present"}</button>
              {next && <button onClick={() => updateAppt(a, { status: next }, `Appointment moved to ${next}.`)} disabled={busy} className="btn-outline px-4! py-2!">Advance to {next} →</button>}
              {st === "completed" && <span className="text-sm font-semibold text-teal-600 dark:text-teal-400">Consultation completed</span>}
              {st === "cancelled" && <span className="text-sm font-semibold text-rose-500">Cancelled by patient</span>}
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div><label className="label">Prescription</label>
                <textarea value={draft.prescription} onChange={e => setDraft(a, "prescription", e.target.value)} rows={3} placeholder="e.g. Tab. Napa 500mg — 1+1+1 after meals for 5 days…" className="input resize-none" /></div>
              <div><label className="label">Clinical notes</label>
                <textarea value={draft.notes} onChange={e => setDraft(a, "notes", e.target.value)} rows={3} placeholder="Diagnosis, advice, follow-up plan…" className="input resize-none" /></div>
            </div>
            <button onClick={() => updateAppt(a, { prescription: draft.prescription, notes: draft.notes }, "Prescription and notes saved to the patient's dashboard.")} disabled={busy} className="btn-primary mt-4 px-5! py-2!.5"><Save className="h-4 w-4" /> Save Prescription & Notes</button>
          </article>;
        }) : <EmptyState title="Your queue is empty" sub="Booked patients will appear here with their symptoms, ready for consultation." />}
      </div>
    </section></>}
    <ConfirmDialog open={!!deleteTarget} danger busy={busy} title="Delete this slot?"
      message={deleteTarget ? `The slot on ${formatDate(deleteTarget.date)} at ${formatTime(deleteTarget.startTime)} will be removed and patients will no longer see it.` : ""}
      confirmLabel="Yes, delete it" onCancel={() => setDeleteTarget(null)} onConfirm={doDelete} />
  </DashboardShell>;
}
