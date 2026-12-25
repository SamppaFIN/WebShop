import { create } from "zustand"
import { clockHour } from "@/lib/light"

interface LightState {
  hour: number
  /** Seuraako tila oikeaa kelloa. Auringon vetäminen kokeilee muuta aikaa. */
  live: boolean
  setHour: (hour: number) => void
  followClock: () => void
}

export const useLightStore = create<LightState>()((set) => ({
  hour: clockHour(),
  live: true,
  setHour: (hour) => set({ hour, live: false }),
  followClock: () => set({ hour: clockHour(), live: true }),
}))
