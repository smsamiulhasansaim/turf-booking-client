"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Guard from "./Guard";
import { titleCase } from "@/lib/format";
import type { DashboardStats, Role } from "@/lib/types";

export function StatCards({ stats }: { stats: DashboardStats }) {
  const entries = Object.entries(stats).filter(([, v]) => v !== undefined && v !== null && typeof v !== "object");
  if (!entries.length) return null;
  return (
    <div className="stats">
      {entries.map(([k, v]) => (
        <div key={k} className="stat"><span className="stat-value">{typeof v === "number" ? v.toLocaleString() : v}</span><span className="stat-label">{titleCase(k)}</span></div>
      ))}
    </div>
  );
}

export default function DashboardShell({ title, roles, links, children }: {
  title: string; roles: Role[]; links: { href: string; label: string }[]; children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <Guard roles={roles}>
      <div className="dash">
        <aside className="dash-side">
          <h2>{title}</h2>
          <nav>{links.map((l) => <Link key={l.href} href={l.href} className={pathname === l.href ? "side-link active" : "side-link"}>{l.label}</Link>)}</nav>
        </aside>
        <section className="dash-main">{children}</section>
      </div>
    </Guard>
  );
}

export const OWNER_LINKS = [
  { href: "/dashboard/owner", label: "Overview" },
  { href: "/dashboard/owner/turfs", label: "My Turfs" },
  { href: "/dashboard/owner/bookings", label: "Bookings" },
];
export const ADMIN_LINKS = [
  { href: "/dashboard/admin", label: "Overview" },
  { href: "/dashboard/admin/users", label: "Users" },
  { href: "/dashboard/admin/turfs", label: "Turfs" },
  { href: "/dashboard/admin/bookings", label: "Bookings" },
  { href: "/dashboard/admin/payments", label: "Payments" },
];
export const PLAYER_LINKS = [
  { href: "/dashboard/player", label: "Overview" },
  { href: "/bookings", label: "My Bookings" },
  { href: "/turfs", label: "Find a Turf" },
];
