import Image from "next/image"
import { asset, cn } from "@/lib/utils"
import type { Product } from "@/types"

// Kuvan taustasävy näkyy latauksen ajan, jolloin ruudukko ei välky valkoisena
const tints: Record<string, string> = {
  keittio: "bg-tint-keittio",
  valaistus: "bg-tint-valaistus",
  koti: "bg-tint-koti",
  tyopiste: "bg-tint-tyopiste",
  sauna: "bg-tint-sauna",
}

interface Props {
  product: Product
  index?: number
  alt?: string
  eager?: boolean
  className?: string
}

export function ProductImage({ product, index = 0, alt = product.title, eager = false, className }: Props) {
  return (
    <Image
      src={asset(product.images[index])}
      alt={alt}
      width={900}
      height={900}
      loading={eager ? "eager" : "lazy"}
      className={cn("aspect-square w-full object-cover", tints[product.category], className)}
    />
  )
}
