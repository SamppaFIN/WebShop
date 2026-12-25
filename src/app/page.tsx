import Image from "next/image"
import Link from "next/link"
import { ProductGrid } from "@/components/product/ProductGrid"
import { ProductImage } from "@/components/product/ProductImage"
import { buttonVariants } from "@/components/ui/button"
import { getCategories, getProductById, getProducts } from "@/lib/api/products"
import { asset, cn, formatPrice } from "@/lib/utils"

export default function HomePage() {
  const newest = getProducts({ sort: "newest" }).filter((p) => p.available).slice(0, 8)
  const spotlight = getProductById("saunakiulu-ja-kauha")

  return (
    <>
      <section className="relative overflow-hidden bg-tint-hero text-[#12181b] md:h-[min(42rem,calc(100svh-6.5rem))]">
        <div className="page-x relative z-10 flex h-full flex-col justify-center pt-10 pb-4 md:py-0">
          <h1 className="max-w-[9ch] text-[clamp(2.75rem,6.2vw,5.75rem)] leading-[0.95]">Esineitä, jotka kestävät arjen</h1>
          <p className="mt-5 max-w-[30ch] text-lg md:text-xl">Keramiikkaa, valaisimia ja puuta. Tehty käytettäväksi joka päivä.</p>
          <Link
            href="/products"
            className={cn(buttonVariants({ size: "lg" }), "mt-7 w-fit bg-[#12181b] text-white hover:bg-[#12181b]/85")}
          >
            Katso tuotteet
          </Link>
        </div>
        <Image
          src={asset("/hero.webp")}
          alt="Asetelma: punainen pöytävalaisin, vihreä maljakko, muki, kulhosarja, tuoksukynttilä ja leikkuulauta"
          width={2400}
          height={1200}
          loading="eager"
          fetchPriority="high"
          className="aspect-[5/4] w-full object-cover object-right md:absolute md:inset-0 md:aspect-auto md:h-full"
        />
      </section>

      <section className="page-x pt-14 md:pt-20" aria-labelledby="kategoriat">
        <h2 id="kategoriat" className="sr-only">
          Kategoriat
        </h2>
        <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {getCategories().map((category, i) => {
            const cover = getProductById(category.coverId)
            return (
              <li key={category.slug} className={i === 0 ? "col-span-2 lg:row-span-2" : undefined}>
                <Link href={`/products?category=${category.slug}`} className="group relative block overflow-hidden">
                  {cover && (
                    <ProductImage product={cover} alt="" className="transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
                  )}
                  <span
                    className={cn(
                      "absolute bottom-3 left-4 font-heading font-bold tracking-tight underline-offset-4 group-hover:underline",
                      i === 0 ? "text-3xl md:text-5xl" : "text-xl md:text-2xl",
                      category.slug === "valaistus" ? "text-white" : "text-[#12181b]"
                    )}
                  >
                    {category.name}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="page-x pt-16 md:pt-24" aria-labelledby="uutuudet">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 id="uutuudet" className="text-3xl md:text-4xl">
            Uutta valikoimassa
          </h2>
          <Link href="/products" className="shrink-0 underline underline-offset-4 hover:no-underline">
            Kaikki tuotteet
          </Link>
        </div>
        <ProductGrid products={newest} />
      </section>

      {spotlight && (
        <section className="mt-10 bg-tint-sauna text-[#12181b] md:mt-16">
          <div className="mx-auto grid max-w-[90rem] items-center md:grid-cols-2">
            <ProductImage product={spotlight} index={1} />
            <div className="px-4 py-10 md:px-14">
              <h2 className="max-w-[14ch] text-4xl md:text-5xl">Kiulu, joka tiivistyy käytössä</h2>
              <p className="mt-4 max-w-[46ch] text-lg">{spotlight.description}</p>
              <Link
                href={`/products/${spotlight.id}`}
                className={cn(buttonVariants({ size: "lg" }), "mt-7 bg-[#12181b] text-white hover:bg-[#12181b]/85")}
              >
                {spotlight.title}, {formatPrice(spotlight.price)}
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  )
}
