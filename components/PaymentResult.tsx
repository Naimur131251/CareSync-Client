"use client";
import Link from "next/link";
import { CheckCircle2, XCircle, Ban } from "lucide-react";
export default function PaymentResult({ kind }: { kind: "success" | "fail" | "cancel" }) {
  const cfg = {
    success: { Icon: CheckCircle2, color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300", title: "Payment successful!", text: "Your appointment is confirmed. You will find the booking, doctor details and your PDF invoice in your patient dashboard. Please arrive (or join the video call) a few minutes before your slot." },
    fail: { Icon: XCircle, color: "bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300", title: "Payment failed", text: "The payment did not go through, so your slot is not confirmed yet. No money was charged. You can retry payment instantly from My Appointments — the booking stays Pending until payment succeeds." },
    cancel: { Icon: Ban, color: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300", title: "Payment cancelled", text: "You cancelled checkout, so this appointment is not confirmed yet. It remains Pending in your dashboard — complete payment with Pay Now whenever you are ready, or cancel the booking if you no longer need it." },
  }[kind];
  const { Icon } = cfg;
  return <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
    <span className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${cfg.color}`}><Icon className="h-11 w-11" /></span>
    <h1 className="mt-6 text-3xl font-extrabold text-slate-900 dark:text-white">{cfg.title}</h1>
    <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">{cfg.text}</p>
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <Link href="/dashboard/patient" className="btn-primary !px-7 !py-3">{kind === "success" ? "View My Appointments" : "Retry Payment in Dashboard"}</Link>
      <Link href="/doctors" className="btn-outline !px-7 !py-3">Find Specialists</Link>
    </div>
  </div>;
}
