import { Resend } from "resend"
import { formatMwk } from "@/lib/money"
import { formatTime } from "@/lib/time-slots"
import { format, parseISO } from "date-fns"

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = "Lauryn Luxe Beauty Studio <noreply@laurynbeautystudio.com>"
const STUDIO_PHONE = "0997940419"
const STUDIO_WHATSAPP = "https://wa.me/265997940419"
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://uat.laurynbeautystudio.com"

export interface ReminderBooking {
  name: string
  email: string
  date: string        // YYYY-MM-DD
  timeSlot: string    // "10:00"
  services: string[]  // service names (already resolved)
  reference: string
  fee?: string
}

// ─── Shared styles ────────────────────────────────────────────────────────────
const baseStyles = `
  body { margin:0; padding:0; background:#0b0b0b; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; }
  .wrap { max-width:520px; margin:0 auto; padding:40px 20px; }
  .card { background:#141414; border:1px solid #2a2a2a; border-radius:20px; overflow:hidden; }
  .top-bar { height:3px; background:linear-gradient(90deg,transparent,#f4c6d4,#e8a8bc,#f4c6d4,transparent); }
  .body { padding:36px 32px 32px; text-align:center; }
  .logo-top { font-family:Georgia,serif; font-size:12px; letter-spacing:5px; color:#a1a1aa; text-transform:uppercase; }
  .logo-script { font-family:Georgia,serif; font-style:italic; font-size:30px; color:#f4c6d4; margin:2px 0 3px; line-height:1; }
  .logo-sub { font-size:8px; letter-spacing:4px; color:#71717a; text-transform:uppercase; }
  .greeting { font-size:15px; color:#a1a1aa; margin:28px 0 6px; }
  .title { font-family:Georgia,serif; font-size:22px; color:#ffffff; font-weight:normal; margin:0 0 24px; line-height:1.3; }
  .detail-box { background:#1c1c1e; border:1px solid #2c2c2e; border-radius:14px; padding:20px 20px; margin:0 0 22px; text-align:left; }
  .detail-row { display:flex; justify-content:space-between; align-items:baseline; padding:7px 0; border-bottom:1px solid #2a2a2a; font-size:13px; }
  .detail-row:last-child { border-bottom:none; padding-bottom:0; }
  .detail-label { color:#71717a; font-size:11px; letter-spacing:0.1em; text-transform:uppercase; }
  .detail-value { color:#ffffff; font-weight:500; text-align:right; max-width:60%; }
  .notice { background:rgba(244,198,212,0.08); border:1px solid rgba(244,198,212,0.2); border-radius:12px; padding:14px 16px; font-size:13px; color:#f4c6d4; line-height:1.6; margin:0 0 24px; }
  .btn { display:inline-block; background:#ffffff; color:#000000; text-decoration:none; font-weight:700; font-size:12px; letter-spacing:1.5px; text-transform:uppercase; padding:14px 30px; border-radius:999px; }
  .footer { font-size:11px; color:#52525b; margin-top:28px; line-height:1.6; text-align:center; }
  .bottom-bar { height:3px; background:linear-gradient(90deg,transparent,#f4c6d4,#e8a8bc,#f4c6d4,transparent); }
`

