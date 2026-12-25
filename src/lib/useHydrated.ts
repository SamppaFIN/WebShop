import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/** false esirenderöinnissä ja hydraatiossa, sen jälkeen true. Käytä, kun näkymä riippuu localStoragesta. */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false)
}
