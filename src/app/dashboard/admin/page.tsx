"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { BadgeCheck, BarChart3, CalendarCheck, Clock, Plus, ShieldCheck, Trash2, Users, Wallet } from "lucide-react";
import { toast } from "sonner";
import DashboardShell, { BarChart, StatCard } from "@/src/components/DashboardShell";
import { PageEnter, Reveal, Stagger, StaggerItem } from "@/src/components/Animate";
import { ConfirmDialog, DeptIcon, EmptyState, ErrorState, Skeleton, StatusBadge } from "@/src/components/ui";
import { apiDelete, apiGet, apiPost, apiPut } from "@/src/lib/api";
import { formatBDT, formatDate, formatTime } from "@/src/lib/format";
import { useLang } from "@/src/lib/i18n";
import type { Appointment, Department, Doctor, Payment, Ticket, User } from "@/src/lib/types";
type Tab = "overview" | "doctors" | "users" | "transactions" | "appointments" | "departments" | "tickets";
const TABS: [Tab, string][] = [["overview", "admin.tabOverview"], ["doctors", "admin.tabDoctors"], ["users", "admin.tabUsers"], ["transactions", "admin.tabTransactions"], ["appointments", "admin.tabAppointments"], ["departments", "admin.tabDepartments"], ["tickets", "admin.tabTickets"]];
export default function AdminDashboard() {
  const { t, lang } = useLang();
  const modeLabel = (m?: string) => m === "video" ? t("mode.video") : m === "in-clinic" ? t("mode.inClinic") : m;
  const filterLabel = (f: string) => f === "all" ? t("admin.filterAll") : lang === "bn" ? t(`status.${f}`) : f;
  const roleLabel = (r: string) => lang === "bn" ? t(r === "patient" ? "auth.patientTitle" : r === "operator" ? "auth.doctorTitle" : "auth.demoAdmin") : r;
  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState<any>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]); const [docFilter, setDocFilter] = useState("pending");
  const [users, setUsers] = useState<User[]>([]); const [payments, setPayments] = useState<Payment[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]); const [tickets, setTickets] = useState<Ticket[]>([]);
  const [depts, setDepts] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const [deptForm, setDeptForm] = useState({ name: "", description: "", icon: "Stethoscope" });
  const [deleteDept, setDeleteDept] = useState<Department | null>(null);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [o, d, u, tr, a, tk, dp] = await Promise.all([
        apiGet("/api/admin/overview"), apiGet(`/api/admin/doctors?status=${docFilter}`),
        apiGet("/api/admin/users"), apiGet("/api/admin/transactions"),
        apiGet("/api/admin/appointments"), apiGet("/api/admin/tickets"), apiGet("/api/departments"),
      ]);
      setOverview(o); setDoctors(d.doctors || []); setUsers(u.users || []); setPayments(tr.payments || []);
      setAppointments(a.appointments || []); setTickets(tk.tickets || []); setDepts(dp.departments || []);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [docFilter]);
  useEffect(() => { load(); }, [load]);
  const act = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    try { await fn(); toast.success(msg); load(); } catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  };
  const verify = (doc: Doctor, action: string, msg: string) => act(() => apiPut(`/api/admin/doctors/${doc.id}/verify`, { action }), msg);
  const addDept = async (e: FormEvent) => {
    e.preventDefault();
    if (!deptForm.name.trim()) { toast.error(t("admin.deptNameRequired")); return; }
    await act(() => apiPost("/api/admin/departments", deptForm), t("admin.deptAdded").replace("{name}", deptForm.name));
    setDeptForm({ name: "", description: "", icon: "Stethoscope" });
  };
  const maxSpecialty = Math.max(1, ...(overview?.topSpecialties || []).map((s: any) => s.count));
  return <DashboardShell role="admin" title={t("admin.title")} sub={t("admin.sub")}>
    {error ? <ErrorState message={error} onRetry={load} /> : <PageEnter>
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
      {TABS.map(([tabKey, label]) => <button key={tabKey} onClick={() => setTab(tabKey)}
        className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === tabKey ? "bg-linear-to-r from-teal-600 to-emerald-600 text-white shadow" : "border border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"}`}>
        {t(label)}{tabKey === "doctors" && overview?.pendingDoctors ? ` (${overview.pendingDoctors})` : ""}</button>)}
    </div>
    <div className="mt-6">
    {loading ? <div className="space-y-4"><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}</div><Skeleton className="h-80 w-full" /></div>
    : tab === "overview" ? <>
      <Stagger className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StaggerItem className="h-full *:h-full"><StatCard label={t("admin.statRevenue")} value={formatBDT(overview?.totalRevenue)} icon={<Wallet className="h-5 w-5" />} /></StaggerItem>
        <StaggerItem className="h-full *:h-full"><StatCard label={t("admin.statUsers")} value={String(overview?.totalUsers ?? 0)} icon={<Users className="h-5 w-5" />} /></StaggerItem>
        <StaggerItem className="h-full *:h-full"><StatCard label={t("admin.statDoctors")} value={String(overview?.totalDoctors ?? 0)} icon={<ShieldCheck className="h-5 w-5" />} /></StaggerItem>
        <StaggerItem className="h-full *:h-full"><StatCard label={t("admin.statPendingApprovals")} value={String(overview?.pendingDoctors ?? 0)} icon={<Clock className="h-5 w-5" />} /></StaggerItem>
        <StaggerItem className="h-full *:h-full"><StatCard label={t("admin.statActiveAppts")} value={String(overview?.activeAppointments ?? 0)} icon={<CalendarCheck className="h-5 w-5" />} /></StaggerItem>
        <StaggerItem className="h-full *:h-full"><StatCard label={t("operator.statTotalAppts")} value={String(overview?.totalAppointments ?? 0)} icon={<BarChart3 className="h-5 w-5" />} /></StaggerItem>
      </Stagger>
      <Reveal><div className="mt-6 grid items-start gap-6 xl:grid-cols-3">
        <section className="card p-6 xl:col-span-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t("admin.monthlyBookings")}</h2>
          <div className="mt-5"><BarChart data={overview?.monthly || []} /></div>
        </section>
        <section className="card p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t("admin.topSpecialties")}</h2>
          {overview?.topSpecialties?.length ? <div className="mt-5 space-y-4">{overview.topSpecialties.map((s: any) =>
            <div key={s.department}><div className="mb-1.5 flex justify-between text-sm"><span className="font-medium text-slate-700 dark:text-slate-200">{s.department}</span><span className="font-bold text-teal-600 dark:text-teal-400">{s.count}</span></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-linear-to-r from-teal-500 to-emerald-500" style={{ width: `${(s.count / maxSpecialty) * 100}%` }} /></div></div>)}</div>
          : <p className="mt-4 text-sm text-slate-500">{t("admin.noBookings")}</p>}
        </section>
      </div></Reveal>
    </>
    : tab === "doctors" ? <>
      <div className="flex flex-wrap gap-2">{["pending", "approved", "suspended", "all"].map(f =>
        <button key={f} onClick={() => setDocFilter(f)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${docFilter === f ? "bg-teal-600 text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"}`}>{filterLabel(f)}</button>)}</div>
      <div className="mt-5 space-y-4">
        {doctors.length ? doctors.map(d => <article key={d.id} className="card p-5 sm:p-6">
          <div className="flex flex-wrap gap-5">
            {d.image ? <img src={d.image} alt={d.name} className="h-20 w-20 rounded-2xl object-cover object-top" /> : <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-teal-100 text-2xl font-extrabold text-teal-700">{d.name[0]}</span>}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-bold text-slate-900 dark:text-white">{d.name}</h3>
                {d.verified && <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-0.5 text-xs font-semibold text-white"><BadgeCheck className="h-3.5 w-3.5" /> {t("common.verified")}</span>}
                <StatusBadge status={d.status} /></div>
              <p className="mt-0.5 text-sm font-medium text-teal-600 dark:text-teal-400">{d.specialty || d.department} · {formatBDT(d.fee)} {t("admin.perVisit")}</p>
              <div className="mt-2 grid gap-x-6 gap-y-1 text-sm text-slate-600 dark:text-slate-400 sm:grid-cols-2">
                <p><span className="font-semibold">{t("admin.bmdcRegLabel")}</span> {d.bmdc || "—"}</p>
                <p><span className="font-semibold">{t("admin.qualificationsLabel")}</span> {d.qualifications || "—"}</p>
                <p><span className="font-semibold">{t("admin.clinicLabel")}</span> {d.clinic || "—"}{d.city ? `, ${d.city}` : ""}</p>
                <p><span className="font-semibold">{t("admin.ratingLabel")}</span> {Number(d.rating || 0).toFixed(1)} ({d.reviewsCount || 0} {t("common.reviews")})</p>
                <p><span className="font-semibold">{t("admin.certificateLabel")}</span> {d.certificateUrl ? <a href={d.certificateUrl} target="_blank" rel="noreferrer" className="font-semibold text-teal-600 underline dark:text-teal-400">{t("admin.viewCertificate")}</a> : "—"}</p>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button disabled={busy} onClick={() => verify(d, "approve", t("admin.approvedToast").replace("{name}", d.name))} className="btn-primary px-4! py-2!">{t("admin.approve")}</button>
            <button disabled={busy} onClick={() => verify(d, "reject", t("admin.rejectedToast").replace("{name}", d.name))} className="rounded-xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-900/20">{t("admin.reject")}</button>
            <button disabled={busy} onClick={() => verify(d, "suspend", t("admin.suspendedToast").replace("{name}", d.name))} className="btn-outline px-4! py-2!">{t("admin.suspend")}</button>
            <button disabled={busy} onClick={() => verify(d, "reactivate", t("admin.reactivatedToast").replace("{name}", d.name))} className="btn-outline px-4! py-2!">{t("admin.reactivate")}</button>
            <button disabled={busy} onClick={() => verify(d, "toggleVerified", t(d.verified ? "admin.badgeRemovedToast" : "admin.badgeGrantedToast").replace("{name}", d.name))} className="btn-outline px-4! py-2!">{d.verified ? t("admin.removeVerified") : t("admin.markVerified")}</button>
          </div>
        </article>) : <EmptyState title={t("admin.noDoctorsFilter").replace("{filter}", filterLabel(docFilter))} sub={t("admin.noDoctorsSub")} />}
      </div>
    </>
    : tab === "users" ? (
      users.length ? <div className="card overflow-x-auto"><table className="w-full min-w-160 text-left text-sm">
        <thead><tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800"><th className="px-5 py-3.5 font-semibold">{t("admin.thUser")}</th><th className="px-5 py-3.5 font-semibold">{t("admin.thEmail")}</th><th className="px-5 py-3.5 font-semibold">{t("admin.thPhone")}</th><th className="px-5 py-3.5 font-semibold">{t("admin.thRole")}</th></tr></thead>
        <tbody>{users.map(u => <tr key={u.id} className="border-b border-slate-50 last:border-0 dark:border-slate-800/60">
          <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">{u.name}</td>
          <td className="px-5 py-3.5">{u.email}</td><td className="px-5 py-3.5">{u.phone || "—"}</td>
          <td className="px-5 py-3.5"><select value={u.role} disabled={busy} onChange={e => act(() => apiPut(`/api/admin/users/${u.id}/role`, { role: e.target.value }), t("admin.roleChangedToast").replace("{name}", u.name).replace("{role}", roleLabel(e.target.value)))} className="input w-40! py-1!.5">
            <option value="patient">{t("auth.patientTitle")}</option><option value="operator">{t("auth.doctorTitle")}</option><option value="admin">{t("auth.demoAdmin")}</option></select></td>
        </tr>)}</tbody></table></div>
      : <EmptyState title={t("admin.noUsersTitle")} sub={t("admin.noUsersSub")} />
    )
    : tab === "transactions" ? (
      payments.length ? <div className="card overflow-x-auto"><table className="w-full min-w-190 text-left text-sm">
        <thead><tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800"><th className="px-5 py-3.5 font-semibold">{t("common.transaction")}</th><th className="px-5 py-3.5 font-semibold">{t("nav.doctor")}</th><th className="px-5 py-3.5 font-semibold">{t("common.amount")}</th><th className="px-5 py-3.5 font-semibold">{t("common.method")}</th><th className="px-5 py-3.5 font-semibold">{t("common.date")}</th><th className="px-5 py-3.5 font-semibold">{t("common.status")}</th></tr></thead>
        <tbody>{payments.map(p => <tr key={p.id} className="border-b border-slate-50 last:border-0 dark:border-slate-800/60">
          <td className="break-all px-5 py-3.5 font-mono text-xs">{p.transactionId || p.id}</td>
          <td className="px-5 py-3.5 font-medium">{p.doctorName || "—"}</td>
          <td className="px-5 py-3.5 font-bold">{formatBDT(p.amount)}</td>
          <td className="px-5 py-3.5 capitalize">{p.method || "SSLCommerz"}</td>
          <td className="px-5 py-3.5">{formatDate(p.createdAt)}</td>
          <td className="px-5 py-3.5"><StatusBadge status={p.status} /></td></tr>)}</tbody></table></div>
      : <EmptyState title={t("admin.noTransactionsTitle")} sub={t("admin.noTransactionsSub")} />
    )
    : tab === "appointments" ? (
      appointments.length ? <div className="card overflow-x-auto"><table className="w-full min-w-205 text-left text-sm">
        <thead><tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800"><th className="px-5 py-3.5 font-semibold">{t("common.patient")}</th><th className="px-5 py-3.5 font-semibold">{t("nav.doctor")}</th><th className="px-5 py-3.5 font-semibold">{t("admin.thWhen")}</th><th className="px-5 py-3.5 font-semibold">{t("admin.thFee")}</th><th className="px-5 py-3.5 font-semibold">{t("common.status")}</th><th className="px-5 py-3.5 font-semibold">{t("admin.thPayment")}</th></tr></thead>
        <tbody>{appointments.map(a => <tr key={a.id} className="border-b border-slate-50 last:border-0 dark:border-slate-800/60">
          <td className="px-5 py-3.5"><span className="block font-semibold text-slate-900 dark:text-white">{a.patientName || "—"}</span><span className="text-xs text-slate-400">{a.patientEmail}</span></td>
          <td className="px-5 py-3.5">{a.doctorName || "—"}<span className="block text-xs text-slate-400">{a.department}</span></td>
          <td className="px-5 py-3.5">{formatDate(a.date)}<span className="block text-xs text-slate-400">{formatTime(a.startTime)} · {modeLabel(a.mode)}</span></td>
          <td className="px-5 py-3.5 font-bold">{formatBDT(a.fee)}</td>
          <td className="px-5 py-3.5"><StatusBadge status={a.status} /></td>
          <td className="px-5 py-3.5"><StatusBadge status={a.paymentStatus} /></td></tr>)}</tbody></table></div>
      : <EmptyState title={t("admin.noApptsTitle")} sub={t("admin.noApptsSub")} />
    )
    : tab === "departments" ? <>
      <form onSubmit={addDept} className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><Plus className="h-5 w-5 text-teal-600" /> {t("admin.addDeptTitle")}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div><label className="label" htmlFor="dname">{t("admin.deptName")}</label><input id="dname" value={deptForm.name} onChange={e => setDeptForm({ ...deptForm, name: e.target.value })} placeholder={t("admin.deptNamePlaceholder")} className="input" /></div>
          <div><label className="label" htmlFor="dicon">{t("admin.deptIcon")}</label>
            <select id="dicon" value={deptForm.icon} onChange={e => setDeptForm({ ...deptForm, icon: e.target.value })} className="input">
              {["Stethoscope", "HeartPulse", "Brain", "Baby", "Bone", "Eye", "Ear", "Activity", "Pill", "Syringe", "Microscope", "Heart", "ShieldPlus", "Sparkles"].map(i => <option key={i}>{i}</option>)}
            </select></div>
          <div><label className="label" htmlFor="ddesc">{t("admin.deptDesc")}</label><input id="ddesc" value={deptForm.description} onChange={e => setDeptForm({ ...deptForm, description: e.target.value })} placeholder={t("admin.deptDescPlaceholder")} className="input" /></div>
        </div>
        <button disabled={busy} className="btn-primary mt-5">{t("admin.addDeptBtn")}</button>
      </form>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {depts.map(d => <article key={d.id} className="card flex items-start gap-4 p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-teal-500 to-emerald-600 text-white"><DeptIcon name={d.icon || d.name} className="h-6 w-6" /></span>
          <div className="min-w-0 flex-1"><h3 className="font-bold text-slate-900 dark:text-white">{d.name}</h3>
            <p className="mt-0.5 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{d.description || "—"}</p>
            <p className="mt-1 text-xs font-semibold text-teal-600 dark:text-teal-400">{d.doctorCount ?? 0} {t("common.specialists")}</p></div>
          <button onClick={() => setDeleteDept(d)} aria-label={t("admin.deleteAria").replace("{name}", d.name)} className="rounded-lg p-2 text-rose-500 transition hover:bg-rose-50 dark:hover:bg-rose-900/20"><Trash2 className="h-5 w-5" /></button>
        </article>)}
      </div>
      {!depts.length && <div className="mt-6"><EmptyState title={t("admin.noDeptsTitle")} sub={t("admin.noDeptsSub")} /></div>}
    </>
    : (
      tickets.length ? <div className="space-y-4">{tickets.map(tk =>
        <article key={tk.id} className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h3 className="font-bold text-slate-900 dark:text-white">{tk.subject || t("admin.supportFallback")}</h3>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{tk.name} · {tk.email} · {formatDate(tk.createdAt)}</p></div>
            <StatusBadge status={tk.status || "Open"} /></div>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">{tk.message}</p>
        </article>)}</div>
      : <EmptyState title={t("admin.noTicketsTitle")} sub={t("admin.noTicketsSub")} />
    )}
    </div></PageEnter>}
    <ConfirmDialog open={!!deleteDept} danger busy={busy} title={t("admin.deleteDeptTitle")}
      message={deleteDept ? t("admin.deleteDeptMessage").replace("{name}", deleteDept.name) : ""}
      confirmLabel={t("operator.yesDelete")} onCancel={() => setDeleteDept(null)}
      onConfirm={() => { const d = deleteDept; setDeleteDept(null); if (d) act(() => apiDelete(`/api/admin/departments/${d.id}`), t("admin.deptDeleted").replace("{name}", d.name)); }} />
  </DashboardShell>;
}
