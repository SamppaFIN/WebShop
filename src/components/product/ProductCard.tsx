import Link from "next/link"
import { ProductImage } from "@/components/product/ProductImage"
import { QuickAddButton } from "@/components/product/QuickAddButton"
import { formatPrice } from "@/lib/utils"
import type { Product } from "@/types"

export function ProductCard({ product, eager }: { product: Product; eager?: boolean }) {
  return (
    <article className="group">
      <div className="relative overflow-hidden">
        <Link href={`/products/${product.id}`} tabIndex={-1} aria-hidden="true">
          <ProductImage
            product={product}
            alt=""
            eager={eager}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>
        {product.available ? (
          <QuickAddButton product={product} />
        ) : (
          <p className="absolute bottom-3 left-3 rounded-sm bg-white px-2 py-1 text-sm font-medium text-[#12181b]">
            Loppu varastosta
          </p>
        )}
      </div>
      <div className="flex flex-col px-1 pt-3 pb-6 md:flex-row md:items-baseline md:justify-between md:gap-3">
        <h3 className="font-sans text-base font-medium tracking-normal">
          <Link href={`/products/${product.id}`} className="underline-offset-4 hover:underline">
            {product.title}
          </Link>
        </h3>
        <p className="shrink-0 tabular-nums">{formatPrice(product.price)}</p>
      </div>
    </article>
  )
}
