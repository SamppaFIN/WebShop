"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { products } from "@/data/products"
import { asset, cn } from "@/lib/utils"
import { useCartStore } from "@/store/cartStore"
import { useLightStore } from "@/store/lightStore"
import { useStageStore } from "@/store/stageStore"

export function StageCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const router = useRouter()
  const supported = useStageStore((s) => s.supported)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let cancelled = false
    let cleanup = () => {}

    // three.js ladataan vasta, kun sivun teksti on jo näkyvissä
    import("./Stage")
      .then(({ Stage }) => {
        if (cancelled) return
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const stage = new Stage(
          canvas,
          products,
          asset,
          {
            onFocus: (id) => useStageStore.getState().setFocus(id),
            onOpen: (id) => router.push(`/products/${id}`),
            onTooSlow: () => {
              cleanup()
              cleanup = () => {}
              useStageStore.getState().setSupported(false)
            },
          },
          calm
        )
        const sync = ({ mode, ids, focusId }: ReturnType<typeof useStageStore.getState>) => stage.show(mode, ids, focusId)
        useStageStore.getState().setSupported(true)
        sync(useStageStore.getState())
        stage.setHour(useLightStore.getState().hour, true)
        const unsubscribe = [
          useStageStore.subscribe(sync),
          useLightStore.subscribe((s) => stage.setHour(s.hour)),
          useCartStore.subscribe(({ items }, previous) => {
            const added = items.find((i) => i.quantity > (previous.items.find((p) => p.productId === i.productId)?.quantity ?? 0))
            if (added) stage.hop(added.productId)
          }),
        ]
        cleanup = () => {
          unsubscribe.forEach((u) => u())
          stage.dispose()
        }
      })
      .catch(() => useStageStore.getState().setSupported(false))

    return () => {
      cancelled = true
      cleanup()
    }
  }, [router])

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("fixed inset-0 z-10 h-full w-full cursor-grab select-none active:cursor-grabbing", supported === false && "hidden")} />
}
