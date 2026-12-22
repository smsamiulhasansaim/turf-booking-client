"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/lib/types";

export default function Header() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const link = (href: string, label: string) => (
    <Link key={href} href={href} className={pathname === href ? "nav-link active" : "nav-link"} onClick={() => setOpen(false)}>{label}</Link>
  );
  return (
    <header className="header">
      <div className="container header-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">TB</span><span className="brand-text">{process.env.NEXT_PUBLIC_APP_NAME || "Turf Booking"}<small>Play more. Wait less.</small></span>
        </Link>
        <button className="menu-btn" aria-expanded={open} aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? "✕" : "☰"}</button>
        <nav className={`nav ${open ? "nav-open" : ""}`}>
          {link("/", "Home")}
          {link("/turfs", "Find a Turf")}
          {user && link("/bookings", "My Bookings")}
          {user && link(dashboardPath(user), "Dashboard")}
          {!loading && !user && <>{link("/login", "Login")}<Link href="/register" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>Register</Link></>}
          {user && (
            <span className="user-chip">
              <span className="user-name">{user.name} <em>({user.role})</em></span>
              <button className="btn btn-ghost btn-sm" onClick={() => { logout(); setOpen(false); router.push("/"); }}>Logout</button>
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}
