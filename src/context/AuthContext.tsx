"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, getToken, setToken, unwrap } from "@/lib/api";
import type { Role, User } from "@/lib/types";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: { name: string; email: string; password: string; role: Role }) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
}
const Ctx = createContext<AuthCtx | null>(null);

function extractAuth(payload: unknown): { user: User; token?: string } {
  const root = (payload ?? {}) as Record<string, unknown>;
  const data = (unwrap(payload) ?? {}) as Record<string, unknown>;
  const user = ((data.user ?? root.user ?? data) || {}) as User;
  const token = (data.token ?? data.accessToken ?? root.token ?? root.accessToken) as string | undefined;
  return { user, token };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getToken()) { setUser(null); setLoading(false); return; }
    try {
      const res = await api("/auth/me");
      const { user: u } = extractAuth(res);
      setUser(u?.email ? u : null);
    } catch { setUser(null); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const finish = (payload: unknown) => {
    const { user: u, token } = extractAuth(payload);
    if (token) setToken(token);
    if (!u?.email) throw new Error("Login succeeded but the API returned no user. Check the auth response shape.");
    setUser(u);
    return u;
  };

  return (
    <Ctx.Provider
      value={{
        user, loading, refresh,
        login: async (email, password) => finish(await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) })),
        register: async (payload) => finish(await api("/auth/register", { method: "POST", body: JSON.stringify(payload) })),
        logout: () => { setToken(null); setUser(null); },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside <AuthProvider>");
  return c;
}
