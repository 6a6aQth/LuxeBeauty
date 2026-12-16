# Lauryn Luxe Beauty Studio Workstream
This file combines the planned development roadmap and the reactive work log (fixes & debug sessions). It is managed by `@tasklist` (Planned Roadmap section only) and `@intake` (Reactive Log section only — `@tasklist` never writes here). It does not carry its own version number; git history and the `[x]` markers are sufficient. The SDD (`/Docs/SDD.md`) is versioned and is the contract this roadmap implements.

---

## Planned Roadmap

1.0 Application Foundation (generated against SDD v1)
- [x] 1.1 Scaffold the Next.js app with the root layout, theme provider, header, footer, and global styles
- [x] 1.2 Define the Prisma models for Booking, PaymentEvent, Service, Category, UnavailableDate, NewsletterSubscription, and SiteSettings, and connect them to Neon PostgreSQL
- [x] 1.3 Add shared modules for the Prisma client, class-name helper, Malawi time slots, Twilio SMS, and the payment event logger
- [x] 1.4 Read PayChangu, Twilio, Resend, Vercel Blob, and admin secrets from environment variables
- [x] 1.5 Remove unused UI scaffold, duplicate toast hook, unused stylesheet, one-off scripts, the unused callback stub, and unreferenced image dumps

2.0 Public Studio Site (generated against SDD v1)
- [x] 2.1 Build the homepage with hero, service preview, gallery, and newsletter signup
- [x] 2.2 Build the About page with studio and founder information
- [x] 2.3 Build the services catalog grouped by category
- [x] 2.4 Build the public prices page from the stored price-list image
- [x] 2.5 Build the policies page
- [x] 2.6 Build the contact page with studio details, social links, and map
- [x] 2.7 Add the persistent header, footer, and WhatsApp button
- [ ] 2.8 Publish one set of business hours on the homepage, contact page, and booking form that matches `lib/time-slots.ts`

3.0 Service and Category Catalog (generated against SDD v1)
- [x] 3.1 Implement service list, create, update, and delete APIs, including an availability flag
- [x] 3.2 Implement category list, create, update, and delete APIs, and block deletion while services still use that category name
- [x] 3.3 Manage services and categories from the admin dashboard
- [x] 3.4 Seed the initial categories and services
- [ ] 3.5 Replace the string `Service.category` link with a foreign key to Category, and migrate existing rows

4.0 Availability and Time Slots (generated against SDD v1)
- [x] 4.1 Define weekday slots and resolve the weekday in Africa/Blantyre so Friday does not offer a 15:00 slot
- [x] 4.2 Reject a checkout time slot that is not valid for that date
- [x] 4.3 Let an admin block specific slots on a date, and store those blocks in UnavailableDate
- [x] 4.4 Disable fully booked dates on the booking calendar
- [ ] 4.5 Stop polling services, unavailable dates, and successful bookings every second; refresh on focus or when the selected date changes

5.0 Customer Booking (generated against SDD v1)
- [x] 5.1 Build the multi-step booking form for customer details, services, date, and time
- [x] 5.2 Create the booking as pending when checkout starts
- [x] 5.3 Upload up to five inspiration photos to Vercel Blob and store the URLs on the booking
- [x] 5.4 Show a confirmation ticket and let the customer download it as a PNG
- [x] 5.5 Show a failed or cancelled payment status page
- [x] 5.6 Poll payment verification from the verifying page after PayChangu redirects back [SUPERSEDED BY 16.0]
- [ ] 5.7 Enforce file type and size limits on inspiration-photo uploads
- [ ] 5.8 Load the in-progress booking from the database by transaction reference on the verifying page, so a cleared browser session can still finish

6.0 PayChangu Payments (generated against SDD v1) [SUPERSEDED BY 16.0]
- [x] 6.1 Create a PayChangu checkout session and redirect the customer to it
- [x] 6.2 Verify a payment from the client, with retries, and mark the booking successful when PayChangu confirms it
- [x] 6.3 Accept the PayChangu webhook, verify the HMAC signature, and confirm the booking only once
- [x] 6.4 Write a sequenced PaymentEvent row for checkout, verification, webhook, and admin verification
- [x] 6.5 Provide an admin API that can force-verify a pending payment by transaction reference
- [ ] 6.6 Add an admin control that calls the manual verification API and shows the result
- [ ] 6.7 Store the deposit amount in SiteSettings and enforce that amount on the server during checkout and verification

7.0 Loyalty and SMS (generated against SDD v1)
- [x] 7.1 Apply a 30% discount on every 6th successful booking for a phone number during verification and on the webhook [SUPERSEDED BY 21.0]
- [x] 7.2 Preview loyalty eligibility on the booking form before payment [SUPERSEDED BY 21.0]
- [x] 7.3 Send a Twilio confirmation SMS with ticket id, date, time, and services, using Malawi +265 numbers
- [ ] 7.4 Move loyalty calculation and booking confirmation into one shared module, and run that same path from admin verification [SUPERSEDED BY 21.0]

8.0 Newsletter (generated against SDD v1)
- [x] 8.1 Subscribe an email address and ignore duplicates
- [x] 8.2 Unsubscribe from a link and show the unsubscribed page
- [x] 8.3 Let an admin compose and batch-send a newsletter through Resend with the React email template
- [x] 8.4 List current subscribers for the admin send flow

9.0 Price List (generated against SDD v1)
- [x] 9.1 Upload a price-list image to Vercel Blob and save the URL in SiteSettings
- [x] 9.2 Show the current price list on the public prices page
- [x] 9.3 Reject price-list files over 4.5MB in the admin browser before upload
- [ ] 9.4 Enforce the same size and image-type limit on the upload API

