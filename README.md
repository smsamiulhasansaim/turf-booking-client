# Turf Booking — Frontend (Next.js)

## Live demo

- **Client:** https://turf-booking-client-rose.vercel.app
- **Server API:** https://turf-booking-server-7hlm.onrender.com/api  (health: https://turf-booking-server-7hlm.onrender.com/api/health)
- **Client repo:** https://github.com/smsamiulhasansaim/turf-booking-client
- **Server repo:** https://github.com/smsamiulhasansaim/turf-booking-server

| Role | Email | Password |
|---|---|---|
| Admin | admin@turfbooking.demo | Admin@12345 |
| Owner | owner@turfbooking.demo | Owner@12345 |
| Player | player@turfbooking.demo | Player@12345 |

Demo data (6 turfs) is seeded with `npm run seed` on the server
(idempotent; creates/promotes the demo admin, owner and player).


Next.js (App Router, TypeScript) client for the turf-booking platform in
`../server`: players search turfs and book/pay for slots, owners manage their
turfs and bookings, admins oversee users, turfs and bookings. No mock data —
every screen reads from the backend API and shows real loading / empty /
error states. Money from the API is integer minor units (paisa); the UI
converts to taka for display and back when an owner enters a price.

## Run

```bash
# terminal 1 — backend (see ../server/README.md)
cd ../server && npm install && npm start        # http://localhost:4000

# terminal 2 — frontend
cd client
cp .env.example .env.local   # NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
npm run typecheck
```

