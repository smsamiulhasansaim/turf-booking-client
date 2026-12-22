import type { ListResult } from "./types";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api"
).replace(/\/$/, "");

const TOKEN_KEY = "turf_booking_token";
export const getToken = () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY));
export const setToken = (t: string | null) => {
  if (typeof window === "undefined") return;
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type Json = Record<string, unknown>;

/** Unwrap common envelopes: {data}, {data:{...}}, or a bare object/array. */
export function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object") {
    const o = payload as Json;
    if ("data" in o) return o.data as T;
    for (const k of ["turf", "booking", "user", "payment"]) if (k in o) return o[k] as T;
  }
  return payload as T;
}

/** Normalise list responses: [], {data:[]}, {data:{items,meta}}, {items,pagination} … */
export function toList<T>(payload: unknown, page = 1, limit = 12): ListResult<T> {
  const root = (payload ?? {}) as Json;
  const data = (root.data ?? root) as Json | unknown[];
  let items: T[] = [];
  let metaRaw: Json = {};
  if (Array.isArray(data)) items = data as T[];
  else if (data && typeof data === "object") {
    const d = data as Json;
    const arr = d.items ?? d.results ?? d.turfs ?? d.bookings ?? d.users ?? d.payments ?? d.slots ?? d.docs;
    if (Array.isArray(arr)) items = arr as T[];
    metaRaw = ((d.meta ?? d.pagination) as Json) || {};
  }
  if (!Object.keys(metaRaw).length) metaRaw = ((root.meta ?? root.pagination) as Json) || {};
  const total = Number(metaRaw.total ?? metaRaw.totalItems ?? root.total ?? items.length);
  const totalPages = Number(
    metaRaw.totalPages ?? metaRaw.pages ?? Math.max(1, Math.ceil(total / (Number(metaRaw.limit) || limit)))
  );
  return {
    items,
    meta: {
      page: Number(metaRaw.page ?? root.page ?? page),
      limit: Number(metaRaw.limit ?? limit),
      total,
      totalPages,
      serverPaginated: Object.keys(metaRaw).length > 0,
    },
  };
}

export async function api<T = unknown>(
  path: string,
  options: RequestInit & { query?: Record<string, string | number | undefined | null> } = {}
): Promise<T> {
  const { query, headers, ...rest } = options;
  const qs = query
    ? "?" +
      Object.entries(query)
        .filter(([, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join("&")
    : "";
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}${qs}`, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
        ...headers,
      },
    });
  } catch {
    throw new ApiError(
      `Cannot reach the API at ${API_BASE_URL}. Is the backend running? Check NEXT_PUBLIC_API_BASE_URL.`,
      0
    );
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) setToken(null);
    const err = (body as Json)?.error;
    const msg =
      (typeof err === "object" && err ? (err as Json).message : err) ||
      (body as Json)?.message || `Request failed (${res.status})`;
    throw new ApiError(String(msg), res.status);
  }
  return body as T;
}

export const apiList = async <T,>(
  path: string,
  query: Record<string, string | number | undefined | null> = {}
): Promise<ListResult<T>> =>
  toList<T>(await api(path, { query }), Number(query.page) || 1, Number(query.limit) || 12);

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");
