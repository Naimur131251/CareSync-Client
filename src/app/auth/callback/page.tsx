"use client";
import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import { HeartPulse } from "lucide-react";
import { toast } from "sonner";
import { PageEnter } from "@/src/components/Animate";
import { API_BASE, apiGet } from "@/src/lib/api";
import { useAuth } from "@/src/lib/auth";
import { dashboardPath } from "@/src/lib/types";
import { useLang } from "@/src/lib/i18n";
function CallbackInner() {
  const router = useRouter(); const { setUser } = useAuth(); const { t } = useLang();
  useEffect(() => {
    // BetterAuth Google flow lands here with a session cookie on the API
    // domain. Exchange it for a JWT-plugin token, then load the app user
    // (provisioned as patient server-side on first Google sign-in).
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/token`, { credentials: "include" });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.token) throw new Error("No token returned");
        localStorage.setItem("caresync-token", data.token);
        const d = await apiGet("/api/auth/me");
        if (!d.user) throw new Error("No user returned");
        localStorage.setItem("caresync-user", JSON.stringify(d.user));
        setUser(d.user);
        toast.success(t("auth.welcome").replace("{name}", d.user.name));
        router.replace(dashboardPath(d.user.role));
      } catch {
        localStorage.removeItem("caresync-token");
        toast.error(t("auth.googleFailed"));
        router.replace("/login");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <PageEnter className="flex flex-col items-center px-4 py-28 text-center">
    <span className="flex h-16 w-16 animate-pulse items-center justify-center rounded-2xl bg-linear-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-600/25"><HeartPulse className="h-9 w-9" /></span>
    <h1 className="mt-5 text-2xl font-extrabold text-slate-900 dark:text-white">{t("auth.completing")}</h1>
    <p className="mt-2 text-slate-500 dark:text-slate-400">{t("auth.syncing")}</p>
  </PageEnter>;
}
export default function AuthCallbackPage() { const { t } = useLang(); return <Suspense fallback={<PageEnter className="py-28 text-center text-slate-500">{t("auth.completing")}</PageEnter>}><CallbackInner /></Suspense>; }
