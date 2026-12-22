"use client";
import DashboardShell, { OWNER_LINKS } from "@/components/dashboard/DashboardShell";
import Overview from "@/components/dashboard/Overview";

export default function OwnerDashboard() {
  return (
    <DashboardShell title="Turf Owner" roles={["owner", "admin"]} links={OWNER_LINKS}>
      <Overview title="Owner overview" intro="Your turfs, bookings and earnings."
        counts={[{ label: "myTurfs", path: "/turfs", query: { mine: "true" } }]} showPlayer />
    </DashboardShell>
  );
}
