"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ProductGrid } from "@/components/product/ProductGrid"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getCategories, getCategory, getProducts } from "@/lib/api/products"
import { cn } from "@/lib/utils"
import type { ProductFilters, ProductSort } from "@/types"

const sortOptions: { value: ProductSort; label: string }[] = [
  { value: "newest", label: "Uusimmat" },
  { value: "price_asc", label: "Halvin ensin" },
  { value: "price_desc", label: "Kallein ensin" },
]

function productsUrl({ category, search, sort }: ProductFilters): string {
  const params = new URLSearchParams()
  if (category) params.set("category", category)
  if (search) params.set("search", search)
  if (sort) params.set("sort", sort)
  const query = params.toString()
  return query ? `?${query}` : window.location.pathname
}

export function ProductsContent() {
  const params = useSearchParams()
  const sort = sortOptions.find((o) => o.value === params.get("sort"))?.value
  return (
    <Catalog
      filters={{ category: getCategory(params.get("category") ?? undefined)?.slug, search: params.get("search") ?? undefined, sort }}
    />
  )
}

export function Catalog({ filters }: { filters: ProductFilters }) {
  const searchRef = useRef<HTMLInputElement>(null)
  const category = getCategory(filters.category)
  const products = getProducts(filters)
  const { search } = filters

  // Haun kuvake yläpalkissa avaa sivun tyhjällä hakusanalla: kohdistin kenttään
  useEffect(() => {
    if (search === "") searchRef.current?.focus()
  }, [search])

  // Pitää kentän ajan tasalla, kun hakusana muuttuu linkin tai selaimen takaisin-painikkeen kautta
  useEffect(() => {
    const input = searchRef.current
    if (input && document.activeElement !== input) input.value = search ?? ""
  }, [search])

  const update = (change: ProductFilters) => window.history.replaceState(null, "", productsUrl({ ...filters, ...change }))

  const chip = (active: boolean) =>
    cn(
      "inline-flex h-10 items-center rounded-full border px-4 whitespace-nowrap",
      active ? "border-foreground bg-foreground text-background" : "border-input hover:border-foreground"
    )

  const categoryUrl = (slug?: string) => {
    const query = new URLSearchParams()
    if (slug) query.set("category", slug)
    if (search) query.set("search", search)
    return query.size > 0 ? `/products?${query}` : "/products"
  }

  return (
    <div className="page-x py-8 md:py-12">
      <h1 className="text-4xl md:text-6xl">{category?.name ?? "Kaikki tuotteet"}</h1>
      <p className="mt-3 max-w-[60ch] text-lg text-muted-foreground">
        {category?.description ?? "Viisi mallistoa, joista voi koota kokonaisen kodin tai yhden lahjan."}
      </p>

      <nav aria-label="Kategoriat" className="-mx-4 mt-8 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        <ul className="flex gap-2">
          <li>
            <Link href={categoryUrl()} scroll={false} aria-current={!category ? "page" : undefined} className={chip(!category)}>
              Kaikki
            </Link>
          </li>
          {getCategories().map((c) => (
            <li key={c.slug}>
              <Link
                href={categoryUrl(c.slug)}
                scroll={false}
                aria-current={category?.slug === c.slug ? "page" : undefined}
                className={chip(category?.slug === c.slug)}
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-4 mb-6 flex flex-wrap items-center gap-3">
        <form role="search" className="w-full sm:w-80" onSubmit={(e) => e.preventDefault()}>
          <Input
            ref={searchRef}
            type="search"
            aria-label="Hae tuotteita"
            placeholder="Hae, esim. lahja kahvin ystävälle"
            defaultValue={search}
            onChange={(e) => update({ search: e.target.value })}
          />
        </form>
        <p role="status" className="text-muted-foreground">
          {products.length} {products.length === 1 ? "tuote" : "tuotetta"}
        </p>
        <label className="flex items-center gap-2 sm:ml-auto">
          <span>Järjestys</span>
          <select
            value={filters.sort ?? (search ? "" : "newest")}
            onChange={(e) => update({ sort: (e.target.value || undefined) as ProductSort | undefined })}
            className="h-11 rounded-lg border border-input bg-background px-3"
          >
            {search && <option value="">Osuvimmat</option>}
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {products.length > 0 ? (
        <ProductGrid products={products} eagerCount={4} />
      ) : (
        <div className="border-t py-16">
          <p className="text-xl">
            Haulla ”{search}” ei löytynyt tuotteita{category ? ` kategoriasta ${category.name}` : ""}.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              if (searchRef.current) searchRef.current.value = ""
              update({ search: undefined, category: undefined })
            }}
          >
            Näytä kaikki tuotteet
          </Button>
        </div>
      )}
    </div>
  )
}
