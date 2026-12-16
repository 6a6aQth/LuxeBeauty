# Lauryn Luxe Beauty Studio — System Design Document

> **Generated via M.A.S.T.E.R. Framework Forensic Analysis**
> Version: **11** | Date: 2026-12-07 | Status: **Current**

## Changelog

| Version | Date | Summary |
|---------|------|---------|
| 11 addendum | 2026-12-16 | FR-30 addendum: lower production Gift Voucher minimum purchase amount to MWK 50,000 (UAT/local remains MWK 100). |
| 11 addendum | 2026-12-08 | FR-35 addendum: add top-of-page stock-ticker marquee banner above the navbar (`WrappedTopMarquee`, hidden when `wrappedEnabled` is false), Spotify-style highlight/fade photo grid on the `inspiration` slide (up to 15 photos), and spreading pink puddle entrance underneath the static enlarged bottle on the `oops` slide (no contact-page link). |
| 11 | 2026-12-07 | Add **Lauryn Beauty Studio Wrapped** (FR-35, NFR-09, FM-14, FM-15): lifetime "years so far" interactive story recap for signed-in customers, guest teaser, server-authoritative compute engine and ordered slide plan, Africa/Blantyre time basis, silver/black/pink (50/30/20) visual system with beauty-tool PNG manifest, Opening Image (`public/Opening Image.jpg`), Spilled Nail Bottle image (`public/Opps Jokey Apology page Spilled Nail Bottle Image.png`), inspiration collage, "Oops" apology slide, 1080×1920 privacy-safe share cards, accessible text version, `SiteSettings.wrappedEnabled` launch flag, and dev-only `/wrapped/preview/[scenario]`. |
| 10 | 2026-12-01 | Retire evening reminder cron (`/api/reminders/evening`) and refine morning reminder alignment & dark luxury styling (FR-34); add "View My Ticket" CTA button to booking confirmation email; completely remove 8AM (`08:00`) overflow/Early Access slot while keeping existing `08:00` bookings visible until passed (`[SUPERSEDED BY v10]` on FR-33); add guest phone-number blocking (`BlockedPhone` model with optional note) in Admin Users + post-policy-agreement guard on both details and payment phone with zero DB writes (FR-31); add Gift Voucher code booking rail (zero upfront payment, no balance deduction at booking) + 15% no-show penalty policy notice on `/gift-voucher/[voucherId]` (FR-30). |
| 9 | 2026-11-29 | Add Appointment Reminder Email system (FR-34): scheduled 8AM morning and 7PM evening cron-triggered reminder emails to all customers with bookings on the current day; protected API routes /api/reminders/morning and /api/reminders/evening secured by CRON_SECRET. Update FR-33 to document MWK 25,000 Early Access surcharge for 08:00 slot. |
| 8 | 2026-11-12 | Add Gift Voucher system (FR-30); Admin user moderation — block, unblock, delete with blocked-user guard on login and guest booking (FR-31); Service duration display on booking form and Total Hours on account page (FR-32); 8AM overflow slot — unlocks only when all other slots on a day are fully booked, requires full payment upfront (FR-33). New GiftVoucher data model; `blocked` flag on CustomerProfile; `duration` already present on Service. |
| 7 | 2026-11-12 | Retire 30% loyalty discount feature (FR-03, FR-21). Bookings no longer calculate or store discountApplied; tickets, emails, and SMS omit 30% loyalty discount notes; the booking form sidebar copy, eligibility preview, and discount note banner are removed; the account page loyalty widget and visit discount tags are removed; and admin booking view and edit omit discount indicators and controls. |
| 6 | 2026-10-09 | The amount charged is the sum of the selected services' prices, stored on the booking. Admin edits each service price. The booking form shows each description and a running total, including on a phone. Account Expenditure sums successful bookings only after the Blantyre slot has passed. Bank transfer is a one-off PayChangu account named LaurynStudio, confirmed only when the details call is paid and the amount matches. The flat K10,000 deposit and the MWK 100 test charge no longer set the amount. |
| 5 | 2026-09-25 | Booking payment leaves PayChangu hosted checkout. The booking flow collects TNM Mpamba or Airtel Money on the site, starts a Direct Charge, and confirms only after PayChangu verify succeeds. That confirm writes the booking, shows the ticket, and emails it through Resend. The webhook stays a backup and does not confirm anything until its secret exists. The studio deposit stays K10,000. This integration test charges MWK 100. |
| 5 addendum | 2026-09-26 | FR-24. Waiting states use one luxury mark, `/Llogo.png`. A full-page wait is a black field with the mark and at most one quiet line. An in-page wait uses the same mark smaller and keeps the header and footer. |
| 5 addendum | 2026-09-26 | FR-16, FR-17, FR-25. One email is one account across Google and a password. A Google-only account cannot sign in with a password. Sign-up confirms the password, and sign-in and sign-up can show it. |
| 5 addendum | 2026-09-27 | FR-12, FR-26. The admin dashboard is a phone-first shell in black and silver, with a little pink. A nav opens Overview, Bookings, Availability, Services, Users, Newsletter, and Price list. Overview charts successful bookings, with a full book at the top of the line. Users lists accounts and shows a menu; block and delete are not built yet. |
| 4 | 2026-09-25 | Phone inputs accept a Malawi local number or an international number that starts with `+`. Stored value is E.164. Malawi `08`/`09` forms still collapse to `+265` plus 9 digits. Other countries, such as `+256`, stay their own loyalty key. Names and junk are rejected on input. |
| 3 | 2026-09-25 | Loyalty, visits, and account phone checks use one Malawi number: `+265` plus 9 digits. Local `0`, bare `265`, `+265`, and spacing are the same phone. The 30% rule and the K10,000 PayChangu deposit are unchanged. |
| 2 | 2026-09-25 | Optional customer accounts via Neon Auth. Guests still book without an account. Signed-in customers skip name, phone, and email on the booking form, see upcoming and past visits for their phone, open the existing ticket, and reschedule under the existing once / 24-hour / no-payment rules. Loyalty stays keyed to the phone number; the account shows progress toward the next 30% visit. |
| 1 | 2026-02-11 | Current-state forensic baseline. |

---

## Table of Contents

