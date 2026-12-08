import { computeWrapped } from "./compute"
import type { WrappedPayload, WrappedServiceInput } from "./types"

const SERVICES: WrappedServiceInput[] = [
  { id: "svc_gel", name: "BIAB Gel Overlay", duration: 75, category: "Nails", price: 35000 },
  { id: "svc_pedi", name: "Luxury Spa Pedicure", duration: 60, category: "Pedicure", price: 28000 },
  { id: "svc_acrylic", name: "Acrylic Full Set", duration: 105, category: "Nails", price: 45000 },
  { id: "svc_art", name: "French Tip & Chrome Art", duration: 30, category: "Nail Art", price: 15000 },
  { id: "svc_silk", name: "Silk Press & Trim", duration: 90, category: "Hair", price: 40000 },
]

export function getPreviewScenario(scenario: string): WrappedPayload | null {
  const now = new Date("2026-12-07T15:00:00+02:00")
  const profile = { id: "preview-user", name: "Chisomo Banda", phone: "+265991234567" }

  if (scenario === "one") {
    return computeWrapped({
      profile,
      services: SERVICES,
      now,
      bookings: [
        {
          id: "b1",
          phone: "+265991234567",
          date: "2026-11-14",
          timeSlot: "10:30",
          services: ["svc_gel"],
          status: "successful",
          inspirationPhotos: [],
          createdAt: new Date("2026-11-10T10:00:00+02:00"),
          storedServiceTotal: 35000,
        },
      ],
    })
  }

  if (scenario === "two") {
    return computeWrapped({
      profile,
      services: SERVICES,
      now,
      bookings: [
        {
          id: "b1",
          phone: "+265991234567",
          date: "2026-08-22",
          timeSlot: "13:00",
          services: ["svc_gel"],
          status: "successful",
          inspirationPhotos: [],
          createdAt: new Date("2026-08-20T10:00:00+02:00"),
          storedServiceTotal: 35000,
        },
        {
          id: "b2",
          phone: "+265991234567",
          date: "2026-10-03",
          timeSlot: "10:00",
          services: ["svc_pedi"],
          status: "successful",
          inspirationPhotos: [],
          createdAt: new Date("2026-10-01T10:00:00+02:00"),
          storedServiceTotal: 28000,
        },
      ],
    })
  }

  if (scenario === "many" || scenario === "oops" || scenario === "inspiration") {
    return computeWrapped({
      profile,
      services: SERVICES,
      now,
      bookings: [
        {
          id: "b1",
          phone: "+265991234567",
          date: "2024-03-16",
          timeSlot: "10:00",
          services: ["svc_gel", "svc_art"],
          status: "successful",
          inspirationPhotos: ["/Opening Image.jpg"],
          createdAt: new Date("2024-03-14T10:00:00+02:00"),
          storedServiceTotal: 50000,
        },
        {
          id: "b2",
          phone: "+265991234567",
          date: "2024-06-15",
          timeSlot: "10:00",
          services: ["svc_gel", "svc_pedi"],
          status: "successful",
          inspirationPhotos: [],
          createdAt: new Date("2024-06-12T10:00:00+02:00"),
          storedServiceTotal: 63000,
        },
        {
          id: "b3",
          phone: "+265991234567",
          date: "2025-03-08",
          timeSlot: "10:00",
          services: ["svc_acrylic"],
          status: "successful",
          inspirationPhotos: ["/pedicure.jpg"],
          createdAt: new Date("2025-03-05T10:00:00+02:00"),
          storedServiceTotal: 45000,
        },
        {
          id: "b4",
          phone: "+265991234567",
          date: "2025-09-20",
          timeSlot: "10:00",
          services: ["svc_gel"],
          status: "successful",
          inspirationPhotos: [],
          createdAt: new Date("2025-09-18T10:00:00+02:00"),
          storedServiceTotal: 35000,
        },
        {
          id: "b5",
          phone: "+265991234567",
          date: "2026-03-21",
          timeSlot: "10:00",
          services: ["svc_gel", "svc_silk"],
          status: "successful",
          inspirationPhotos: [],
          createdAt: new Date("2026-03-19T10:00:00+02:00"),
          storedServiceTotal: 75000,
        },
        {
          id: "b6",
          phone: "+265991234567",
          date: "2026-07-11",
          timeSlot: "10:00",
          services: ["svc_gel"],
          status: "successful",
          inspirationPhotos: [],
          createdAt: new Date("2026-07-09T10:00:00+02:00"),
          storedServiceTotal: 35000,
        },
        {
          id: "b_fail_1",
          phone: "+265991234567",
          date: "2026-07-10",
          timeSlot: "10:30",
          services: ["svc_gel"],
          status: "pending",
          paymentStatus: "failed",
          inspirationPhotos: [],
          createdAt: new Date("2026-07-08T10:00:00+02:00"),
        },
      ],
    })
  }

  return null
}
