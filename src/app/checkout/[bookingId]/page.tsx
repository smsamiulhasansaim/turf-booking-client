"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Guard from "@/components/dashboard/Guard";
import { bookingWhen } from "@/components/booking/BookingTable";
import { Badge, ErrorBox, Loading } from "@/components/ui/States";
import { api, errMsg, unwrap } from "@/lib/api";
import { money, titleCase } from "@/lib/format";
import { bookingAmount, idOf, paymentLabel, type Booking, type Payment } from "@/lib/types";

/**
 * Payment step against the server's sandbox provider:
 * POST /payments/checkout creates a pending payment for the server-priced
 * amount, then the sandbox simulate endpoint runs the outcome through the
 * same signed-webhook verification a real gateway (bKash/SSLCommerz) would.
 * Confirmation is always decided server-side, never by this page.
 */
export default function CheckoutPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<"success" | "failure" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setBooking(unwrap<Booking>(await api(`/bookings/${bookingId}`))); }
    catch (e) { setError(errMsg(e)); }
    finally { setLoading(false); }
  }, [bookingId]);
  useEffect(() => { void load(); }, [load]);

  async function pay(outcome: "success" | "failure") {
    setPaying(outcome); setError(null);
    try {
      const checkout = await api<{ payment: Payment }>("/payments/checkout", {
        method: "POST", body: JSON.stringify({ bookingId }),
      });
      const paymentId = idOf(checkout.payment);
      if (!paymentId) throw new Error("Checkout created no payment. Please retry.");
      await api("/payments/sandbox/simulate", {
        method: "POST", body: JSON.stringify({ paymentId, outcome }),
      });
      router.push(outcome === "success"
        ? `/payment/success?bookingId=${bookingId}`
        : `/payment/fail?bookingId=${bookingId}`);
    } catch (e) {
      setError(errMsg(e));
      setPaying(null);
      void load(); // hold may have expired while paying
    }
  }

  const when = booking ? bookingWhen(booking) : null;
  const payable = booking?.status === "pending_payment";

  return (
    <Guard>
      <div className="auth-wrap" style={{ maxWidth: 620 }}>
        <div className="steps">
          <span className="step">1 · Slot</span><span className="step">2 · Confirm</span><span className="step active">3 · Pay</span>
        </div>
        <div className="panel">
          <h1>Checkout</h1>
          {loading ? <Loading label="Loading your booking…" />
            : error && !booking ? <ErrorBox message={error} onRetry={load} />
            : booking && when && (
              <>
                <div className="summary-row"><span>Date</span><strong>{when.date}</strong></div>
                <div className="summary-row"><span>Time</span><strong>{when.time}</strong></div>
                <div className="summary-row"><span>Booking status</span><Badge value={titleCase(booking.status)} /></div>
                <div className="summary-row"><span>Payment</span><Badge value={paymentLabel(booking)} /></div>
                {booking.expiresAt && payable && (
                  <div className="summary-row"><span>Slot held until</span>
                    <strong>{new Date(booking.expiresAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</strong></div>
                )}
                <div className="summary-row total"><span>Total payable</span><span>{money(bookingAmount(booking))}</span></div>

                {booking.status === "confirmed" ? (
                  <p className="alert alert-ok">This booking is paid and confirmed. <Link href="/bookings">View my bookings</Link></p>
                ) : !payable ? (
                  <p className="alert" role="alert">
                    This booking is {titleCase(booking.status)} and cannot be paid.{" "}
                    <Link href="/turfs">Book another slot</Link>
                  </p>
                ) : (
                  <>
                    <h3 style={{ marginTop: 20 }}>Sandbox payment</h3>
                    <p className="muted">
                      This build uses the server&apos;s sandbox provider — no real money moves.
                      The server verifies the payment result before confirming your booking,
                      exactly as it will with a live gateway.
                    </p>
                    {error && <p className="alert" role="alert">{error}</p>}
                    <button className="btn btn-primary" style={{ width: "100%", marginTop: 8 }}
                      disabled={paying !== null} onClick={() => pay("success")}>
                      {paying === "success" ? "Processing payment…" : `Pay ${money(bookingAmount(booking))}`}
                    </button>
                    <button className="btn btn-ghost" style={{ width: "100%", marginTop: 10 }}
                      disabled={paying !== null} onClick={() => pay("failure")}>
                      {paying === "failure" ? "Processing…" : "Simulate failed payment"}
                    </button>
                    <p className="muted" style={{ fontSize: ".88rem" }}>
                      If the hold expires before payment, the slot is released and you can book again.
                    </p>
                  </>
                )}
              </>
            )}
        </div>
      </div>
    </Guard>
  );
}
