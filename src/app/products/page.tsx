import type { Metadata } from "next"
import { Suspense } from "react"
import { Catalog, ProductsContent } from "./content"

export const metadata: Metadata = {
  title: "Tuotteet",
  description: "Kaikki tuotteet: keittiö, valaistus, koti, työpiste sekä sauna ja kylpy.",
}

export default function ProductsPage() {
  // Suodattimet luetaan osoitteesta vasta selaimessa, joten esirenderöity sivu näyttää koko valikoiman
  return (
    <Suspense fallback={<Catalog filters={{}} />}>
      <ProductsContent />
    </Suspense>
  )
}
