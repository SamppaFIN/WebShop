import { describe, expect, it } from "vitest"
import { getProductById, getProducts, parseNeed } from "@/lib/api/products"
import { answer, factTexts, isQuestion } from "@/lib/rag/assistant"
import { formatPrice } from "@/lib/utils"

const texts = (question: string, productId?: string) => answer(question, { productId }).facts.map((f) => f.text)

describe("avustajan tiedot", () => {
  it.each(getProducts().map((p) => [p.title, p] as const))("%s: jokainen tuotetieto on mukana", (title, product) => {
    const own = factTexts.filter((t) => t.startsWith(title)).join("\n")
    expect(own).toContain(formatPrice(product.price))
    expect(own).toContain(product.available ? `${product.inventoryCount} kpl` : "on loppu")
    for (const sentence of product.description.split(/(?<=[.!?])\s+/)) expect(own).toContain(sentence)
    for (const [label, value] of Object.entries(product.specs)) expect(own).toContain(`${label.toLowerCase()}: ${value}`)
  })

  it("jokainen tieto on eri teksti, koska vektorikanta tunnistaa tiedot tekstistä", () => {
    expect(new Set(factTexts).size).toBe(factTexts.length)
  })
})

describe("answer", () => {
  it.each([
    ["Paljonko Usva-muki maksaa?", "18,90"],
    ["Voiko teekannun pestä koneessa?", "Käsinpesu"],
    ["Mikä on halvin valaisin?", "Liekki-kynttilänjalat"],
    ["Mikä on kaupan kallein tuote?", "Tatti-pöytävalaisin"],
    ["Tarvitseeko kello pariston?", "1 × AA"],
    ["Kuinka painavan ihmisen jakkara kestää?", "120 kg"],
    ["Onko säilytyskoria varastossa?", "loppu"],
    ["Minkä värinen maljakko on?", "vihreä"],
    ["Milloin toimitus on ilmainen?", "vähintään 80 euroa"],
    ["Mitä tuotteita voi pestä koneessa?", "Koneessa voi pestä"],
  ])("”%s” löytää tiedon ”%s”", (question, expected) => {
    expect(texts(question).join("\n")).toContain(expected)
  })

  it("”tämä” tarkoittaa sivulla olevaa tuotetta", () => {
    const { facts } = answer("Voiko tämän pestä koneessa?", { productId: "koristetyyny-raita" })
    expect(facts[0].text).toBe("Raita-koristetyyny, hoito: Konepesu 40 °C.")
    expect(facts.every((f) => f.productId === "koristetyyny-raita")).toBe(true)
    expect(texts("Paljonko toimitus maksaa?", "usva-muki")[0]).toMatch(/^Toimitus/)
  })

  it("hintaraja rajaa vastauksen", () => {
    const { facts } = answer("Mitä saan 25 eurolla?")
    expect(facts.length).toBeGreaterThan(1)
    for (const { productId } of facts) expect(getProductById(productId!)!.price).toBeLessThanOrEqual(25)
  })

  it.each(["Onko teillä televisioita?", "Myyttekö polkupyöriä?", "Mikä on presidentin nimi?"])("”%s” jää ilman vastausta", (question) => {
    expect(texts(question)).toEqual([])
  })

  it("vektorit ratkaisevat, kun sanat eivät riitä", () => {
    const question = "Säilyykö juoma kuumana?"
    const warm = factTexts.find((t) => t.includes("lämpimänä"))!
    expect(texts(question)).not.toContain(warm)
    const closeness = new Map(factTexts.map((t) => [t, t === warm ? 0.7 : 0.3]))
    expect(answer(question, { closeness }).facts.map((f) => f.text)).toEqual([warm])
  })
})

describe("isQuestion", () => {
  it.each(["Mikä on halvin valaisin", "voiko mukin pestä", "muki?", "paljonko toimitus maksaa", "onko teillä kulhoja", "pestäänkö pyyhe", "minkälainen kello"])("”%s” on kysymys", (text) => {
    expect(isQuestion(text)).toBe(true)
  })

  it.each(["lahja alle 50 €", "iltavalo", "jotain sinistä", "saunaan", "muki", "pyykkikori eteiseen", "mitat", "laatikko kynille", "koko a5", "monikäyttöinen kori"])("”%s” on haku", (text) => {
    expect(isQuestion(text)).toBe(false)
  })
})

it("hintaraja tunnistetaan myös muodosta ”50 eurolla”", () => {
  expect(parseNeed("lahja 50 eurolla")).toEqual({ text: "lahja", maxPrice: 50 })
})
