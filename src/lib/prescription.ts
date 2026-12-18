"use client";
// Prescription PDF (client-side jsPDF, already a dependency). Data comes
// from GET /api/appointments/:id/prescription so only the owning patient,
// the treating operator or an admin can fetch it.
import { apiGet } from "./api";

export async function downloadPrescriptionPdf(appointmentId: string, labels: Record<string, string>) {
  const d = await apiGet(`/api/appointments/${appointmentId}/prescription`);
  const p = d.prescription;
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  const left = 18; let y = 20;
  doc.setFillColor(13, 148, 136); doc.rect(0, 0, 210, 30, "F");
  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(20);
  doc.text("ShebaSlot", left, 14);
  doc.setFontSize(12); doc.setFont("helvetica", "normal");
  doc.text(labels.title || "Prescription", left, 23);
  doc.setTextColor(30, 41, 59); y = 42;
  const line = (label: string, value?: string) => {
    if (!value) return;
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text(`${label}:`, left, y);
    doc.setFont("helvetica", "normal");
    const wrapped = doc.splitTextToSize(String(value), 125);
    doc.text(wrapped, left + 38, y);
    y += Math.max(7, wrapped.length * 6);
  };
  line(labels.patient || "Patient", p.patientName);
  line(labels.doctor || "Doctor", `${p.doctorName}${p.department ? ` (${p.department})` : ""}${p.bmdc ? ` — BMDC ${p.bmdc}` : ""}`);
  line(labels.date || "Date", `${p.date}${p.startTime ? ` ${p.startTime}` : ""}${p.clinic ? ` — ${p.clinic}` : ""}`);
  line(labels.symptoms || "Symptoms", p.symptoms);
  y += 4;
  doc.setDrawColor(13, 148, 136); doc.line(left, y, 192, y); y += 10;
  doc.setFont("helvetica", "bold"); doc.setFontSize(13);
  doc.text(labels.medicines || "Medicines & advice", left, y); y += 8;
  doc.setFont("helvetica", "normal"); doc.setFontSize(11);
  for (const part of String(p.prescription || "").split(/\n|(?<=\.)\s+/).filter(Boolean)) {
    const wrapped = doc.splitTextToSize(`•  ${part.trim()}`, 170);
    doc.text(wrapped, left, y); y += wrapped.length * 6 + 2;
  }
  if (p.notes) {
    y += 4; doc.setFont("helvetica", "bold"); doc.setFontSize(12);
    doc.text(labels.notes || "Doctor's notes", left, y); y += 8;
    doc.setFont("helvetica", "normal"); doc.setFontSize(11);
    const wrapped = doc.splitTextToSize(String(p.notes), 170);
    doc.text(wrapped, left, y); y += wrapped.length * 6;
  }
  y = Math.max(y + 12, 262);
  doc.setFontSize(9); doc.setTextColor(100, 116, 139);
  doc.text(doc.splitTextToSize(labels.disclaimer || "", 174), left, y);
  doc.save(`prescription-${p.date || "shebaslot"}.pdf`);
}
