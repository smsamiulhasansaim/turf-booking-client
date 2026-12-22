"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { errMsg } from "@/lib/api";
import { dashboardPath, type Role } from "@/lib/types";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { login, register } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "player" as Role });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const user = mode === "login"
        ? await login(form.email.trim(), form.password)
        : await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role });
      router.push(next && next.startsWith("/") ? next : dashboardPath(user));
    } catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  }

  return (
    <div className="auth-wrap">
      <div className="panel">
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="muted">{mode === "login" ? "Log in to book turfs and manage your bookings." : "Players book slots; owners list their turfs."}</p>
        <form className="form" onSubmit={submit}>
          {mode === "register" && (
            <>
              <label className="field"><span>Full name</span>
                <input required autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} /></label>
              <label className="field"><span>I am a…</span>
                <select value={form.role} onChange={(e) => set("role", e.target.value)}>
                  <option value="player">Player — I book turfs</option>
                  <option value="owner">Turf owner — I list turfs</option>
                </select></label>
            </>
          )}
          <label className="field"><span>Email</span>
            <input type="email" required autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></label>
          <label className="field"><span>Password</span>
            <input type="password" required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={form.password} onChange={(e) => set("password", e.target.value)} /></label>
          {error && <p className="alert" role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Please wait…" : mode === "login" ? "Login" : "Register"}
          </button>
        </form>
        <p className="muted" style={{ marginTop: 16 }}>
          {mode === "login"
            ? <>New here? <Link href="/register">Create an account</Link></>
            : <>Already registered? <Link href="/login">Login</Link></>}
        </p>
      </div>
    </div>
  );
}
