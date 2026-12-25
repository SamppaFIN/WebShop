"use client"

import { useEffect, useMemo } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { getProducts } from "@/lib/api/products"
import { clockHour } from "@/lib/light"
import { cn, formatPrice } from "@/lib/utils"
import { useCartStore } from "@/store/cartStore"
import { useStageStore } from "@/store/stageStore"

/** Ensimmäinen esine sopii hetkeen: aamulla teekannu, päivällä muki, illalla valaisin */
function openingId(hour: number): string {
  if (hour < 5 || hour >= 17) return "poytavalaisin-tatti"
  return hour < 10 ? "teekannu-aamu" : "usva-muki"
}

export function HomeStage() {
  const search = useSearchParams().get("search") ?? ""
  const products = useMemo(() => getProducts({ search }), [search])
  const focusId = useStageStore((s) => s.focusId)
  const setFocus = useStageStore((s) => s.setFocus)
  const addItem = useCartStore((s) => s.addItem)
  const index = products.findIndex((p) => p.id === focusId)
  const product = products[index]

  useEffect(() => {
    const { mode, focusId: previous, show } = useStageStore.getState()
    const ids = products.map((p) => p.id)
    // Tuotesivulta ja luettelosta palatessa sama esine jää eteen
    const keep = previous !== null && ids.includes(previous) && (mode === "product" || mode === "list" || !search)
    show({ mode: "row", ids, focusId: keep ? previous : search ? (ids[0] ?? null) : openingId(clockHour()) })
  }, [products, search])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return
      move(e.key === "ArrowLeft" ? -1 : 1)
    }
    const move = (step: number) => {
      const next = products[(index + step + products.length) % products.length]
      if (next) setFocus(next.id)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [products, index, setFocus])

  const showAll = () => window.history.replaceState(null, "", window.location.pathname)
  const neighbour = (step: number) => products[(index + step + products.length) % products.length]?.id

  return (
    <div className="pointer-events-none! flex h-svh flex-col justify-end pb-24 md:pb-28">
      <h1 className="sr-only">WebShop, esineitä arkeen</h1>

      {products.length === 0 && (
        <div className="page-x pointer-events-auto mb-[24svh] text-center">
          <p className="text-3xl font-semibold text-balance md:text-5xl">Mikään esine ei osu hakuun ”{search}”</p>
          <Button size="lg" className="mt-6" onClick={showAll}>
            Näytä kaikki esineet
          </Button>
        </div>
      )}

      {product && (
        <section aria-label="Esillä oleva esine" className="page-x grid grid-cols-[1fr_auto] items-end gap-4 *:pointer-events-auto md:grid-cols-[1fr_auto_1fr]">
          <div aria-live="polite" className="justify-self-start">
            <p className="text-xl leading-snug font-semibold first-letter:uppercase md:text-3xl">
              <span className="sr-only">{product.name}, </span>
              {product.kind}
            </p>
            <p className="text-xl tabular-nums md:text-3xl">{formatPrice(product.price)}</p>
          </div>

          <div className="col-span-2 row-start-1 flex items-center justify-between gap-3 md:col-span-1 md:row-start-auto">
            <Button variant="ghost" size="icon-lg" aria-label="Edellinen esine" disabled={products.length < 2} onClick={() => setFocus(neighbour(-1))}>
              <ArrowLeft className="size-6" aria-hidden />
            </Button>
            <p className="min-w-20 text-center tabular-nums">
              {index + 1} / {products.length}
              {search && (
                <button type="button" onClick={showAll} className="ml-3 cursor-pointer py-2 underline underline-offset-4 hover:no-underline">
                  Näytä kaikki
                </button>
              )}
            </p>
            <Button variant="ghost" size="icon-lg" aria-label="Seuraava esine" disabled={products.length < 2} onClick={() => setFocus(neighbour(1))}>
              <ArrowRight className="size-6" aria-hidden />
            </Button>
          </div>

          <div className="flex gap-2 justify-self-end">
            <Link href={`/products/${product.id}`} aria-label={`Tutki: ${product.title}`} className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
              Tutki
            </Link>
            <Button size="lg" disabled={!product.available} onClick={() => addItem(product.id)} aria-label={product.available ? `Lisää koriin: ${product.title}` : undefined}>
              {product.available ? "Lisää koriin" : "Loppu"}
            </Button>
          </div>
        </section>
      )}
    </div>
  )
}
