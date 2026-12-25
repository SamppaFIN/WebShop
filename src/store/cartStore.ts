import { create } from "zustand"
import { persist } from "zustand/middleware"
import { getProductById } from "@/lib/api/products"
import type { CartItem } from "@/types"

interface CartState {
  items: CartItem[]
  addItem: (productId: string, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
}

/** Rajaa määrän varastosaldoon. Tuntematon tai loppunut tuote saa määrän 0. */
function clampToStock(productId: string, quantity: number): number {
  return Math.min(quantity, getProductById(productId)?.inventoryCount ?? 0)
}

function setQuantity(items: CartItem[], productId: string, quantity: number): CartItem[] {
  const allowed = clampToStock(productId, quantity)
  if (allowed <= 0) return items.filter((i) => i.productId !== productId)
  if (!items.some((i) => i.productId === productId)) return [...items, { productId, quantity: allowed }]
  return items.map((i) => (i.productId === productId ? { productId, quantity: allowed } : i))
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (productId, quantity = 1) =>
        set(({ items }) => {
          const current = items.find((i) => i.productId === productId)?.quantity ?? 0
          return { items: setQuantity(items, productId, current + quantity) }
        }),
      removeItem: (productId) => set(({ items }) => ({ items: items.filter((i) => i.productId !== productId) })),
      updateQuantity: (productId, quantity) => set(({ items }) => ({ items: setQuantity(items, productId, quantity) })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "webshop-cart",
      // Selaimeen tallennetussa korissa voi olla tuotteita, joita valikoimassa ei enää ole
      merge: (persisted, current) => {
        const saved = (persisted as Partial<CartState> | undefined)?.items ?? []
        return { ...current, items: saved.reduce((items, i) => setQuantity(items, i.productId, i.quantity), [] as CartItem[]) }
      },
    }
  )
)

export const totalItems = (items: CartItem[]) => items.reduce((sum, i) => sum + i.quantity, 0)
