"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { HeartPulse, LogIn } from "lucide-react";
import { toast } from "sonner";
import GoogleButton from "@/src/components/GoogleButton";
import { useAuth } from "@/src/lib/auth";
import { dashboardPath } from "@/src/lib/types";
const DEMO = [
  { label: "Admin", email: "admin@caresync.com", password: "Admin@123" },
  { label: "Doctor", email: "doctor@caresync.com", password: "Doctor@123" },
  { label: "Patient", email: "patient@caresync.com", password: "Patient@123" },
];
export default function LoginPage() {
  const { user, loading, login } = useAuth(); const router = useRouter();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false);
  const showDemo = process.env.NEXT_PUBLIC_SHOW_DEMO_LOGINS !== "false";
  useEffect(() => { if (!loading && user) router.replace(dashboardPath(user.role)); }, [user, loading, router]);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try { const u = await login(email.trim(), password); toast.success(`Welcome back, ${u.name}!`); router.push(dashboardPath(u.role)); }
    catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  };
  return <div className="mx-auto flex max-w-md flex-col px-4 py-14 sm:px-6">
    <div className="text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-600/25"><HeartPulse className="h-8 w-8" /></span>
      <h1 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">Welcome back</h1>
      <p className="mt-1.5 text-slate-600 dark:text-slate-400">Log in to manage your appointments and health records.</p>
    </div>
    <form onSubmit={submit} className="card mt-8 p-6 sm:p-8">
      <div><label className="label" htmlFor="email">Email address</label><input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="input" autoComplete="email" /></div>
      <div className="mt-4"><label className="label" htmlFor="password">Password</label><input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" className="input" autoComplete="current-password" /></div>
      <button disabled={busy} className="btn-primary mt-6 w-full py-3!"><LogIn className="h-5 w-5" /> {busy ? "Logging in…" : "Login"}</button>
      <div className="my-5 flex items-center gap-3 text-xs font-medium text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />OR<span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
      <GoogleButton />
      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">New to CareSync? <Link href="/register" className="font-bold text-teal-600 hover:underline dark:text-teal-400">Create an account</Link></p>
    </form>
    {showDemo && <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50 p-5 dark:border-teal-900/50 dark:bg-teal-900/20">
      <p className="text-sm font-bold text-teal-800 dark:text-teal-200">Demo accounts — click to fill</p>
      <div className="mt-3 space-y-2">{DEMO.map(d =>
        <button key={d.email} onClick={() => { setEmail(d.email); setPassword(d.password); toast.info(`${d.label} demo credentials filled. Hit Login!`); }}
          className="flex w-full items-center justify-between gap-3 rounded-xl bg-white px-4 py-2.5 text-left text-sm shadow-sm transition hover:shadow dark:bg-slate-900">
          <span className="font-bold text-slate-800 dark:text-slate-100">{d.label}</span>
          <span className="truncate text-xs text-slate-500">{d.email} · {d.password}</span>
        </button>)}</div>
    </div>}
  </div>;
}
