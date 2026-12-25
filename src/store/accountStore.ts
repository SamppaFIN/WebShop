import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { User } from "@/types"

interface AccountState {
  user: User | null
  saveUser: (user: User) => void
  signOut: () => void
}

/** Demotili: tiedot ovat vain tässä selaimessa, salasanaa ei ole. */
export const useAccountStore = create<AccountState>()(
  persist(
    (set) => ({
      user: null,
      saveUser: (user) => set({ user }),
      signOut: () => set({ user: null }),
    }),
    { name: "webshop-account" }
  )
)
