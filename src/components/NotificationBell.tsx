"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, BellRing, CheckCheck } from "lucide-react";
import { apiGet, apiPut } from "@/src/lib/api";
import { useLang } from "@/src/lib/i18n";
import type { AppNotification } from "@/src/lib/types";

export default function NotificationBell() {
  const { t } = useLang();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const d = await apiGet("/api/notifications");
      setItems(d.notifications || []);
      setUnread(d.unreadCount || 0);
    } catch { /* bell stays quiet if the API is unreachable */ }
  }, []);
  useEffect(() => { load(); const id = setInterval(load, 60000); return () => clearInterval(id); }, [load]);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, []);

  const markRead = async (n: AppNotification) => {
    if (n.read) return;
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    setUnread((u) => Math.max(0, u - 1));
    try { await apiPut(`/api/notifications/${n.id}/read`); } catch { load(); }
  };
  const markAll = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, read: true }))); setUnread(0);
    try { await apiPut("/api/notifications/read-all"); } catch { load(); }
  };

  return <div className="relative" ref={ref}>
    <button onClick={() => { setOpen(!open); if (!open) load(); }} aria-label={t("nav.notifications")}
      className="relative rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-teal-400 hover:text-teal-600 dark:border-slate-700 dark:text-slate-300 dark:hover:text-teal-400">
      {unread > 0 ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
      {unread > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">{unread > 9 ? "9+" : unread}</span>}
    </button>
    {open && <div className="absolute right-0 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
        <p className="font-bold text-slate-900 dark:text-white">{t("nav.notifications")}</p>
        {unread > 0 && <button onClick={markAll} className="flex items-center gap-1 text-xs font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400"><CheckCheck className="h-3.5 w-3.5" />{t("nav.markAllRead")}</button>}
      </div>
      <div className="max-h-96 overflow-y-auto">
        {items.length === 0
          ? <p className="px-4 py-6 text-center text-sm text-slate-400">{t("nav.noNotifications")}</p>
          : items.map((n) => <button key={n.id} onClick={() => markRead(n)}
              className={`block w-full border-b border-slate-50 px-4 py-3 text-left transition hover:bg-teal-50/60 dark:border-slate-800/60 dark:hover:bg-slate-800 ${n.read ? "opacity-60" : ""}`}>
              <span className="flex items-start gap-2">
                {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal-500" />}
                <span>
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{n.title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">{n.message}</span>
                  <span className="mt-1 block text-[11px] text-slate-400">{n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}</span>
                </span>
              </span>
            </button>)}
      </div>
    </div>}
  </div>;
}
