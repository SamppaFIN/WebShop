import { getProductById, parseNeed } from "@/lib/api/products"
import { getFacts, type Fact } from "@/lib/rag/facts"
import { createSearch } from "@/lib/rag/search"

export interface Answer {
  facts: Fact[]
  /** Yhtä hyvin sopivia tietoja, jotka eivät mahtuneet vastaukseen */
  more: number
}

interface Options {
  /** Tuote, jonka sivulla asiakas on. "Voiko tämän pestä?" tarkoittaa sitä. */
  productId?: string
  /** Vektorihaun läheisyys jokaiselle tiedolle, jos malli on käytössä */
  closeness?: Map<string, number>
}

const FACTS = getFacts()
const search = createSearch(FACTS, ({ text, keywords, about }) => ({ text: `${text} ${keywords}`, about }))

export const factTexts = FACTS.map((fact) => fact.text)

/** Näin hyvä kirjainten osuma riittää ilman vektoreita */
const SURE = 0.8
const SHOWN = 3
const SHOWN_WHEN_EQUAL = 6
const THIS = /(?:^|\s)(?:täm|täs|tät|täh|täl|se(?:n|\s|$)|sii|sit)/i

const QUESTION_START =
  /^(?:mi(?:kä|tä|tkä|ten|ssä|stä|hin|ksi|lloin|nkä|nne|llä|ltä|llai\p{L}+|nkälai\p{L}+)|montako|moniko|paljonko|kuinka|kuka|kenen|kumpi)(?=\s|$)/iu
// "Onko", "voiko", "pestäänkö". Nimisanat "laatikko" ja "koko" eivät ole kysymyksiä.
const QUESTION_VERB = /^(?!koko\s)\p{L}*[^k\s]k[oö](?:s|han|hän)?\s/iu

/** Kysymykseen vastataan, muu teksti on tuotehakua: "lahja alle 50 €" */
export function isQuestion(text: string): boolean {
  const trimmed = text.trim()
  return trimmed.endsWith("?") || QUESTION_START.test(trimmed) || QUESTION_VERB.test(trimmed)
}

export function answer(question: string, { productId, closeness }: Options = {}): Answer {
  const { text, maxPrice } = parseNeed(question.replace(/\?/g, " "))
  const current = productId ? getProductById(productId) : undefined
  const query = current && THIS.test(question) ? `${text} ${current.title}` : text

  const isPrice = (fact: Fact) => fact.text.includes(" maksaa ")
  const fits = (fact: Fact) => maxPrice === undefined || (isPrice(fact) && (getProductById(fact.productId ?? "")?.price ?? Infinity) <= maxPrice)

  // Vektorit auttavat, kun samat sanat eivät riitä. Varman osuman ne vain sekoittaisivat.
  const found = search(query)
  const meaning = Math.max(...found.map((hit) => hit.score)) < SURE ? closeness : undefined
  const min = meaning ? 0.52 : 0.3
  let hits = found
    .map(({ doc, score }) => ({ fact: doc, score: meaning ? (meaning.get(doc.text) ?? 0) + score / 2 : score }))
    .filter((hit) => hit.score >= min && fits(hit.fact))
  // "Mitä saa alle 25 eurolla?" kertoo vain hintarajan
  if (!hits.length && maxPrice !== undefined) hits = FACTS.filter(fits).map((fact) => ({ fact, score: 1 }))
  if (!hits.length) return { facts: [], more: 0 }

  // Tasatilanteessa ensin sivulla oleva tuote, sitten hinnat: ne kertovat, mitä tuotteita kaupassa on
  const order = ({ fact }: { fact: Fact }) => (current && fact.productId === current.id ? 0 : isPrice(fact) ? 1 : 2)
  hits.sort((a, b) => (Math.abs(a.score - b.score) > 0.001 ? b.score - a.score : order(a) - order(b)))
  if (current && hits[0].fact.productId === current.id) hits = hits.filter((hit) => hit.fact.productId === current.id)

  const best = hits[0].score
  const equal = hits.filter((hit) => best - hit.score <= 0.001 && order(hit) === order(hits[0]))
  const near = hits.filter((hit) => hit.score >= best * (meaning ? 0.75 : 0.6)).slice(0, SHOWN)
  const shown = equal.length > SHOWN ? equal.slice(0, SHOWN_WHEN_EQUAL) : near
  return { facts: shown.map((hit) => hit.fact), more: Math.max(0, equal.length - shown.length) }
}
