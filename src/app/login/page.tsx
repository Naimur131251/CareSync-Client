"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { HeartPulse, LogIn } from "lucide-react";
import { toast } from "sonner";
import GoogleButton from "@/src/components/GoogleButton";
import { PageEnter, Reveal } from "@/src/components/Animate";
import { useAuth } from "@/src/lib/auth";
import { useLang } from "@/src/lib/i18n";
import { dashboardPath } from "@/src/lib/types";
export default function LoginPage() {
  const { user, loading, login } = useAuth(); const router = useRouter(); const { t } = useLang();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { if (!loading && user) router.replace(dashboardPath(user.role)); }, [user, loading, router]);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try { const u = await login(email.trim(), password); toast.success(t("auth.welcomeBackName").replace("{name}", u.name)); router.push(dashboardPath(u.role)); }
    catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  };
  return <div className="mx-auto flex max-w-md flex-col px-4 py-14 sm:px-6">
    <PageEnter className="text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-600/25"><HeartPulse className="h-8 w-8" /></span>
      <h1 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">{t("auth.welcomeBack")}</h1>
      <p className="mt-1.5 text-slate-600 dark:text-slate-400">{t("auth.loginSub")}</p>
    </PageEnter>
    <Reveal delay={0.05}><form onSubmit={submit} className="card mt-8 p-6 sm:p-8">
      <div><label className="label" htmlFor="email">{t("common.email")}</label><input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder={t("common.emailPlaceholder")} className="input" autoComplete="email" /></div>
      <div className="mt-4"><label className="label" htmlFor="password">{t("common.password")}</label><input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder={t("auth.passwordPlaceholder")} className="input" autoComplete="current-password" /></div>
      <button disabled={busy} className="btn-primary mt-6 w-full py-3!"><LogIn className="h-5 w-5" /> {busy ? t("auth.loggingIn") : t("nav.login")}</button>
      <div className="my-5 flex items-center gap-3 text-xs font-medium text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />{t("common.or")}<span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
      <GoogleButton />
      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">{t("auth.newTo")}<Link href="/register" className="font-bold text-teal-600 hover:underline dark:text-teal-400">{t("auth.createAccount")}</Link></p>
    </form></Reveal>
  </div>;
}
