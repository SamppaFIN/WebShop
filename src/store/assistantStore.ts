import { create } from "zustand"
import { answer, type Answer } from "@/lib/rag/assistant"
import { loadMeaning, type AskMeaning } from "@/lib/rag/meaning"

interface AssistantState {
  question: string | null
  productId?: string
  result: Answer | null
  /** Vektorihaun tila. Mallia ei ladata ennen kuin asiakas pyytää. */
  meaning: "off" | "loading" | "ready" | "failed"
  progress: string
  ask: (question: string, productId?: string) => Promise<void>
  learn: () => Promise<void>
  close: () => void
}

let askMeaning: AskMeaning | null = null

export const useAssistantStore = create<AssistantState>()((set, get) => ({
  question: null,
  result: null,
  meaning: "off",
  progress: "",
  ask: async (question, productId) => {
    set({ question, productId, result: askMeaning ? null : answer(question, { productId }) })
    if (!askMeaning) return
    const closeness = await askMeaning(question).catch(() => undefined)
    if (get().question === question) set({ result: answer(question, { productId, closeness }) })
  },
  learn: async () => {
    if (get().meaning === "loading" || askMeaning) return
    set({ meaning: "loading", progress: "Aloitetaan" })
    try {
      askMeaning = await loadMeaning((progress) => set({ progress }))
      set({ meaning: "ready" })
      const { question, productId } = get()
      if (question) await get().ask(question, productId)
    } catch {
      set({ meaning: "failed" })
    }
  },
  close: () => set({ question: null, result: null }),
}))
