import { PrismaClient } from "@prisma/client";

const [chargeId, times = "2"] = process.argv.slice(2);
const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL } },
});

try {
  const rows = await prisma.$queryRaw`
    SELECT headers->>'signature' AS sig, body
    FROM webhook_events
    WHERE charge_id = ${chargeId} AND signature_ok
    ORDER BY receivedtime
    LIMIT 1
  `;
  const row = rows[0];
  if (!row) throw new Error("no captured webhook for that charge");

  const signature = process.env.BAD_SIG === "1" ? "wrong" : row.sig;

  for (let i = 1; i <= Number(times); i++) {
    const res = await fetch(process.env.WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Signature: signature },
      body: row.body,
    });
    console.log(i, res.status, await res.text());
  }
} finally {
  await prisma.$disconnect();
}
