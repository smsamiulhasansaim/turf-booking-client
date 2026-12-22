export type Role = "player" | "user" | "owner" | "admin";

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  isActive?: boolean;
  createdAt?: string;
}

/** Matches the server turf record. Money is integer minor units (paisa). */
export interface Turf {
  _id?: string;
  id?: string;
  ownerId?: string;
  name: string;
  description?: string | null;
  city?: string;
  area?: string;
  address?: string;
  sport?: string;
  sports?: string[];
  pricePerHourMinor?: number;
  pricePerHour?: number;
  price?: number;
  currency?: string;
  capacity?: number;
  size?: string;
  surface?: string | null;
  amenities?: string[];
  images?: string[];
  image?: string;
  rating?: number;
  isActive?: boolean;
  status?: string;
  owner?: string | User;
  openingTime?: string;
  closingTime?: string;
}

export interface BookedSlot {
  startAt: string;
  endAt: string;
  status?: string;
}

/** Server booking: ISO startAt/endAt, totalMinor, pending_payment hold. */
export interface Booking {
  _id?: string;
  id?: string;
  turf?: Turf | string;
  turfId?: string;
  user?: User | string;
  playerId?: string;
  date?: string;
  startAt?: string;
  endAt?: string;
  startTime?: string;
  endTime?: string;
  totalMinor?: number;
  totalAmount?: number;
  amount?: number;
  currency?: string;
  status?: "pending_payment" | "confirmed" | "cancelled" | "expired" | string;
  paymentStatus?: string;
  expiresAt?: string | null;
  createdAt?: string;
}

export interface Payment {
  _id?: string;
  id?: string;
  bookingId?: string;
  playerId?: string;
  provider?: string;
  providerRef?: string;
  amountMinor?: number;
  amount?: number;
  currency?: string;
  method?: string;
  status?: string;
  transactionId?: string;
  createdAt?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  /** false when the API returned the full list and paging is client-side */
  serverPaginated?: boolean;
}

export interface ListResult<T> {
  items: T[];
  meta: PaginationMeta;
}

export type DashboardStats = Record<string, number | string | undefined>;

export const idOf = (x?: { _id?: string; id?: string } | string | null): string =>
  !x ? "" : typeof x === "string" ? x : x._id || x.id || "";

/** Price per hour in major units (taka), from minor units when present. */
export const turfPrice = (t: Turf): number =>
  t.pricePerHourMinor !== undefined ? t.pricePerHourMinor / 100 : t.pricePerHour ?? t.price ?? 0;
export const bookingAmount = (b: Booking): number =>
  b.totalMinor !== undefined ? b.totalMinor / 100 : b.totalAmount ?? b.amount ?? 0;
/** Payment label derived from booking state (server confirms on payment). */
export const paymentLabel = (b: Booking): string =>
  b.paymentStatus ||
  (b.status === "confirmed" ? "paid" : b.status === "pending_payment" ? "unpaid" : b.status || "—");
export const isAdmin = (u?: User | null) => u?.role === "admin";
export const isOwner = (u?: User | null) => u?.role === "owner" || u?.role === "admin";
export const dashboardPath = (u?: User | null) =>
  u?.role === "admin" ? "/dashboard/admin" : u?.role === "owner" ? "/dashboard/owner" : "/dashboard/player";
