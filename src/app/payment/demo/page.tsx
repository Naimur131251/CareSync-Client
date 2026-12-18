"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CreditCard, FlaskConical, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageEnter, Reveal } from "@/src/components/Animate";
import { apiPost } from "@/src/lib/api";
import { useLang } from "@/src/lib/i18n";
function DemoInner() {
  const { t } = useLang();
  const params = useSearchParams(); const router = useRouter();
  const txn = params.get("txn") || ""; const appointment = params.get("appointment") || "";
  const [busy, setBusy] = useState("");
  const act = async (outcome: "success" | "fail" | "cancel") => {
    if (!txn) { toast.error(t("pay.missingTxn")); return; }
    setBusy(outcome);
    try {
      await apiPost("/api/payments/demo/confirm", { transactionId: txn, outcome });
      router.push(outcome === "success" ? "/payment/success" : outcome === "fail" ? "/payment/fail" : "/payment/cancel");
    } catch (e: any) { toast.error(e.message); setBusy(""); }
  };
  return <PageEnter className="mx-auto max-w-md px-4 py-14 sm:px-6">
    <Reveal delay={0.05}><div className="card overflow-hidden">
      <div className="bg-linear-to-r from-[#0a1628] to-teal-800 px-6 py-6 text-white">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-amber-950"><FlaskConical className="h-3.5 w-3.5" /> {t("pay.demoBadge")}</span>
        <h1 className="mt-3 text-2xl font-extrabold">{t("pay.checkoutTitle")}</h1>
        <p className="mt-1 text-sm text-slate-300">{t("pay.demoSub")}</p>
      </div>
      <div className="p-6">
        <dl className="space-y-2.5 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-slate-500">{t("pay.txnId")}</dt><dd className="break-all text-right font-mono font-semibold text-slate-900 dark:text-white">{txn || "—"}</dd></div>
          {appointment && <div className="flex justify-between gap-4"><dt className="text-slate-500">{t("pay.appointment")}</dt><dd className="break-all text-right font-mono font-semibold text-slate-900 dark:text-white">{appointment}</dd></div>}
          <div className="flex justify-between gap-4"><dt className="text-slate-500">{t("pay.gateway")}</dt><dd className="font-semibold text-slate-900 dark:text-white">{t("pay.gatewayValue")}</dd></div>
        </dl>
        <button onClick={() => act("success")} disabled={!!busy} className="btn-primary mt-6 w-full py-3!.5 text-base!"><CreditCard className="h-5 w-5" /> {busy === "success" ? t("pay.processing") : t("common.payNow")}</button>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button onClick={() => act("fail")} disabled={!!busy} className="btn-outline py-2!.5">{busy === "fail" ? t("pay.processing") : t("pay.simulateFail")}</button>
          <button onClick={() => act("cancel")} disabled={!!busy} className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-5 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60 dark:border-rose-900/50 dark:hover:bg-rose-900/20"><XCircle className="h-4 w-4" /> {busy === "cancel" ? t("pay.processing") : t("common.cancel")}</button>
        </div>
        <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-slate-400"><ShieldCheck className="h-4 w-4 text-teal-500" /> {t("pay.noRealMoney")}<Link href="/dashboard/patient" className="font-semibold text-teal-600 hover:underline">{t("pay.backDashboard")}</Link></p>
      </div>
    </div></Reveal>
  </PageEnter>;
}
function LoadingCheckout() { const { t } = useLang(); return <PageEnter className="py-28 text-center text-slate-500">{t("pay.loadingCheckout")}</PageEnter>; }
export default function DemoPaymentPage() { return <Suspense fallback={<LoadingCheckout />}><DemoInner /></Suspense>; }
