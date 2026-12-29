import { getCategories, getCategory, getProducts } from "@/lib/api/products"
import { FREE_SHIPPING_LIMIT, deliveryMethods } from "@/lib/pricing"
import { formatPrice } from "@/lib/utils"
import type { Product } from "@/types"

/** Yksi tieto, jonka avustaja osaa kertoa. text näytetään asiakkaalle, muut auttavat hakua. */
export interface Fact {
  text: string
  /** Muita sanoja, joilla samaa asiaa kysytään */
  keywords: string
  /** Tuotteen hakusanat ja osasto */
  about?: string
  productId?: string
}

// Sanat, joilla samaa asiaa kysytään. Kevyt haku ei tiedä, että "tiskikone" liittyy hoito-ohjeeseen.
const KEYWORDS: Record<string, string> = {
  Materiaali: "tehty valmistettu aine raaka-aine",
  Ainekset: "tehty valmistettu materiaali sisältää raaka-aine",
  Tilavuus: "mahtuu vetoisuus litra desilitra koko iso",
  Korkeus: "korkea koko mitat iso",
  Korkeudet: "korkea korkeus koko mitat iso",
  Mitat: "koko iso pieni leveä leveys korkea korkeus syvyys paksu paksuus pituus pitkä halkaisija",
  Halkaisijat: "koko koot iso mitat leveä halkaisija",
  Koko: "mitat iso leveä pituus pitkä sivua",
  Hoito: "pesu pestä konepesu koneessa pesukone astianpesukone tiskikone lämpötila asteessa puhdistus puhdistaa hoidetaan",
  Sisältö: "sisältyy kuuluu mukana kappaletta paketti setti",
  Polttimo: "lamppu hehkulamppu kanta led watti wattia teho",
  Johto: "pituus pitkä kaapeli sähköjohto",
  Virta: "paristo patteri akku sähkö",
  Kantavuus: "kestää kantaa paino painoa kilo kiloa",
  Kokoaminen: "koota kootaan asennus",
  Paloaika: "palaa kestää tuntia",
  Paino: "painaa grammaa",
  Vesitiivis: "vuotaa pitää vettä",
  "Kauhan pituus": "kauha pitkä varsi",
}

const COLORS = ["sininen", "vihreä", "punainen", "keltainen", "valkoinen"]

const sentences = (text: string) => text.split(/(?<=[.!?])\s+/)

function stockText({ title, available, inventoryCount }: Product): string {
  if (!available) return `${title} on loppu, eikä sitä voi tilata juuri nyt.`
  return `${title} on varastossa, ${inventoryCount} kpl.`
}

function productFacts(product: Product): Fact[] {
  const { id, title, description, price, category, tags, specs } = product
  const about = `${tags.join(" ")} ${getCategory(category)?.name}`
  const color = tags.find((tag) => COLORS.includes(tag))
  const facts: Fact[] = [
    { text: `${title} maksaa ${formatPrice(price)}.`, keywords: "hinta euroa" },
    { text: stockText(product), keywords: "varasto saatavilla saatavuus jäljellä loppunut tilata" },
    ...sentences(description).map((text) => ({ text: `${title}: ${text}`, keywords: "" })),
    ...(color ? [{ text: `${title}, väri: ${color}.`, keywords: "värinen värit sävy" }] : []),
    ...Object.entries(specs).map(([label, value]) => ({
      text: `${title}, ${label.toLowerCase()}: ${value}.`,
      keywords: KEYWORDS[label] ?? "",
    })),
  ]
  return facts.map((fact) => ({ ...fact, about, productId: id }))
}

/** Tiedot, joihin tarvitaan monta tuotetta kerralla. Yksittäisistä tiedoista niitä ei voi hakea. */
function summaryFacts(products: Product[]): Fact[] {
  const names = (list: Product[]) => list.map((p) => p.title).join(", ")
  const extremes = (list: Product[], where: string, keywords: string): Fact[] => {
    const sorted = [...list].sort((a, b) => a.price - b.price)
    const [low, high] = [sorted[0], sorted[sorted.length - 1]]
    return [
      { text: `${where} edullisin on ${low.title}, ${formatPrice(low.price)}.`, keywords: `halvin halpa ${keywords}`, productId: low.id },
      { text: `${where} kallein on ${high.title}, ${formatPrice(high.price)}.`, keywords: `kallis ${keywords}`, productId: high.id },
    ]
  }
  const soldOut = products.filter((p) => !p.available)
  return [
    { text: `Kaupassa on ${products.length} tuotetta. Osastot ovat ${getCategories().map((c) => c.name).join(", ")}.`, keywords: "valikoima osasto kategoria montako" },
    ...extremes(products, "Koko kaupan", "tuote"),
    ...getCategories().flatMap((c) => {
      const list = products.filter((p) => p.category === c.slug)
      return [
        ...extremes(list, `Osastolla ${c.name}`, list.map((p) => p.kind).join(" ")),
        { text: `Osastolla ${c.name} ovat ${names(list)}.`, keywords: "valikoima tuotteet" },
      ]
    }),
    { text: `Koneessa voi pestä: ${names(products.filter((p) => p.specs.Hoito?.startsWith("Konepesu")))}.`, keywords: "konepesu tiskikone astianpesukone pesukone tuotteet mitkä" },
    ...(soldOut.length ? [{ text: `Loppu varastosta: ${names(soldOut)}.`, keywords: "loppunut loppuneet tuotteet" }] : []),
  ]
}

const shopFacts: Fact[] = [
  ...deliveryMethods.map((m) => ({
    text: `Toimitus, ${m.name.toLowerCase()}: ${formatPrice(m.price)}. ${m.description}.`,
    keywords: "toimituskulut toimitusaika postikulut lähetys hinta maksaa kestää perille päivä",
  })),
  { text: `Toimitus on ilmainen, kun tilaus on vähintään ${FREE_SHIPPING_LIMIT} euroa.`, keywords: "toimituskulut postikulut maksuton raja" },
  { text: "Tämä on demokauppa: tuotteet ovat kuvitteellisia, eikä mitään veloiteta tai toimiteta. Siksi mitään ei voi myöskään palauttaa.", keywords: "palautus palauttaa palautusoikeus aito oikea tilaus" },
  { text: "Kassalla maksetaan testikortilla. Oikean kortin tietoja ei kysytä.", keywords: "maksu maksutapa maksaa kortti lasku mobilepay klarna" },
]

/** Kaikki, mitä avustaja tietää. Syntyy suoraan tuotetiedoista, joten uusi tuote on heti mukana. */
export function getFacts(): Fact[] {
  const products = getProducts()
  return [...products.flatMap(productFacts), ...summaryFacts(products), ...shopFacts]
}
