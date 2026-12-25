import { create } from "zustand"
import { FIRST_HOUR, LAST_HOUR } from "@/lib/light"

interface LightState {
  hour: number
  setHour: (hour: number) => void
}

export const useLightStore = create<LightState>()((set) => ({
  hour: 13,
  setHour: (hour) => set({ hour: Math.min(LAST_HOUR, Math.max(FIRST_HOUR, hour)) }),
}))
