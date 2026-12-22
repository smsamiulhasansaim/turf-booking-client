"use client";
import DashboardShell, { ADMIN_LINKS } from "@/components/dashboard/DashboardShell";
import Overview from "@/components/dashboard/Overview";

export default function AdminDashboard() {
  return (
    <DashboardShell title="Admin" roles={["admin"]} links={ADMIN_LINKS}>
      <Overview title="Admin overview" intro="Platform-wide users, turfs, bookings and revenue."
        counts={[{ label: "users", path: "/admin/users" }, { label: "turfs", path: "/turfs" }]} showPlayer />
    </DashboardShell>
  );
}
