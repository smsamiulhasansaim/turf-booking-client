"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errMsg } from "@/lib/api";
import { idOf, turfPrice, type Turf } from "@/lib/types";

/** Create / edit a turf (owner/admin). Price is entered in taka, sent as minor units. */
export default function TurfForm({ initial }: { initial?: Turf }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [f, setF] = useState({
    name: initial?.name || "", description: initial?.description || "",
    city: initial?.city || "", address: initial?.address || "",
    price: initial ? String(turfPrice(initial) || "") : "",
    surface: initial?.surface || "",
    amenities: initial?.amenities?.join(", ") || "",
    images: initial?.images?.join(", ") || "",
    isActive: initial?.isActive !== false,
  });
  const set = (k: string, v: string | boolean) => setF((s) => ({ ...s, [k]: v }));
  const list = (v: string) => v.split(",").map((x) => x.trim()).filter(Boolean);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    const payload = {
      name: f.name.trim(), description: f.description.trim() || null,
      city: f.city.trim(), address: f.address.trim(),
      pricePerHourMinor: Math.round(Number(f.price) * 100),
      surface: f.surface.trim() || null,
      amenities: list(f.amenities), images: list(f.images),
      ...(initial ? { isActive: f.isActive } : {}),
    };
    try {
      if (initial) await api(`/turfs/${idOf(initial)}`, { method: "PATCH", body: JSON.stringify(payload) });
      else await api("/turfs", { method: "POST", body: JSON.stringify(payload) });
      router.push("/dashboard/owner/turfs");
    } catch (err) { setError(errMsg(err)); setBusy(false); }
  }

  const field = (label: string, key: "name" | "city" | "address" | "price" | "surface" | "amenities" | "images",
    props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="field"><span>{label}</span>
      <input value={f[key]} onChange={(e) => set(key, e.target.value)} {...props} /></label>
  );

  return (
    <form className="form panel" onSubmit={submit}>
      <h1>{initial ? "Edit turf" : "Add a new turf"}</h1>
      {field("Turf name *", "name", { required: true, placeholder: "e.g. Green Arena Turf" })}
      <label className="field"><span>Description</span>
        <textarea rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} /></label>
      <div className="form-row">
        {field("City *", "city", { required: true, placeholder: "Dhaka" })}
        {field("Price per hour (৳) *", "price", { required: true, type: "number", min: 1, step: "any" })}
      </div>
      {field("Address *", "address", { required: true, placeholder: "Road, area" })}
      {field("Surface", "surface", { placeholder: "Artificial grass" })}
      {field("Amenities (comma-separated)", "amenities", { placeholder: "Floodlights, Parking, Changing room" })}
      {field("Image URLs (comma-separated)", "images", { placeholder: "https://…" })}
      {initial && (
        <label className="field" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <input type="checkbox" checked={f.isActive} onChange={(e) => set("isActive", e.target.checked)} style={{ width: "auto" }} />
          <span>Active (visible & bookable)</span>
        </label>
      )}
      {error && <p className="alert" role="alert">{error}</p>}
      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : initial ? "Save changes" : "Create turf"}</button>
        <button type="button" className="btn btn-ghost" onClick={() => router.back()}>Cancel</button>
      </div>
    </form>
  );
}
