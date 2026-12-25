import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { AddToCartButton } from "@/components/product/AddToCartButton"
import { ProductImage } from "@/components/product/ProductImage"
import { StageScene } from "@/components/stage/StageScene"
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
    <div className="pointer-events-none! pt-[52svh] side:page-x side:flex side:justify-end side:pt-36">
      <StageScene mode="product" ids={[product.id]} />
      <div className="pointer-events-auto rounded-t-[2rem] bg-card px-4 pt-7 text-card-foreground side:w-[40vw] side:max-w-xl side:rounded-none side:bg-transparent side:px-0 side:pt-0 side:text-foreground">
        <p>
          <Link href={`/products?category=${product.category}`} className="underline-offset-4 hover:underline">
            {category?.name}
          </Link>
        </p>
        <h1 className="mt-1 text-4xl md:text-5xl">{product.title}</h1>
        <p className="mt-3 text-3xl tabular-nums">{formatPrice(product.price)}</p>

        <div className="mt-6">
          <AddToCartButton product={product} />
          <p className="mt-3">
            {!product.available && "Tuotetta ei voi tilata juuri nyt."}
            {product.available && product.inventoryCount < LOW_STOCK && `Varastossa enää ${product.inventoryCount} kpl.`}
            {product.available && product.inventoryCount >= LOW_STOCK && "Varastossa."}{" "}
            Toimitus alkaen {formatPrice(deliveryMethods[0].price)}, yli {FREE_SHIPPING_LIMIT} euron tilauksiin ilmainen.
          </p>
        </div>

        <p className="mt-7 max-w-[60ch] text-lg">{product.description}</p>

        <dl className="mt-7 border-t">
          {Object.entries(product.specs).map(([label, value]) => (
            <div key={label} className="grid grid-cols-[8rem_1fr] gap-4 border-b py-2.5">
              <dt>{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        <section className="mt-12" aria-labelledby="samankaltaiset">
          <h2 id="samankaltaiset" className="text-2xl">
            Sopii yhteen näiden kanssa
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6">
            {getRelatedProducts(product).map((related) => (
              <li key={related.id}>
                <Link href={`/products/${related.id}`} className="group block">
                  <ProductImage product={related} alt="" className="transition-transform duration-300 group-hover:scale-105" />
                  <span className="mt-2 block font-medium underline-offset-4 group-hover:underline">{related.title}</span>
                  <span className="tabular-nums">{formatPrice(related.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
