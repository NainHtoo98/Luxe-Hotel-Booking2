# Security Summary

**Reviewed Files**: 14 (`server.ts`, `package.json`, `.env.example`, `vite.config.ts`, `metadata.json`, `database.json`, `supabase/seed.sql`, `src/services/api.ts`, `src/contexts/AuthContext.tsx`, `src/pages/RoomsPage.tsx`, `src/pages/RoomDetailsPage.tsx`, `src/pages/BookingPage.tsx`, `src/pages/PaymentSuccessPage.tsx`, `src/pages/AdminDashboardPage.tsx`)
**Issues Resolved**: 9

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Hardcoded Stripe Fallback Key | `server.ts` | 14 | A placeholder key string (`sk_test_mock_luxe_hotel_key`) was hardcoded as the fallback for `STRIPE_SECRET_KEY`. | Medium | Fixed | Removed the hardcoded key literal; `stripe` now initializes only when `process.env.STRIPE_SECRET_KEY` is provided. |
| Payment Bypass on Stripe Error | `server.ts` | 853 | Any Stripe API failure inside `create-checkout-session` fell into the mock fallback `catch` block and marked the booking `confirmed` and `paid` without charging. | High | Fixed | Restricted test-mode fallback strictly to when `stripe` is unconfigured; real Stripe API errors now return HTTP `502` and leave the booking unpaid. |
| Checkout Redirect Manipulation | `server.ts` | 842 | Client-supplied `success_url` and `cancel_url` were forwarded directly to Stripe Checkout without origin validation. | Medium | Fixed | Added `sanitizeRedirectUrl` to restrict redirect targets to the trusted application origin or relative app paths. |
| Unverified Paid Booking Lookup | `server.ts` | 932 | When `booking.payment_status === 'paid'`, `/api/payments/verify` returned guest booking details without checking `session_id` or authentication for guest bookings. | Medium | Fixed | Enforced authenticated owner/admin verification or an exact `stripe_session_id` match against `payments` records even after payment completion. |
| Unauthenticated Input & Capacity Gaps | `server.ts` | 685 | `POST /api/bookings` allowed booking rooms marked `maintenance`/`cleaning`, compared UTC date strings against local server midnight, and skipped children/email/admin-update validation. | Medium | Fixed | Enforced `room.status === 'available'`, UTC `YYYY-MM-DD` validation, integer `adults`/`children` capacity bounds, email format checks, and enum checks on updates. |
| Missing Date Availability Filter | `server.ts` | 497 | `GET /api/rooms` ignored `check_in`/`check_out` search parameters and returned rooms already booked or under maintenance. | Medium | Fixed | Added strict date-range filtering in `GET /api/rooms` and wired `check_in`/`check_out` across `src/services/api.ts`, `RoomsPage.tsx`, and `RoomDetailsPage.tsx`. |
| Non-Atomic Database Writes | `server.ts` | 408 | `saveDb` overwrote `database.json` directly in place, risking data truncation on crash or concurrent writes. | Medium | Fixed | Switched `saveDb` to write to `database.json.tmp` and atomically rename into `database.json`. |
| Missing Payload Limit & Security Headers | `server.ts` | 463 | Express accepted unbounded JSON payloads and omitted baseline security headers and `/api` 404/error handlers. | Low | Fixed | Added `express.json({ limit: '1mb' })`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-DNS-Prefetch-Control`, and structured JSON `/api` 404 and error middleware. |
| Production Start Crash | `package.json` | 8 | `esbuild` bundled `server.ts` as CommonJS while `package.json` declares `"type": "module"`, crashing `node server.js` on startup. | High | Fixed | Updated the build script to emit `--format=esm --packages=external` and declared `STRIPE_SECRET_KEY=` in `.env.example`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Passwords & Admin Setup | `server.ts` | Customer and admin passwords use per-user 16-byte random salts with `crypto.scryptSync` and constant-time comparison (`crypto.timingSafeEqual`); admin access uses `ADMIN_PASSCODE` or first-run setup without a hardcoded password fallback. |
| Session Tokens & Access Control | `server.ts` | Protected routes verify HMAC-SHA256 signed bearer tokens with 12-hour expiration (`requireAuth`), enforce administrator role checks (`requireAdmin`), and restrict customer booking/concierge access by ownership. |
| Server-Side Pricing Integrity | `server.ts` | Booking totals (`total_nights`, `price_per_night`, 15% `tax_amount`, `total_price`) are calculated exclusively on the server from the stored room rate. |
| Dependency Supply Chain | `bun.lock` | `bun audit` completed with zero reported package vulnerabilities. |
| Database Persistence Limitation | `server.ts` | Needs Follow-Up: Runtime data persists to local `database.json` (unused `supabase/seed.sql` is not connected); deploying on stateless/ephemeral container disks without an external database will reset writes on container replacement. |

## PoC Verification

### Stripe Checkout Error Payment Bypass
#### Summary
| Field | Value |
|---|---|
| Issue Type | Payment Verification Bypass |
| Impact | High |
| Affected File | `server.ts:814` |
| Test Scenario | `POST /api/payments/create-checkout-session` with `{ "booking_id": "b-test" }` when `STRIPE_SECRET_KEY` is configured and Stripe rejects the session request |

#### How It Was Fixed
Removed the hardcoded mock Stripe key fallback and separated test-mode fallback from the live Stripe API `try/catch` block so real Stripe errors return HTTP `502` without marking the booking as paid or confirmed.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request arrives at `POST /api/payments/create-checkout-session` (`server.ts:814`) | Booking & ownership checks run |
| 2 | When `STRIPE_SECRET_KEY` is set, `stripe` is truthy so fallback block (`!stripe` at `server.ts:845`) is skipped | Calls `stripe.checkout.sessions.create` |
| 3 | On Stripe API rejection, control enters `catch` (`server.ts:905`) and returns HTTP `502` | **Handled Safely** (Booking remains `pending` and `unpaid`) |

#### Conclusion
**Fix Verified** - Live Stripe API failures can no longer accidentally confirm or mark bookings as paid.

### Unverified Guest Booking Verification Disclosure
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Session Verification |
| Impact | Medium |
| Affected File | `server.ts:912` |
| Test Scenario | `POST /api/payments/verify` with `{ "booking_id": "<guest-booking-id>" }` and no valid `session_id` or user session |

#### How It Was Fixed
Updated `/api/payments/verify` so that even when a booking is already marked `paid`, returning booking details requires either an authenticated owner/admin token or a matching `stripe_session_id` in `payments`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Unauthenticated request hits `POST /api/payments/verify` (`server.ts:912`) without a valid `session_id` | Enters `booking.payment_status === 'paid'` check (`server.ts:932`) |
| 2 | Both `isAuthorizedOwnerOrAdmin` and `hasMatchingSucceededPayment` evaluate to `false` (`server.ts:933-944`) | Guard triggers HTTP `403` |
| 3 | Request rejected before returning booking guest PII | **Handled Safely** |

#### Conclusion
**Fix Verified** - Guest booking confirmation details and PII cannot be retrieved without a valid checkout session identifier or authorized account.

### Checkout Open Redirect Injection
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated Redirect URL |
| Impact | Medium |
| Affected File | `server.ts:41` |
| Test Scenario | `POST /api/payments/create-checkout-session` with `{ "booking_id": "b-test", "success_url": "https://evil.example/phish", "cancel_url": "//evil.example" }` |

#### How It Was Fixed
Added `sanitizeRedirectUrl` to allow only relative single-slash paths or URLs whose origin matches the server's configured `APP_URL` / request host, falling back to safe server-generated URLs otherwise.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Untrusted `success_url` / `cancel_url` enters `create-checkout-session` (`server.ts:815`) | Passed to `sanitizeRedirectUrl` (`server.ts:842-843`) |
| 2 | `//evil.example` fails relative check (`!trimmed.startsWith('//')`) and `https://evil.example` is absent from `allowedOrigins` (`server.ts:53-60`) | Rejected and replaced with `defaultSuccessUrl` / `defaultCancelUrl` |
| 3 | Stripe Checkout receives only server-validated redirect URLs | **Handled Safely** |

