"use client";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import DashboardShell, { OWNER_LINKS } from "@/components/dashboard/DashboardShell";
import TurfForm from "@/components/turf/TurfForm";
import { ErrorBox, Loading } from "@/components/ui/States";
import { api, errMsg, unwrap } from "@/lib/api";
import type { Turf } from "@/lib/types";

export default function EditTurfPage() {
  const { id } = useParams<{ id: string }>();
  const [turf, setTurf] = useState<Turf | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    setError(null);
    try { setTurf(unwrap<Turf>(await api(`/turfs/${id}`))); }
    catch (e) { setError(errMsg(e)); }
  }, [id]);
  useEffect(() => { void load(); }, [load]);
  return (
    <DashboardShell title="Turf Owner" roles={["owner", "admin"]} links={OWNER_LINKS}>
      {error ? <ErrorBox message={error} onRetry={load} />
        : !turf ? <Loading label="Loading turf…" />
        : <TurfForm initial={turf} />}
    </DashboardShell>
  );
}
