import { categories, products } from "@/data/products"
import type { Category, Product, ProductFilters } from "@/types"

export function getCategories(): Category[] {
  return categories
}

export function getCategory(slug: string | undefined): Category | undefined {
  return categories.find((c) => c.slug === slug)
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id)
}

export function getProducts({ category, search, sort }: ProductFilters = {}): Product[] {
  const { text: query, maxPrice = Infinity } = parseNeed(search ?? "")
  const candidates = products.filter((p) => (!category || p.category === category) && p.price <= maxPrice)
  const result = query ? searchProducts(query, candidates) : candidates

  // Haku järjestää osuvuuden mukaan, ellei järjestystä ole valittu erikseen
  switch (sort) {
    case "price_asc":
      return result.sort((a, b) => a.price - b.price)
    case "price_desc":
      return result.sort((a, b) => b.price - a.price)
    case "newest":
      return result.sort(byNewest)
    default:
      return query ? result : result.sort(byNewest)
  }
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const score = (p: Product) =>
    (p.category === product.category ? 2 : 0) + p.tags.filter((t) => product.tags.includes(t)).length
  return products
    .filter((p) => p.id !== product.id && p.available)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit)
}

function byNewest(a: Product, b: Product) {
  return b.createdAt.localeCompare(a.createdAt)
}

// ─── Haku ─────────────────────────────────────────────────────
// Sietää suomen taivutusta vertaamalla sanojen alkuja: "valaisimia" löytää "valaisin".

/** Poimii hintarajan vapaasta tekstistä: "lahja alle 50 €" ja "lahja 50 eurolla" → { text: "lahja", maxPrice: 50 } */
export function parseNeed(query: string): { text: string; maxPrice?: number } {
  const limit =
    query.match(/(?:^|\s)(?:alle|enintään|korkeintaan|max)\s+(\d+(?:[.,]\d+)?)\s*(?:€|eur\S*|e(?=\s|$))?/i) ??
    query.match(/(?:^|\s)(\d+(?:[.,]\d+)?)\s*(?:€:lla|eurolla)/i)
  if (!limit) return { text: query.trim() }
  return { text: query.replace(limit[0], " ").trim(), maxPrice: Number(limit[1].replace(",", ".")) }
}

const STOPWORDS = new Set(["ja", "tai", "on", "se", "ei", "jokin", "jotain", "joku", "varten", "kanssa", "mika"])

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
}

function commonPrefix(a: string, b: string): number {
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  return i
}

function matchToken(query: string, word: string): number {
  if (query === word) return 10
  if (word.startsWith(query)) return 7
  const prefix = commonPrefix(query, word)
  if (prefix >= 4 && prefix / Math.max(query.length, word.length) >= 0.6) return 5
  if (query.length >= 4 && word.includes(query)) return 4
  return 0
}

function bestMatch(query: string, words: string[]): number {
  return Math.max(0, ...words.map((w) => matchToken(query, w)))
}

export function searchProducts(query: string, source: Product[] = products): Product[] {
  const tokens = tokenize(query)
  if (tokens.length === 0) return []

  return source
    .map((product) => {
      const title = tokenize(product.title)
      const keywords = tokenize([...product.tags, getCategory(product.category)?.name ?? ""].join(" "))
      const body = tokenize(product.description)
      const scores = tokens.map((t) =>
        Math.max(bestMatch(t, title) * 3, bestMatch(t, keywords) * 2, bestMatch(t, body))
      )
      return {
        product,
        matched: scores.filter((s) => s > 0).length,
        score: scores.reduce((a, b) => a + b, 0),
      }
    })
    .filter((r) => r.matched >= Math.ceil(tokens.length / 2))
    .sort((a, b) => b.matched - a.matched || b.score - a.score)
    .map((r) => r.product)
}
