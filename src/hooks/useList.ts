"use client";
import { useCallback, useEffect, useState } from "react";
import { apiList, errMsg } from "@/lib/api";
import type { ListResult } from "@/lib/types";

/** Fetch a paginated list endpoint with loading / error / retry state. */
export function useList<T>(path: string, query: Record<string, string | number | undefined> = {}, enabled = true) {
  const [data, setData] = useState<ListResult<T> | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const key = JSON.stringify(query);

  const load = useCallback(async () => {
    if (!enabled) { setLoading(false); return; }
    setLoading(true); setError(null);
    try {
      const q = JSON.parse(key) as Record<string, string | number | undefined>;
      const result = await apiList<T>(path, q);
      // The API returns full lists for most resources: page client-side then.
      const limit = Number(q.limit) || 0;
      if (!result.meta.serverPaginated && limit > 0 && result.items.length > limit) {
        const page = Math.max(1, Number(q.page) || 1);
        result.meta = { ...result.meta, page, limit, total: result.items.length,
          totalPages: Math.ceil(result.items.length / limit) };
        result.items = result.items.slice((page - 1) * limit, page * limit);
      }
      setData(result);
    }
    catch (e) { setError(errMsg(e)); }
    finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, key, enabled]);

  useEffect(() => { void load(); }, [load]);
  return { data, items: data?.items ?? [], meta: data?.meta, loading, error, reload: load, setData };
}
