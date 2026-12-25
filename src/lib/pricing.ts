import { getProductById } from "@/lib/api/products"
import type { CartItem, CartLine, DeliveryMethod } from "@/types"

export const FREE_SHIPPING_LIMIT = 80
const VAT_RATE = 0.255

export const deliveryMethods: DeliveryMethod[] = [
  { id: "automaatti", name: "Pakettiautomaatti", description: "Nouda 1–3 arkipäivän päästä", price: 4.9 },
  { id: "kotiin", name: "Kotiinkuljetus", description: "Ovelle 2–4 arkipäivässä", price: 8.9 },
]

const round = (amount: number) => Math.round(amount * 100) / 100

export function getCartLines(items: CartItem[]): CartLine[] {
  return items.flatMap(({ productId, quantity }) => {
    const product = getProductById(productId)
    return product ? [{ product, quantity, lineTotal: round(product.price * quantity) }] : []
  })
}

export function getSubtotal(lines: CartLine[]): number {
  return round(lines.reduce((sum, line) => sum + line.lineTotal, 0))
}

export function getShippingPrice(method: DeliveryMethod, subtotal: number): number {
  return subtotal >= FREE_SHIPPING_LIMIT ? 0 : method.price
}

export function getTotals(lines: CartLine[], method: DeliveryMethod) {
  const subtotal = getSubtotal(lines)
  const shipping = getShippingPrice(method, subtotal)
  const total = round(subtotal + shipping)
  return { subtotal, shipping, total, vat: round(total - total / (1 + VAT_RATE)) }
}
