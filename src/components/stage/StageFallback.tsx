"use client"

import { ProductImage } from "@/components/product/ProductImage"
import { getProductById } from "@/lib/api/products"
import { useStageStore } from "@/store/stageStore"

/** Kuva esineestä, kun selain ei pysty 3D-piirtoon */
export function StageFallback() {
  const product = useStageStore((s) => (s.supported === false && s.focusId ? getProductById(s.focusId) : undefined))
  const mode = useStageStore((s) => s.mode)
  if (!product || (mode !== "row" && mode !== "product")) return null

  return (
    <ProductImage
      product={product}
      eager
      className={
        mode === "row"
          ? "pointer-events-none fixed inset-x-0 top-[20svh] z-10 mx-auto h-[48svh] w-auto"
          : "pointer-events-none fixed inset-x-0 top-[14svh] z-10 mx-auto h-[36svh] w-auto side:top-[18svh] side:right-[44vw] side:h-[60svh]"
      }
    />
  )
}
