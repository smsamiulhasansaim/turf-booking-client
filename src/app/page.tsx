import Link from "next/link";
import TurfExplorer from "@/components/turf/TurfExplorer";
import TurfScene from "@/components/three/TurfSceneClient";
import { HERO_PHOTO } from "@/lib/turfPhotos";

const steps = [
  ["01", "Find your ground", "Compare turfs by city, surface and hourly price."],
  ["02", "Pick a live slot", "Real availability — booked hours are blocked automatically."],
  ["03", "Pay & play", "Confirm online in minutes and show up ready to play."],
];
const perks = [
  ["No double bookings", "Server-side slot locking protects every confirmed hour."],
  ["Transparent pricing", "Hourly rates up front. No surprise charges at the gate."],
  ["For players & owners", "Players book, owners manage turfs, admins oversee it all."],
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        {/* Real floodlit turf photo behind the copy + 3D pitch */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero-photo" src={HERO_PHOTO} alt="" aria-hidden="true" />
        <span className="hero-photo-shade" aria-hidden="true" />
        <div className="hero-copy">
          <span className="eyebrow">Football · Futsal · Cricket turfs</span>
          <h1>Your next match,<br />booked in minutes.</h1>
          <p>Search quality turfs near you, see live slot availability, book and pay online — no phone calls, no double bookings, no waiting at the gate.</p>
          <div className="hero-actions">
            <Link href="/turfs" className="btn btn-hero">Browse turfs</Link>
            <Link href="/register" className="btn btn-hero-ghost">Create free account</Link>
          </div>
          <div className="hero-stats">
            <span><strong>6</strong> cities covered</span>
            <span><strong>Live</strong> slot availability</span>
            <span><strong>3</strong> roles, one platform</span>
          </div>
        </div>
        <div className="hero-3d"><TurfScene /><span className="hero-3d-badge">Live 3D · move your mouse</span></div>
      </section>
      <div className="marquee" aria-hidden="true"><div className="marquee-track"><span>Dhaka</span><span>Chattogram</span><span>Rangpur</span><span>Khulna</span><span>Sylhet</span><span>Live slots</span><span>Instant booking</span><span>Dhaka</span><span>Chattogram</span><span>Rangpur</span><span>Khulna</span><span>Sylhet</span><span>Live slots</span><span>Instant booking</span></div></div>

      <section className="steps" aria-label="How it works">
        {steps.map(([n, t, d]) => (
          <article className="step-card" key={n}><span className="step-num">{n}</span><h3>{t}</h3><p>{d}</p></article>
        ))}
      </section>

      <div className="section-head">
        <div><span className="eyebrow dark">Featured grounds</span><h2>Available turfs</h2></div>
        <Link href="/turfs" className="btn btn-ghost btn-sm">View all turfs</Link>
      </div>
      <TurfExplorer compact />

      <section className="perks" aria-label="Why Turf Booking">
        {perks.map(([t, d]) => (
          <article className="perk" key={t}><span className="perk-mark" aria-hidden="true">✓</span><div><h3>{t}</h3><p>{d}</p></div></article>
        ))}
      </section>

      <section className="cta-band">
        <div><h2>Own a turf?</h2><p>List your ground, manage slots and bookings from one dashboard.</p></div>
        <Link href="/register" className="btn btn-hero">Join as an owner</Link>
      </section>
    </>
  );
}
