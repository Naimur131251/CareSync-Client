"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle, Ban, Loader2 } from "lucide-react";
import { apiPost } from "@/src/lib/api";

function PaymentResultInner({ kind }: { kind: "success" | "fail" | "cancel" }) {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  // Stripe returns here with session_id; the server re-checks the session
  // with Stripe before we show success. SSLCommerz/demo land without it.
  const [verifyState, setVerifyState] = useState<"none" | "checking" | "ok" | "error">(
    kind === "success" && sessionId ? "checking" : "none",
  );
  const [verifyError, setVerifyError] = useState("");

  useEffect(() => {
    if (kind !== "success" || !sessionId) return;
    let alive = true;
    apiPost("/api/payments/stripe/verify", { sessionId, appointmentId: params.get("appointmentId") || undefined })
      .then(() => { if (alive) setVerifyState("ok"); })
      .catch((err: any) => { if (alive) { setVerifyState("error"); setVerifyError(err?.message || "We could not verify this payment yet."); } });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, sessionId]);

  if (verifyState === "checking") {
    return <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
      <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><Loader2 className="h-11 w-11 animate-spin" /></span>
      <h1 className="mt-6 text-3xl font-extrabold text-slate-900 dark:text-white">Verifying payment…</h1>
      <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">Please wait a moment while we confirm your Stripe payment with the server.</p>
    </div>;
  }

  const effectiveKind = verifyState === "error" ? "fail" : kind;
  const cfg = {
    success: { Icon: CheckCircle2, color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300", title: "Payment successful!", text: "Your appointment is confirmed. You will find the booking, doctor details and your PDF invoice in your patient dashboard. Please arrive (or join the video call) a few minutes before your slot." },
    fail: { Icon: XCircle, color: "bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300", title: "Payment failed", text: verifyError ? `${verifyError} Your booking stays Pending until payment succeeds — you can retry from My Appointments.` : "The payment did not go through, so your slot is not confirmed yet. No money was charged. You can retry payment instantly from My Appointments — the booking stays Pending until payment succeeds." },
    cancel: { Icon: Ban, color: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300", title: "Payment cancelled", text: "You cancelled checkout, so this appointment is not confirmed yet. It remains Pending in your dashboard — complete payment with Pay Now whenever you are ready, or cancel the booking if you no longer need it." },
  }[effectiveKind];
  const { Icon } = cfg;
  return <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
    <span className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${cfg.color}`}><Icon className="h-11 w-11" /></span>
    <h1 className="mt-6 text-3xl font-extrabold text-slate-900 dark:text-white">{cfg.title}</h1>
    <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">{cfg.text}</p>
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <Link href="/dashboard/patient" className="btn-primary px-7! py-3!">{effectiveKind === "success" ? "View My Appointments" : "Retry Payment in Dashboard"}</Link>
      <Link href="/doctors" className="btn-outline px-7! py-3!">Find Specialists</Link>
    </div>
  </div>;
}

export default function PaymentResult({ kind }: { kind: "success" | "fail" | "cancel" }) {
  return <Suspense fallback={null}><PaymentResultInner kind={kind} /></Suspense>;
}
