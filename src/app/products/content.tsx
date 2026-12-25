"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ProductIndex } from "@/components/product/ProductIndex"
import { Button } from "@/components/ui/button"
import { getCategories, getCategory, getProducts } from "@/lib/api/products"
import { cn } from "@/lib/utils"
import type { ProductFilters, ProductSort } from "@/types"

const sortOptions: { value: ProductSort; label: string }[] = [
  { value: "newest", label: "Uusimmat" },
  { value: "price_asc", label: "Halvin ensin" },
  { value: "price_desc", label: "Kallein ensin" },
]

function queryOf({ category, search, sort }: ProductFilters): string {
  const params = new URLSearchParams()
  if (category) params.set("category", category)
  if (search) params.set("search", search)
  if (sort) params.set("sort", sort)
  return params.size > 0 ? `?${params}` : ""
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
  const { search } = filters
  const category = getCategory(filters.category)
  const products = getProducts(filters)

  const update = (change: ProductFilters) =>
    window.history.replaceState(null, "", queryOf({ ...filters, ...change }) || window.location.pathname)

  const chip = (active: boolean) =>
    cn(
      "inline-flex h-10 items-center rounded-full px-4 font-medium whitespace-nowrap",
      active ? "bg-foreground text-background" : "bg-card text-card-foreground hover:bg-secondary"
    )

  return (
    <div className="page-x page-top side:w-[56vw]">
      <h1 className="text-5xl md:text-7xl">{category?.name ?? "Luettelo"}</h1>
      <p className="mt-3 max-w-[50ch] text-lg">{category?.description ?? "Kaikki esineet yhdessä listassa."}</p>

      <nav aria-label="Kategoriat" className="mt-7">
        <ul className="flex flex-wrap gap-2">
          {[undefined, ...getCategories()].map((c) => (
            <li key={c?.slug ?? "kaikki"}>
              <Link
                href={`/products${queryOf({ ...filters, category: c?.slug })}`}
                scroll={false}
                aria-current={category?.slug === c?.slug ? "page" : undefined}
                className={chip(category?.slug === c?.slug)}
              >
                {c?.name ?? "Kaikki"}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-3">
        <p role="status">
          {products.length} {products.length === 1 ? "esine" : "esinettä"}
          {search && `, haku: ${search}`}
        </p>
        <label className="flex items-center gap-2">
          <span>Järjestys</span>
          <select
            value={filters.sort ?? (search ? "" : "newest")}
            onChange={(e) => update({ sort: (e.target.value || undefined) as ProductSort | undefined })}
            className="h-10 rounded-full bg-card px-3 text-card-foreground"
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

      <ProductIndex products={products} />

      {products.length === 0 && (
        <div className="py-12">
          <p className="text-xl">
            Haulla ”{search}” ei löytynyt esineitä{category ? ` kategoriasta ${category.name}` : ""}.
          </p>
          <Button size="lg" className="mt-4" onClick={() => update({ search: undefined, category: undefined })}>
            Näytä kaikki esineet
          </Button>
        </div>
      )}
    </div>
  )
}
