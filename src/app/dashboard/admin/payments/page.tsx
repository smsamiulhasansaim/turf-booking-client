"use client";
import { useMemo, useState } from "react";
import DashboardShell, { ADMIN_LINKS } from "@/components/dashboard/DashboardShell";
import { Badge, Empty, ErrorBox, Loading, Pagination } from "@/components/ui/States";
import { useList } from "@/hooks/useList";
import { fmtDate, money } from "@/lib/format";
import { idOf, type Payment } from "@/lib/types";

const LIMIT = 10;

/**
 * The API exposes payments per account (GET /payments/me) but no
 * platform-wide payment ledger yet, so this lists the signed-in admin's own
 * payments and says so plainly instead of inventing platform data.
 */
export default function AdminPaymentsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const { items: all, loading, error, reload } = useList<Payment>("/payments/me", {});
  const filtered = useMemo(() => all.filter((p) => !status || p.status === status), [all, status]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / LIMIT));
  const safePage = Math.min(page, totalPages);
  const items = filtered.slice((safePage - 1) * LIMIT, safePage * LIMIT);

  return (
    <DashboardShell title="Admin" roles={["admin"]} links={ADMIN_LINKS}>
      <div className="section-head">
        <h1>Payments</h1>
        <label className="field"><span>Status</span>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All</option><option value="succeeded">Succeeded</option>
            <option value="pending">Pending</option><option value="failed">Failed</option>
          </select></label>
      </div>
      <p className="muted">
        Showing payments on your admin account. The API does not expose a platform-wide
        payment ledger yet — add <code>GET /admin/payments</code> on the server to list everyone&apos;s.
      </p>
      {loading ? <Loading label="Loading payments…" />
        : error ? <ErrorBox message={error} onRetry={reload} />
        : items.length === 0 ? <Empty title="No payments found" />
        : (
          <>
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Provider ref</th><th>Booking</th><th>Provider</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>{items.map((p) => (
                <tr key={idOf(p)}>
                  <td data-label="Provider ref"><code>{p.providerRef || idOf(p)}</code></td>
                  <td data-label="Booking">{p.bookingId ? `${p.bookingId.slice(0, 8)}…` : "—"}</td>
                  <td data-label="Provider">{p.provider || p.method || "—"}</td>
                  <td data-label="Amount">{money(p.amountMinor !== undefined ? p.amountMinor / 100 : p.amount)}</td>
                  <td data-label="Status"><Badge value={p.status} /></td>
                  <td data-label="Date">{fmtDate(p.createdAt)}</td>
                </tr>))}
              </tbody>
            </table></div>
            <Pagination page={safePage} totalPages={totalPages} onPage={setPage} />
          </>
        )}
    </DashboardShell>
  );
}
