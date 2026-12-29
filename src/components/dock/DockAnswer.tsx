"use client"

import Link from "next/link"
import { X } from "lucide-react"
import { ProductImage } from "@/components/product/ProductImage"
import { Button } from "@/components/ui/button"
import { getProductById } from "@/lib/api/products"
import type { Fact } from "@/lib/rag/facts"
import { MODEL_MEGABYTES } from "@/lib/rag/meaning"
import { useAssistantStore } from "@/store/assistantStore"

function FactRow({ fact, onOpen }: { fact: Fact; onOpen: () => void }) {
  const product = fact.productId ? getProductById(fact.productId) : undefined
  if (!product) return <p className="py-2">{fact.text}</p>
  return (
    <Link href={`/products/${product.id}`} onClick={onOpen} className="group flex items-center gap-3 py-2">
      <ProductImage product={product} alt="" className="w-14 shrink-0" />
      <span className="underline-offset-4 group-hover:underline">{fact.text}</span>
    </Link>
  )
}

/** Tarkempi haku on suuri lataus, joten asiakas päättää siitä itse */
function MeaningOffer() {
  const { meaning, progress, learn } = useAssistantStore()
  if (meaning === "ready") return null
  if (meaning === "loading") return <p className="mt-3 border-t pt-3 tabular-nums">{progress}…</p>
  return (
    <div className="mt-3 border-t pt-3">
      <Button variant="secondary" size="lg" onClick={learn}>
        {meaning === "failed" ? "Yritä uudelleen" : `Lataa tarkempi haku, ${MODEL_MEGABYTES} Mt`}
      </Button>
      <p className="mt-2 text-sm">
        {meaning === "failed"
          ? "Tarkempi haku ei käynnistynyt. Tavallinen haku toimii silti."
          : "Ymmärtää kysymyksen, vaikka sanat olisivat eri. Ladataan kerran, eivätkä kysymykset lähde laitteeltasi."}
      </p>
    </div>
  )
}

/** Vastaus hakukenttään kirjoitettuun kysymykseen */
export function DockAnswer() {
  const { question, result, close } = useAssistantStore()
  if (question === null) return null

  return (
    <section
      aria-label="Vastaus kysymykseen"
      onKeyDown={(e) => e.key === "Escape" && close()}
      className="absolute inset-x-0 bottom-full mb-3 max-h-[60svh] overflow-y-auto rounded-[1.75rem] bg-card p-5 text-card-foreground shadow-lg [--ring:var(--foreground)]"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold text-balance">{question}</h2>
        <button type="button" onClick={close} aria-label="Sulje vastaus" className="-mt-2 -mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-secondary">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <div role="status">
        {!result && <p className="py-2">Etsitään…</p>}
        {result?.facts.length === 0 && <p className="py-2">Tuotetiedoista ei löytynyt vastausta. Kokeile kysyä tuotteen nimellä.</p>}
        {result && result.facts.length > 0 && (
          <ul>
            {result.facts.map((fact) => (
              <li key={fact.text}>
                <FactRow fact={fact} onOpen={close} />
              </li>
            ))}
          </ul>
        )}
        {result && result.more > 0 && <p className="py-2">Lisäksi {result.more} muuta.</p>}
      </div>
      <MeaningOffer />
    </section>
  )
}
