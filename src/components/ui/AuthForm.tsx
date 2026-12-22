"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { errMsg } from "@/lib/api";
import { dashboardPath, type Role } from "@/lib/types";
import { HERO_PHOTO } from "@/lib/turfPhotos";

const DEMO = [
  { label: "Player demo", email: "player@turfbooking.demo", password: "Player@12345" },
  { label: "Owner demo", email: "owner@turfbooking.demo", password: "Owner@12345" },
  { label: "Admin demo", email: "admin@turfbooking.demo", password: "Admin@12345" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { login, register } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "player" as Role });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const isLogin = mode === "login";

  const strength = useMemo(() => {
    const p = form.password;
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
    if (/\d/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  }, [form.password]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const user = isLogin
        ? await login(form.email.trim(), form.password)
        : await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role });
      router.push(next && next.startsWith("/") ? next : dashboardPath(user));
    } catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  }

  return (
    <div className="auth-shell">
      <section className="auth-visual" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="auth-photo" src={HERO_PHOTO} alt="" />
        <div className="auth-visual-shade" />
        <div className="auth-visual-content">
          <span className="auth-live-badge"><i /> Live slots · Instant booking</span>
          <h2>Your next match<br />starts here.</h2>
          <p>Real turfs, real availability, confirmed in minutes — no double bookings, ever.</p>
          <div className="auth-perks">
            <span>✓ Server-side slot locking</span>
            <span>✓ Transparent hourly pricing</span>
            <span>✓ Player, owner &amp; admin dashboards</span>
          </div>
        </div>
        <div className="auth-float-chip chip-a"><strong>6</strong><small>turfs live</small></div>
        <div className="auth-float-chip chip-b"><strong>3</strong><small>roles, one platform</small></div>
      </section>

      <section className="auth-card">
        <div className="auth-tabs" role="tablist" aria-label="Authentication">
          <Link href="/login" className={isLogin ? "active" : ""} role="tab" aria-selected={isLogin}>Login</Link>
          <Link href="/register" className={!isLogin ? "active" : ""} role="tab" aria-selected={!isLogin}>Register</Link>
          <span className={`auth-tab-glider ${isLogin ? "" : "right"}`} />
        </div>

        <span className="eyebrow dark">{isLogin ? "Welcome back" : "Join Turf Booking"}</span>
        <h1>{isLogin ? "Back on the pitch" : "Create your account"}</h1>
        <p className="muted auth-sub">
          {isLogin ? "Log in to book turfs and manage your bookings." : "Players book slots in minutes; owners list turfs and manage every booking."}
        </p>

        <form className="form auth-form" onSubmit={submit}>
          {!isLogin && (
            <>
              <label className="field"><span>Full name</span>
                <span className="input-wrap">
                  <Icon d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                  <input required autoComplete="name" placeholder="e.g. S M Samiul Hasan" value={form.name} onChange={(e) => set("name", e.target.value)} />
                </span>
              </label>
              <div className="field"><span>I am a…</span>
                <div className="role-grid">
                  <button type="button" className={`role-card ${form.role === "player" ? "selected" : ""}`} onClick={() => set("role", "player")} aria-pressed={form.role === "player"}>
                    <strong>Player</strong><small>I book turfs &amp; play</small>
                  </button>
                  <button type="button" className={`role-card ${form.role === "owner" ? "selected" : ""}`} onClick={() => set("role", "owner")} aria-pressed={form.role === "owner"}>
                    <strong>Turf owner</strong><small>I list &amp; manage turfs</small>
                  </button>
                </div>
              </div>
            </>
          )}

          <label className="field"><span>Email</span>
            <span className="input-wrap">
              <Icon d="M4 6h16v12H4zM4 7l8 6 8-6" />
              <input type="email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => set("email", e.target.value)} />
            </span>
          </label>

          <label className="field"><span>Password</span>
            <span className="input-wrap">
              <Icon d="M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5z" />
              <input type={show ? "text" : "password"} required minLength={6} placeholder="••••••••"
                autoComplete={isLogin ? "current-password" : "new-password"}
                value={form.password} onChange={(e) => set("password", e.target.value)} />
              <button type="button" className="show-btn" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
                {show ? "Hide" : "Show"}
              </button>
            </span>
          </label>

          {!isLogin && form.password && (
            <div className="strength" aria-live="polite">
              <div className="strength-bars">{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= strength ? "on" : ""} />)}</div>
              <small>{strength <= 2 ? "Weak — add length, numbers & symbols" : strength <= 4 ? "Good password" : "Strong password"}</small>
            </div>
          )}

          {error && <p className="alert auth-error" role="alert">{error}</p>}

          <button className="btn btn-primary auth-submit" disabled={busy}>
            {busy ? <><span className="btn-spinner" /> Please wait…</> : isLogin ? "Login & play →" : "Create account →"}
          </button>
        </form>

        {isLogin && (
          <div className="demo-box">
            <span>Try a demo account — one tap fills the form</span>
            <div className="demo-row">
              {DEMO.map((d) => (
                <button key={d.email} type="button" className="demo-chip"
                  onClick={() => { setForm((f) => ({ ...f, email: d.email, password: d.password })); setError(null); }}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="muted auth-switch">
          {isLogin
            ? <>New here? <Link href="/register">Create an account</Link></>
            : <>Already registered? <Link href="/login">Login</Link></>}
        </p>
      </section>
    </div>
  );
}
