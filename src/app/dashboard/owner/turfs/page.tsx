"use client";
import Link from "next/link";
import { useState } from "react";
import DashboardShell, { OWNER_LINKS } from "@/components/dashboard/DashboardShell";
import { Badge, Empty, ErrorBox, Loading, Pagination } from "@/components/ui/States";
import { useList } from "@/hooks/useList";
import { api, errMsg } from "@/lib/api";
import { money } from "@/lib/format";
import { idOf, turfPrice, type Turf } from "@/lib/types";

const LIMIT = 10;

export default function OwnerTurfsPage() {
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);
  const { items: all, loading, error, reload } = useList<Turf>("/turfs", { mine: "true" });
  const totalPages = Math.max(1, Math.ceil(all.length / LIMIT));
  const items = all.slice((Math.min(page, totalPages) - 1) * LIMIT, Math.min(page, totalPages) * LIMIT);

  async function deactivate(t: Turf) {
    if (!confirm(`Deactivate "${t.name}"? It will stop appearing in search; booking history is kept.`)) return;
    try { await api(`/turfs/${idOf(t)}`, { method: "DELETE" }); setNotice("Turf deactivated."); void reload(); }
    catch (e) { setNotice(errMsg(e)); }
  }
  async function reactivate(t: Turf) {
    try {
      await api(`/turfs/${idOf(t)}`, { method: "PATCH", body: JSON.stringify({ isActive: true }) });
      setNotice("Turf reactivated."); void reload();
    } catch (e) { setNotice(errMsg(e)); }
  }

  return (
    <DashboardShell title="Turf Owner" roles={["owner", "admin"]} links={OWNER_LINKS}>
      <div className="section-head">
        <h1>My turfs</h1>
        <Link className="btn btn-primary" href="/dashboard/owner/turfs/new">+ Add turf</Link>
      </div>
      {notice && <p className="alert alert-ok" role="status">{notice}</p>}
      {loading ? <Loading label="Loading your turfs…" />
        : error ? <ErrorBox message={error} onRetry={reload} />
        : all.length === 0 ? <Empty title="No turfs yet" hint="List your first turf to start taking bookings."
            action={<Link className="btn btn-primary" href="/dashboard/owner/turfs/new">Add a turf</Link>} />
        : (
          <>
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Name</th><th>Location</th><th>Surface</th><th>Price/hour</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{items.map((t) => (
                <tr key={idOf(t)}>
                  <td data-label="Name"><Link href={`/turfs/${idOf(t)}`}>{t.name}</Link></td>
                  <td data-label="Location">{[t.address, t.city].filter(Boolean).join(", ") || "—"}</td>
                  <td data-label="Surface">{t.surface || "—"}</td>
                  <td data-label="Price">{money(turfPrice(t))}</td>
                  <td data-label="Status"><Badge value={t.isActive === false ? "inactive" : "active"} /></td>
                  <td data-label="Actions"><div className="row-actions">
                    <Link className="btn btn-ghost btn-sm" href={`/dashboard/owner/turfs/${idOf(t)}/edit`}>Edit</Link>
                    {t.isActive === false
                      ? <button className="btn btn-primary btn-sm" onClick={() => reactivate(t)}>Reactivate</button>
                      : <button className="btn btn-danger btn-sm" onClick={() => deactivate(t)}>Deactivate</button>}
                  </div></td>
                </tr>))}
              </tbody>
            </table></div>
            <Pagination page={Math.min(page, totalPages)} totalPages={totalPages} onPage={setPage} />
          </>
        )}
    </DashboardShell>
  );
}