// ─── MORNING REMINDER ─────────────────────────────────────────────────────────
export function buildMorningEmail(b: ReminderBooking) {
  const timeLabel = formatTime(b.timeSlot)
  const dateLabel = format(parseISO(b.date), "EEEE, d MMMM yyyy")
  const serviceList = b.services.join(", ") || "Your selected services"

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>${baseStyles}</style></head>
<body>
<div class="wrap">
  <div class="card">
    <div class="top-bar"></div>
    <div class="body">
      <div class="logo-top">Lauryn</div>
      <div class="logo-script">luxe</div>
      <div class="logo-sub">Beauty&nbsp;&nbsp;Studio</div>

      <p class="greeting">Good morning, ${b.name.split(" ")[0]} 🌸</p>
      <h1 class="title">Your appointment is today.</h1>

      <div class="detail-box">
        <div class="detail-row">
          <span class="detail-label">Date</span>
          <span class="detail-value">${dateLabel}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time</span>
          <span class="detail-value">${timeLabel}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Services</span>
          <span class="detail-value">${serviceList}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Ticket</span>
          <span class="detail-value" style="font-family:monospace;font-size:12px;color:#f4c6d4;">${b.reference}</span>
        </div>
      </div>

      <div class="notice">
        Please arrive a few minutes early so we can begin right on time.
        If you need to reach us, call or WhatsApp <strong>${STUDIO_PHONE}</strong>.
      </div>

      <a href="${SITE_URL}/booking/confirmation?ticketId=${b.reference}" class="btn">View My Ticket</a>

      <p class="footer">
        Lauryn Luxe Beauty Studio &bull; Blantyre, Malawi<br>
        ${STUDIO_PHONE} &bull; <a href="${STUDIO_WHATSAPP}" style="color:#f4c6d4;text-decoration:none;">WhatsApp</a>
      </p>
    </div>
    <div class="bottom-bar"></div>
  </div>
</div>
</body>
</html>`

  const text = [
    `Good morning, ${b.name.split(" ")[0]}!`,
    `This is your appointment reminder for today.`,
    `Date: ${dateLabel}`,
    `Time: ${timeLabel}`,
    `Services: ${serviceList}`,
    `Ticket: ${b.reference}`,
    `Please arrive a few minutes early. Contact us at ${STUDIO_PHONE} if you need anything.`,
    `Lauryn Luxe Beauty Studio, Blantyre, Malawi`,
  ].join("\n\n")

  return { html, text }
}

// ─── EVENING FOLLOW-UP ────────────────────────────────────────────────────────
export function buildEveningEmail(b: ReminderBooking) {
  const timeLabel = formatTime(b.timeSlot)
  const dateLabel = format(parseISO(b.date), "EEEE, d MMMM yyyy")
  const serviceList = b.services.join(", ") || "Your selected services"
  const firstName = b.name.split(" ")[0]

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>${baseStyles}</style></head>
<body>
<div class="wrap">
  <div class="card">
    <div class="top-bar"></div>
    <div class="body">
      <div class="logo-top">Lauryn</div>
      <div class="logo-script">luxe</div>
      <div class="logo-sub">Beauty&nbsp;&nbsp;Studio</div>

      <p class="greeting">Good evening, ${firstName}</p>
      <h1 class="title">A gentle reminder for<br>tomorrow's appointment.</h1>

      <div class="detail-box">
        <div class="detail-row">
          <span class="detail-label">Date</span>
          <span class="detail-value">${dateLabel}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time</span>
          <span class="detail-value">${timeLabel}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Services</span>
          <span class="detail-value">${serviceList}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Ticket</span>
          <span class="detail-value" style="font-family:monospace;font-size:12px;color:#f4c6d4;">${b.reference}</span>
        </div>
      </div>

      <div class="notice">
        We look forward to seeing you tomorrow. Rest well tonight —
        your luxury experience is just hours away. ✨<br><br>
        Any questions? Reach us on <strong>${STUDIO_PHONE}</strong> or WhatsApp.
      </div>

      <a href="${SITE_URL}/booking/confirmation?ticketId=${b.reference}" class="btn">View My Ticket</a>

      <p class="footer">
        Lauryn Luxe Beauty Studio &bull; Blantyre, Malawi<br>
        ${STUDIO_PHONE} &bull; <a href="${STUDIO_WHATSAPP}" style="color:#f4c6d4;text-decoration:none;">WhatsApp</a>
      </p>
    </div>
    <div class="bottom-bar"></div>
  </div>
</div>
</body>
</html>`

  const text = [
    `Good evening, ${firstName}!`,
    `Just a gentle reminder — your Lauryn Luxe appointment is tomorrow.`,
    `Date: ${dateLabel}`,
    `Time: ${timeLabel}`,
    `Services: ${serviceList}`,
    `Ticket: ${b.reference}`,
    `We look forward to seeing you. Contact us at ${STUDIO_PHONE} if you need anything.`,
    `Lauryn Luxe Beauty Studio, Blantyre, Malawi`,
  ].join("\n\n")

  return { html, text }
}

// ─── Send helpers ─────────────────────────────────────────────────────────────
export async function sendMorningReminder(b: ReminderBooking) {
  const { html, text } = buildMorningEmail(b)
  const firstName = b.name.split(" ")[0]
  const timeLabel = formatTime(b.timeSlot)
  const { error } = await resend.emails.send({
    from: FROM,
    to: b.email,
    subject: `${firstName}, your Lauryn Luxe appointment is at ${timeLabel} today`,
    html,
    text,
  })
  if (error) throw new Error(`Resend morning reminder failed for ${b.email}: ${error.message}`)
}

export async function sendEveningReminder(b: ReminderBooking) {
  const { html, text } = buildEveningEmail(b)
  const firstName = b.name.split(" ")[0]
  const timeLabel = formatTime(b.timeSlot)
  const { error } = await resend.emails.send({
    from: FROM,
    to: b.email,
    subject: `${firstName}, see you tomorrow at ${timeLabel} — Lauryn Luxe`,
    html,
    text,
  })
  if (error) throw new Error(`Resend evening reminder failed for ${b.email}: ${error.message}`)
}
