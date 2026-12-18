"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CalendarCheck, CalendarClock, CreditCard, Download, FileText, Heart, Wallet } from "lucide-react";
import { toast } from "sonner";
import DashboardShell, { StatCard } from "@/src/components/DashboardShell";
import { PageEnter, Reveal, Stagger, StaggerItem } from "@/src/components/Animate";
import DoctorCard from "@/src/components/DoctorCard";
import ReviewForm from "@/src/components/ReviewForm";
import { useLang } from "@/src/lib/i18n";
import { dictionaries } from "@/src/lib/i18n";
import { downloadPrescriptionPdf } from "@/src/lib/prescription";
import { ConfirmDialog, EmptyState, ErrorState, Skeleton, StatusBadge } from "@/src/components/ui";
import { apiGet, apiPost, apiPut } from "@/src/lib/api";
import { formatBDT, formatDate, formatTime } from "@/src/lib/format";
import type { Appointment, Doctor, Payment } from "@/src/lib/types";
type Tab = "appointments" | "payments" | "saved";
export default function PatientDashboard() {
  const router = useRouter(); const { t } = useLang();
  const modeLabel = (m?: string) => m === "video" ? t("mode.video") : m === "in-clinic" ? t("mode.inClinic") : m;
  const [tab, setTab] = useState<Tab>("appointments");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [saved, setSaved] = useState<Doctor[]>([]); const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null); const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [a, p, w] = await Promise.all([apiGet("/api/appointments/my"), apiGet("/api/payments/my"), apiGet("/api/wishlist")]);
      setAppointments(a.appointments || []); setPayments(p.payments || []); setSaved(w.doctors || []); setSavedIds(w.doctorIds || []);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const doCancel = async () => {
    if (!cancelTarget) return; setBusy(true);
    try { await apiPut(`/api/appointments/${cancelTarget.id}/cancel`); toast.success(t("patient.cancelledToast")); setCancelTarget(null); load(); }
    catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  };
  const retryPay = async (appt: Appointment) => {
    setBusy(true);
    try {
      const d = await apiPost("/api/payments/retry", { appointmentId: appt.id });
      toast.success(t("patient.toPaymentToast"));
      if (d.paymentUrl) { if (d.paymentUrl.startsWith("http")) window.location.href = d.paymentUrl; else router.push(d.paymentUrl); }
    } catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  };
  const toggleSave = async (doc: Doctor) => {
    try { const d = await apiPost(`/api/wishlist/${doc.id}`); toast.success(d.saved ? t("doctors.saved").replace("{name}", doc.name) : t("patient.removedSavedToast").replace("{name}", doc.name)); load(); }
    catch (e: any) { toast.error(e.message); }
  };
  const downloadInvoice = async (payment: Payment) => {
    const appt = appointments.find(a => a.id === payment.appointmentId);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();
      doc.setFillColor(13, 148, 136); doc.rect(0, 0, 210, 34, "F");
      doc.setTextColor(255, 255, 255); doc.setFontSize(22); doc.setFont("helvetica", "bold");
      doc.text("ShebaSlot", 14, 16);
      doc.setFontSize(10); doc.setFont("helvetica", "normal");
      doc.text("Verified specialists across Bangladesh  |  support@shebaslot.com.bd  |  Hotline 16263", 14, 24);
      doc.setTextColor(30, 41, 59); doc.setFontSize(16); doc.setFont("helvetica", "bold");
      doc.text("Payment Invoice", 14, 48);
      doc.setFontSize(11); doc.setFont("helvetica", "normal");
      let y = 60;
      const row = (label: string, value: string) => { doc.setFont("helvetica", "bold"); doc.text(label, 14, y); doc.setFont("helvetica", "normal"); doc.text(value || "-", 70, y); y += 9; };
      row("Transaction ID:", payment.transactionId || payment.id);
      row("Invoice date:", formatDate(payment.createdAt));
      row("Patient:", appt?.patientName || "-");
      row("Doctor:", appt?.doctorName || payment.doctorName || "-");
      row("Department:", appt?.department || "-");
      row("BMDC Reg. No.:", appt?.bmdc || "-");
      row("Clinic:", appt?.clinic || "-");
      row("Appointment:", appt ? `${formatDate(appt.date)}  ${formatTime(appt.startTime)} - ${formatTime(appt.endTime)}` : "-");
      row("Mode:", appt?.mode || "-");
      row("Payment method:", payment.method || "SSLCommerz");
      y += 4; doc.setDrawColor(203, 213, 225); doc.line(14, y, 196, y); y += 12;
      doc.setFontSize(12);
      const amount = Number(payment.amount ?? appt?.fee ?? 0);
      row("Consultation fee:", `BDT ${amount.toLocaleString()}`);
      row("Platform charge:", "BDT 0");
      doc.setFont("helvetica", "bold");
      row("Total paid:", `BDT ${amount.toLocaleString()}`);
      y += 6;
      doc.setFillColor(209, 250, 229); doc.roundedRect(14, y, 182, 16, 3, 3, "F");
      doc.setTextColor(6, 95, 70); doc.setFontSize(13);
      doc.text("PAID - Payment confirmed. Thank you for choosing ShebaSlot.", 20, y + 10.5);
      doc.setTextColor(100, 116, 139); doc.setFontSize(9); doc.setFont("helvetica", "normal");
      doc.text("This is a computer-generated invoice. For help, contact support@shebaslot.com.bd or call 16263.", 14, 282);
      doc.save(`shebaslot-invoice-${payment.transactionId || payment.id}.pdf`);
      toast.success(t("patient.invoiceDownloaded"));
    } catch { toast.error(t("patient.invoiceFailed")); }
  };
  const downloadPrescription = async (appt: Appointment) => {
    try {
      // PDF body stays in English (jsPDF core fonts have no Bangla glyphs).
      await downloadPrescriptionPdf(appt.id, {
        title: dictionaries.en["prescription.title"], patient: dictionaries.en["prescription.patient"],
        doctor: dictionaries.en["prescription.doctor"], date: dictionaries.en["prescription.date"],
        symptoms: dictionaries.en["prescription.symptoms"], medicines: dictionaries.en["prescription.medicines"],
        notes: dictionaries.en["prescription.notes"], disclaimer: dictionaries.en["prescription.disclaimer"],
      });
    } catch (e: any) { toast.error(e.message || t("prescription.failed")); }
  };
  const upcoming = appointments.filter(a => ["pending", "confirmed", "in-progress"].includes((a.status || "").toLowerCase())).length;
  const completed = appointments.filter(a => (a.status || "").toLowerCase() === "completed").length;
  const totalPaid = payments.filter(p => (p.status || "").toLowerCase() === "paid" || (p.status || "").toLowerCase() === "success").reduce((s, p) => s + Number(p.amount || 0), 0);
  return <DashboardShell role="patient" title={t("patient.title")} sub={t("patient.sub")}>
    {error ? <ErrorState message={error} onRetry={load} /> : <PageEnter>
    <Stagger className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StaggerItem className="h-full [&>*]:h-full"><StatCard label={t("patient.statUpcoming")} value={loading ? "…" : String(upcoming)} icon={<CalendarClock className="h-5 w-5" />} /></StaggerItem>
      <StaggerItem className="h-full [&>*]:h-full"><StatCard label={t("dash.completedConsultations")} value={loading ? "…" : String(completed)} icon={<CalendarCheck className="h-5 w-5" />} /></StaggerItem>
      <StaggerItem className="h-full [&>*]:h-full"><StatCard label={t("patient.statTotalPaid")} value={loading ? "…" : formatBDT(totalPaid)} icon={<Wallet className="h-5 w-5" />} /></StaggerItem>
      <StaggerItem className="h-full [&>*]:h-full"><StatCard label={t("patient.statSaved")} value={loading ? "…" : String(saved.length)} icon={<Heart className="h-5 w-5" />} /></StaggerItem>
    </Stagger>
    <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto">
      {([["appointments", "nav.myAppointments"], ["payments", "patient.tabPayments"], ["saved", "patient.statSaved"]] as [Tab, string][]).map(([tabKey, label]) =>
        <button key={tabKey} onClick={() => setTab(tabKey)} className={`shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold transition ${tab === tabKey ? "bg-linear-to-r from-teal-600 to-emerald-600 text-white shadow" : "border border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"}`}>{t(label)}</button>)}
    </div>

    <div className="mt-6">
    {loading ? <div className="space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-36 w-full" />)}</div>
    : tab === "appointments" ? (
      appointments.length ? <div className="space-y-4">{appointments.map(a => {
        const st = (a.status || "").toLowerCase();
        const canCancel = st === "pending" || st === "confirmed";
        const unpaid = st === "pending" || (a.paymentStatus || "").toLowerCase() === "unpaid";
        return <article key={a.id} className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{a.doctorName || t("patient.doctorFallback")}</h3>
              <p className="text-sm font-medium text-teal-600 dark:text-teal-400">{a.department}{a.clinic ? ` · ${a.clinic}` : ""}</p>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{formatDate(a.date)} · {formatTime(a.startTime)} – {formatTime(a.endTime)} · <span className="capitalize">{modeLabel(a.mode)}</span> · {formatBDT(a.fee)}</p>
              {a.symptoms && <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400"><span className="font-semibold">{t("common.symptoms")}:</span> {a.symptoms}</p>}
              {a.patientPhone && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400"><span className="font-semibold">{t("admin.thPhone")}:</span> {a.patientPhone}</p>}
            </div>
            <div className="flex flex-col items-end gap-1.5"><StatusBadge status={a.status} />{a.paymentStatus && <StatusBadge status={a.paymentStatus} />}</div>
          </div>
          {(a.prescription || a.notes) && <div className="mt-4 rounded-xl bg-teal-50 p-4 text-sm dark:bg-teal-900/20">
            {a.prescription && <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-200"><span className="font-bold">{t("prescription.title")}:</span> {a.prescription}</p>}
            {a.notes && <p className="mt-1.5 whitespace-pre-wrap text-slate-600 dark:text-slate-300"><span className="font-bold">{t("prescription.notes")}:</span> {a.notes}</p>}
          </div>}
          {a.prescription && <div className="mt-4"><button onClick={() => downloadPrescription(a)} className="btn-outline px-4! py-2!"><Download className="h-4 w-4" /> {t("prescription.download")}</button></div>}
          {st === "completed" && <ReviewForm appointment={a} onDone={load} />}
          {(canCancel || unpaid) && st !== "cancelled" && <div className="mt-4 flex flex-wrap gap-2.5">
            {unpaid && <button onClick={() => retryPay(a)} disabled={busy} className="btn-primary px-4! py-2!"><CreditCard className="h-4 w-4" /> {t("common.payNow")}</button>}
            {canCancel && <button onClick={() => setCancelTarget(a)} className="rounded-xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-900/20">{t("patient.cancelAppointment")}</button>}
          </div>}
        </article>;
      })}</div>
      : <EmptyState title={t("patient.noApptTitle")} sub={t("patient.noApptSub")}><Link href="/doctors" className="btn-primary">{t("common.findSpecialist")}</Link></EmptyState>
    ) : tab === "payments" ? (
      payments.length ? <div className="card overflow-x-auto">
        <table className="w-full min-w-180 text-left text-sm">
          <thead><tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
            <th className="px-5 py-3.5 font-semibold">{t("common.transaction")}</th><th className="px-5 py-3.5 font-semibold">{t("nav.doctor")}</th><th className="px-5 py-3.5 font-semibold">{t("common.amount")}</th><th className="px-5 py-3.5 font-semibold">{t("common.method")}</th><th className="px-5 py-3.5 font-semibold">{t("common.date")}</th><th className="px-5 py-3.5 font-semibold">{t("common.status")}</th><th className="px-5 py-3.5 font-semibold">{t("patient.thInvoice")}</th></tr></thead>
          <tbody>{payments.map(p => { const paid = ["paid", "success"].includes((p.status || "").toLowerCase());
            return <tr key={p.id} className="border-b border-slate-50 last:border-0 dark:border-slate-800/60">
              <td className="break-all px-5 py-3.5 font-mono text-xs">{p.transactionId || p.id}</td>
              <td className="px-5 py-3.5 font-medium text-slate-800 dark:text-slate-100">{p.doctorName || "—"}</td>
              <td className="px-5 py-3.5 font-bold">{formatBDT(p.amount)}</td>
              <td className="px-5 py-3.5 capitalize">{p.method || "SSLCommerz"}</td>
              <td className="px-5 py-3.5">{formatDate(p.createdAt)}</td>
              <td className="px-5 py-3.5"><StatusBadge status={p.status} /></td>
              <td className="px-5 py-3.5">{paid ? <button onClick={() => downloadInvoice(p)} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700 transition hover:bg-teal-100 dark:bg-teal-900/30 dark:text-teal-300"><Download className="h-3.5 w-3.5" /> PDF</button> : <span className="text-xs text-slate-400">—</span>}</td>
            </tr>; })}</tbody>
        </table></div>
      : <EmptyState title={t("patient.noPaymentsTitle")} sub={t("patient.noPaymentsSub")} />
    ) : (
      saved.length ? <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{saved.map(d => <DoctorCard key={d.id} doctor={d} saved={savedIds.includes(d.id)} onToggleSave={toggleSave} />)}</div>
      : <EmptyState title={t("patient.noSavedTitle")} sub={t("patient.noSavedSub")}><Link href="/doctors" className="btn-primary">{t("common.browseSpecialists")}</Link></EmptyState>
    )}
    </div>
    <Reveal><div className="card mt-8 flex flex-wrap items-center justify-between gap-4 p-6">
      <div className="flex items-center gap-3"><FileText className="h-8 w-8 text-teal-600" /><div><p className="font-bold text-slate-900 dark:text-white">{t("patient.needConsultation")}</p><p className="text-sm text-slate-500 dark:text-slate-400">{t("patient.needConsultationSub")}</p></div></div>
      <Link href="/doctors" className="btn-primary">{t("common.book")}</Link>
    </div></Reveal></PageEnter>}
    <ConfirmDialog open={!!cancelTarget} danger busy={busy} title={t("patient.cancelTitle")}
      message={cancelTarget ? t("patient.cancelMessage").replace("{doctor}", cancelTarget.doctorName || t("patient.theDoctor")).replace("{date}", formatDate(cancelTarget.date)).replace("{time}", formatTime(cancelTarget.startTime)) : ""}
      confirmLabel={t("patient.yesCancel")} onCancel={() => setCancelTarget(null)} onConfirm={doCancel} />
  </DashboardShell>;
}
