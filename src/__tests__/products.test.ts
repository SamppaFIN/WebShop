import { existsSync } from "node:fs"
import path from "node:path"
import { describe, it, expect } from "vitest"
import { getCategories, getProductById, getProducts, getRelatedProducts } from "@/lib/api/products"

const ids = (search: string) => getProducts({ search }).map((p) => p.id)

describe("tuotekuvasto", () => {
  it("tunnisteet ovat yksilöllisiä ja kategoriat olemassa", () => {
    const products = getProducts()
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length)
    const slugs = getCategories().map((c) => c.slug)
    for (const p of products) expect(slugs).toContain(p.category)
    for (const c of getCategories()) expect(getProductById(c.coverId)?.category).toBe(c.slug)
  })

  it("jokaisen tuotteen kuvat löytyvät", () => {
    for (const image of getProducts().flatMap((p) => p.images)) {
      expect(existsSync(path.join(process.cwd(), "public", image)), image).toBe(true)
    }
  })
})

describe("getProducts", () => {
  it("rajaa kategoriaan ja järjestää hinnan mukaan", () => {
    const lights = getProducts({ category: "valaistus", sort: "price_asc" })
    expect(lights).toHaveLength(4)
    expect(lights.map((p) => p.price)).toEqual([48, 69, 119, 139])
  })

  it("järjestää oletuksena uusimmat ensin", () => {
    expect(getProducts()[0].id).toBe("poytavalaisin-tatti")
  })

  it.each([
    ["muki", "usva-muki"],
    ["mukia", "usva-muki"],
    ["valaisimia", "poytavalaisin-tatti"],
    ["SAUNA", "saunakiulu-ja-kauha"],
    ["kynttila", "tuoksukynttila-metsa"],
    ["jotain kahvin ystävälle", "usva-muki"],
  ])("haku ”%s” löytää tuotteen %s", (query, id) => {
    expect(ids(query)).toContain(id)
  })

  it("lahja kahvin ystävälle: muki on ensimmäinen", () => {
    expect(ids("lahja kahvin ystävälle")[0]).toBe("usva-muki")
  })

  it("tuntematon haku ei palauta mitään", () => {
    expect(ids("polkupyörä")).toEqual([])
  })
})

describe("getRelatedProducts", () => {
  it("ei ehdota tuotetta itseään eikä loppuneita", () => {
    const related = getRelatedProducts(getProductById("ruukku-savi")!)
    expect(related).toHaveLength(4)
    expect(related.map((p) => p.id)).not.toContain("ruukku-savi")
    expect(related.every((p) => p.available)).toBe(true)
  })
})
