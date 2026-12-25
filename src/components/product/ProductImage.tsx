import Image from "next/image"
import { asset, cn } from "@/lib/utils"
import type { Product } from "@/types"

interface Props {
  product: Product
  alt?: string
  eager?: boolean
  className?: string
}

/** Läpinäkyvä kuva esineestä */
export function ProductImage({ product, alt = product.title, eager = false, className }: Props) {
  return (
    <Image
      src={asset(product.imageUrl)}
      alt={alt}
      width={640}
      height={640}
      loading={eager ? "eager" : "lazy"}
      className={cn("aspect-square w-full object-contain", className)}
    />
  )
}
