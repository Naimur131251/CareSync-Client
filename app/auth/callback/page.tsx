"use client";
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HeartPulse } from "lucide-react";
import { toast } from "sonner";
import { apiGet } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { dashboardPath } from "@/lib/types";
function CallbackInner() {
  const params = useSearchParams(); const router = useRouter(); const { setUser } = useAuth();
  useEffect(() => {
    const token = params.get("token");
    if (!token) { toast.error("Google sign-in did not return a token. Please try again."); router.replace("/login"); return; }
    localStorage.setItem("caresync-token", token);
    apiGet("/api/auth/me").then(d => {
      if (d.user) { localStorage.setItem("caresync-user", JSON.stringify(d.user)); setUser(d.user); toast.success(`Welcome, ${d.user.name}!`); router.replace(dashboardPath(d.user.role)); }
      else throw new Error("No user returned");
    }).catch(() => { localStorage.removeItem("caresync-token"); toast.error("Could not complete Google sign-in. Please log in with email instead."); router.replace("/login"); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div className="flex flex-col items-center px-4 py-28 text-center">
    <span className="flex h-16 w-16 animate-pulse items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-600/25"><HeartPulse className="h-9 w-9" /></span>
    <h1 className="mt-5 text-2xl font-extrabold text-slate-900 dark:text-white">Completing your sign-in…</h1>
    <p className="mt-2 text-slate-500 dark:text-slate-400">One moment while we sync your CareSync account.</p>
  </div>;
}
export default function AuthCallbackPage() { return <Suspense fallback={<div className="py-28 text-center text-slate-500">Completing your sign-in…</div>}><CallbackInner /></Suspense>; }
