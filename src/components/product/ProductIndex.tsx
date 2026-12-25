"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"
import { ProductImage } from "@/components/product/ProductImage"
import { cn, formatPrice } from "@/lib/utils"
import { useCartStore } from "@/store/cartStore"
import { useStageStore } from "@/store/stageStore"
import type { Product } from "@/types"

/** Luettelo nimistä. Leveällä näytöllä osoitettu esine nousee viereen tilaan. */
export function ProductIndex({ products }: { products: Product[] }) {
  const addItem = useCartStore((s) => s.addItem)
  const focusId = useStageStore((s) => s.focusId)
  const hasStage = useStageStore((s) => s.supported !== false)
  const timer = useRef<number>(undefined)
  const key = products.map((p) => p.id).join()

  useEffect(() => {
    const ids = key ? key.split(",") : []
    const { focusId: previous, show } = useStageStore.getState()
    show({ mode: "list", ids, focusId: previous && ids.includes(previous) ? previous : (ids[0] ?? null) })
    return () => window.clearTimeout(timer.current)
  }, [key])

  // Pieni viive, jotta listan yli pyyhkäisy ei lataa jokaista mallia
  const point = (id: string) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => useStageStore.getState().setFocus(id), 90)
  }

  return (
    <ul className="border-t">
      {products.map((product) => (
        <li
          key={product.id}
          onPointerEnter={() => point(product.id)}
          onFocus={() => point(product.id)}
          className="flex items-center gap-3 border-b py-2 md:gap-5"
        >
          <ProductImage product={product} alt="" className={cn("size-20 shrink-0", hasStage && "side:hidden")} />
          <Link href={`/products/${product.id}`} aria-label={product.title} className="group min-w-0 flex-1 py-1">
            <span
              className={cn(
                "block text-4xl leading-tight font-bold tracking-tight transition-[font-stretch] duration-300 md:text-6xl",
                focusId === product.id && hasStage ? "side:wide" : "group-hover:underline"
              )}
            >
              {product.name}
            </span>
            <span className="block first-letter:uppercase">{product.kind}</span>
          </Link>
          <p className="shrink-0 text-lg tabular-nums">{formatPrice(product.price)}</p>
          {product.available ? (
            <button
              type="button"
              aria-label={`Lisää koriin: ${product.title}`}
              onClick={() => addItem(product.id)}
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/80"
            >
              <Plus className="size-5" aria-hidden />
            </button>
          ) : (
            <p className="w-11 shrink-0 text-center text-sm">Loppu</p>
          )}
        </li>
      ))}
    </ul>
  )
}
