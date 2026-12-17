export const formatBDT = (n?: number | null) => `৳${Number(n || 0).toLocaleString("en-IN")}`;
export function formatDate(d?: string) { if (!d) return "—"; const dt = new Date(d); return isNaN(dt.getTime()) ? d : dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", weekday: "short" }); }
export function formatTime(t?: string) { if (!t) return "—"; const m = t.match(/^(\d{1,2}):(\d{2})/); if (!m) return t; let h = +m[1]; const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return `${h}:${m[2]} ${ap}`; }
export const initials = (name?: string) => (name || "C").split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
