"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { BadgeCheck, BarChart3, CalendarCheck, CalendarPlus, Clock, FileBadge, Pencil, Save, ShieldAlert, Star, Trash2, Users, Wallet, XCircle } from "lucide-react";
import { toast } from "sonner";
import DashboardShell, { BarChart, StatCard } from "@/components/DashboardShell";
import { ConfirmDialog, EmptyState, ErrorState, Skeleton, StatusBadge } from "@/components/ui";
import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/api";
import { formatBDT, formatDate, formatTime } from "@/lib/format";
import type { Appointment, Doctor, Slot } from "@/lib/types";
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
    </>}
    <ConfirmDialog open={!!deleteTarget} danger busy={busy} title="Delete this slot?"
      message={deleteTarget ? `The slot on ${formatDate(deleteTarget.date)} at ${formatTime(deleteTarget.startTime)} will be removed and patients will no longer see it.` : ""}
      confirmLabel="Yes, delete it" onCancel={() => setDeleteTarget(null)} onConfirm={doDelete} />
  </DashboardShell>;
}
