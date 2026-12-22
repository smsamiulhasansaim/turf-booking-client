"use client";
import { useEffect, useState } from "react";
import BookingTable from "@/components/booking/BookingTable";
import { StatCards } from "./DashboardShell";
import { useList } from "@/hooks/useList";
import { apiList } from "@/lib/api";
import { bookingAmount, type Booking, type DashboardStats } from "@/lib/types";

/**
 * Role overview. The API has no stats endpoint, so every number here is
 * derived from real list responses (bookings are role-scoped server-side:
 * player = own, owner = own turfs', admin = all).
 */
export default function Overview({ title, intro, counts = [], showPlayer = false }: {
  title: string; intro: string;
  counts?: { label: string; path: string; query?: Record<string, string> }[];
  showPlayer?: boolean;
}) {
  const bookings = useList<Booking>("/bookings", {});
  const [extra, setExtra] = useState<DashboardStats>({});

  useEffect(() => {
    let live = true;
    Promise.all(counts.map(async (c) => {
      try { return [c.label, (await apiList(c.path, c.query ?? {})).items.length] as const; }
      catch { return [c.label, "—"] as const; }
    })).then((pairs) => live && setExtra(Object.fromEntries(pairs)));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(counts)]);

  const items = bookings.items;
  const stats: DashboardStats = {
    ...extra,
    totalBookings: items.length,
    confirmed: items.filter((b) => b.status === "confirmed").length,
    pendingPayment: items.filter((b) => b.status === "pending_payment").length,
    confirmedRevenue: `৳${items.filter((b) => b.status === "confirmed")
      .reduce((s, b) => s + bookingAmount(b), 0).toLocaleString("en-IN")}`,
  };

  return (
    <>
      <h1>{title}</h1>
      <p className="muted">{intro}</p>
      {!bookings.loading && !bookings.error && <StatCards stats={stats} />}
      <h2 style={{ marginTop: 28 }}>Recent bookings</h2>
      <BookingTable bookings={items.slice(0, 5)} loading={bookings.loading} error={bookings.error}
        reload={bookings.reload} showPlayer={showPlayer} />
    </>
  );
}
