import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { AddToCartButton } from "@/components/product/AddToCartButton"
import { ProductGrid } from "@/components/product/ProductGrid"
import { ProductImage } from "@/components/product/ProductImage"
import { getCategory, getProductById, getProducts, getRelatedProducts } from "@/lib/api/products"
import { FREE_SHIPPING_LIMIT, deliveryMethods } from "@/lib/pricing"
import { formatPrice } from "@/lib/utils"

const LOW_STOCK = 10

interface Props {
  params: Promise<{ id: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return getProducts().map((p) => ({ id: p.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProductById((await params).id)
  return product ? { title: product.title, description: product.description } : {}
}

export default async function ProductPage({ params }: Props) {
  const product = getProductById((await params).id)
  if (!product) notFound()

  const category = getCategory(product.category)

  return (
    <div className="page-x py-6 md:py-8">
      <nav aria-label="Murupolku" className="mb-4 text-muted-foreground">
        <Link href="/products" className="underline-offset-4 hover:underline">
          Tuotteet
        </Link>
        <span aria-hidden> / </span>
        <Link href={`/products?category=${product.category}`} className="underline-offset-4 hover:underline">
          {category?.name}
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
        <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-1">
          {product.images.map((src, i) => (
            <ProductImage
              key={src}
              product={product}
              index={i}
              alt={i === 0 ? product.title : `${product.title}, lähikuva`}
              eager
              className="w-[88%] shrink-0 snap-center md:w-full"
            />
          ))}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <h1 className="text-4xl md:text-5xl">{product.title}</h1>
          <p className="mt-3 text-2xl tabular-nums">{formatPrice(product.price)}</p>
          <p className="mt-5 max-w-[60ch] text-lg">{product.description}</p>

          <div className="mt-7">
            <AddToCartButton product={product} />
            <p className="mt-3 text-muted-foreground">
              {!product.available && "Tuotetta ei voi tilata juuri nyt."}
              {product.available && product.inventoryCount < LOW_STOCK && `Varastossa enää ${product.inventoryCount} kpl.`}
              {product.available && product.inventoryCount >= LOW_STOCK && "Varastossa."}{" "}
              Toimitus alkaen {formatPrice(deliveryMethods[0].price)}, yli {FREE_SHIPPING_LIMIT} euron tilauksiin ilmainen.
            </p>
          </div>

          <dl className="mt-8 border-t">
            {Object.entries(product.specs).map(([label, value]) => (
              <div key={label} className="grid grid-cols-[9rem_1fr] gap-4 border-b py-2.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <section className="mt-16 md:mt-24" aria-labelledby="samankaltaiset">
        <h2 id="samankaltaiset" className="mb-6 text-3xl">
          Sopii yhteen näiden kanssa
        </h2>
        <ProductGrid products={getRelatedProducts(product)} />
      </section>
    </div>
  )
}
