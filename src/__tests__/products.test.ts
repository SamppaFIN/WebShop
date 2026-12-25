import { existsSync } from "node:fs"
import path from "node:path"
import { describe, it, expect } from "vitest"
import { getCategories, getProductById, getProducts, getRelatedProducts, parseNeed } from "@/lib/api/products"

const ids = (search: string) => getProducts({ search }).map((p) => p.id)

describe("tuotekuvasto", () => {
  it("tunnisteet ovat yksilöllisiä ja kategoriat olemassa", () => {
    const products = getProducts()
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length)
    const slugs = getCategories().map((c) => c.slug)
    for (const p of products) expect(slugs).toContain(p.category)
  })

  it("jokaisen tuotteen kuva ja 3D-malli löytyvät", () => {
    for (const file of getProducts().flatMap((p) => [p.imageUrl, p.model])) {
      expect(existsSync(path.join(process.cwd(), "public", file)), file).toBe(true)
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

  it.each([
    ["lahja alle 50 €", { text: "lahja", maxPrice: 50 }],
    ["alle 20,50 euron muki", { text: "muki", maxPrice: 20.5 }],
    ["max 30e", { text: "", maxPrice: 30 }],
    ["pallero", { text: "pallero" }],
  ])("tarpeesta ”%s” poimitaan hintaraja", (query, need) => {
    expect(parseNeed(query)).toEqual(need)
  })

  it("hintaraja rajaa tulokset, ja pelkkä raja riittää hauksi", () => {
    const gifts = getProducts({ search: "lahja alle 50 €" })
    expect(gifts.length).toBeGreaterThan(1)
    expect(gifts.every((p) => p.price <= 50)).toBe(true)
    expect(getProducts({ search: "alle 20 €" }).length).toBeGreaterThan(0)
  })

  it.each(["lahja alle 50 €", "iltavalo", "jotain sinistä", "saunaan"])("telakan ehdotus ”%s” löytää usean esineen", (query) => {
    expect(ids(query).length).toBeGreaterThan(1)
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
