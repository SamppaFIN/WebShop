import type { Metadata } from "next"
import { Suspense } from "react"
import { Confirmation } from "./confirmation"

export const metadata: Metadata = { title: "Tilausvahvistus" }

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
      <Confirmation />
    </Suspense>
  )
}
