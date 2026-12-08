import { notFound } from "next/navigation"
import { WrappedPlayer } from "@/components/wrapped/wrapped-player"
import { getPreviewScenario } from "@/lib/wrapped/fixtures"

export default async function WrappedPreviewPage({
  params,
}: {
  params: Promise<{ scenario: string }>
}) {
  if (process.env.NODE_ENV === "production") {
    notFound()
  }

  const { scenario } = await params
  const payload = getPreviewScenario(scenario)
  if (!payload) {
    notFound()
  }

  return <WrappedPlayer payload={payload} exitHref="/" />
}
