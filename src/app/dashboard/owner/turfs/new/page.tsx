"use client";
import DashboardShell, { OWNER_LINKS } from "@/components/dashboard/DashboardShell";
import TurfForm from "@/components/turf/TurfForm";

export default function Page() {
  return (
    <DashboardShell title="Turf Owner" roles={["owner", "admin"]} links={OWNER_LINKS}>
      <TurfForm />
    </DashboardShell>
  );
}
