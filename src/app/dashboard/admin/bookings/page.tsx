"use client";
import { useState } from "react";
import DashboardShell, { ADMIN_LINKS } from "@/components/dashboard/DashboardShell";
import BookingTable from "@/components/booking/BookingTable";
import { useList } from "@/hooks/useList";
import { api, errMsg } from "@/lib/api";
import { idOf, type Booking } from "@/lib/types";

export default function AdminBookingsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  // GET /bookings returns every booking for admins.
  const { items, meta, loading, error, reload } = useList<Booking>("/bookings", { page, limit: 10, status });

  async function cancel(b: Booking) {
    if (!confirm("Cancel this booking? The slot will be freed.")) return;
    try {
      await api(`/bookings/${idOf(b)}/cancel`, { method: "POST" });
      setNotice("Booking cancelled.");
      void reload();
    } catch (e) { setNotice(errMsg(e)); }
  }

  return (
    <DashboardShell title="Admin" roles={["admin"]} links={ADMIN_LINKS}>
      <div className="section-head">
        <h1>All bookings</h1>
        <label className="field"><span>Status</span>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All</option><option value="pending_payment">Pending payment</option>
            <option value="confirmed">Confirmed</option><option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select></label>
      </div>
      {notice && <p className="alert alert-ok" role="status">{notice}</p>}
      <BookingTable bookings={items} loading={loading} error={error} reload={reload} meta={meta} onPage={setPage} showPlayer
        actions={(b) => (b.status === "pending_payment" || b.status === "confirmed")
          ? <button className="btn btn-danger btn-sm" onClick={() => cancel(b)}>Cancel</button> : null} />
    </DashboardShell>
  );
}
