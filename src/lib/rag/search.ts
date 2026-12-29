// Kevyt tekstihaku ilman mallia. Sovitettu RAGPlayground-projektin tiedostosta moottori/kipina.js (createSearch).
// Vertaa sanojen kirjaimia, joten taivutettu sana löytyy: "mukin" osuu sanaan "muki". Merkitystä se ei ymmärrä.

interface Word {
  word: string
  pieces: string[]
}

export interface Hit<T> {
  doc: T
  score: number
}

/** Mistä haetaan: text kertoo asian itse, about minkä yhteydessä se on */
export interface Searchable {
  text: string
  about?: string
}

// Osuma asiaan itseensä voittaa osuman yhteyteen
const ABOUT_WEIGHT = 0.85

// Sanat, jotka eivät kerro kysymyksen aiheesta mitään
const FILLERS = new Set(
  `ei en eikö että he hän ja jo jos joka jotka kai kanssa kerro koska kuin kuka ketä kenen kun kuinka me mihin mikä miksi millainen milloin minä minne missä mistä mitä mitkä miten moni montako
mutta myös ne niin nyt oli olla olen olet on onko ovat paljonko saa se sen sinä siellä sitä tai tämä te tuo voi voiko vain
teillä teiltä myyttekö myydäänkö löytyykö löytyy jotain jokin haluan haluaisin saako saanko voinko voisi pitääkö käykö käy olisi hyvä tuleeko
kauppa kaupan kaupassa tämän tässä tätä tähän siinä siihen siitä tuote tuotteen`.split(/\s+/)
)

const wordsOf = (text: string) => [...new Set(text.toLowerCase().normalize("NFC").match(/[\p{L}\p{N}]+/gu) ?? [])]

function piecesOf(word: string): string[] {
  const padded = ` ${word} `
  return Array.from({ length: Math.max(0, padded.length - 2) }, (_, i) => padded.slice(i, i + 3))
}

const prepare = (text: string): Word[] =>
  wordsOf(text)
    .filter((word) => !FILLERS.has(word))
    .map((word) => ({ word, pieces: piecesOf(word) }))

/** 0–1: kuinka samanlaisia sanat ovat kolmen kirjaimen paloina */
function alike(a: Word, b: Word): number {
  if (a.word === b.word) return 1
  const [short, long] = a.word.length < b.word.length ? [a.word, b.word] : [b.word, a.word]
  if (short.length < 4) return 0
  // Yhdyssanan loppuosa on sen perussana: "kello" osuu sanaan "seinäkello"
  if (long.endsWith(short)) return 0.8
  if (short.length === 4) return long.startsWith(short) ? 0.8 : 0
  const shared = a.pieces.filter((p) => b.pieces.includes(p)).length
  const share = (2 * shared) / (a.pieces.length + b.pieces.length)
  // Taivutus muuttaa sanan loppua, joten heikompi samankaltaisuus kelpaa vain, kun alku on sama: "joulu" ei ole "koulu"
  return share > 0.6 || (share >= 0.4 && a.pieces[0] === b.pieces[0]) ? (1 + share) / 2 : 0
}

/** Antaa jokaiselle tekstille pisteet 0–1 sen mukaan, kuinka hyvin se sopii kysymykseen. Harvinainen sana painaa enemmän. */
export function createSearch<T>(docs: T[], partsOf: (doc: T) => Searchable) {
  const entries = docs.map((doc) => {
    const { text, about = "" } = partsOf(doc)
    return { doc, words: prepare(text), about: prepare(about) }
  })
  return (query: string): Hit<T>[] => {
    const wanted = prepare(query).map((word) => {
      const best = entries.map((e) =>
        Math.max(0, ...e.words.map((w) => alike(word, w)), ...e.about.map((w) => ABOUT_WEIGHT * alike(word, w)))
      )
      const found = best.filter(Boolean).length
      // Sana, jota ei ole missään tekstissä, laskee pisteitä puolella painollaan
      return { best, weight: Math.log(1 + entries.length / (1 + found)) * (found ? 1 : 0.5) }
    })
    const all = wanted.reduce((sum, w) => sum + w.weight, 0) || 1
    return entries.map(({ doc }, i) => ({ doc, score: wanted.reduce((sum, w) => sum + w.weight * w.best[i], 0) / all }))
  }
}
