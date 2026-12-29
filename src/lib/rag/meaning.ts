import { factTexts } from "@/lib/rag/assistant"

// RAGPlayground-projektin moottori. Se on samassa osoitteessa kuin kauppa, joten kerran ladattu malli on yhteinen.
const ENGINE_URL = "https://samppafin.github.io/RAGPlayground/moottori/"

export const MODEL_MEGABYTES = 278

interface Engine {
  load(options: { onProgress: (share: number) => void }): Promise<void>
}

interface Database {
  ingest(texts: string[], options: { onProgress: (done: number, all: number) => void }): Promise<unknown>
  search(question: string, options: { count: number }): Promise<{ text: string; score: number }[]>
}

interface EngineModule {
  createEngine(options: { model: string }): Engine
}

interface DatabaseModule {
  createDatabase(engine: Engine, options: { name: string }): Database
}

export type AskMeaning = (question: string) => Promise<Map<string, number>>

/** Käynnistää vektorihaun selaimessa. Vain muuttuneet tuotetiedot lasketaan uudelleen. */
export async function loadMeaning(onProgress: (label: string) => void): Promise<AskMeaning> {
  const [{ createEngine }, { createDatabase }] = await Promise.all([
    import(/* turbopackIgnore: true */ /* webpackIgnore: true */ `${ENGINE_URL}kipina.js`) as Promise<EngineModule>,
    import(/* turbopackIgnore: true */ /* webpackIgnore: true */ `${ENGINE_URL}rag.js`) as Promise<DatabaseModule>,
  ])
  const engine = createEngine({ model: "embeddinggemma" })
  await engine.load({ onProgress: (share) => onProgress(`Ladataan mallia, ${Math.round(share * 100)} %`) })
  const database = createDatabase(engine, { name: "webshop" })
  await database.ingest(factTexts, { onProgress: (done, all) => onProgress(`Luetaan tuotetietoja, ${done}/${all}`) })
  return async (question) => {
    const hits = await database.search(question, { count: factTexts.length })
    return new Map(hits.map(({ text, score }) => [text, score]))
  }
}
