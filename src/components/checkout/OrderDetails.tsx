import Link from "next/link"
import { ProductImage } from "@/components/product/ProductImage"
import { getProductById } from "@/lib/api/products"
import { formatPrice } from "@/lib/utils"
import type { Order } from "@/types"

export function OrderDetails({ order }: { order: Order }) {
  const { shippingAddress: address } = order
  return (
    <div>
      <ul>
        {order.items.map((item) => {
          const product = getProductById(item.productId)
          return (
            <li key={item.productId} className="flex items-center gap-4 border-b py-3">
              {product && <ProductImage product={product} alt="" className="w-16 shrink-0" />}
              <p className="flex-1">
                {product ? (
                  <Link href={`/products/${product.id}`} className="font-medium underline-offset-4 hover:underline">
                    {item.title}
                  </Link>
                ) : (
                  <span className="font-medium">{item.title}</span>
                )}
                <span className="block text-muted-foreground">{item.quantity} kpl</span>
              </p>
              <p className="tabular-nums">{formatPrice(item.priceAtPurchase * item.quantity)}</p>
            </li>
          )
        })}
      </ul>
      <dl className="grid grid-cols-[1fr_auto] gap-y-1 py-4 tabular-nums">
        <dt>{order.deliveryMethod}</dt>
        <dd className="text-right">{order.shipping === 0 ? "Ilmainen" : formatPrice(order.shipping)}</dd>
        <dt className="text-lg font-semibold">Yhteensä</dt>
        <dd className="text-right text-lg font-semibold">{formatPrice(order.totalAmount)}</dd>
      </dl>
      <p className="text-muted-foreground">
        Toimitusosoite: {address.fullName}, {address.addressLine1}, {address.postalCode} {address.city}
      </p>
    </div>
  )
}