10.0 Lookup and Reschedule (generated against SDD v1)
- [x] 10.1 Look up a booking by ticket id
- [x] 10.2 Reschedule a successful booking once, with 24 hours' notice, and reject a conflicting slot
- [x] 10.3 Offer reschedule from lookup and from the standalone reschedule page, with no extra payment

11.0 Admin Dashboard (generated against SDD v1)
- [x] 11.1 Provide one admin screen for bookings, services, categories, availability, the price list, and newsletters
- [x] 11.2 Default the booking list to all statuses so pending payments are visible
- [ ] 11.3 Split the admin screen into separate panels for bookings, services, categories, availability, newsletter, and price list [SUPERSEDED BY 19.0]
- [ ] 11.4 Paginate booking queries used by the admin list and by slot availability

12.0 Security and Build Safety (generated against SDD v1)
- [ ] 12.1 Remove the hardcoded admin password from the client and sign the admin in with an HTTP-only session
- [ ] 12.2 Require that session on every admin and mutating API: bookings update/delete, services, categories, unavailable dates, price list, newsletter send, and subscriber list
- [ ] 12.3 Turn TypeScript and ESLint errors back on for production builds, and fix what they report
- [ ] 12.4 Add rate limits on checkout, verification, upload, and SMS-triggering routes

13.0 Data Integrity and Operations (generated against SDD v1)
- [ ] 13.1 Prevent two successful bookings from occupying the same date and time slot, including under concurrent checkout
- [ ] 13.2 Add error monitoring so production payment and SMS failures are visible without reading server logs

