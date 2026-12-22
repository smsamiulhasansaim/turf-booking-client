"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import DashboardShell, { ADMIN_LINKS } from "@/components/dashboard/DashboardShell";
import { Badge, Empty, ErrorBox, Loading, Pagination } from "@/components/ui/States";
import { useList } from "@/hooks/useList";
import { api, errMsg } from "@/lib/api";
import { money } from "@/lib/format";
import { idOf, turfPrice, type Turf } from "@/lib/types";

const LIMIT = 10;

export default function AdminTurfsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  // Admins see every turf (including inactive) from GET /turfs.
  const { items: all, loading, error, reload } = useList<Turf>("/turfs", {});
  const filtered = useMemo(() => all.filter((t) =>
    !status || (status === "active" ? t.isActive !== false : t.isActive === false)), [all, status]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / LIMIT));
  const safePage = Math.min(page, totalPages);
  const items = filtered.slice((safePage - 1) * LIMIT, safePage * LIMIT);

  async function setActive(t: Turf, isActive: boolean) {
    try {
      await api(`/turfs/${idOf(t)}`, { method: "PATCH", body: JSON.stringify({ isActive }) });
      setNotice(`"${t.name}" ${isActive ? "activated" : "deactivated"}.`);
      void reload();
    } catch (e) { setNotice(errMsg(e)); }
  }

  return (
    <DashboardShell title="Admin" roles={["admin"]} links={ADMIN_LINKS}>
      <div className="section-head">
        <h1>All turfs</h1>
        <label className="field"><span>Status</span>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All</option><option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select></label>
      </div>
      {notice && <p className="alert alert-ok" role="status">{notice}</p>}
      {loading ? <Loading label="Loading turfs…" />
        : error ? <ErrorBox message={error} onRetry={reload} />
        : items.length === 0 ? <Empty title="No turfs found" />
        : (
          <>
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Name</th><th>Owner ID</th><th>Location</th><th>Price/hour</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{items.map((t) => (
                <tr key={idOf(t)}>
                  <td data-label="Name"><Link href={`/turfs/${idOf(t)}`}>{t.name}</Link></td>
                  <td data-label="Owner">{t.ownerId ? `${t.ownerId.slice(0, 8)}…` : "—"}</td>
                  <td data-label="Location">{[t.address, t.city].filter(Boolean).join(", ") || "—"}</td>
                  <td data-label="Price">{money(turfPrice(t))}</td>
                  <td data-label="Status"><Badge value={t.isActive === false ? "inactive" : "active"} /></td>
                  <td data-label="Actions"><div className="row-actions">
                    <Link className="btn btn-ghost btn-sm" href={`/dashboard/owner/turfs/${idOf(t)}/edit`}>Edit</Link>
                    {t.isActive === false
                      ? <button className="btn btn-primary btn-sm" onClick={() => setActive(t, true)}>Activate</button>
                      : <button className="btn btn-danger btn-sm" onClick={() => setActive(t, false)}>Deactivate</button>}
                  </div></td>
                </tr>))}
              </tbody>
            </table></div>
            <Pagination page={safePage} totalPages={totalPages} onPage={setPage} />
          </>
        )}
    </DashboardShell>
  );
}
