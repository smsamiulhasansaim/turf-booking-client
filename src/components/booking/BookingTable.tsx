"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Empty, ErrorBox, Loading, Pagination } from "@/components/ui/States";
import { apiList } from "@/lib/api";
import { fmtDate, money, titleCase } from "@/lib/format";
import { bookingAmount, idOf, paymentLabel, type Booking, type PaginationMeta, type Turf } from "@/lib/types";

/** Bookings carry only turfId, so resolve names from the turf list (cached). */
let nameCache: Promise<Map<string, string>> | null = null;
function turfNames(): Promise<Map<string, string>> {
  nameCache ??= Promise.all([
    apiList<Turf>("/turfs", {}).catch(() => null),
    apiList<Turf>("/turfs", { mine: "true" }).catch(() => null),
  ]).then(([pub, mine]) => {
    const map = new Map<string, string>();
    [...(pub?.items ?? []), ...(mine?.items ?? [])].forEach((t) => map.set(idOf(t), t.name));
    return map;
  });
  return nameCache;
}

export function bookingWhen(b: Booking) {
  const start = b.startAt ? new Date(b.startAt) : null;
  const end = b.endAt ? new Date(b.endAt) : null;
  const time = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return {
    date: start ? fmtDate(start.toISOString()) : fmtDate(b.date),
    time: start ? `${time(start)}${end ? ` – ${time(end)}` : ""}` : b.startTime || "—",
  };
}

export default function BookingTable({ bookings, loading, error, reload, meta, onPage, actions, showPlayer = false }: {
  bookings: Booking[]; loading: boolean; error: string | null; reload: () => void;
  meta?: PaginationMeta; onPage?: (p: number) => void;
  actions?: (b: Booking) => React.ReactNode; showPlayer?: boolean;
}) {
  const [names, setNames] = useState<Map<string, string>>(new Map());
  useEffect(() => { let live = true; void turfNames().then((m) => live && setNames(m)); return () => { live = false; }; }, []);

  if (loading) return <Loading label="Loading bookings…" />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!bookings.length) return <Empty title="No bookings yet" hint="Bookings will appear here."
    action={<Link className="btn btn-primary" href="/turfs">Find a turf</Link>} />;
  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Turf</th>{showPlayer && <th>Player</th>}<th>Date</th><th>Time</th><th>Amount</th><th>Status</th><th>Payment</th>{actions && <th>Actions</th>}</tr></thead>
          <tbody>
            {bookings.map((b) => {
              const when = bookingWhen(b);
              const turfId = b.turfId || idOf(typeof b.turf === "object" ? b.turf : undefined);
              return (
                <tr key={idOf(b)}>
                  <td data-label="Turf">{names.get(turfId) || (typeof b.turf === "object" && b.turf ? b.turf.name : `Turf ${turfId.slice(0, 8)}…`)}</td>
                  {showPlayer && <td data-label="Player">{b.playerId ? `${b.playerId.slice(0, 8)}…` : "—"}</td>}
                  <td data-label="Date">{when.date}</td>
                  <td data-label="Time">{when.time}</td>
                  <td data-label="Amount">{money(bookingAmount(b))}</td>
                  <td data-label="Status"><Badge value={titleCase(b.status)} /></td>
                  <td data-label="Payment"><Badge value={paymentLabel(b)} /></td>
                  {actions && <td data-label="Actions"><div className="row-actions">{actions(b)}</div></td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {meta && onPage && <Pagination page={meta.page} totalPages={meta.totalPages} onPage={onPage} />}
    </>
  );
}
