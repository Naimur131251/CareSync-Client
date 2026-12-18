"use client";
// Auth context over BetterAuth: login/register hit the server wrapper
// routes (BetterAuth email/password server-side) and store the JWT-plugin
// token; API calls send it as Authorization: Bearer. Google + sign-out use
// the BetterAuth client (lib/auth-client.ts).
import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { apiGet, apiPost } from "./api";
import { authClient } from "./auth-client";
import type { User } from "./types";
interface AuthCtx { user: User | null; loading: boolean; login: (email: string, password: string) => Promise<User>; register: (payload: Record<string, unknown>) => Promise<User>; logout: () => void; setUser: (u: User | null) => void; refresh: () => Promise<void>; }
const Ctx = createContext<AuthCtx | null>(null);
function persist(token: string, user: User) { localStorage.setItem("caresync-token", token); localStorage.setItem("caresync-user", JSON.stringify(user)); }
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const setUser = useCallback((u: User | null) => { setUserState(u); if (u) localStorage.setItem("caresync-user", JSON.stringify(u)); }, []);
  const refresh = useCallback(async () => { try { const d = await apiGet("/api/auth/me"); if (d.user) setUser(d.user); } catch { /* keep cached */ } }, [setUser]);
  useEffect(() => {
    try { const raw = localStorage.getItem("caresync-user"); if (raw) setUserState(JSON.parse(raw)); } catch {}
    const token = localStorage.getItem("caresync-token");
    if (token) { refresh().finally(() => setLoading(false)); } else setLoading(false);
  }, [refresh]);
  const login = async (email: string, password: string) => { const d = await apiPost("/api/auth/login", { email, password }); persist(d.token, d.user); setUserState(d.user); return d.user as User; };
  const register = async (payload: Record<string, unknown>) => { const d = await apiPost("/api/auth/register", payload); if (d.token && d.user) { persist(d.token, d.user); setUserState(d.user); } return d.user as User; };
  const logout = () => { localStorage.removeItem("caresync-token"); localStorage.removeItem("caresync-user"); setUserState(null); authClient.signOut().catch(() => {}); };
  return <Ctx.Provider value={{ user, loading, login, register, logout, setUser, refresh }}>{children}</Ctx.Provider>;
}
export function useAuth() { const c = useContext(Ctx); if (!c) throw new Error("useAuth must be used inside AuthProvider"); return c; }
