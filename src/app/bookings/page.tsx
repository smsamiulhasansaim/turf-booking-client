"use client";
import Link from "next/link";
import { useState } from "react";
import Guard from "@/components/dashboard/Guard";
import BookingTable from "@/components/booking/BookingTable";
import { useList } from "@/hooks/useList";
import { api, errMsg } from "@/lib/api";
import { idOf, type Booking } from "@/lib/types";

export default function MyBookingsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const { items, meta, loading, error, reload } = useList<Booking>("/bookings", { page, limit: 10, status });

  async function cancel(b: Booking) {
    if (!confirm("Cancel this booking?")) return;
    setNotice(null);
    try {
      await api(`/bookings/${idOf(b)}/cancel`, { method: "POST" });
      setNotice("Booking cancelled.");
      void reload();
    } catch (e) { setNotice(errMsg(e)); }
  }

  return (
    <Guard>
      <div className="section-head">
        <div><h1>My bookings</h1><p className="muted">Upcoming and past slots, with payment status.</p></div>
        <label className="field"><span>Status</span>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All</option><option value="pending_payment">Pending payment</option>
            <option value="confirmed">Confirmed</option><option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select></label>
      </div>
      {notice && <p className="alert alert-ok" role="status">{notice}</p>}
      <BookingTable bookings={items} loading={loading} error={error} reload={reload} meta={meta} onPage={setPage}
        actions={(b) => (
          <>
            {b.status === "pending_payment" && (
              <Link className="btn btn-primary btn-sm" href={`/checkout/${idOf(b)}`}>Pay now</Link>)}
            {(b.status === "pending_payment" || b.status === "confirmed") && (
              <button className="btn btn-ghost btn-sm" onClick={() => cancel(b)}>Cancel</button>)}
          </>
        )} />
    </Guard>
  );
}