## Environment

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:4000/api` | Backend base URL (no trailing slash). All requests go to `${NEXT_PUBLIC_API_BASE_URL}/<resource>`. |
| `NEXT_PUBLIC_APP_NAME` | `Turf Booking` | Brand name in header/footer. |

Auth: the JWT returned by login/register is kept in `localStorage`
(`turf_booking_token`) and sent as `Authorization: Bearer <token>`; a `401`
clears it. Role guards in the UI are UX only — the API enforces permissions
server-side. Admins cannot self-register (server rule); create one with the
server's `npm run create-admin`, then log in here.

## Pages

| Route | Who | What |
|---|---|---|
| `/` | everyone | Hero + searchable turf list |
| `/turfs` | everyone | Search / filter / sort / pagination (state in URL query) |
| `/turfs/[id]` | everyone | Turf detail, date picker, hourly slot grid from live availability |
| `/login`, `/register` | guests | Register as **player** or **owner** (`?next=` return path) |
| `/checkout/[bookingId]` | player/admin | Booking summary, hold expiry, sandbox payment |
| `/payment/success\|fail\|cancel` | logged in | Payment result; success re-verifies the booking with the API |
| `/bookings` | logged in | My bookings: status filter, pay-now, cancel |
| `/dashboard` | logged in | Redirects to the role dashboard |
| `/dashboard/player` | player | Stats derived from own bookings + recent bookings |
| `/dashboard/owner` | owner | Turf/booking/revenue stats + recent bookings |
| `/dashboard/owner/turfs` (+`/new`, `/[id]/edit`) | owner | Create/edit/deactivate/reactivate turfs |
| `/dashboard/owner/bookings` | owner | Bookings on own turfs; cancel to free a slot |
| `/dashboard/admin` | admin | Platform stats + recent bookings |
| `/dashboard/admin/users` | admin | Search/filter users, change roles |
| `/dashboard/admin/turfs` | admin | All turfs incl. inactive; activate/deactivate/edit |
| `/dashboard/admin/bookings` | admin | All bookings; cancel |
| `/dashboard/admin/payments` | admin | Own payments (API has no platform ledger yet — page says so) |

Dashboard numbers are derived from real list responses — the API has no
stats endpoint, so nothing is invented.

## Search, filter, pagination

`search` and `city` are sent to `GET /turfs?search=&city=`. The API returns
the full matching list (no paging parameters), so price-range and surface
filters, sorting (price/name) and pagination are applied client-side over
that real result set. Filter state lives in the URL, so searches are
shareable and survive refresh. The same client-side paging is used in the
dashboard tables; booking status filtering is server-side (`?status=`).

## Booking & payment flow

1. **Slot** — on `/turfs/[id]`, pick a date. Booked intervals come from
   `GET /turfs/:id/availability?date=YYYY-MM-DD` (UTC date; the client also
   fetches the neighbouring UTC dates and compares absolute times, so
   local-time slots near midnight are correct). Hourly slots 06:00–23:00
   local; booked/past slots are disabled.
2. **Confirm** — `POST /bookings { turfId, startAt, endAt }` (ISO 8601).
   Guests go to login first and return; owner accounts cannot book (server
   rule) and are told so. The server prices the booking (`totalMinor`) and
   holds the slot as `pending_payment` until `expiresAt`. A `409`
   double-booking conflict refreshes availability.
3. **Pay** — `/checkout/[bookingId]` shows the server-priced total and hold
   expiry, then `POST /payments/checkout { bookingId }` creates a pending
   sandbox payment and `POST /payments/sandbox/simulate { paymentId,
   outcome }` runs the result through the server's signed-webhook
   verification — the same path a live bKash/SSLCommerz webhook will use.
   "Simulate failed payment" exercises the failure path. In production the
   simulate endpoint is disabled server-side and the error is shown.
4. **Verify** — `/payment/success?bookingId=…` re-reads
   `GET /bookings/:id` and only claims "confirmed" when the server reports
   `status: "confirmed"`. Unpaid bookings can be paid later via **Pay now**
   in `/bookings` while the hold lasts.

## API contract used (matches `../server`)

```
POST /auth/register {name,email,password,role:player|owner} -> {token,user}
POST /auth/login {email,password}                           -> {token,user}
GET  /auth/me                                               -> {user}
GET  /turfs?search&city&mine=true                           -> {turfs:[…]}   (admin: all, incl. inactive)
GET  /turfs/:id                                             -> {turf}
GET  /turfs/:id/availability?date=YYYY-MM-DD                -> {turfId,date,bookedSlots:[{startAt,endAt,status}]}
POST /turfs {name,city,address,pricePerHourMinor,description?,surface?,amenities?,images?}   (owner/admin)
PATCH /turfs/:id {…partial…, isActive?}                     (owning owner/admin)
DELETE /turfs/:id                                           (soft delete: isActive=false)
POST /bookings {turfId,startAt,endAt}                       (player/admin) -> {booking}
GET  /bookings?status=                                      (role-scoped: own / own turfs' / all)
GET  /bookings/:id
POST /bookings/:id/cancel
POST /payments/checkout {bookingId}                         -> {payment, checkout}
POST /payments/sandbox/simulate {paymentId,outcome:success|failure}   (dev only)
GET  /payments/me                                           -> {payments:[…]}
GET  /admin/users                                           -> {users:[…]}
PATCH /admin/users/:id/role {role}
Errors: { error: { code, message } }
```

`src/lib/api.ts` also tolerates `{data:…}` envelopes and `_id` ids, so minor
backend shape changes do not break the client.

## Structure (modular, one concern per file)

```
src/
  app/            routes only — thin pages composing components
  components/
    layout/       Header (role-aware nav, mobile menu)
    ui/           States (loading/empty/error/pagination/badge), AuthForm
    turf/         TurfCard, TurfExplorer (search/filter/pagination), TurfForm
    booking/      BookingTable, PaymentResult
    dashboard/    DashboardShell (sidebar+links), Guard, Overview
  context/        AuthContext (session, login/register/logout)
  hooks/          useList (fetching with loading/error/retry + client paging)
  lib/            api.ts (base URL, token, envelopes), types.ts, format.ts
```

## Responsive & states

Mobile-first CSS in `src/app/globals.css` (no CSS framework): hamburger nav
under 640px, dashboard sidebar becomes a wrapping tab row, tables collapse
into labelled rows, grids reflow. Every list/detail has skeleton or spinner
loading, an empty state with a next action, and an error state with retry
(including "API unreachable — check NEXT_PUBLIC_API_BASE_URL").
`prefers-reduced-motion` is respected.
