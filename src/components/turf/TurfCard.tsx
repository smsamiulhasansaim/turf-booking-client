import Link from "next/link";
import { money } from "@/lib/format";
import { idOf, turfPrice, type Turf } from "@/lib/types";
import { turfPhoto } from "@/lib/turfPhotos";

export default function TurfCard({ turf }: { turf: Turf }) {
  const img = turfPhoto(turf);
  return (
    <article className="card turf-card">
      <Link href={`/turfs/${idOf(turf)}`} className="turf-media" aria-label={`View ${turf.name}`}>
        {/* Plain <img>: turf image hosts are backend-defined and unknown ahead of time. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt={`${turf.name} turf`} loading="lazy" />
        <span className="turf-media-shade" aria-hidden="true" />
        {turf.city && <span className="turf-media-city">{turf.city}</span>}
        {turf.isActive === false && <span className="rating">Inactive</span>}
      </Link>
      <div className="card-body">
        <h3><Link href={`/turfs/${idOf(turf)}`}>{turf.name}</Link></h3>
        <p className="muted location">{[turf.address, turf.city].filter(Boolean).join(", ") || "Location not set"}</p>
        {(turf.surface || turf.sport || turf.capacity) && <p className="tags">{turf.surface && <span className="tag">{turf.surface}</span>}{turf.sport && <span className="tag tag-soft">{turf.sport}</span>}{turf.capacity ? <span className="tag tag-soft">{turf.capacity} players</span> : null}</p>}
        <div className="card-foot">
          <span className="price">{money(turfPrice(turf))}<small>/hour</small></span>
          <Link className="btn btn-primary btn-sm" href={`/turfs/${idOf(turf)}`}>Book now</Link>
        </div>
      </div>
    </article>
  );
}
