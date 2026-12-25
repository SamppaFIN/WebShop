import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Order } from "@/types"

interface OrderState {
  orders: Order[]
  addOrder: (order: Order) => void
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) => set(({ orders }) => ({ orders: [order, ...orders] })),
    }),
    { name: "webshop-orders" }
  )
)

export function createOrderId(date = new Date()): string {
  const day = date.toISOString().slice(2, 10).replaceAll("-", "")
  return `WS-${day}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`
}
