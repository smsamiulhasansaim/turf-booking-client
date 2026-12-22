"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, unwrap } from "@/lib/api";
import { Loading } from "@/components/ui/States";
import type { Booking } from "@/lib/types";

/**
 * Landing page after payment. With a bookingId we re-read the booking from
 * the API — "confirmed" is only claimed when the server says so, never from
 * the redirect alone.
 */
export default function PaymentResult({ kind }: { kind: "success" | "fail" | "cancel" }) {
  const params = useSearchParams();
  const bookingId = params.get("bookingId") || "";
  const [state, setState] = useState<"checking" | "confirmed" | "unverified">(
    kind === "success" && bookingId ? "checking" : "unverified"
  );

  useEffect(() => {
    if (state !== "checking") return;
    (async () => {
      try {
        const booking = unwrap<Booking>(await api(`/bookings/${bookingId}`));
        setState(booking?.status === "confirmed" ? "confirmed" : "unverified");
      } catch { setState("unverified"); }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === "checking") return <Loading label="Verifying your booking with the server…" />;

  const copy = {
    success: state === "confirmed"
      ? { icon: "✓", title: "Payment successful", hint: "Your booking is confirmed. See you on the turf!" }
      : { icon: "✓", title: "Payment submitted", hint: "The server has not confirmed this booking yet — check My Bookings in a moment. If it stays unpaid, pay again before the hold expires." },
    fail: { icon: "!", title: "Payment failed", hint: "The booking is not confirmed. Retry payment from My Bookings before the hold expires." },
    cancel: { icon: "✕", title: "Payment cancelled", hint: "Your booking is not confirmed yet. Complete payment from My Bookings to hold the slot." },
  }[kind];

  return (
    <div className="state" style={{ maxWidth: 560, margin: "32px auto" }}>
      <div className="state-icon" aria-hidden>{copy.icon}</div>
      <h2>{copy.title}</h2>
      <p className="muted">{copy.hint}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <Link className="btn btn-primary" href="/bookings">My bookings</Link>
        <Link className="btn btn-ghost" href="/turfs">Book another turf</Link>
      </div>
    </div>
  );
}
