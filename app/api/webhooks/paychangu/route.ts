import { NextResponse } from "next/server";
import crypto from "crypto";
import { neon } from "@neondatabase/serverless";
// Phase 2 only: uncomment, and use the name of your site's function that checks a charge and updates the database
// import { settle } from "@/lib/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const sql = neon(process.env.DATABASE_URL!);

function signatureOk(raw: string, header: string | null, secret?: string) {
  if (!header || !secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(raw, "utf8").digest("hex");
  const a = Buffer.from(header.trim().toLowerCase());
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const raw = await req.text(); // the body exactly as sent. Never parse it before checking the signature
  const ok = signatureOk(raw, req.headers.get("signature"), process.env.PAYCHANGU_WEBHOOK_SECRET);

  let body: any = null;
  try { body = JSON.parse(raw); } catch {}
  const chargeId: string | null = typeof body?.charge_id === "string" ? body.charge_id : null;

  let known = false;
  try {
    if (chargeId) known = (await sql`SELECT 1 FROM payments WHERE id = ${chargeId}`).length > 0;
  } catch { /* your table may differ: not needed in phase 1 */ }

  const live = process.env.WEBHOOK_MODE === "live";   // anything else = record only
  const outcome = !ok ? "bad_signature" : !chargeId ? "no_charge_id" : !known ? "unknown_charge" : live ? "settling" : "recorded";

  await sql`
    INSERT INTO webhook_events (signature_ok, charge_id, event_type, status, headers, body, outcome)
    VALUES (${ok}, ${chargeId}, ${body?.event_type ?? null}, ${body?.status ?? null},
            ${JSON.stringify(Object.fromEntries(req.headers.entries()))}::jsonb, ${raw}, ${outcome})`;

  if (process.env.WEBHOOK_FORCE_500 === "1") return NextResponse.json({ error: "test" }, { status: 500 }); // retry test only
  if (live && !ok) return NextResponse.json({ error: "invalid signature" }, { status: 401 });

  // Phase 2: ask Paychangu about the charge through your existing function. Never use the webhook's own status.
  // if (live && ok && known && chargeId) await settle(chargeId);

  return NextResponse.json({ ok: true });
}
