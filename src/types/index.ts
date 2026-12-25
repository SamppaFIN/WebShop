// WebShop — Domain-tyypit

export interface Category {
  slug: string
  name: string
  description: string
  /** Tuote, jonka kuvaa käytetään kategorian kansikuvana */
  coverId: string
}

export interface Product {
  id: string
  title: string
  description: string
  price: number
  /** Kategorian slug */
  category: string
  imageUrl: string
  images: string[]
  available: boolean
  inventoryCount: number
  tags: string[]
  specs: Record<string, string>
  createdAt: string
}

export interface CartItem {
  productId: string
  quantity: number
}

/** Ostoskorin rivi, johon tuotetiedot on liitetty */
export interface CartLine {
  product: Product
  quantity: number
  lineTotal: number
}

export type ProductSort = "newest" | "price_asc" | "price_desc"

export interface ProductFilters {
  category?: string
  search?: string
  sort?: ProductSort
}

export interface Address {
  fullName: string
  phone: string
  addressLine1: string
  postalCode: string
  city: string
}

export interface User {
  email: string
  fullName: string
  address: Address | null
}

export interface DeliveryMethod {
  id: string
  name: string
  description: string
  price: number
}

export interface OrderItem {
  productId: string
  title: string
  quantity: number
  priceAtPurchase: number
}

export interface Order {
  id: string
  email: string
  items: OrderItem[]
  subtotal: number
  shipping: number
  totalAmount: number
  deliveryMethod: string
  shippingAddress: Address
  paymentId: string
  createdAt: string
}
