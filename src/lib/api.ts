export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
export function getToken() { return typeof window !== "undefined" ? localStorage.getItem("caresync-token") : null; }
export class ApiError extends Error { status: number; constructor(msg: string, status: number) { super(msg); this.status = status; } }
export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) } });
  } catch { throw new ApiError("Could not reach the ShebaSlot server. Please check your connection and try again.", 0); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data?.message || data?.error || `Request failed (${res.status})`, res.status);
  return data as T;
}
export const apiGet = <T = any>(p: string) => apiFetch<T>(p);
export const apiPost = <T = any>(p: string, body?: unknown) => apiFetch<T>(p, { method: "POST", body: JSON.stringify(body ?? {}) });
export const apiPut = <T = any>(p: string, body?: unknown) => apiFetch<T>(p, { method: "PUT", body: JSON.stringify(body ?? {}) });
export const apiDelete = <T = any>(p: string) => apiFetch<T>(p, { method: "DELETE" });
