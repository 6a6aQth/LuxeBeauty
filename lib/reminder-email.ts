import { Resend } from "resend"
import { formatTime } from "@/lib/time-slots"
import { format, parseISO } from "date-fns"

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = "Lauryn Luxe Beauty Studio <noreply@laurynbeautystudio.com>"
const STUDIO_PHONE = "0997940419"
const STUDIO_WHATSAPP = "https://wa.me/265997940419"
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_ENV === "production"
    ? "https://laurynbeautystudio.com"
    : "https://uat.laurynbeautystudio.com")

const blush = "#f4c6d4"
const cardBg = "#121214"
const innerBg = "#1b1b1e"
const border = "#27272a"
const muted = "#a1a1aa"
const subtle = "#71717a"

export interface ReminderBooking {
  name: string
  email: string
  date: string        // YYYY-MM-DD
  timeSlot: string    // "10:00"
  services: string[]  // service names (already resolved)
  reference: string
  fee?: string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

// ─── MORNING REMINDER ─────────────────────────────────────────────────────────
export function buildMorningEmail(b: ReminderBooking) {
  const timeLabel = formatTime(b.timeSlot)
  const dateLabel = format(parseISO(b.date), "EEEE, d MMMM yyyy")
  const firstName = b.name.split(" ")[0] || b.name
  const services = b.services.filter(Boolean)
  const ticketUrl = `${SITE_URL}/booking/confirmation?ticketId=${encodeURIComponent(b.reference)}`

  const serviceRows = (services.length > 0 ? services : ["Studio appointment"])
    .map(
      (service) => `
        <tr>
          <td style="padding:0 0 8px 0;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.45;color:#f4f0ea;">
            ${escapeHtml(service)}
          </td>
        </tr>`,
    )
    .join("")

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#070708;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
      Good morning ${escapeHtml(firstName)} — your Lauryn Luxe appointment is today at ${escapeHtml(timeLabel)}.
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#070708;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:${cardBg};border:1px solid ${border};border-radius:28px;overflow:hidden;">
            <tr>
              <td style="background:#0b0b0c;padding:36px 32px 26px 32px;text-align:center;">
                <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:10px;letter-spacing:0.42em;color:#a8a29e;">ESTD — 2022</p>
                <p style="margin:14px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:26px;letter-spacing:0.22em;color:#f4f0ea;">LAURYN</p>
                <p style="margin:2px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:32px;font-style:italic;color:${blush};">luxe</p>
                <p style="margin:8px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:9px;letter-spacing:0.38em;color:#71717a;">BEAUTY STUDIO</p>
              </td>
            </tr>
            <tr>
              <td style="height:2px;background:${blush};font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:32px 32px 8px 32px;text-align:left;">
                <p style="margin:0 0 16px 0;">
                  <span style="display:inline-block;background:rgba(244,198,212,0.14);border:1px solid rgba(244,198,212,0.3);color:${blush};font-family:Georgia,'Times New Roman',serif;font-size:10px;letter-spacing:0.22em;padding:7px 14px;border-radius:999px;">TODAY'S APPOINTMENT</span>
                </p>
                <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;color:#ffffff;">Good morning, ${escapeHtml(firstName)}.</p>
                <p style="margin:12px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.65;color:${muted};">
                  A gentle reminder that your appointment at Lauryn Luxe is today. Please arrive a few minutes early so we can begin right on time.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 32px 8px 32px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td width="58%" valign="top" style="background:${innerBg};border:1px solid ${border};border-radius:16px;padding:16px 16px 14px 16px;">
                      <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:10px;letter-spacing:0.2em;color:${subtle};">DATE</p>
                      <p style="margin:8px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.35;color:#ffffff;">${escapeHtml(dateLabel)}</p>
                    </td>
                    <td width="14" style="font-size:0;line-height:0;">&nbsp;</td>
                    <td width="42%" valign="top" style="background:${innerBg};border:1px solid ${border};border-radius:16px;padding:16px 16px 14px 16px;">
                      <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:10px;letter-spacing:0.2em;color:${subtle};">TIME</p>
                      <p style="margin:8px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.35;color:#ffffff;">${escapeHtml(timeLabel)}</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px 8px 32px;text-align:left;">
                <p style="margin:0 0 10px 0;font-family:Georgia,'Times New Roman',serif;font-size:10px;letter-spacing:0.2em;color:${subtle};">SERVICES</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  ${serviceRows}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:14px 32px 24px 32px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#09090b;border:1px solid ${border};border-radius:18px;">
                  <tr>
                    <td style="padding:22px 20px;text-align:center;">
                      <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:10px;letter-spacing:0.28em;color:#a8a29e;">TICKET</p>
                      <p style="margin:10px 0 18px 0;font-family:Georgia,'Times New Roman',serif;font-size:17px;letter-spacing:0.08em;color:${blush};">${escapeHtml(b.reference)}</p>
                      <a href="${ticketUrl}" style="display:inline-block;background:${blush};color:#141414;text-decoration:none;font-family:Georgia,'Times New Roman',serif;font-size:12px;font-weight:bold;letter-spacing:0.18em;padding:12px 26px;border-radius:999px;">
                        <span style="color:#141414;text-decoration:none;">VIEW TICKET</span>
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 30px 32px;text-align:center;">
                <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:12px;line-height:1.7;color:${subtle};">
                  Need to reach us? Call or <a href="${STUDIO_WHATSAPP}" style="color:${blush};text-decoration:none;">WhatsApp ${STUDIO_PHONE}</a><br>
                  Lauryn Luxe Beauty Studio &bull; Blantyre, Malawi
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`

  const text = [
    `Good morning, ${firstName}!`,
    `This is your appointment reminder for today at Lauryn Luxe Beauty Studio.`,
    `Date: ${dateLabel}`,
    `Time: ${timeLabel}`,
    `Services: ${services.join(", ") || "Studio appointment"}`,
    `Ticket: ${b.reference}`,
    `View your ticket: ${ticketUrl}`,
    `Please arrive a few minutes early. Contact us at ${STUDIO_PHONE} if you need anything.`,
    `Lauryn Luxe Beauty Studio, Blantyre, Malawi`,
  ].join("\n\n")

  return { html, text }
}

// ─── Send helper ──────────────────────────────────────────────────────────────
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