1. [Model — Requirements Extraction](#1-model--requirements-extraction)
2. [Architecture — Detected System Structure](#2-architecture--detected-system-structure)
3. [Scale — Bottleneck & Capacity Analysis](#3-scale--bottleneck--capacity-analysis)
4. [Tradeoffs — Design Decision Registry](#4-tradeoffs--design-decision-registry)
5. [Execution — Transformation Strategy](#5-execution--transformation-strategy)
6. [Resilience — Failure Modes & Recovery](#6-resilience--failure-modes--recovery)
7. [Appendix — File Inventory & Data Models](#7-appendix--file-inventory--data-models)

---

## 1. Model — Requirements Extraction

### 1.1 System Purpose

Lauryn Luxe Beauty Studio is a **customer-facing beauty booking platform** for a nail studio in Blantyre, Malawi. It integrates appointment scheduling, payment of the selected services' total, customer communications (SMS + email newsletter), and an admin dashboard — all within a single Next.js application.

### 1.2 Functional Requirements (Extracted from Code)

| ID | Requirement | Status | Source |
|----|-------------|--------|--------|
| FR-01 | **Booking Creation** — Customers create bookings by paying the total of the services they selected, on the site, through PayChangu. There is no hosted checkout page and no redirect. The booking is created `pending` when the charge is initialized and becomes `successful` only after PayChangu reports that charge paid and the amount equals the total stored on that booking. The server prices the charge from the current catalog and ignores any amount sent by the browser. The flat K10,000 deposit and the MWK 100 test charge no longer set this amount. | 🔲 Specified (v6) | Service total, booking flow |
| FR-02 | **Payment Verification** — For TNM Mpamba and Airtel Money, the page the customer is on polls the server, and the server calls PayChangu `GET /mobile-money/payments/{chargeId}/verify`. For bank transfer, the customer presses Verify and the server calls `GET /direct-charge/transactions/{charge_id}/details` (FR-29). Either call updates the booking, shows the ticket, and sends the ticket email only when PayChangu reports the charge paid and the amount equals the total stored on that booking. A different amount, or any other status, leaves the booking `pending` and does not show a ticket. The PayChangu webhook remains a backup: it must re-check that same paid status and that same stored amount before it changes a booking, and it must reject the request when `PAYCHANGU_WEBHOOK_SECRET` is missing. An unsigned webhook never confirms a payment. | 🔲 Specified (v6) | Verify poll, bank-transfer details, webhook |
| FR-03 | **Loyalty Program** — [RETIRED / SUPERSEDED BY v7] Previously: every 6th successful booking received a 30% discount flag (`discountApplied`). This feature is permanently retired. No loyalty discounts are calculated, stored, or displayed. The phone number remains the canonical identifier for customer profile and visit history lookup. | ❌ Retired (v7) | Formerly Loyalty, checkout, verification |
| FR-04 | **Rescheduling** — Confirmed bookings can be rescheduled once, with 24-hour notice before appointment, no payment required. Conflict checking against existing bookings. | ✅ Implemented | `reschedule/route.ts` |
| FR-05 | **Booking Lookup** — Customers retrieve booking details via Ticket ID and initiate reschedule if eligible. | ✅ Implemented | `lookup/page.tsx` |
| FR-06 | **SMS Confirmation** — Twilio sends booking confirmation SMS with ticket ID, date, time, and services. The recipient is the stored canonical E.164 phone. | 🔲 Specified (v4) | `lib/sms.ts` |
| FR-07 | **Newsletter System** — Email subscription, unsubscription, and batch sending via Resend API with React email templates. | ✅ Implemented | `newsletter/*.ts` |
| FR-08 | **Service & Category Management** — CRUD for services and categories. Services linked to categories by name string. Category deletion blocked if services reference it. Each service has a price in whole MWK, edited from the admin Services section. The price is required and must be greater than zero before that service can be booked. Description stays optional. | 🔲 Specified (v6) | `services/route.ts`, admin Services |
| FR-09 | **Date/Time Availability Management** — Admin can block specific time slots on specific dates. Fully booked dates are auto-detected and disabled in the calendar. | ✅ Implemented | `unavailable-dates/route.ts` |
| FR-10 | **Price List Management** — Upload price list images via Vercel Blob, URL stored in `SiteSettings`. | ✅ Implemented | `price-list/*.ts` |
| FR-11 | **Inspiration Photos** — Customers can upload up to 5 inspiration photos during booking, stored in Vercel Blob. | ✅ Implemented | `bookings/upload/route.ts` |
| FR-12 | **Admin Dashboard** — One password-protected screen for bookings, services, categories, availability, price list, and newsletters. The layout of that screen is the phone-first shell in FR-26. The static password is unchanged. | ✅ Implemented (monolithic); layout specified (v5 addendum) | `admin/page.tsx` |
| FR-13 | **Payment Audit Trail** — All payment events logged to `PaymentEvent` table with sequential numbering per transaction. | ✅ Implemented | `lib/paymentLogger.ts` |
| FR-14 | **Ticket Download** — Confirmation page renders a ticket UI and allows PNG download via `html2canvas`. | ✅ Implemented | `booking/confirmation/page.tsx` |
| FR-15 | **Admin Manual Payment Verification** — Admin can manually verify a pending payment by transaction reference. | ✅ Implemented | `admin/verify-payment/route.ts` |
| FR-16 | **Optional customer account** — A customer may sign up and sign in with Neon Auth using email and password, or continue with Google. Sign-in is optional. A guest with no session books exactly as today: same form, service total, payment, ticket, lookup, and reschedule. The same email is one account (FR-25). | 🔲 Specified (v6) | Neon Auth |
| FR-17 | **Signup profile** — Signup collects name, email, password, and phone. Email is the Neon Auth login. Phone is required, stored as the canonical E.164 value, and unique on that value. Password is held by Neon Auth, not by the app database. The phone field rejects letters and any value that does not canonicalize. On sign-up the password is entered twice and the two values must match before the account is created. Sign-up and sign-in can show or hide the password. Neon Auth still receives one password. The app does not store it. | 🔲 Specified (v5 addendum) | Customer profile |
| FR-18 | **Signed-in booking** — When a session exists, the booking form does not ask for name, phone, or email. Those values come from the profile and are written onto the booking the same way a guest would have typed them. Services, date, time, notes, and inspiration photos are unchanged. | 🔲 Specified (v2) | Booking form |
| FR-19 | **Account visits** — A signed-in customer has an account page with a **Visits** section: **Upcoming** and **Past**, listing successful bookings whose canonical phone equals the profile phone. No ticket-id search. Opening an upcoming visit shows the same downloadable ticket as `/booking/confirmation`. Past visits are appointments whose Blantyre date/time is already over. Each upcoming visit, each past visit, and that ticket show the service total stored on the booking. A booking with no stored total shows no amount. | 🔲 Specified (v6) | Account page |
| FR-20 | **Reschedule from a visit** — Reschedule started from an upcoming visit uses the existing rules (FR-04): once, at least 24 hours before the appointment, no extra payment, conflict check unchanged. The server accepts it only when that booking's phone is the session phone. | 🔲 Specified (v2) | Reschedule |
| FR-21 | **Loyalty progress** — [RETIRED / SUPERSEDED BY v7] Previously: the account page showed progress toward the next 30% discount visit (`6 - (count % 6)`). This feature is permanently retired. The loyalty progress card, progress circle gauge, and visit discount tags are removed from `/account`. | ❌ Retired (v7) | Formerly Account page |
| FR-22 | **On-site mobile money** — After the existing booking details, the customer picks TNM Mpamba or Airtel Money on the studio booking flow. TNM Mpamba accepts a Malawi number that starts with `08`. Airtel Money accepts a Malawi number that starts with `09`. That number is sent to PayChangu as the local mobile-money number. It does not replace the stored canonical booking phone. The operator id comes from PayChangu's operator list. The charge id is generated by the server, stored as `Booking` payment reference (`txRef` on `PaymentEvent`), and is new on every attempt. The screen stays on the site and tells the customer to approve the PIN prompt on their phone. The sample checkout screen in the Direct Charge guide is not used. The mobile-number field stays hidden until the customer chooses TNM Mpamba or Airtel Money. Bank transfer is FR-29 and does not use this number. | 🔲 Specified (v6) | Booking payment step |
| FR-23 | **Ticket email** — When verify marks a booking successful and that booking has an email, Resend sends the ticket details to that address. The on-screen ticket and PNG download stay. A failed email does not undo the successful booking, same as a failed SMS. | 🔲 Specified (v5) | Resend, confirmation |
| FR-24 | **Luxury loading mark** — Any customer-facing wait uses `/Llogo.png` (`public/Llogo.png`) and no other spinner, skeleton, or bare “Loading...” line. A wait that blocks the whole view (first paint, route suspense, account visits, finishing sign-in) is a black field, the mark centered with a soft glow, and at most one quiet line such as “Loading your visits”. A wait inside a page that is already on screen (services, prices, booking categories, lookup, sign-in and sign-up buttons, earlier visits) uses the same mark smaller and leaves the header and footer in place. Button labels stay; the mark sits with them. The payment step may keep its existing step copy. The loading mark does not change how a charge is confirmed. Charge amounts follow FR-01. | 🔲 Specified (v6) | Loading mark |
| FR-25 | **One email, one account** — Google and email/password are two ways into one Neon user and one CustomerProfile. A person who first continues with Google has no password. Signing in later with that email and a password does not create a second account, does not save that password, and does not start a session. The sign-in page tells them to continue with Google. Signing up with an email that already belongs to an account, including a Google sign-in that has not saved a phone yet, is refused. A person who first creates a password account and later continues with Google for that same verified email stays on that same Neon user and that same CustomerProfile, and is not asked to create a second profile. This does not add a forgot-password or set-password email. | 🔲 Specified (v5 addendum) | Neon Auth |
| FR-26 | **Admin phone shell** — After the existing password, `/admin` shows one section at a time from a nav: Overview, Bookings, Availability, Services, Users, Newsletter, and Price list. Categories stay inside Services. Bookings, availability, services, categories, the newsletter, and the price list keep the behavior they already have. A wide screen uses the same nav and the same sections with more room. The surface is black and silver, with a little pink, and should feel light. Overview opens first. It draws one line of successful bookings in Africa/Blantyre. Week is each day of the chosen week. Month is each day of the chosen month. Year is each month of the chosen year. She can move to the previous and next period. On a week or month, each point is the count of successful bookings that day, and the top of the line is a full day: every slot offered that weekday. A day that fills every slot meets the top. A lighter day sits lower in proportion to that day's slots, and the point shows the count. A date with no slots, including Sunday, sits at zero and does not set the top. On a year, each point is the count of successful bookings in that month, and the top is every offered slot in that month taken. Users lists each CustomerProfile name, email, and phone, loaded for the admin screen only. Each row has a three-dot menu. Opening that menu does not block, delete, or change the account. | 🔲 Specified (v5 addendum) | Admin dashboard |
| FR-27 | **Service total on the booking form** — Each service row shows its name, its description when one is saved, and its price in MWK. Selected prices add up to one total. On a narrow screen the row stacks (name, description, price) and the total stays on screen. The server stores that total on the booking, in whole MWK, when the charge is initialized. A later catalog edit does not change a stored total. A service with no positive price cannot be taken through to payment. Bookings that already exist with no stored total stay without one. Do not invent a total from today's catalog. | 🔲 Specified (v6) | Booking form |
| FR-28 | **Expenditure** — On the account page, under the Newsletter block in the side card, Expenditure shows one MWK amount: the sum of stored service totals for successful bookings on that profile phone whose Africa/Blantyre date and time have already passed. Paying successfully does not add an upcoming booking to that sum. The upcoming visit still shows its own total. The sum is computed when the account page loads. There is no separate counter. A guest has no Expenditure block. | 🔲 Specified (v6) | Account page |
| FR-29 | **Bank transfer** — The payment step offers Bank Transfer beside TNM Mpamba and Airtel Money. Choosing it does not show a mobile number. The server calls `POST https://api.paychangu.com/direct-charge/payments/initialize` with `payment_method` `mobile_bank_transfer`, `currency` `MWK`, `amount` equal to the stored service total, a new `charge_id`, and `create_permanent_account` false. It then shows the returned one-off `bank_name`, `account_number`, and `account_name`, plus the amount and, when PayChangu sends it, `account_expiration_timestamp`. The account name on these transfers is LaurynStudio; show the `account_name` PayChangu returns. Verify is a button, not a poll. It uses the details call in FR-02. Paid status plus an equal amount runs the existing confirm path and shows the ticket. The customer may press Verify again while the booking is still pending. Switching to TNM or Airtel does not confirm the bank charge. | 🔲 Specified (v6) | Bank transfer |
| FR-30 | **Gift Voucher** — A purchaser (guest or signed-in customer) buys a prepaid credit voucher (minimum MWK 50,000 in production, MWK 100 on UAT/local). The purchaser enters the recipient's name, email address, and an optional personal message. Payment uses the existing TNM Mpamba / Airtel Money / Bank Transfer rails; the full purchase amount is charged via the same Direct Charge flow (FR-01). On payment confirmation, the server creates a `GiftVoucher` record with a unique `voucherId` (human-readable, e.g. `LB-XXXXXX`), stores the original balance and the current remaining balance (both initially the purchase amount), the recipient's name and email, the purchaser's name, and a `createdAt` timestamp. The system emails the voucher details (voucherId, original amount, recipient name, a QR code that encodes the public voucher-lookup URL) to the recipient's email via Resend. The voucher ticket (dark luxury aesthetic) is downloadable as a PNG. **Booking with a Gift Voucher (v10):** On the booking payment screen, a customer may enter a valid Gift Voucher code (`voucherId`) instead of paying via mobile money or bank transfer. If the voucher exists and has `remainingBalance > 0`, the server immediately confirms the booking and issues the ticket with **zero upfront payment** and **no deduction** from `remainingBalance` at booking time (the voucher is redeemed later at the studio by admin). **Public lookup:** Any person — logged in or not — can open `/gift-voucher/[voucherId]` or scan the QR code to view the voucher: original amount, remaining balance, a dated log of all redemption transactions, instructions explaining that the voucher code secures online bookings with no upfront payment, and a notice stating that a **15% no-show penalty** applies if an appointment booked with the voucher is missed (enforced manually by admin via custom-amount deduction). No login required to view. **Footer & Booking Tab:** A "Gift Voucher" link appears in the Quick Links section of the footer regardless of auth state, and a "Gift Voucher" action card appears in the signed-in booking tab. **Admin redemption:** Admin opens Gift Vouchers in the admin nav to view active vouchers, view redemption logs, download PNG tickets, and redeem by services or free-form MWK amount with a mandatory note (never below zero). | 🔲 Specified (v10) | Gift Voucher system |
| FR-31 | **Admin user moderation & guest phone blocking** — Admin can block, unblock, or delete any `CustomerProfile` from the Users section three-dot menu, and can also block or unblock any arbitrary/guest phone number via `BlockedPhone` (with an optional note such as a name) from a control at the top of the Admin Users section. The Users section displays both blocked signed-in users and blocked phone numbers. **Block:** sets `CustomerProfile.blocked = true` or creates a `BlockedPhone` row keyed by canonical E.164 phone. A blocked signed-in user sees "You Have Been Blocked From Using Lauryn Beauty Studio" and no session is started (or is signed out on next protected action). **Booking guard (v10):** After the customer proceeds past the pay / studio-policies agreement step, the server resolves canonical E.164 phones for **both** the booking details phone and any payment-rail phone number entered, and checks both `CustomerProfile.blocked` and `BlockedPhone`. If either matches a blocked record, the server returns HTTP 403 with the blocked info **before creating any `Booking` or `Payment` database rows**, and the UI displays the blocked screen. **Unblock / Delete:** restores access (`blocked = false` or removes `BlockedPhone` row) or permanently deletes `CustomerProfile` (preserving historical bookings). | 🔲 Specified (v10) | Admin user moderation |
| FR-32 | **Service duration display and Total Hours** — Every `Service` already has a `duration` field (integer, minutes). **Booking form:** When the customer selects services, the form shows the total estimated duration of the selected services (sum of `duration` values) alongside the running cost total. Display format: "Total duration: X hr Y min" (or "X min" when under an hour). This is informational only and does not gate payment. **Account page — Total Hours:** Below the Expenditure block on the account page, a new "Total Hours at Lauryn" widget displays the cumulative duration of all past successful bookings for that profile phone (Blantyre slot already passed). It sums `Service.duration` for every service listed on each past booking, resolved against the current service catalog by service id. If a service id no longer exists in the catalog, its duration is omitted silently. Display format: "X hrs Y min" with a short, warm, aesthetic message (e.g. "You've spent X hrs Y min of luxury with us"). A guest has no Total Hours block. | 🔲 Specified (v8) | Booking form + account page |
| FR-33 | `[SUPERSEDED BY v10]` **8AM overflow slot with full-payment gate** — Completely removed in v10. The `08:00` slot, overflow unlocking logic, Early Access surcharge, and any admin toggle for `08:00` are removed. Existing `08:00` bookings already stored in the database continue to display in admin Bookings and customer visit/ticket views until they naturally pass. | 🚫 Retired (v10) | Time-slot availability logic |


| FR-34 | **Morning appointment reminder emails & confirmation ticket CTA** — The system sends an automated morning reminder email at 8:00 AM Africa/Blantyre time (06:00 UTC via cron-job.org `GET /api/reminders/morning` secured by `CRON_SECRET`) to all customers who have a `successful` booking on the current Blantyre calendar day (`email != null`). The evening reminder cron (`/api/reminders/evening`) is retired and removed in v10. The morning reminder email uses a polished black-themed luxury layout with properly aligned detail rows (`DATE`, `TIME`, `SERVICES`, `TICKET`) and a "View My Ticket" CTA button. In addition, the standard booking confirmation email (`lib/ticket-email.ts`) sent after payment also includes a "View My Ticket" CTA button linking directly to the customer's ticket. Missing/invalid `CRON_SECRET` returns HTTP 401; missing env var returns HTTP 503. | 🔲 Specified (v10) | Automated reminder & confirmation emails |
| FR-35 | **Lauryn Beauty Studio Wrapped** — Evergreen, lifetime ("years so far") interactive tap-through story recap for signed-in customers, scoped strictly by the Neon Auth session's `CustomerProfile` phone (same qualifying-appointment rule as `/account` Past visits in Africa/Blantyre time; no-show tracking absent so confirmed past slots count as "appointments"). Includes a server-side pure compute engine producing an ordered slide list (up to 15 slides: `intro` with `public/Opening Image.jpg`, `count`, `began`, `years` time-machine, `favourite`, `lineup`, `hours`, `month`, `glowhour`, `rhythm`, `inspiration` collage, `oops` apology with `public/Opps Jokey Apology page Spilled Nail Bottle Image.png`, private `invested`, `persona` Glow Title, `thanks`), a silver/black/pink (~50/30/20) visual system with beauty-tool PNGs from `public/WrappedAssetSheet/Actual Items/` and `/Llogo.png`, guest teaser on `/` and `/wrapped` when signed out, permanent entry cards and replay/resume once launched, accessible "View as text" mode, 1080×1920 privacy-safe story share graphics, a `SiteSettings.wrappedEnabled` manual launch flag (off = zero trace on site, no notifications sent), and a dev-only `/wrapped/preview/[scenario]` route (404 in production). Gift vouchers and retired loyalty discounts are excluded. | 🔲 Specified (v11) | Wrapped engine, player, share |

### 1.3 Non-Functional Requirements (Inferred)

| ID | Requirement | Current State | Risk Level |
|----|-------------|---------------|------------|
| NFR-01 | **Authentication** — Admin access must be secured | Hardcoded password `'luxe'` in client code + env var check on admin API | 🔴 Critical |
| NFR-02 | **API Authorization** — Non-admin endpoints should be scoped | No auth middleware; all API routes are publicly accessible | 🔴 Critical |
| NFR-03 | **Data Integrity** — Referential integrity between services and categories | String-based linking (`Service.category` is `String`, not FK) | 🟡 Medium |
| NFR-04 | **Idempotency** — Payment processing must not create duplicate bookings | Webhook checks `booking.status !== 'successful'`; verify-payment has retry logic | 🟢 Adequate |
| NFR-05 | **Real-time Availability** — Booking form must reflect current slot availability | SWR polling at 1-second intervals for services, unavailable dates, and bookings | 🟡 Medium (aggressive) |
| NFR-06 | **Mobile Responsiveness** — Support both desktop and mobile users | Tailwind responsive classes used throughout; `useIsMobile` hook in admin | 🟢 Adequate |
| NFR-07 | **Build Safety** — Production builds should catch errors | ESLint and TypeScript checks disabled in `next.config.mjs` | 🟡 Medium |
| NFR-08 | **Customer session scope** — Visit lists, ticket open-from-account, and account reschedule must require a Neon Auth session and may return only bookings for that profile's phone. Guest booking, guest lookup by ticket id, payment, and webhook routes stay public. Admin auth is a separate control (NFR-01) and is not replaced by customer accounts. | 🔲 Specified (v2) | 🔴 Critical if missing |
| NFR-09 | **Wrapped Privacy, Performance & Accessibility** — Wrapped endpoints must derive identity solely from the Neon Auth session (`private, no-store`), reject unauthenticated and blocked users, and never log payloads, phone numbers, or photo URLs. Default share graphics exclude phone, email, ticket IDs, exact dates, spend, failed attempts, and inspiration photos. First slide must be interactive under ~400KB on mobile, honour `prefers-reduced-motion` and Save-Data, and maintain ≥ 4.5:1 contrast with full keyboard and screen-reader support. | 🔲 Specified (v11) | 🟡 Medium |

---

## 2. Architecture — Detected System Structure

### 2.1 Architectural Style

**Monolithic Next.js Application** with:
- **Client-side rendering** for all interactive pages (`"use client"` throughout)
- **API Routes** as the sole backend (no separate API server)
- **No middleware layer** — each route handles its own validation/auth, except customer routes protected by the Neon Auth session (v2)
- **Direct Prisma calls** from API routes (no service/repository abstraction)
- **Neon Auth (Managed Better Auth)** for optional customer sign-up and sign-in, by email and password or by Google (v2, FR-25). Admin login stays the existing password check until that work is done separately.
- **Two PayChangu rails** (v6). TNM and Airtel stay on mobile-money initialize and verify. Bank transfer uses `POST /direct-charge/payments/initialize` with `mobile_bank_transfer` and confirms from `GET /direct-charge/transactions/{charge_id}/details`.

### 2.2 Component Topology

```
┌─────────────────────────────────────────────────────────┐
│                    NEXT.JS APPLICATION                   │
│                                                          │
│  ┌──────────────────┐    ┌──────────────────────────┐   │
│  │   Pages (14)      │    │   API Routes (21)         │   │
│  │                   │    │                           │   │
│  │  / (homepage)     │    │  /api/bookings            │   │
│  │  /booking         │◄──►│  /api/paychangu/direct-charge │ │
│  │  /booking/confirm │    │  /api/verify-payment      │   │
│  │                   │    │  /api/webhook/paychangu   │   │
│  │  /booking/status  │    │  /api/reschedule          │   │
│  │  /lookup          │    │  /api/services            │   │
│  │  /reschedule      │    │  /api/categories          │   │
│  │  /services        │    │  /api/newsletter/*        │   │
│  │  /admin           │    │  /api/unavailable-dates   │   │
│  │  /about           │    │  /api/price-list/*        │   │
│  │  /contact         │    │  /api/payment-events      │   │
│  │  /prices          │    │  /api/admin/verify-payment│   │
│  │  /policies        │    │  /api/callback (stub)     │   │
│  │  /unsubscribed    │    │  /api/bookings/upload     │   │
│  │  /sign-in (v2)    │    │  /api/auth/[...path] (v2) │   │
│  │  /sign-up (v2)    │    │  /api/account/visits (v2) │   │
│  │  /account (v2)    │    │                           │   │
│  └──────────────────┘    └──────────┬───────────────┘   │
│                                      │                   │
│  ┌──────────────────┐    ┌──────────▼───────────────┐   │
│  │   Lib Modules (5) │    │   Prisma ORM              │   │
│  │                   │    │   (7 models)              │   │
│  │  prisma.ts        │    │                           │   │
│  │  sms.ts           │    │  Booking                  │   │
│  │  paymentLogger.ts │    │  PaymentEvent             │   │
│  │  time-slots.ts    │    │  Service                  │   │
│  │  utils.ts         │    │  Category                 │   │
│  └──────────────────┘    │  UnavailableDate          │   │
│                           │  NewsletterSubscription   │   │
│                           │  SiteSettings             │   │
│                           └──────────┬───────────────┘   │
└──────────────────────────────────────┼───────────────────┘
                                       │
                          ┌────────────▼────────────┐
                          │   Neon PostgreSQL (Cloud) │
                          └─────────────────────────┘

          External Services:
          ┌─────────────┐  ┌──────────┐  ┌──────────────┐
          │  PayChangu   │  │  Twilio   │  │  Resend      │
          │  (Payments)  │  │  (SMS)    │  │  (Email)     │
          └─────────────┘  └──────────┘  └──────────────┘
          ┌──────────────────────────────────────────────┐
          │  Neon Auth (v2) — email/password or Google   │
          │  Sessions in neon_auth; app stores profile   │
          └──────────────────────────────────────────────┘
                                          ┌──────────────┐
                                          │  Vercel Blob  │
                                          │  (File Store) │
                                          └──────────────┘
```

### 2.3 Data Model (Prisma Schema)

```
┌───────────────┐     ┌───────────────────┐
│   Category    │     │     Service       │
│───────────────│     │───────────────────│
│ id (PK)       │     │ id (PK)           │
│ name (unique) │◄╌╌╌╌│ category (String) │  ← Weak link (no FK)
│ slug (unique) │     │ name              │
│ description?  │     │ description?      │
│ imageUrl?     │     │ duration          │
└───────────────┘     │ isAvailable       │
                      └───────────────────┘

┌────────────────────┐     ┌───────────────────┐
│     Booking        │     │   PaymentEvent    │
│────────────────────│     │───────────────────│
│ id (PK)            │     │ id (PK)           │
│ name               │     │ txRef             │
│ phone              │     │ eventType         │
│ email?             │     │ status            │
│ date               │     │ payload (JSON)    │
│ timeSlot           │     │ sequence          │
│ services (String[])│     └───────────────────┘
│ notes?             │
│ ticketId (unique)  │     ┌───────────────────┐
│ status             │     │  UnavailableDate  │
│ discountApplied (retired v7) │ │───────────────────│
│ inspirationPhotos[]│     │ id (PK)           │
│ rescheduleCount    │     │ date (unique)     │
│ originalDate?      │     │ timeSlots (String[])│
└────────────────────┘     └───────────────────┘

┌──────────────────────────┐    ┌───────────────┐
│ NewsletterSubscription   │    │ SiteSettings  │
│──────────────────────────│    │───────────────│
│ id (PK)                  │    │ id (PK)       │
│ email (unique)           │    │ priceListUrl  │
│ createdAt                │    │ wrappedEnabled (Boolean, v11) │
└──────────────────────────┘    └───────────────┘

┌──────────────────────────┐
│ CustomerProfile (v2)     │
│──────────────────────────│
│ id (PK)                  │
│ neonUserId (unique)      │  ← Neon Auth user id
│ name                     │
│ email (unique)           │
│ phone (unique)           │  ← E.164; Malawi local forms become +265 plus 9 digits
│ blocked (Boolean)        │  ← v8: false by default; admin sets true to block access
│ createdAt                │
└──────────────────────────┘

┌──────────────────────────────┐
│ GiftVoucher (v8)             │
│──────────────────────────────│
│ id (PK)                      │
│ voucherId (unique)           │  ← Human-readable, e.g. LB-XXXXXX
│ purchaserName                │
│ purchaserEmail?              │
│ recipientName                │
│ recipientEmail               │  ← Voucher ticket emailed here
│ originalAmount (Int, MWK)    │  ← Purchase amount; min 100000
│ remainingBalance (Int, MWK)  │  ← Starts equal to originalAmount; never < 0
│ status                       │  ← 'active' | 'depleted' | 'cancelled'
│ paymentRef                   │  ← Booking/charge id of the purchase transaction
│ createdAt                    │
│ redemptions GiftVoucherRedemption[] │
└──────────────────────────────┘

┌──────────────────────────────────┐
│ GiftVoucherRedemption (v8)       │
│──────────────────────────────────│
│ id (PK)                          │
│ voucherId (FK → GiftVoucher)     │
│ amountDeducted (Int, MWK)        │
│ serviceNames (String[])          │  ← Names of services at time of redemption (may be empty for free-form)
│ note?                            │  ← Admin-entered reason for free-form deductions
│ redeemedAt                       │
│ redeemedByAdmin (Boolean)        │  ← Always true for now (admin-only redemption)
└──────────────────────────────────┘

┌──────────────────────────────────┐
│ BlockedPhone (v10)               │
│──────────────────────────────────│
│ id (PK)                          │
│ phone (unique, E.164)            │  ← Canonical E.164 phone number for guest/arbitrary blocks
│ note?                            │  ← Optional admin note (e.g. guest name / reason)
│ createdAt                        │
└──────────────────────────────────┘

Bookings are not given a user foreign key. Visits select `Booking` rows by the canonical phone. Existing rows written as another form of that same number are included, and a one-time rewrite stores the canonical value on `Booking` and `CustomerProfile`. Two profiles that collapse to one number are not merged. The customer cannot edit the profile phone, because a change would split that history. A genuinely different number stays a different customer.
```

### 2.4 Critical Flow: Booking + Payment Sequence

```mermaid
sequenceDiagram
    participant C as Customer Browser
    participant BF as Booking Form
    participant API as Next.js API
    participant PC as PayChangu
    participant DB as PostgreSQL
    participant TW as Twilio

    C->>BF: Fill form, pick services/date/time, pick TNM or Airtel, enter 08 or 09 number
    BF->>API: POST direct charge
    API->>DB: Create Booking (status: pending, charge id stored)
    API->>PC: POST /mobile-money/payments/initialize (amount 100 during test)
    PC-->>API: pending (PIN prompt sent to the phone)
    API-->>BF: Stay on site: check your phone

    loop Poll while the customer is on the page
        BF->>API: Verify this charge id
        API->>PC: GET /mobile-money/payments/{chargeId}/verify
        alt Verify status is success
            API->>DB: Update booking → successful
            API->>TW: Send SMS confirmation
            API->>API: Email ticket through Resend when email exists
            API-->>BF: Show downloadable ticket
        else Still pending
            API-->>BF: Keep waiting
        else Failed
            API-->>BF: Show failed status, allow a new charge id
        end
    end

    Note over PC,API: Webhook is backup only, and only after the secret exists
    PC->>API: POST /api/webhook/paychangu
    API->>API: Reject unless Signature matches PAYCHANGU_WEBHOOK_SECRET
    API->>PC: Verify the charge again before any database write
```

Signed-in booking uses this same sequence. The only difference is that name, phone, and email are taken from `CustomerProfile` instead of form fields. The mobile-money number on the payment step is still entered for the selected operator. Guest and signed-in booking store the canonical phone. Hosted checkout (`checkout_url`, return redirect, and the PayChangu public key) is removed from this flow.

### 2.5 Page Routing Map

| Route | Type | Purpose | Auth |
|-------|------|---------|------|
| `/` | Public | Landing page with hero, services preview, newsletter signup | None |
| `/booking` | Public | Multi-step booking form, on-site mobile money, and in-page verify | None |
| `/booking/verifying` | Public | Legacy redirect target. Direct Charge does not send the customer here. | None |
| `/booking/confirmation` | Public | Ticket display + download | None |
| `/booking/status` | Public | Failed/cancelled payment status page | None |
| `/lookup` | Public | Booking lookup by Ticket ID + reschedule | None |
| `/reschedule` | Public | Standalone reschedule form (legacy) | None |
| `/services` | Public | Service catalog grouped by category | None |
| `/about` | Public | Studio & founder information | None |
| `/contact` | Public | Contact information | None |
| `/prices` | Public | Price list image display | None |
| `/policies` | Public | Studio policies | None |
| `/unsubscribed` | Public | Newsletter unsubscribe confirmation | None |
| `/admin` | "Protected" | Full admin dashboard | Hardcoded password |
| `/sign-in` | Public | Google, or email + password. A Google-only email cannot sign in with a password (FR-25). Blocked users see the block message and no session is started. | None to view; creates a customer session |
| `/sign-up` | Public | Google, or name, email, password entered twice, and phone | None to view; creates Neon Auth user + CustomerProfile |
| `/account` | Customer | Visits (upcoming and past), account details, Expenditure, Total Hours (FR-32) | Neon Auth session |
| `/gift-voucher` | Public | Purchase a gift voucher or look up an existing one by ID | None |
| `/gift-voucher/[voucherId]` | Public | View voucher balance, original amount, and full redemption log | None — no login required |
| `/wrapped` | Public / Customer | Guest teaser when signed out; interactive Wrapped story player (or empty state) when signed in; hidden when `wrappedEnabled` is false | Optional (teaser public; story requires Neon Auth session) |
| `/wrapped/preview/[scenario]` | Dev-only | Fixture-driven QA preview for Wrapped; returns 404 in production | None (disabled in production) |

---

## 3. Scale — Bottleneck & Capacity Analysis

### 3.1 Current Scale Profile

| Dimension | Current State | Concern |
|-----------|---------------|---------|
| **User Volume** | Single-operator beauty studio (~20 bookings/week estimated) | Low volume, current architecture sufficient |
| **Database** | Neon PostgreSQL (serverless) | Auto-scales, but no connection pooling configured |
| **API Calls/Page** | Booking page: 3 SWR endpoints × 1s polling = ~180 req/min from a single open tab | ⚠️ Excessive |
| **External API Budget** | Twilio SMS (~$0.01/msg), Resend (free tier), PayChangu (per-transaction) | Manageable at current scale |
| **File Storage** | Vercel Blob (inspiration photos + price list) | No upload size limits enforced in code |

### 3.2 Identified Bottlenecks

#### B-01: Aggressive SWR Polling

**Files affected:** `booking/page.tsx`, `booking-form.tsx`, `services/page.tsx`

| Endpoint | `refreshInterval` | Issue |
|----------|--------------------|-------|
| `/api/services` | 1000ms (booking-form) | Fetches all services every second |
| `/api/unavailable-dates` | 1000ms | Fetches all unavailable dates every second |
| `/api/bookings?status=successful` | 1000ms | Fetches ALL successful bookings every second |
| `/api/services` | 2000ms (services page) | Less aggressive but still high |

**Impact:** With 5 concurrent users on the booking page, the server handles ~15 requests/second just for availability polling. Each request queries the full database table with no pagination or caching.

**Recommendation:** Replace 1s polling with:
- Server-Sent Events (SSE) for real-time updates, or
- 30-second polling with optimistic UI updates, or
- On-demand refresh (fetch only when date changes)

#### B-02: No Pagination on Booking Queries

The admin dashboard fetches ALL bookings on load. The booking page fetches ALL successful bookings for slot calculation. As the booking table grows (hundreds → thousands), these queries will degrade.

#### B-03: Monolithic Admin Component

`admin/page.tsx` is **1,597 lines** with **30+ useState hooks** managing bookings, services, categories, availability, price list, and newsletter — all in a single React component. This creates:
- Excessive re-renders (any state change re-renders everything)
- Difficult to maintain and test
- No code splitting possible

### 3.3 Time Slot Capacity Model

| Day | Available Slots | Max Bookings/Day |
|-----|----------------|-------------------|
| Mon-Thu | 4 (08:30, 10:30, 13:00, 15:00) | 4 |
| Friday | 3 (08:30, 10:30, 13:00) | 3 |
| Saturday | 3 (10:00, 12:00, 14:00) | 3 |
| Sunday | 0 | Closed |

**Weekly maximum capacity:** 22 bookings/week

---

## 4. Tradeoffs — Design Decision Registry

### 4.1 Decisions Made (Current State)

| ID | Decision | Rationale (Inferred) | Consequence |
|----|----------|---------------------|-------------|
| TD-01 | **All pages are client-rendered** (`"use client"`) | Simplicity; avoid RSC complexity | No SSR/SEO benefits; larger JS bundles; all data fetching happens client-side |
| TD-02 | **No service/repository layer** — API routes call Prisma directly | Speed of development | Business logic scattered across routes. [Loyalty logic duplication retired in v7] |
| TD-03 | **Service-Category link via string** instead of FK | Avoid Prisma relation complexity | Orphaned references possible; no cascade behavior; integrity depends on application-level checks |
| TD-04 | **Hardcoded admin password** in client bundle | MVP speed | Anyone can inspect source and retrieve password; no session management |
| TD-05 | **Payment deposit hardcoded** at K10,000 | Fixed pricing model | Cannot adjust without code change; no admin UI for deposit amount. [SUPERSEDED BY TD-13] |
| TD-06 | **sessionStorage for page-to-page state transfer** | Avoid server-side sessions | State lost on browser restart; fragile — depends on exact navigation flow |
| TD-07 | **Disabled ESLint and TypeScript checks** in production builds | Bypass build errors | Type errors and linting issues ship to production undetected |
| TD-08 | **Dual verification: polling + webhook** | Redundancy for payment reliability | Good pattern. [Loyalty logic duplication retired in v7; superseded by TD-12] |
| TD-12 | **Direct Charge on the studio booking flow** (v5) | Hosted checkout's redirect can show a wrong result after a real debit. The site collects TNM Mpamba (`08`) or Airtel Money (`09`), initializes the charge, and trusts only a later verify call. The guide's sample checkout UI is not used. The webhook cannot confirm a booking until its secret is set. MWK 100 is the test charge only; the studio deposit stays K10,000. The flat amount in this row is [SUPERSEDED BY TD-13]. | The customer must stay for the PIN prompt. A closed tab leaves the booking `pending` until a later verify or a signed webhook runs the same confirm path. |
| TD-13 | **Charge the stored service total; bank transfer is a second rail** (v6) | The studio price is the sum of the services on that booking, not a flat deposit. Each service price is edited in admin. The total is stored on the booking so a later price edit does not rewrite old visits. Bank transfer uses a one-off account (`create_permanent_account` false), account name LaurynStudio, and confirms only when the customer presses Verify and the details call is paid for that same amount. Expenditure counts a successful booking only after its Blantyre slot has passed, because the account page already splits visits that way. | A service with no positive price cannot be booked. Old bookings with no stored total show no amount and add nothing to Expenditure. A wrong transfer amount does not issue a ticket. |
| TD-09 | **1-second SWR polling** for real-time availability | Ensure users see up-to-date slots | Excessive server load; unnecessary for a low-volume studio |
| TD-10 | **Single admin page (1,597 lines)** | All management in one place | Unmaintainable; no lazy loading; full re-render on any state change |
| TD-11 | **Optional Neon Auth; E.164 phone remains the customer key** (v4) | Guests must keep booking with no account. Visits and tickets are stored by phone, not by user id. Malawi local forms collapse to `+265` plus 9 digits. Any other country is stored only when typed with `+` and its country code, and stays a separate customer. | Email/password live in Neon Auth. The app stores name, email, and the E.164 phone on `CustomerProfile`. Visits match that phone. One stored phone, one account. The customer cannot edit it. Guest ticket lookup stays. Two profiles that canonicalize to one number are not merged. |
| TD-14 | **Gift Voucher credit is an in-app ledger, not a PayChangu credit** (v8) | Using the existing Direct Charge rail for voucher purchase keeps the payment infrastructure consistent and avoids a new payment provider. The voucher balance is tracked purely in the `GiftVoucher` / `GiftVoucherRedemption` tables; it is not an escrow account. | Admin must be trusted not to over-redeem. No automated refund mechanism exists. A depleted voucher cannot be topped up — a new one must be purchased. |
| TD-15 | **8AM overflow slot is computed at runtime against the live booking table, not pre-cached** (v8) | Simplest correct implementation given existing SWR polling; avoids a separate availability-event system. | Adds one additional DB query per slot-availability render to count successful bookings for all regular slots on the requested date. Acceptable at current studio volume. |

### 4.2 Missing Decisions (Gaps)

| ID | Missing Decision | Impact |
|----|-----------------|--------|
| MG-01 | **No cancellation policy** — No way for customers to cancel a booking | Permanently pending bookings if payment fails; no refund flow |
| MG-02 | **No booking duration/overlap detection** — Multiple bookings can be made for the same slot | Only 1 booking per slot per day enforced, but no duration-based overlap checking |
| MG-03 | **No rate limiting** on API routes | Vulnerable to abuse (booking spam, SMS flooding) |
| MG-04 | **No CORS configuration** | API routes accessible from any origin |
| MG-05 | **No input sanitization/validation middleware** | Each route does its own ad-hoc validation |
| MG-06 | **No error monitoring** (Sentry, LogRocket, etc.) | Errors may go undetected in production |

---

## 5. Execution — Transformation Strategy

### 5.1 Priority Matrix

Issues are ranked by **severity × effort** to produce a recommended execution order.

| Priority | Issue | Severity | Effort | Phase |
|----------|-------|----------|--------|-------|
| 🔴 P0 | Bug #1: Incorrect Friday slots (Slot Leak) | Critical | Low | 0 |
| 🔴 P0 | Bug #3: Admin cannot see pending bookings | Critical | Low | 0 |
| 🔴 P0 | Hardcoded admin password in client bundle (TD-04) | Critical | Low | 1 |
| 🔴 P0 | No API route authorization (NFR-02) | Critical | Medium | 1 |
| 🟠 P1 | Bug #2: Price list upload failures | High | Low | 0 |
| 🟠 P1 | Bug #4: Poor PayChangu recovery UI | High | Medium | 0 |
| ⚪ Retired | Duplicated loyalty logic (FR-03) [RETIRED v7] | - | - | - |
| 🟠 P1 | Re-enable ESLint/TypeScript checks (TD-07) | High | Medium | 1 |
| 🟡 P2 | Add FK relation: Service → Category (TD-03) | Medium | Medium | 2 |
| 🟡 P2 | Reduce SWR polling frequency (B-01) | Medium | Low | 2 |
| 🟡 P2 | Make deposit amount configurable (TD-05) | Medium | Low | 2 |
| 🟡 P2 | Complete callback route stub | Medium | Low | 2 |
| 🟢 P3 | Decompose monolithic admin page (B-03) | Medium | High | 3 |
| 🟢 P3 | Add pagination to booking queries (B-02) | Medium | Medium | 3 |
| 🟢 P3 | Add API rate limiting (MG-03) | Low | Medium | 3 |
| 🟢 P3 | Add error monitoring (MG-06) | Low | Medium | 3 |

### 5.2 Phase 0: Production Hotfixes (Current)

#### 5.2.1 Fix Friday 3PM Slot
- **Issue:** Timezone-sensitive day detection in `lib/time-slots.ts`.
- **Target:** Fix `getDay()` logic to be UTC-safe and add server-side slot validation in the checkout API.

#### 5.2.2 Fix Admin Pending Bookings
- **Issue:** Default status filter hides actionable pending bookings.
- **Target:** Change default admin filter to `'all'`.

#### 5.2.3 Fix Price List Upload
- **Issue:** No size limits + silent failures.
- **Target:** Add 4.5MB client-side limit and improve error feedback.

#### 5.2.4 Improve PayChangu Recovery
- **Issue:** User stuck after payment failure despite possible debit.
- **Target:** Add "Verification Delayed" UI with Ticket ID and contact info.

### 5.3 Phase 1: Security & Correctness (1-2 days)

#### 5.2.1 Fix Admin Authentication

**Current:** Password `'luxe'` hardcoded at line 54 of `admin/page.tsx`. Server-side admin routes use `ADMIN_PASSWORD` env var.

**Target:**
- Remove hardcoded password from client code
- Implement NextAuth.js or a simple JWT-based auth flow
- Add auth middleware for all `/api/admin/*` routes
- Replace `sessionStorage` auth with HTTP-only cookies

#### 5.2.2 Extract Shared Business Logic

**Current:** Booking confirmation is unified in `lib/confirm-booking.ts` and `lib/payments.ts`. Loyalty logic is retired in v7.

**Target:**
```
lib/
├── confirm-booking.ts ← Shared: confirmPaidBooking(bookingId)
├── payments.ts       ← Direct Charge initialize, verify, settle
└── sms.ts            ← Shared SMS sending
```

#### 5.2.3 Re-enable Build Checks

**Current:** `next.config.mjs` sets `ignoreBuildErrors: true` for both ESLint and TypeScript.

**Target:** Enable both, fix all surfaced errors.

### 5.3 Phase 2: Data Integrity & Performance (2-3 days)

#### 5.3.1 Add Service → Category FK

**Current:** `Service.category` is a plain `String`.

**Target Prisma Schema:**
```prisma
model Service {
  id          String    @id @default(cuid())
  name        String
  description String?
  duration    Int
  categoryId  String
  category    Category  @relation(fields: [categoryId], references: [id])
  isAvailable Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model Category {
  id          String    @id @default(cuid())
  name        String    @unique
  slug        String    @unique
  description String?
  imageUrl    String?
  services    Service[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

**Migration:** Write a migration script that maps existing `Service.category` string values to `Category.id` values.

#### 5.3.2 Reduce SWR Polling

| Endpoint | Current | Target |
|----------|---------|--------|
| `/api/services` | 1000ms | `revalidateOnFocus` only (0) |
| `/api/unavailable-dates` | 1000ms | 30000ms or on-demand |
| `/api/bookings?status=successful` | 1000ms | 30000ms or on-demand |

#### 5.3.3 Make Deposit Configurable

Move the hardcoded `10000` to `SiteSettings` with key `'deposit_amount'`, fetched at checkout time.

### 5.4 Phase 3: Maintainability (3-5 days)

#### 5.4.1 Decompose Admin Page

The phone-first nav in FR-26 replaces the tab sketch below. Build FR-26, not this sketch.

Split `admin/page.tsx` (1,597 lines) into:

```
app/admin/
├── page.tsx              ← Shell with tabs/navigation
├── components/
│   ├── BookingsPanel.tsx  ← Booking management
│   ├── ServicesPanel.tsx  ← Service CRUD
│   ├── CategoriesPanel.tsx ← Category CRUD
│   ├── AvailabilityPanel.tsx ← Date/slot management
│   ├── NewsletterPanel.tsx ← Newsletter management
│   └── PriceListPanel.tsx ← Price list upload
└── hooks/
    └── useAdminData.ts   ← Shared data fetching
```

#### 5.4.2 Add Pagination

Add cursor-based pagination to `GET /api/bookings` with `take`, `skip`, and `cursor` parameters.

### 5.5 Customer accounts (SDD v2)

Not part of the forensic hotfix phases above. Implement optional Neon Auth sign-up and sign-in, a `CustomerProfile` keyed by phone, a signed-in booking path that skips name/phone/email, and an account Visits page (upcoming, past, existing ticket, existing reschedule rules). Guest booking is unchanged. Admin authentication stays on the existing password until its own security work.

### 5.6 Stored phone and input check (SDD v4)

Visits, signup uniqueness, and account reschedule compare one stored phone: `+` followed by digits only, at most 15 digits.

Malawi entry, with or without spaces, dashes, or brackets: leading `0` plus 9 digits, 9 digits alone, `265` plus 9 digits, or `+265` plus 9 digits. `+265` followed by an extra `0` and then 9 digits drops that `0`. All of these save as `+265` plus 9 digits. A leading letter `O` used in place of `0` on an otherwise numeric Malawi number is treated as `0`.

International entry must already start with `+` and a country code, for example `+256772123456` or `+44 7471 224556`. Strip spaces, dashes, and brackets, then save `+` plus the digits. Do not invent a country code. `07740971277` is not rewritten to `+44`.

The booking, signup, and admin phone boxes accept only characters that can become one of those forms, and they refuse submit until the value canonicalizes. The server applies the same rule and rejects names and other junk. Rewrite existing `Booking.phone` values that canonicalize, including international numbers that already start with `+`. Leave names, junk, and country-less non-Malawi numbers unchanged. `CustomerProfile` has no rows yet. If two profiles ever collapse to one number, stop and report them; do not merge the accounts. SMS uses the stored value. The 30% loyalty discount rule is retired in v7. The flat deposit named in this section is superseded by section 5.9.

### 5.7 Direct Charge instead of hosted checkout (SDD v5)

Remove PayChangu hosted checkout from booking. Keep the existing `Booking` and `PaymentEvent` models. Do not add the guide's `Order` / `Payment` models, and do not build the guide's sample checkout screen.

On the booking payment step the customer chooses TNM Mpamba or Airtel Money and enters the payer number (`08…` or `09…`). The server creates a pending booking, generates a new charge id, and calls `POST /mobile-money/payments/initialize` for MWK 100. The browser never leaves the site. It polls until verify returns success, failed, or the customer retries with a new charge id.

One shared confirm path, used by the poll and later by the webhook, marks the booking successful, sends the SMS, emails the ticket through Resend when `email` is present, and returns the ticket for display and PNG download. If `PAYCHANGU_WEBHOOK_SECRET` is unset, the webhook returns 401 and writes nothing. `PAYCHANGU_PUBLIC_KEY` is not used. The flat MWK 100 test charge and the K10,000 deposit in this section are superseded by section 5.9.

### 5.8 Admin phone shell (SDD v5 addendum)

The admin route stays `/admin` and the static password stays. FR-26 is the layout: a phone-first nav, an overview line of successful bookings, and a read-only account list. Slot capacity for a full day comes from the same weekday slots the booking calendar already uses. Block, delete, and any other account action are out of scope until a later request.

### 5.9 Service prices, expenditure, and bank transfer (SDD v6)

Add `price` on `Service` as a whole number of MWK, greater than zero, edited with the existing service fields. Add `serviceTotal` on `Booking`, nullable, whole MWK. At initialize, sum the current prices of the selected service ids, store that sum, and send that sum to PayChangu. Ignore a browser amount. Do not backfill old bookings. Do not invent a price for a service that has none; refuse that service at payment.

On the booking form, show name, description when present, and price. Stack those on a narrow screen and keep the running total visible. Hide the mobile-number field until TNM Mpamba or Airtel Money is chosen.

Bank transfer calls `POST /direct-charge/payments/initialize` with `payment_method` `mobile_bank_transfer`, `currency` `MWK`, the stored total as `amount`, a new `charge_id`, and `create_permanent_account` false. Show `payment_account_details.bank_name`, `account_number`, and `account_name` (LaurynStudio), the amount, and `account_expiration_timestamp` when present. Verify calls `GET /direct-charge/transactions/{charge_id}/details`. Confirm only when `data.transaction.status` is `success` and `data.transaction.amount` equals `serviceTotal`. Then use the existing confirm path. Mobile-money verify and the webhook use that same stored total, not K10,000 and not MWK 100.

On `/account`, under Newsletter, Expenditure is the sum of `serviceTotal` for successful bookings on that phone whose Blantyre slot has passed. Each upcoming and past visit, and the ticket, show that booking's stored total.

### 5.10 Removal of 30% loyalty discount feature (SDD v7)
The studio no longer offers a 30% discount on every 6th booking:
- FR-03 (Loyalty Program) and FR-21 (Loyalty progress) are permanently retired.
- `lib/loyalty.ts` is deleted; all loyalty progress copy and remaining visit calculations are removed.
- Booking confirmation (`lib/payments.ts`) no longer counts prior visits or sets `discountApplied`.
- Confirmation SMS (`lib/confirm-booking.ts`) and email notifications (`lib/ticket-email.ts`) omit all 30% loyalty discount lines and badges.
- Confirmation ticket display (`components/booking-ticket.tsx`, `app/booking/confirmation/page.tsx`) removes the 30% Loyalty Discount Applied badge.
- Booking form (`components/booking-form.tsx`, `app/booking/page.tsx`) removes the Loyalty Program sidebar copy, eligibility preview check, and loyalty note banner.
- Customer account page (`app/account/page.tsx`, `app/api/account/visits/route.ts`) removes the Loyalty sidebar widget (progress copy, count, 6-circle progress bar) and the "30% appointment" tag on visit items.
- Admin dashboard (`app/admin/page.tsx`, `app/api/bookings/[id]/route.ts`) removes the 30% Discount badge from booking list rows and the 30% Discount Applied checkbox from the booking edit dialog.

### 5.11 Gift Voucher, User Moderation, Duration Display, and 8AM Overflow Slot (SDD v8)

**Gift Voucher (FR-30):** Add `GiftVoucher` and `GiftVoucherRedemption` Prisma models. Add `/gift-voucher` (purchase + lookup) and `/gift-voucher/[voucherId]` (public balance + redemption log) pages. The purchase flow reuses the existing Direct Charge payment rail. On payment confirmation, create the `GiftVoucher` row atomically with the payment-confirm path, generate a unique `voucherId` (e.g. `LB-XXXXXX`), and email the voucher ticket (with QR code encoding the public lookup URL) to the recipient via Resend. The QR code is generated client-side (e.g. `qrcode.react`) and embedded in both the downloadable PNG and the email. Add a Gift Vouchers nav section in the admin shell, between Users and Newsletter, listing all active vouchers with their remaining balance. Admin can open a voucher, view the redemption log, download the ticket PNG, and redeem by picking services or entering a free-form amount with a mandatory note. All redemptions append a `GiftVoucherRedemption` row; the server subtracts `amountDeducted` from `remainingBalance` and returns 400 if that would go below zero. Add "Gift Voucher" to the footer Quick Links (all users). When a customer session exists, add a "Gift Voucher" action card in the booking tab surface shown in the UI image.

**Admin user moderation (FR-31):** Add `blocked Boolean @default(false)` to `CustomerProfile`. Add `block`, `unblock`, and `delete` actions to the Users three-dot menu in the admin shell. The block/unblock action calls a new API route that sets the flag; delete calls a route that removes the row. The sign-in flow checks `CustomerProfile.blocked` after Neon Auth authenticates; if `true`, do not start a session and show the block message page. The guest booking confirm path resolves the submitted phone to a canonical E.164 value and queries `CustomerProfile` for a blocked match; if found, return a 403 with the block message before creating any booking or charge.

**Service duration display and Total Hours (FR-32):** On the booking form service-selection step, below the running cost total, show the sum of `Service.duration` for all selected services formatted as "X hr Y min" (or "X min" when < 60). On the account page, below the Expenditure block, add a "Total Hours at Lauryn" widget. This sums the `duration` values of all services on past successful bookings for that phone (Blantyre slot already passed), resolved against the current catalog by service id; missing ids contribute 0 silently. Format: "X hrs Y min" with a warm aesthetic message.

**8AM overflow slot (FR-33 — `[SUPERSEDED BY v10]`):** Add `"08:00"` as a potential slot for Monday–Thursday and Friday only (not Saturday). It is excluded from `getSlotsForDate` output by default. A new server function `isOverflowSlotAvailable(date)` queries the count of successful bookings for each regular slot on that date; if every regular slot has at least one successful booking, `08:00` is appended to the slot list. The booking form calls this function (or the availability API returns the full slot list including `08:00` when the condition is met). The slot appears in the picker with a distinctive "Early Access" label; the payment step for `08:00` behaves identically to any other slot — the existing rule (charge = stored service total) already enforces full payment.

### 5.12 Morning-Only Reminders, Email Ticket CTA, 8AM Removal, Guest Phone Blocking, and Gift Voucher Booking Rail (SDD v10)

**Morning-Only Reminder & Confirmation Email CTA (FR-34):** Delete `app/api/reminders/evening/route.ts` and the evening template from `lib/reminder-email.ts`. Fix the morning reminder HTML table alignment (`DATE`, `TIME`, `SERVICES`, `TICKET` columns with proper spacing/padding) and refine its dark luxury aesthetic. Add a "View My Ticket" CTA button to `lib/ticket-email.ts` (customer booking confirmation email) linking to `/booking/confirmation?reference=<reference>` (or ticket URL).

**Complete 8AM Slot Removal (FR-33 retired):** Remove `OVERFLOW_SLOT`, `EARLY_ACCESS_FEE_MWK`, `isOverflowSlotAvailable`, and all `08:00` slot-picker, surcharge, checkout, and admin availability toggle logic. Preserve rendering of any existing `08:00` bookings in admin Bookings and customer visit/ticket views until they naturally pass.

**Guest Phone-Number Blocking (FR-31):** Add `BlockedPhone` Prisma model (`id`, `phone` unique E.164, `note?`, `createdAt`). Add admin API routes to list, add, and remove blocked phone numbers. In the Admin Users panel, add a top-level "Block Phone Number" form (phone + optional note such as name) and display both blocked signed-in users and blocked phone numbers with unblock actions. On booking submission / payment initialization (after the customer proceeds past the studio-policies agreement step), check both `CustomerProfile.blocked` and `BlockedPhone` for **both** the booking details phone and any payment-rail phone number; return HTTP 403 and render the blocked info screen **before** creating any `Booking` or `Payment` rows.

**Gift Voucher Booking Rail & 15% No-Show Policy (FR-30):** Add a "Gift Voucher" payment option on the booking payment step where the customer enters a `voucherId`. A new/extended booking endpoint validates that the `GiftVoucher` exists and `remainingBalance > 0`, then creates a `successful` `Booking` (method `gift_voucher`, amount `0`, zero PayChangu charge) and shows/emails the ticket **without deducting** from `remainingBalance`. Update `/gift-voucher/[voucherId]` to explain how to use the voucher code to secure a booking with no upfront payment and to state the **15% no-show penalty** policy (deducted manually by admin).

### 5.13 Lauryn Beauty Studio Wrapped (SDD v11)

**Pure Compute Engine & Server Loader (`lib/wrapped/`):** Implement a pure, unit-testable compute module that transforms a customer's bookings, `Service` catalog, and `Payment` attempt records into a server-decided ordered slide list and stats payload using **Africa/Blantyre** time. Cross-checks must match `/account` Past visits, Total Hours, and Expenditure. Unsuccessful booking attempts (`oops` slide) are counted from distinct non-successful `Payment` / pending `Booking` attempts (excluding in-flight attempts within the last hour). `invested` is shown only if every qualifying booking has a resolvable stored total (`Payment.ids.serviceTotal`) and sum > 0.

**Launch Flag & Auth-Scoped APIs:** Add `wrappedEnabled Boolean @default(false)` to `SiteSettings` with an admin toggle. Add `GET /api/wrapped/status` (flag + eligibility) and `GET /api/wrapped` (Neon Auth session required, `private, no-store`, blocked users rejected, zero client-supplied identifiers).

**Story Player, Art System & Share Export (`/wrapped`):** Build the full-screen 9:16 story player (mobile edge-to-edge, desktop centred stage with blurred backdrop) with tap/swipe/keyboard/hold-to-pause navigation, segmented progress bar, `prefers-reduced-motion` and Save-Data support, FR-24 `/Llogo.png` loading mark (accounting for its full background), `public/Opening Image.jpg` on slide 1 (`intro`), `public/Opps Jokey Apology page Spilled Nail Bottle Image.png` on slide 12 (`oops`), and a manifest-driven tool-icon layer from `public/WrappedAssetSheet/Actual Items/` (Liquid Chrome → BLACK, Glass → SILVER, Faux → PINK, with code fallbacks). Include the accessible "View as text" view, 1080×1920 PNG share card export (Web Share API + download fallback, strict privacy defaults), guest teaser, permanent entry points, and dev-only `/wrapped/preview/[scenario]`.

---

## 6. Resilience — Failure Modes & Recovery

### 6.1 Failure Mode Analysis

| ID | Failure Mode | Current Handling | Risk |
|----|-------------|------------------|------|
| FM-01 | **PayChangu API down** during charge initialize | API returns the PayChangu message; user stays on the booking payment step and can retry with a new charge id | 🟡 User must retry manually |
| FM-02 | **PIN succeeds but the page never sees verify success** | The booking stays `pending`. A later verify of the same charge id, or a signed webhook that re-verifies, runs the same confirm path once. Until the webhook secret exists, only the verify poll can confirm. | 🟡 A closed tab is not recovered until something calls verify again |
| FM-03 | **Twilio SMS fails** | SMS send is fire-and-forget; booking still succeeds | 🟢 Acceptable — SMS is informational |
| FM-04 | **Database connection drops** | Prisma will throw; API returns 500 | 🟡 No circuit breaker; no retry |
| FM-05 | **sessionStorage cleared** between booking and verification | Verification page shows error "booking data not found" | 🟡 User must rebook — no recovery from persistent store |
| FM-06 | **Webhook signature mismatch** | Returns 401; booking stuck in `pending` | 🟡 Admin can manually verify, but no automated alerting |
| FM-07 | **Admin password leaked** | Full admin access to anyone | 🔴 No password rotation; no 2FA; no audit log for admin actions |
| FM-08 | **Concurrent booking for same slot** | No database-level unique constraint on `(date, timeSlot)`; only checked via SWR poll | 🟡 Race condition possible |
| FM-09 | **Neon Auth unavailable** (v2) | Guest booking, payment, lookup, and reschedule must not call Neon Auth. Only sign-in, sign-up, and `/account` depend on it. | 🟢 Guest path stays bookable |
| FM-10 | **Phone cannot be stored as E.164** (v4) | The phone box and the server reject it before save. A stored value that cannot be canonicalized is left unchanged and reported by the rewrite. | 🟢 Names and junk do not become a loyalty identity |
| FM-11 | **Bank transfer amount does not match, or the details call is not paid** (v6) | The booking stays `pending`. No ticket, SMS, or ticket email. The customer can press Verify again. | 🟢 A wrong amount does not confirm |
| FM-12 | **Gift Voucher payment succeeds but `GiftVoucher` record creation fails** (v8) | The charge is confirmed but no voucher row exists. The purchaser has paid and received nothing. | 🔴 The creation must be wrapped in the same DB transaction as the booking confirm path so a DB failure rolls back or an idempotent retry recreates the row. Without this, manual admin intervention is required. |
| FM-13 | **Admin redeems more than the remaining voucher balance** (v8) | The API validates `amountDeducted ≤ remainingBalance` before writing any `GiftVoucherRedemption` row. The request is rejected with a clear error. | 🟢 Balance never goes negative — enforced server-side, not just UI. |
| FM-14 | **Null `serviceTotal`, deleted services, or broken inspiration photo URLs in Wrapped** (v11) | Compute engine silently drops unresolved service IDs, omits `invested` if any qualifying booking lacks a stored total, and skips failed inspiration image loads (dropping the slide if none load). | 🟢 Defensible stats only; zero broken frames |
| FM-15 | **Wrapped accessed while launch flag is off or by blocked/unauthenticated user** (v11) | Entry points are hidden when `wrappedEnabled` is false; `/api/wrapped` returns 401/403/404 as appropriate; guests see only the static teaser with zero personal data. | 🟢 No data leak or premature exposure |

### 6.2 Recovery Recommendations

| FM | Recommendation | Effort |
|----|---------------|--------|
| FM-05 | Persist booking form data server-side (part of the `Booking` record with `pending` status — already done!) and retrieve from DB on verification page using `tx_ref`. Remove sessionStorage dependency. | Low |
| FM-07 | Implement proper auth (see Phase 1). Add admin action audit logging. | Medium |
| FM-08 | Add unique constraint: `@@unique([date, timeSlot])` on `Booking` model (for successful bookings). Use database transaction with conflict check in checkout route. | Low |
| FM-04 | Add Prisma retry middleware and connection pool configuration for Neon. | Low |

### 6.3 Payment Logger Coverage

The `PaymentEvent` table provides excellent audit coverage. Events logged:

| Stage | Event Types |
|-------|-------------|
| Direct Charge | `charge_initiated`, `booking_created`, `paychangu_initialize`, `awaiting_pin` |
| Verification | `verification_started`, `paychangu_verify_response`, `booking_updated`, `sms_sent`, `ticket_email_sent` |
| Webhook | `webhook_received`, `signature_verified`, `booking_confirmed` |
| Admin | `admin_verify_started`, `admin_verify_result` |

---

## 7. Appendix — File Inventory & Data Models

### 7.1 Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js | 15.2.8 |
| Language | TypeScript | 5.x |
| UI Library | React | 19.x |
| Styling | Tailwind CSS | 3.x |
| UI Primitives | Radix UI | Various |
| Animations | Framer Motion | Latest |
| ORM | Prisma | 6.10.1 |
| Database | Neon PostgreSQL | Serverless |
| Payments | PayChangu API | v1 |
| SMS | Twilio | Latest |
| Email | Resend | Latest |
| File Storage | Vercel Blob | Latest |
| Deployment | Vercel | Serverless |
| Data Fetching | SWR | Latest |
| Forms | React Hook Form + Zod | Latest |
| Customer auth | Neon Auth (`@neondatabase/auth`, Managed Better Auth) | Current SDK |

### 7.2 File Count Summary

| Directory | Files | Total Lines (approx) |
|-----------|-------|---------------------|
| `app/api/` | 21 route files | ~2,200 |
| `app/` (pages) | 14 page files | ~3,600 |
| `components/` | ~30 component files | ~4,000 |
| `lib/` | 5 utility files | ~170 |
| `prisma/` | Schema + seed | ~200 |
| `types/` | 1 type file | ~30 |
| **Total** | **~75 source files** | **~10,200** |

### 7.3 Environment Variables

| Variable | Purpose | Security Level |
|----------|---------|---------------|
| `DATABASE_URL` | Neon PostgreSQL connection string | 🔴 Secret |
| `RESEND_API_KEY` | Newsletter and booking ticket email | 🔴 Secret |
| `TWILIO_ACCOUNT_SID` | Twilio account identifier | 🔴 Secret |
| `TWILIO_AUTH_TOKEN` | Twilio authentication token | 🔴 Secret |
| `TWILIO_PHONE_NUMBER` | SMS sender phone number | 🟡 Semi-public |
| `PAYCHANGU_SECRET_KEY` | Direct Charge initialize and verify | 🔴 Secret |
| `PAYCHANGU_WEBHOOK_SECRET` | Webhook signature. Absent until provided; webhook must not confirm without it | 🔴 Secret |
| `ADMIN_PASSWORD` | Admin dashboard access | 🔴 Secret (also hardcoded in client!) |
| `NEXT_PUBLIC_SITE_URL` | Frontend URL | 🟢 Public |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob file operations | 🔴 Secret |
| `NEON_AUTH_BASE_URL` | Neon Auth server URL (v2) | 🟡 Semi-public |
| `NEON_AUTH_COOKIE_SECRET` | Signed HTTP-only customer session cookie (v2) | 🔴 Secret |

### 7.4 Business Hours vs Code

| Source | Mon-Thu | Friday | Saturday | Sunday |
|--------|---------|--------|----------|--------|
| Homepage UI | 10:00 AM - 6:00 PM | 10:00 AM - 6:00 PM | 10:00 AM - 4:00 PM | Closed |
| Booking Form UI | 8:30 - 16:30 | 8:30 - 15:00 | 10:00 - 15:00 | Closed |
| `time-slots.ts` Code | 08:30, 10:30, 13:00, 15:00 | 08:30, 10:30, 13:00 | 10:00, 12:00, 14:00 | [] |

> [!WARNING]
> **Business hours are inconsistent** between the homepage (10 AM - 6 PM Mon-Fri) and the booking form/code (8:30 AM - 4:30 PM Mon-Thu, 8:30 AM - 3:00 PM Fri). The actual slot times in code are the authoritative source.

---

> **End of Document**
> This SDD serves as the canonical architectural reference for all future refactoring tasks on the Lauryn Luxe Beauty Studio codebase.
