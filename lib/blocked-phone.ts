import prisma from "@/lib/prisma"
import { canonicalPhone } from "@/lib/phone"

export const BLOCKED_MESSAGE = "You Have Been Blocked From Using Lauryn Beauty Studio"

/**
 * Checks whether any of the provided phone numbers (e.g. booking details phone
 * and payment-rail phone) canonicalize to a blocked CustomerProfile or BlockedPhone.
 */
export async function findBlockedPhoneMatch(rawPhones: Array<string | null | undefined>): Promise<boolean> {
  const canonicals = Array.from(
    new Set(
      rawPhones
        .map((p) => (p ? canonicalPhone(String(p)) : null))
        .filter((p): p is string => Boolean(p))
    )
  )

  if (canonicals.length === 0) return false

  const [blockedProfile, blockedPhone] = await Promise.all([
    prisma.customerProfile.findFirst({
      where: { phone: { in: canonicals }, blocked: true },
      select: { id: true },
    }),
    prisma.blockedPhone.findFirst({
      where: { phone: { in: canonicals } },
      select: { id: true },
    }),
  ])

  return Boolean(blockedProfile || blockedPhone)
}
