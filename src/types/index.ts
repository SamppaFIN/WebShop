// WebShop — Domain-tyypit

export interface Category {
  slug: string
  name: string
  description: string
}

export interface Product {
  id: string
  /** Lyhyt nimi, joka täyttää ruudun esineen takana */
  name: string
  kind: string
  title: string
  description: string
  price: number
  /** Väri, jonka tila saa, kun esine on esillä */
  aura: string
  /** 3D-malli */
  model: string
  /** Kategorian slug */
  category: string
  imageUrl: string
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