#### Conclusion
**Fix Verified** - External and protocol-relative redirect URLs are rejected before creating Stripe Checkout sessions.

### Booking Room Status & Date Validation Bypass
#### Summary
| Field | Value |
|---|---|
| Issue Type | Business Logic Validation Gap |
| Impact | Medium |
| Affected File | `server.ts:685` |
| Test Scenario | `POST /api/bookings` targeting a room in `maintenance` status or with past/invalid `YYYY-MM-DD` dates or out-of-range guest counts |

#### How It Was Fixed
Added explicit room status enforcement (`room.status === 'available'`), strict UTC `YYYY-MM-DD` date parsing (`parseUtcDate`), UTC today comparison, email format validation, and integer bounds checks for `adults` and `children`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Booking payload enters `POST /api/bookings` (`server.ts:685`) | Guest fields & email checked (`server.ts:696-701`) |
| 2 | Room status checked at `server.ts:707`; dates & capacity checked at `server.ts:711-728` | Rejects unavailable rooms, invalid/past dates, or out-of-bounds guests with HTTP `400` |
| 3 | Only valid available bookings proceed to overlap check and creation | **Handled Safely** |

#### Conclusion
**Fix Verified** - Unavailable rooms, malformed/past dates, and invalid guest counts are blocked at the booking API boundary.
