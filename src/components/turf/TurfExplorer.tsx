"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useList } from "@/hooks/useList";
import { turfPrice, type Turf } from "@/lib/types";
import TurfCard from "./TurfCard";
import { Empty, ErrorBox, Pagination, SkeletonCards } from "@/components/ui/States";

const SORTS = [
  { value: "", label: "Recommended" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name_asc", label: "Name A–Z" },
];

/**
 * Search + filters + pagination. Filter state lives in the URL (shareable).
 * search/city go to the API (`GET /turfs?search=&city=`); price filter, sort
 * and pagination are applied client-side because the API returns the full
 * matching list without paging parameters.
 */
export default function TurfExplorer({ compact = false }: { compact?: boolean }) {
  const params = useSearchParams();
  const router = useRouter();
  const get = (k: string) => params.get(k) || "";
  const [search, setSearch] = useState(get("search"));
  const page = Math.max(1, Number(get("page")) || 1);
  const limit = compact ? 6 : 12;

  useEffect(() => {
    if (search === get("search")) return;
    const t = setTimeout(() => update({ search, page: "1" }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function update(patch: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    router.replace(`?${next.toString()}`, { scroll: false });
  }
  const setFilter = (k: string, v: string) => update({ [k]: v, page: "1" });
  const clear = () => { setSearch(""); router.replace("?", { scroll: false }); };

  const { items: fetched, loading, error, reload } = useList<Turf>("/turfs", {
    search: get("search"), city: get("city"),
  });

  const filtered = useMemo(() => {
    const min = Number(get("minPrice")) || 0;
    const max = Number(get("maxPrice")) || Infinity;
    const surface = get("surface").toLowerCase();
    const list = fetched.filter((t) =>
      turfPrice(t) >= min && turfPrice(t) <= max &&
      (!surface || (t.surface || "").toLowerCase().includes(surface)));
    switch (get("sort")) {
      case "price_asc": return [...list].sort((a, b) => turfPrice(a) - turfPrice(b));
      case "price_desc": return [...list].sort((a, b) => turfPrice(b) - turfPrice(a));
      case "name_asc": return [...list].sort((a, b) => a.name.localeCompare(b.name));
      default: return list;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetched, params]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
  const safePage = Math.min(page, totalPages);
  const items = filtered.slice((safePage - 1) * limit, safePage * limit);
  const hasFilters = ["search", "city", "surface", "minPrice", "maxPrice", "sort"].some((k) => get(k));

  return (
    <section aria-label="Turfs">
      <form className="filters" onSubmit={(e) => e.preventDefault()}>
        <label className="field field-grow"><span>Search</span>
          <input type="search" placeholder="Turf name…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label className="field"><span>City</span>
          <input placeholder="e.g. Dhaka" defaultValue={get("city")} onBlur={(e) => setFilter("city", e.target.value.trim())} />
        </label>
        <label className="field"><span>Surface</span>
          <input placeholder="e.g. Artificial" defaultValue={get("surface")} onBlur={(e) => setFilter("surface", e.target.value.trim())} />
        </label>
        <label className="field field-sm"><span>Min ৳/hr</span>
          <input type="number" min={0} defaultValue={get("minPrice")} onBlur={(e) => setFilter("minPrice", e.target.value)} />
        </label>
        <label className="field field-sm"><span>Max ৳/hr</span>
          <input type="number" min={0} defaultValue={get("maxPrice")} onBlur={(e) => setFilter("maxPrice", e.target.value)} />
        </label>
        <label className="field"><span>Sort</span>
          <select value={get("sort")} onChange={(e) => setFilter("sort", e.target.value)}>
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
        {hasFilters && <button type="button" className="btn btn-ghost" onClick={clear}>Clear</button>}
      </form>

      {loading ? <SkeletonCards count={compact ? 3 : 6} />
        : error ? <ErrorBox message={error} onRetry={reload} />
        : items.length === 0 ? (
          <Empty title="No turfs found" hint={hasFilters ? "Try widening your search or clearing the filters." : "No turfs are listed yet. Check back soon."}
            action={hasFilters ? <button className="btn btn-primary" onClick={clear}>Clear filters</button> : undefined} />
        ) : (
          <>
            <p className="muted result-count">{filtered.length} turf{filtered.length === 1 ? "" : "s"} found</p>
            <div className="grid">{items.map((t) => <TurfCard key={t._id || t.id || t.name} turf={t} />)}</div>
            <Pagination page={safePage} totalPages={totalPages} onPage={(p) => update({ page: String(p) })} />
          </>
        )}
    </section>
  );
}