14.0 Customer Accounts (generated against SDD v2)
- [x] 14.1 Add Neon Auth (`createNeonAuth`, auth route handler, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`) and read the customer session on the server. Leave guest booking, lookup, payment, and webhook routes public.
- [x] 14.2 Add a `CustomerProfile` with unique `neonUserId`, name, unique email, and unique phone stored in the same string form bookings already use. Create it during signup. Do not add a user foreign key on `Booking`. [SUPERSEDED BY 15.0]
- [x] 14.3 Build sign-up (name, email, password, phone) and sign-in (email, password), plus sign-out. Reject a phone that already belongs to an account.
- [x] 14.4 In the header, show Sign in when there is no session and Account when there is one. A guest can still open booking and complete checkout with no session.
- [x] 14.5 When a session exists, do not show name, phone, or email on the booking form. Submit the profile values on the booking. Guests still type those three fields.
- [x] 14.6 Add `/account` with a Visits section split into Upcoming and Past: successful bookings whose phone equals the profile phone, using Africa/Blantyre for the split. Require a session. Do not offer ticket-id search on this page.
- [x] 14.7 Opening an upcoming visit shows the same downloadable ticket the confirmation page already renders.
- [x] 14.8 Reschedule from that upcoming visit uses the existing once / 24-hour notice / no extra payment rules, and the server rejects the request unless the booking phone is the session phone.
- [x] 14.9 On the account page, show loyalty progress from the count of successful bookings for that phone. The discount rule stays every 6th booking at 30%. Example copy: "two visits until the 30% visit". [SUPERSEDED BY 21.0]
- [x] 14.10 After signup, bookings already stored under that phone appear in Visits. Do not move bookings that use a different phone. [SUPERSEDED BY 15.0]

15.0 Canonical Malawi phone for loyalty and visits (generated against SDD v3)
- [ ] 15.1 Add one normalizer: strip spaces and dashes; accept `0` plus 9 digits, 9 digits, `265` plus 9 digits, or `+265` plus 9 digits; reject anything else; return `+265` plus 9 digits. [SUPERSEDED BY 15.8]
- [x] 15.2 Save that value on guest checkout, signed-in checkout, signup, and admin phone edit. Signup uniqueness uses the canonical value.
- [x] 15.3 Loyalty preview, payment verification, and the PayChangu webhook count successful bookings for that phone, including rows still stored in an equivalent form. Verification uses the phone stored on the booking. [SUPERSEDED BY 21.0]
- [x] 15.4 Account visits and account reschedule compare canonical phones.
- [x] 15.5 Rewrite existing `Booking.phone` and `CustomerProfile.phone` values that canonicalize. If two profiles collapse to one number, stop and report them; do not merge accounts.
- [x] 15.6 Send confirmation SMS to that same canonical number.
- [x] 15.7 Replace the signup note that says visits and loyalty match the number exactly as written.
- [x] 15.8 Replace the Malawi-only normalizer. Save E.164. Collapse Malawi local forms, including brackets, an extra `0` after `+265`, and a leading letter `O`, to `+265` plus 9 digits. Accept any other number that already starts with `+` and a country code, such as `+256`. Do not invent a country code for `07…`. Reject names and junk.
- [x] 15.9 On the booking, signup, and admin phone boxes, block letters and refuse submit until the value canonicalizes. Show that a Malawi number can be typed locally and every other country needs `+` and its country code. The server enforces the same rule.
- [x] 15.10 When rewriting `Booking.phone`, also store already-international `+` numbers as digits-only E.164. Leave names, junk, and country-less non-Malawi numbers unchanged.

16.0 Direct Charge booking payment (generated against SDD v5)
- [x] 16.1 Remove hosted PayChangu checkout from the booking flow: no checkout URL, no redirect, and no use of the public key
- [x] 16.2 Add a booking payment step that offers TNM Mpamba (`08`) and Airtel Money (`09`), in the studio UI, and stays on the site
- [x] 16.3 Initialize a Direct Charge for MWK 100 with a new server-generated charge id, create the booking as pending, and ignore any amount from the browser [SUPERSEDED BY 20.0]
- [x] 16.4 Poll PayChangu verify from that same page. On success, mark the booking successful, apply loyalty, send the SMS, show the ticket, and allow the PNG download [SUPERSEDED BY 21.0]
- [x] 16.5 Email the ticket through Resend when the booking has an email. A failed send does not undo the booking
- [x] 16.6 Keep the webhook route, reject it while `PAYCHANGU_WEBHOOK_SECRET` is missing, and when the secret exists require a valid `Signature` plus a fresh verify before the shared confirm path runs
- [x] 16.7 Log initialize, verify, confirm, ticket email, and webhook attempts on `PaymentEvent`
- [ ] 16.8 Restore the charged amount to K10,000 before this flow is used for real deposits [SUPERSEDED BY 20.0]

17.0 Luxury loading mark (generated against SDD v5)
- [x] 17.1 Add one shared mark from `/Llogo.png` with two sizes: a full-page black field, centered mark, soft glow, and at most one quiet line; and a smaller mark that leaves the header and footer in place
- [x] 17.2 Use the full-page mark for the homepage “Loading...” suspense, the empty booking and reschedule suspense fallbacks, the booking status and verifying “Loading...” fallbacks, and any route navigation that is otherwise a blank wait
- [x] 17.3 Use the full-page mark for account “Loading your visits…” and “Finishing sign-in…”. On sign-in, sign-up, Google, and profile-continue, keep the button label and show the small mark beside it
- [x] 17.4 Replace the services catalog’s empty wait, the prices gray skeleton, and the booking form’s “Loading categories…” line with the small mark
- [x] 17.5 Use the small mark for lookup search, “Show earlier visits”, the booking “Please wait while we process your booking...” line, and the admin subscriber “Loading...” count. Leave the payment step’s existing step copy in place

18.0 Same email across Google and password (generated against SDD v5)
- [x] 18.1 When someone who already continued with Google tries email and password sign-in, do not create a Neon user, do not create a CustomerProfile, and do not start a session. Tell them to continue with Google.
- [x] 18.2 When someone tries to sign up with an email that already belongs to an account, including a Google sign-in that has not saved a phone yet, refuse it. Do not create a second profile.
- [x] 18.3 On sign-up, require the password twice and refuse submit when the two values differ. On sign-up and sign-in, let the customer show or hide the password. Send one password to Neon Auth. Do not store it in the app database.
- [x] 18.4 When a password account later continues with Google for the same verified email, keep the same Neon user and the existing CustomerProfile. Do not ask them to create a second profile.

19.0 Admin phone dashboard (generated against SDD v5)
- [x] 19.1 Build a phone-first shell on `/admin` after the existing password. One section at a time, opened from a nav: Overview, Bookings, Availability, Services, Users, Newsletter, and Price list. Use black and silver, with a little pink. A wide screen uses the same nav and sections with more room.
- [x] 19.2 Overview opens first. Draw a line of successful bookings in Africa/Blantyre. Week is each day of the chosen week. Month is each day of the chosen month. Year is each month of the chosen year. She can move to the previous and next period. On a week or month, the top of the line is a full day (every slot that weekday). A full day meets the top. A lighter day sits lower in proportion, and the point shows the count. A date with no slots, including Sunday, sits at zero and does not set the top. On a year, the top is every offered slot in that month taken, and the point shows the month's count.
- [x] 19.3 Users lists each account's name, email, and phone, for the admin screen only. Each row has a three-dot menu. The menu must not block, delete, or change the account.
- [x] 19.4 Place the current booking list, availability editor, service and category editor, newsletter form, and price-list upload into those nav sections. Leave what each tool already does unchanged. Categories stay inside Services.

20.0 Service prices, booking totals, expenditure, and bank transfer (generated against SDD v6)
- [x] 20.1 Add a whole-MWK `price` on Service, required and greater than zero before that service can be booked, and edit it from the admin Services section. Add a nullable whole-MWK `serviceTotal` on Booking. Leave existing services unpriced until an admin sets a price. Do not backfill old bookings.
- [x] 20.2 On the booking service step, show each service name, its description when one is saved, and its price. On a narrow screen, stack name, description, and price, and keep the running total of the selected prices on screen. Do not continue to payment when a selected service has no positive price.
- [x] 20.3 When a charge is initialized, the server sums the current prices of the selected service ids, stores that sum on the pending booking, and sends that sum to PayChangu. Ignore any amount from the browser. TNM and Airtel verify, and the webhook, confirm only when PayChangu's amount equals that stored total. The 30% loyalty flag does not reduce the charge. [SUPERSEDED BY 21.0]
- [x] 20.4 On the payment step, hide the mobile-number field until TNM Mpamba or Airtel Money is selected. TNM still requires a number starting with 08. Airtel still requires a number starting with 09.
- [x] 20.5 Add Bank Transfer beside those two. Choosing it calls PayChangu `POST /direct-charge/payments/initialize` with `payment_method` `mobile_bank_transfer`, currency MWK, the stored total, a new charge id, and `create_permanent_account` false. Show the returned bank name, account number, and account name (LaurynStudio), the amount, and the expiration when PayChangu sends one. Do not show a mobile number.
- [x] 20.6 Verify is a button, not a poll. It calls `GET /direct-charge/transactions/{charge_id}/details`. Confirm only when `data.transaction.status` is `success` and the amount equals the stored total, then run the existing confirm path and show the ticket. A mismatch or any other status stays pending, tells the customer, and allows another press. A webhook for this charge uses the same status and amount check.
- [x] 20.7 On the account page, under Newsletter, show Expenditure: the sum of stored totals for successful bookings on that phone whose Blantyre slot has passed. Each upcoming visit, each past visit, and the confirmation ticket show that booking's stored total. A booking with no stored total adds nothing and shows no amount.
- [x] 20.8 Keep the booking picker, the running total, the payment methods, the bank details, Expenditure, and the visit totals readable on a phone without a horizontal page scroll.

21.0 Removal of 30% Loyalty Discount Feature (generated against SDD v7)
- [x] 21.1 Delete `lib/loyalty.ts` and remove all imports of `visitsUntilDiscount`, `nextVisitIsDiscount`, and `loyaltyProgressCopy`
- [x] 21.2 Remove loyalty discount calculation, `discountApplied` flag computation, and prior-count check from `lib/payments.ts` and `app/api/bookings/[id]/route.ts`
- [x] 21.3 Remove 30% discount line from confirmation SMS in `lib/confirm-booking.ts`
- [x] 21.4 Remove 30% discount text, HTML table row, and `discountApplied` parameter from customer and studio emails in `lib/ticket-email.ts`
- [x] 21.5 Remove 30% Loyalty Discount Applied badge from confirmation tickets in `components/booking-ticket.tsx` and `app/booking/confirmation/page.tsx`
- [x] 21.6 Remove Loyalty Program sidebar copy, eligibility check effect, and discount note banner from `components/booking-form.tsx` and `app/booking/page.tsx`
- [x] 21.7 Remove Loyalty aside block (copy, count, 6-circle progress tracker) and visit discount tags from `/account` in `app/account/page.tsx` and `app/api/account/visits/route.ts`
- [x] 21.8 Remove 30% discount badge and edit-discount checkbox/label from admin dashboard in `app/admin/page.tsx`
- [x] 21.9 Remove discount/loyalty fields from `types/types.ts` and mark `discountApplied` in `prisma/schema.prisma` as deprecated/retired

22.0 Gift Voucher System (generated against SDD v8)
- [x] 22.1 Add `GiftVoucher` and `GiftVoucherRedemption` Prisma models with fields per SDD FR-30 and FM-12; write and run the migration
- [x] 22.2 Add a `voucherId` generator utility (format `LB-XXXXXX`, collision-safe, stored as unique)
- [x] 22.3 Add `POST /api/gift-vouchers` — initializes a Direct Charge for the purchase amount (min MWK 100,000), creates a pending `GiftVoucher` row; server enforces the minimum and ignores browser amount
- [x] 22.4 Add `POST /api/gift-vouchers/confirm` — called by the verify poll after payment succeeds; atomically finalises the `GiftVoucher` row (status → active, sets `paymentRef`) in the same DB transaction as confirm; on failure rolls back; logs a `PaymentEvent`
- [x] 22.5 Add `GET /api/gift-vouchers/[voucherId]` — public, returns voucher metadata, remaining balance, and full redemption log ordered by `redeemedAt` desc; no auth required
- [x] 22.6 Add `POST /api/admin/gift-vouchers/[voucherId]/redeem` — admin-only; validates `amountDeducted ≤ remainingBalance` (returns 400 otherwise); accepts either `serviceIds[]` (looks up current prices and names) or a free-form `amount` + mandatory `note`; writes `GiftVoucherRedemption` and decrements `remainingBalance`; sets status to `depleted` when balance reaches zero
- [x] 22.7 Add `GET /api/admin/gift-vouchers` — admin-only; returns all vouchers with `remainingBalance > 0` ordered by `createdAt` desc
- [x] 22.8 Build `/gift-voucher` page — two tabs: "Buy a Voucher" (purchaser details form: recipient name, recipient email, optional message, amount input with MWK 100,000 minimum; payment step reusing existing TNM/Airtel/Bank Transfer components) and "Look Up Voucher" (ID input → navigates to `/gift-voucher/[voucherId]`)
- [x] 22.9 Build `/gift-voucher/[voucherId]` page — public; shows original amount, remaining balance, recipient name, and a dated redemption log (service names, amount deducted, note if any); uses the luxury loading mark while fetching
- [x] 22.10 Generate a QR code (using `qrcode.react` or equivalent) on the voucher confirmation screen encoding the full `/gift-voucher/[voucherId]` URL; include it in the downloadable voucher ticket PNG and in the recipient email
- [x] 22.11 Build the downloadable voucher ticket UI (same aesthetic as the booking ticket, using `html2canvas`); show voucher ID, recipient name, original amount, QR code, and studio branding
- [x] 22.12 Send the voucher ticket email via Resend to `recipientEmail` with voucherId, original amount, recipient name, QR code image, and a link to the lookup page; a failed email does not undo the confirmed voucher
- [x] 22.13 Add "Gift Voucher" to the footer Quick Links section for all users (guest and signed-in); link to `/gift-voucher`
- [x] 22.14 When a customer session exists, add a "Gift Voucher" action card in the booking tab area (per the UI screenshot shared); tapping it navigates to `/gift-voucher`
- [x] 22.15 Add a "Gift Vouchers" section to the admin nav (between Users and Newsletter); list all active vouchers (remaining balance > 0) with voucherId, recipient name, original amount, and remaining balance; each row has an Open action
- [x] 22.16 Admin voucher detail view: show the full redemption log; provide a "Download Ticket" button (PNG); provide a "Redeem" action that opens a modal with two modes — (a) pick services from the catalog (shows current price, sums automatically) or (b) enter a free-form MWK amount + mandatory note; submit calls the redeem API route; block submit when amount would exceed remaining balance

23.0 Admin User Moderation — Block, Unblock, Delete (generated against SDD v8)
- [x] 23.1 Add `blocked Boolean @default(false)` to `CustomerProfile` in the Prisma schema; write and run the migration
- [x] 23.2 Add `POST /api/admin/users/[id]/block` and `POST /api/admin/users/[id]/unblock` — admin-only; set `CustomerProfile.blocked` accordingly; return the updated profile
- [x] 23.3 Add `DELETE /api/admin/users/[id]` — admin-only; permanently removes the `CustomerProfile` row; does not touch `Booking` rows; returns 204
- [x] 23.4 In the admin Users section three-dot menu, replace the placeholder (currently "Opening that menu does not block, delete, or change the account") with live actions: Block, Unblock (shown when already blocked), and Delete; wire each to the corresponding API route; show a confirmation dialog before Delete
- [x] 23.5 In the sign-in flow, after Neon Auth authenticates the user, fetch the matching `CustomerProfile`; if `blocked === true`, do not start a session and render a full-page aesthetic block message: "You Have Been Blocked From Using Lauryn Beauty Studio" (styled on-brand, in the studio's black/pink palette with the logo mark)
- [x] 23.6 If a currently signed-in user's profile is blocked mid-session, detect this on the next session-guarded API call or account page load and redirect them to the block message page; sign out the session
- [x] 23.7 In the guest booking confirm route (`POST /api/bookings` or the charge-initialize route), canonicalize the submitted phone, query `CustomerProfile` for a row with that phone and `blocked === true`; if found, return 403 with the block message text before creating any booking or charge; display this message on the booking confirmation and payment screen

24.0 Service Duration Display and Total Hours (generated against SDD v8)
- [x] 24.1 On the booking form service-selection step, compute the sum of `Service.duration` for all currently selected services; display it below the running cost total formatted as "X hr Y min" (or "X min" when total < 60 min); update reactively as services are toggled
- [x] 24.2 On the `/account` page, below the Expenditure block, add a "Total Hours at Lauryn" widget; fetch past successful bookings for that phone (Blantyre slot passed) with their `services` id list; resolve each id against the current service catalog to get `duration`; silently skip ids not found in the catalog; sum all durations; display as "X hrs Y min" with a warm aesthetic message (e.g. "You've spent X hrs Y min of luxury with us 💅")
- [x] 24.3 Extend `GET /api/account/visits` (or add a new endpoint) to return the computed total duration alongside the existing visit data, so the account page does not need to re-fetch the service catalog separately
- [x] 24.4 Ensure the duration display on the booking form is readable on a narrow phone screen without horizontal scroll (same layout constraint as FR-27 / FR-32)

25.0 8AM Overflow Slot with Full-Payment Gate (generated against SDD v8) [SUPERSEDED BY 27.0]
- [x] 25.1 Add `"08:00"` as a defined potential overflow slot constant in `lib/time-slots.ts` for Monday–Thursday and Friday (not Saturday); do not include it in the default `getSlotsForDate` output
- [x] 25.2 Add a server function `isOverflowSlotAvailable(dateStr: string): Promise<boolean>` that counts successful bookings for each regular slot on that date; returns `true` only when every regular slot has at least one successful booking (i.e. all regular slots on that day are fully booked)
- [x] 25.3 Extend the availability API (`GET /api/unavailable-dates` or a new `GET /api/slots?date=`) to include `"08:00"` in the returned slot list for a date when `isOverflowSlotAvailable` returns true; keep it absent otherwise
- [x] 25.4 On the booking form slot-picker, display `"08:00"` with a distinctive "Early Access" label or badge when it appears in the slot list; it must not appear at all (not greyed out) when the condition is not met
- [x] 25.5 On the server checkout route, when `timeSlot === "08:00"`, re-validate that `isOverflowSlotAvailable` is still true before creating the booking; reject with a user-friendly error if the condition is no longer met (race condition guard)
- [x] 25.6 Confirm that the existing payment-amount enforcement (charge = stored service total, FR-01) already satisfies the "full payment required" rule for the 08:00 slot; add a code comment in the checkout route that explicitly documents this constraint for `08:00` bookings; no additional payment logic needed


26.0 Appointment Reminder Emails (generated against SDD v9)
- [ ] 26.1 Add `CRON_SECRET` to environment variables (`.env.local` for dev, Vercel env vars for production); document in `/Docs/Guides/DOCUMENTATION.md`
- [ ] 26.2 Create `GET /api/reminders/morning` — query all successful bookings for today (Africa/Blantyre date), resolve service names, send a warm morning reminder email via Resend to each booking that has an email field; return `{ sent, skipped, errors }`
- [ ] 26.3 Create `GET /api/reminders/evening` — same query pattern as morning but send an elegant evening follow-up/reminder email; both routes share auth middleware checking `Authorization: Bearer <CRON_SECRET>`
- [ ] 26.4 Build the morning reminder email HTML template in `lib/reminder-email.ts` (or inline): dark luxury aesthetic matching the booking ticket email, includes customer name, appointment date/time, services list, studio contact (0997940419); warm and demure tone
- [ ] 26.5 Build the evening follow-up email HTML template: softer luxury aesthetic, includes appointment time reminder, studio address, what to expect; elegant and brief
- [ ] 26.6 Add shared cron-auth guard middleware: extract Bearer token from `Authorization` header, compare with `CRON_SECRET`; return 401 if mismatch, 503 if env var missing
- [ ] 26.7 Set up two cron jobs on cron-job.org: one for `GET /api/reminders/morning` at 06:00 UTC (= 08:00 Blantyre) daily Mon–Sat; one for `GET /api/reminders/evening` at 17:00 UTC (= 19:00 Blantyre) daily Mon–Sat; both pass `Authorization: Bearer <CRON_SECRET>` as a request header
- [ ] 26.8 Test both endpoints manually (`curl -H "Authorization: Bearer <secret>" https://uat.laurynbeautystudio.com/api/reminders/morning`) and confirm emails arrive; check Vercel function logs for send/skip/error counts

27.0 Morning-Only Reminders, Ticket CTA, 8AM Removal, Guest Phone Blocking & Gift Voucher Booking Rail (generated against SDD v10)
- [x] 27.1 Delete `app/api/reminders/evening/route.ts` and remove `sendEveningReminder` / evening HTML template from `lib/reminder-email.ts`; update `lib/reminder-email.ts` morning template to fix label-value column alignment (`DATE`, `TIME`, `SERVICES`, `TICKET`) and polish the black-themed luxury styling
- [x] 27.2 Add a "View My Ticket" CTA button to the customer booking confirmation email in `lib/ticket-email.ts` linking to the customer's ticket confirmation URL (`/booking/confirmation?reference=<reference>`)
- [x] 27.3 Remove the `08:00` overflow / Early Access slot completely: remove `OVERFLOW_SLOT`, `EARLY_ACCESS_FEE_MWK`, and `isOverflowSlotAvailable` from `lib/time-slots.ts`, `lib/payments.ts`, `app/api/slots/route.ts`, `app/api/unavailable-dates/route.ts`, `app/api/paychangu-checkout/route.ts`, `app/booking/page.tsx`, `app/booking/confirmation/page.tsx`, `components/booking-form.tsx`, and any admin `08:00` toggle; verify existing `08:00` bookings in the DB still display in admin Bookings and customer visit/ticket views
- [x] 27.4 Add `BlockedPhone` model (`id`, `phone` unique E.164, `note?`, `createdAt`) to `prisma/schema.prisma` and push/migrate schema; create admin API routes (`GET/POST /api/admin/blocked-phones`, `DELETE /api/admin/blocked-phones/[id]`)
- [x] 27.5 Update `components/admin/users-panel.tsx` to add a top-level "Block Phone Number" form (phone + optional note such as name) and display a list of all blocked signed-in users (`CustomerProfile.blocked = true`) and blocked phone numbers (`BlockedPhone`) with unblock actions
- [x] 27.6 Update booking payment/checkout guard (`app/api/paychangu-checkout/route.ts` and gift-voucher booking endpoint) so that after proceeding past the studio-policies agreement step, canonical E.164 phones for both the booking details phone and any payment-rail phone are checked against both `CustomerProfile.blocked` and `BlockedPhone`; return HTTP 403 and render the blocked info screen before creating any `Booking` or `Payment` rows
- [x] 27.7 Add a "Gift Voucher" payment rail on `components/booking-form.tsx` allowing customers to enter a Gift Voucher code (`voucherId`) and confirm their appointment with zero upfront payment; create a server endpoint (`POST /api/bookings/gift-voucher`) that validates `GiftVoucher` exists and `remainingBalance > 0`, checks phone blocks, creates a `successful` `Booking` (`method: "gift_voucher"`, amount `0`) with **no** deduction from `remainingBalance`, and sends the confirmation ticket email/SMS
- [x] 27.8 Update `app/gift-voucher/[voucherId]/page.tsx` (scanned QR code page) to explain how to use the voucher code on the booking payment screen to reserve an appointment without upfront payment, and clearly state the **15% no-show penalty** policy (deducted manually by admin)

28.0 Lauryn Beauty Studio Wrapped (generated against SDD v11)
- [x] 28.1 Add `wrappedEnabled Boolean @default(false)` to `SiteSettings` in `prisma/schema.prisma`, generate the migration SQL for review (do not apply to production), and add an admin toggle in `/admin` (with `GET/PATCH /api/admin/wrapped`) so the feature leaves zero trace when off
- [x] 28.2 Build the pure, unit-testable Wrapped compute engine (`lib/wrapped/compute.ts`) and Blantyre date helpers: qualifying appointment filter (same canonical phone and `isPastVisit` rule as `/api/account/visits`, no-show tracking absent so label as "appointments"), lifetime "years so far" stats, per-year chapters, favourite service & tie-breaks, line-up, Total Hours (matching `/account`), favourite month, glow hour, median-gap rhythm, inspiration photo selection, unsuccessful payment attempts from `Payment`/`Booking` (excluding in-flight <1h), private `invested` check (only if all qualifying bookings have stored `serviceTotal` and sum > 0), deterministic Glow Title persona (9 rules), and server-decided ordered slide list; add unit tests covering all edge cases and `/account` cross-checks
- [x] 28.3 Implement the server data loader (`lib/wrapped/loader.ts`) and authenticated endpoints: `GET /api/wrapped` (Neon Auth session required, `CustomerProfile` phone-scoped, blocked users rejected with 403, `private, no-store`, zero client-supplied identifiers, no PII logging) and `GET /api/wrapped/status` (launch flag + eligibility for entry points)
- [x] 28.4 Inventory `public/WrappedAssetSheet/Actual Items/` (24 PNGs; missing `Scissors Glass` falls back cleanly), `public/Opening Image.jpg` (slide 1 full-bleed/framed), `public/Opps Jokey Apology page Spilled Nail Bottle Image.png` (oops slide), and `public/Llogo.png` (accounting for its full background); build an asset manifest (`lib/wrapped/assets.ts`), service-to-tool keyword mapping config, and CSS/SVG fallbacks, optimizing delivery for the ~400KB first-slide budget
- [x] 28.5 Read the installed design skills (`.agents/skills/frontend-design/SKILL.md`, `.agents/skills/emil-design-eng/SKILL.md`, `.agents/skills/impeccable/SKILL.md`), write a brief design-direction note, and create the scoped silver/black/pink (~50/30/20) token system, typography (`Playfair_Display`, `Poppins`, `Great Vibes`), film-grain/aurora layers, and shared Framer Motion module (`lib/wrapped/motion.ts`) respecting `prefers-reduced-motion` and Save-Data
- [x] 28.6 Build `/wrapped` route and the full-screen 9:16 story player (`components/wrapped/`): mobile `100dvh` edge-to-edge + desktop centred stage with blurred backdrop and external arrows, tap/swipe/keyboard/hold-to-pause navigation, segmented pink-on-graphite progress bar, optional 7s auto-advance with mandatory pause/play control, FR-24 `/Llogo.png` loading/error states, and `localStorage` resume memory (try/catch)
- [x] 28.7 Implement all 15 art-directed slides (lazy-loaded, current ± 1 rendered) with 2–4 layered beauty-tool PNGs matched by material-to-tone (`Liquid Chrome` → BLACK, `Glass` → SILVER, `Faux` → PINK): `intro` (incorporating `public/Opening Image.jpg`), `count`, `began`, `years` (interactive year-chip time machine), `favourite`, `lineup`, `hours`, `month` (12-bar chart), `glowhour`, `rhythm`, `inspiration` (adaptive collage skipping failed loads), `oops` (incorporating `public/Opps Jokey Apology page Spilled Nail Bottle Image.png`), `invested` (private lock), `persona` (foil flip card), and `thanks`
- [x] 28.8 Build the guest teaser (home page + `/wrapped` when signed out, Sign in / Create account with return-to-Wrapped), permanent signed-in "Your Lauryn Wrapped is ready" entry cards (home page, `/account`, "Welcome Back" menu) with Resume / Replay from start, and the 0-qualifying-appointments gentle CTA card to `/booking` (all hidden when `wrappedEnabled` is false)
- [x] 28.9 Build the accessible "View as text" view and ARIA live-region announcements, landmark roles, ≥44px touch targets, ≥4.5:1 contrast scrims, and full keyboard navigation
- [x] 28.10 Implement 1080×1920 branded story share card generation (summary card + count, favourite, hours, persona, and opt-in-only oops card) via `next/og` or `html2canvas` with strict privacy defaults (no phone, email, ticket IDs, exact dates, spend, or photos; opt-in "Include my name" default off) and Web Share API + PNG download fallback
- [x] 28.11 Apply the delight pass (unwrap gesture + feature-detected haptic tick, pointer/tilt parallax on tool objects, persona foil shine sweep, thank-you/share burst, logo long-press easter egg, deterministic copy variants) and verify mobile data/performance budgets
- [x] 28.12 Build the dev-only `/wrapped/preview/[scenario]` route (returning `notFound()` in production) with 0/1/2/many-appointment, inspiration, oops, and tie-break fixtures, and run unit, security, responsive, accessibility, and share-privacy verification

29.0 Wrapped Polish — Top Marquee Banner, Highlight Grid & Spreading Puddle (generated against SDD v11 addendum)
- [x] 29.1 Add a stock-ticker style dynamic marquee banner (`WrappedTopMarquee`) above the navbar in `components/layout-provider.tsx` (hidden when `wrappedEnabled` is false, on `/admin`, and on `/wrapped`), linking guests to `/wrapped` and eligible signed-in customers to unwrap their story, respecting `prefers-reduced-motion`
- [x] 29.2 Update `InspirationSlide` (and `compute.ts` cap to 15 photos) to use the Spotify-style highlight/fade photo grid where a curated subset lights up and the rest softly fade (with an elegant large layout for 1–2 photos)
- [x] 29.3 Add a spreading pink puddle CSS entrance animation underneath the static enlarged spilled nail-polish bottle on `OopsSlide`, respecting `prefers-reduced-motion`

30.0 Gift Voucher Minimum Adjustment (generated against SDD v11 addendum)
- [x] 30.1 Lower `MIN_VOUCHER_AMOUNT_MWK` in `lib/money.ts` from `250_000` to `50_000` for production (`100` on UAT/local), automatically updating `/gift-voucher` and `POST /api/gift-vouchers` validation

## Reactive Log

F1.0 — 26 Sept 2026 — After a successful PayChangu payment the ticket is shown (“Appointment confirmed”) and a destructive toast still says “Time Slot Unavailable / The time slot you selected is no longer available.”
- Affected area: `components/booking-form.tsx` unavailable-slot effect; `app/booking/page.tsx` successful-booking poll (`/api/bookings?status=successful`, 1s).
- Root cause: Once verify marks the booking `successful`, the next poll adds that date/time to `unavailableSlots`. The form effect still holds the same `formData.timeSlot`, treats the customer’s own booking as a lost slot, clears it, and toasts. The ticket reads separate `ticketDetails`, so both the error and the confirmed ticket render together. The PayChangu receipt and the ticket (for example 2027-08-31 10:00, Gel soak off, MWK 100) are the real outcome.
- Fix: Do not clear the slot or show that toast after the customer has left the form, and never when the slot disappeared because this payment just confirmed it. Keep the warning only while they are still choosing a time and another booking or an admin block takes that slot.
- Security-relevant: No
- Priority: High
- Capsule log: `F1.0-false-slot-unavailable-toast.md`
- Status: Resolved

## Recent Activity Index
- 16 Dec 2026 — 30.0 Gift Voucher Minimum Adjustment — lower production minimum to MWK 50,000 (SDD v11 addendum)
- 08 Dec 2026 — 29.0 Wrapped Polish — Top Marquee Banner, Highlight Grid & Spreading Puddle (SDD v11 addendum)
- 07 Dec 2026 — 28.0 Lauryn Beauty Studio Wrapped (generated against SDD v11)
- 01 Dec 2026 — 27.0 Morning-only reminders, ticket CTA, 8AM removal, guest phone blocking & gift voucher booking rail
- 29 Nov 2026 — 26.0 Appointment reminder emails (morning + evening cron)
- 12 Nov 2026 — 25.0 8AM overflow slot with full-payment gate
- 12 Nov 2026 — 24.0 Service duration display and Total Hours
- 12 Nov 2026 — 23.0 Admin user moderation (block, unblock, delete)
- 12 Nov 2026 — 22.0 Gift Voucher system
- 12 Nov 2026 — 21.0 Removal of 30% Loyalty Discount Feature
- 9 Oct 2026 — 20.0 Service prices, booking totals, expenditure, and bank transfer
- 9 Oct 2026 — 20.1 Service price and stored booking total
- 9 Oct 2026 — 20.2 Booking rows show description, price, and a running total
- 9 Oct 2026 — 20.3 Server charges the stored service total
- 9 Oct 2026 — 20.4 Mobile number only after TNM or Airtel
- 9 Oct 2026 — 20.5 One-off LaurynStudio bank transfer
- 9 Oct 2026 — 20.6 Verify matches status and amount, then the ticket
- 9 Oct 2026 — 20.7 Expenditure after the slot, totals on every visit
- 9 Oct 2026 — 20.8 Phone layout for prices, bank details, and expenditure
- 27 Sept 2026 — 19.0 Admin phone dashboard
- 27 Sept 2026 — 19.1 Phone-first nav in black, silver, and a little pink
- 27 Sept 2026 — 19.2 Overview line of bookings by week, month, and year
- 27 Sept 2026 — 19.3 Account list with a menu that does not change accounts
- 27 Sept 2026 — 19.4 Existing admin tools move into the nav
- 26 Sept 2026 — 18.0 Same email across Google and password
- 26 Sept 2026 — 18.1 Google-only email cannot sign in with a password
- 26 Sept 2026 — 18.2 Refuse sign-up when the email already exists
- 26 Sept 2026 — 18.3 Confirm password and show or hide it
- 26 Sept 2026 — 18.4 Google after a password account stays one profile
- 26 Sept 2026 — 17.0 Luxury loading mark
- 26 Sept 2026 — 17.1 Shared full-page and inline mark from `/Llogo.png`
- 26 Sept 2026 — 17.2 Full-page waits on home, booking, status, and verifying
- 26 Sept 2026 — 17.3 Account visits, finishing sign-in, and auth buttons
- 26 Sept 2026 — 17.4 Services, prices, and booking categories
- 26 Sept 2026 — 17.5 Lookup, earlier visits, booking wait, and subscriber count
- 26 Sept 2026 — F1.0 resolved
- 26 Sept 2026 — F1.0 False “Time Slot Unavailable” toast after a successful payment
- 25 Sept 2026 — 16.0 Direct Charge booking payment
- 25 Sept 2026 — 16.1 Remove hosted checkout
- 25 Sept 2026 — 16.2 On-site TNM and Airtel payment step
- 25 Sept 2026 — 16.3 Initialize MWK 100 Direct Charge
- 25 Sept 2026 — 16.4 Verify, then ticket and database
- 25 Sept 2026 — 16.5 Email the ticket with Resend
- 25 Sept 2026 — 16.6 Webhook backup gated on secret
- 25 Sept 2026 — 16.7 Payment event log
- 25 Sept 2026 — 16.8 Restore K10,000 after the test
- 25 Sept 2026 — 15.8 E.164 storage, Malawi collapse, international `+` numbers
- 25 Sept 2026 — 15.9 Phone boxes reject messy input
- 25 Sept 2026 — 15.10 Rewrite keeps foreign `+` numbers and leaves junk
- 25 Sept 2026 — 15.0 Canonical Malawi phone for loyalty and visits
- 25 Sept 2026 — 15.1 Shared phone normalizer
- 25 Sept 2026 — 15.2 Save canonical phone on checkout, signup, and admin edit
- 25 Sept 2026 — 15.3 Loyalty counts equivalent phone forms
- 25 Sept 2026 — 15.4 Account visits and reschedule use the canonical phone
- 25 Sept 2026 — 15.5 Rewrite stored phones; do not merge colliding profiles
- 25 Sept 2026 — 15.6 SMS uses the canonical number
- 25 Sept 2026 — 15.7 Signup copy no longer says the raw string is the match
- 25 Sept 2026 — 14.0 Customer accounts with optional Neon Auth sign-in
- 25 Sept 2026 — Initial roadmap generated (13 parent tasks, against SDD v1)
