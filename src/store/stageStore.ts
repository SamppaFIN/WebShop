import { create } from "zustand"

/**
 * row: esineet kaaressa, yksi edessä. product: yksi esine lähellä. list: luettelon osoittama esine sivussa.
 * cart: korin esineet yhdessä. off: tyhjä taivas.
 */
export type StageMode = "row" | "product" | "list" | "cart" | "off"

interface StageState {
  mode: StageMode
  /** Esillä olevat tuotteet järjestyksessä */
  ids: string[]
  focusId: string | null
  /** null = ei vielä tiedossa, false = selain ei tue WebGL:ää */
  supported: boolean | null
  show: (scene: { mode: StageMode; ids: string[]; focusId: string | null }) => void
  setFocus: (id: string) => void
  setSupported: (supported: boolean) => void
}

export const useStageStore = create<StageState>()((set) => ({
  mode: "off",
  ids: [],
  focusId: null,
  supported: null,
  show: (scene) => set(scene),
  setFocus: (focusId) => set({ focusId }),
  setSupported: (supported) => set({ supported }),
}))
