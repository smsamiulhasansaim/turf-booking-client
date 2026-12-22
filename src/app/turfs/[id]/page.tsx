"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, errMsg, unwrap } from "@/lib/api";
import { fmtDate, money, todayISO } from "@/lib/format";
import { idOf, turfPrice, type BookedSlot, type Booking, type Turf } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { Empty, ErrorBox, Loading } from "@/components/ui/States";

interface HourSlot { start: Date; end: Date; taken: boolean; past: boolean }
const OPEN_HOUR = 6;
const CLOSE_HOUR = 23; // last slot starts 22:00

export default function TurfDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [turf, setTurf] = useState<Turf | null>(null);
  const [booked, setBooked] = useState<BookedSlot[]>([]);
  const [date, setDate] = useState(todayISO());
  const [selected, setSelected] = useState<HourSlot | null>(null);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slotError, setSlotError] = useState<string | null>(null);

  const loadTurf = useCallback(async () => {
    setLoading(true); setError(null);
    try { setTurf(unwrap<Turf>(await api(`/turfs/${id}`))); }
    catch (e) { setError(errMsg(e)); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { void loadTurf(); }, [loadTurf]);

  // Server returns booked intervals for the UTC date; ask for the local date
  // and its neighbours' overlap is handled by comparing absolute times.
  const loadSlots = useCallback(async () => {
    setSlotsLoading(true); setSlotError(null); setSelected(null);
    try {
      // Availability is keyed by UTC date; fetch neighbours too so local-time
      // slots near midnight are never shown free when they are booked.
      const shift = (days: number) => {
        const d = new Date(`${date}T00:00:00Z`);
        d.setUTCDate(d.getUTCDate() + days);
        return d.toISOString().slice(0, 10);
      };
      const results = await Promise.all([-1, 0, 1].map((d) =>
        api<{ bookedSlots?: BookedSlot[] }>(`/turfs/${id}/availability`, { query: { date: shift(d) } })));
      setBooked(results.flatMap((r) => r.bookedSlots ?? []));
    } catch (e) { setSlotError(errMsg(e)); setBooked([]); }
    finally { setSlotsLoading(false); }
  }, [id, date]);
  useEffect(() => { void loadSlots(); }, [loadSlots]);

  const slots = useMemo<HourSlot[]>(() => {
    const now = new Date();
    return Array.from({ length: CLOSE_HOUR - OPEN_HOUR }, (_, i) => {
      const start = new Date(`${date}T00:00:00`);
      start.setHours(OPEN_HOUR + i, 0, 0, 0);
      const end = new Date(start.getTime() + 60 * 60 * 1000);
      const taken = booked.some((b) => start < new Date(b.endAt) && end > new Date(b.startAt));
      return { start, end, taken, past: start <= now };
    });
  }, [date, booked]);

  async function confirmBooking() {
    if (!selected) return;
    if (!user) { router.push(`/login?next=/turfs/${id}`); return; }
    if (user.role === "owner") { setSlotError("Owner accounts cannot book turfs. Log in as a player to book."); return; }
    setBooking(true); setSlotError(null);
    try {
      const res = await api("/bookings", {
        method: "POST",
        body: JSON.stringify({ turfId: id, startAt: selected.start.toISOString(), endAt: selected.end.toISOString() }),
      });
      const bookingId = idOf(unwrap<Booking>(res));
      if (!bookingId) throw new Error("Booking created but the API returned no booking id.");
      router.push(`/checkout/${bookingId}`);
    } catch (e) {
      setSlotError(errMsg(e));
      void loadSlots(); // slot may have just been taken — refresh availability
    } finally { setBooking(false); }
  }

  if (loading) return <Loading label="Loading turf…" />;
  if (error) return <ErrorBox message={error} onRetry={loadTurf} />;
  if (!turf) return <Empty title="Turf not found" action={<Link className="btn btn-primary" href="/turfs">Browse turfs</Link>} />;

  const img = turf.images?.[0] || turf.image;
  const time = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

  return (
    <>
      <p><Link href="/turfs">← All turfs</Link></p>
      <div className="detail">
        <div>
          <div className="detail-media">
            {img ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={img} alt={turf.name} /> : <span className="turf-media-fallback" aria-hidden="true"><span className="fallback-circle" /></span>}
          </div>
          <h1 style={{ marginTop: 18 }}>{turf.name}</h1>
          <p className="muted location">{[turf.address, turf.city].filter(Boolean).join(", ") || "Location not set"}</p>
          {turf.surface && <p className="tags"><span className="tag">{turf.surface}</span></p>}
          {turf.description && <p>{turf.description}</p>}
          <div className="panel">
            <h3>Details</h3>
            {turf.surface && <div className="summary-row"><span>Surface</span><strong>{turf.surface}</strong></div>}
            <div className="summary-row"><span>Slot length</span><strong>1 hour (06:00–23:00)</strong></div>
            <div className="summary-row total"><span>Price</span><span>{money(turfPrice(turf))}/hour</span></div>
            {turf.amenities?.length ? (
              <><h3 style={{ marginTop: 16 }}>Amenities</h3>
              <p className="tags">{turf.amenities.map((a) => <span key={a} className="tag">{a}</span>)}</p></>
            ) : null}
          </div>
        </div>

        <aside className="panel sticky" aria-label="Book a slot">
          <div className="steps">
            <span className="step active">1 · Slot</span><span className="step">2 · Confirm</span><span className="step">3 · Pay</span>
          </div>
          <label className="field"><span>Date</span>
            <input type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <p className="muted" style={{ marginBottom: 0 }}>{fmtDate(date)} · your local time</p>
          {slotsLoading ? <Loading label="Loading availability…" />
            : slotError && booked.length === 0 && !selected ? (
              <>
                <div className="slot-grid">
                  {slots.map((s) => (
                    <button key={s.start.toISOString()} type="button" disabled={s.taken || s.past}
                      className={`slot ${selected === s ? "selected" : ""}`} aria-pressed={selected === s}
                      onClick={() => setSelected(selected === s ? null : s)}>
                      {time(s.start)}–{time(s.end)}
                      <small>{s.taken ? "Booked" : s.past ? "Passed" : money(turfPrice(turf))}</small>
                    </button>
                  ))}
                </div>
                <p className="alert" role="alert">Availability check failed: {slotError}</p>
              </>
            ) : (
              <div className="slot-grid">
                {slots.map((s) => (
                  <button key={s.start.toISOString()} type="button" disabled={s.taken || s.past}
                    className={`slot ${selected === s ? "selected" : ""}`} aria-pressed={selected === s}
                    onClick={() => setSelected(selected === s ? null : s)}>
                    {time(s.start)}–{time(s.end)}
                    <small>{s.taken ? "Booked" : s.past ? "Passed" : money(turfPrice(turf))}</small>
                  </button>
                ))}
              </div>
            )}
          {selected && (
            <>
              <div className="summary-row"><span>{time(selected.start)} – {time(selected.end)}</span><strong>{money(turfPrice(turf))}</strong></div>
              <div className="summary-row total"><span>Total (server-priced)</span><span>{money(turfPrice(turf))}</span></div>
            </>
          )}
          <button className="btn btn-primary" style={{ width: "100%", marginTop: 14 }}
            disabled={!selected || booking} onClick={confirmBooking}>
            {booking ? "Creating booking…" : user ? "Confirm & pay →" : "Log in to book"}
          </button>
          <p className="muted" style={{ fontSize: ".88rem" }}>
            Creating a booking holds the slot for a short payment window (see checkout). Pay to confirm it.
          </p>
        </aside>
      </div>
    </>
  );
}
