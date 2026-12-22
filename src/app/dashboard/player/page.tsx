"use client";
import Link from "next/link";
import DashboardShell, { PLAYER_LINKS } from "@/components/dashboard/DashboardShell";
import BookingTable from "@/components/booking/BookingTable";
import { StatCards } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { useList } from "@/hooks/useList";
import { bookingAmount, type Booking } from "@/lib/types";

/** Player stats are derived from the player's own real bookings — no extra endpoint needed. */
export default function PlayerDashboard() {
  const { user } = useAuth();
  const { items, loading, error, reload } = useList<Booking>("/bookings", {});
  const upcoming = items.filter((b) => b.status === "confirmed").length;
  const unpaid = items.filter((b) => b.status === "pending_payment").length;
  const spent = items.filter((b) => b.status === "confirmed").reduce((s, b) => s + bookingAmount(b), 0);
  return (
    <DashboardShell title="Player" roles={["player", "user", "owner", "admin"]} links={PLAYER_LINKS}>
      <h1>Assalamu alaikum{user ? `, ${user.name.split(" ")[0]}` : ""}</h1>
      <p className="muted">Your games, payments and next slot at a glance.</p>
      {!loading && !error && (
        <StatCards stats={{ totalBookings: items.length, confirmed: upcoming, pendingPayment: unpaid, totalPaid: `৳${spent.toLocaleString("en-IN")}` }} />
      )}
      <div className="section-head"><h2>Recent bookings</h2><Link href="/bookings">View all →</Link></div>
      <BookingTable bookings={items.slice(0, 5)} loading={loading} error={error} reload={reload} />
    </DashboardShell>
  );
}
