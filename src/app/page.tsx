import Link from "next/link";
import TurfExplorer from "@/components/turf/TurfExplorer";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <h1>Book your next game in minutes</h1>
        <p>Search football, cricket and futsal turfs near you, see live slot availability, book and pay online — no phone calls, no double bookings.</p>
        <Link href="/turfs" className="btn">Browse all turfs →</Link>
      </section>
      <div className="section-head">
        <h2>Available turfs</h2>
        <Link href="/turfs">View all →</Link>
      </div>
      <TurfExplorer compact />
    </>
  );
}
