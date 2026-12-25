"use client"

import Link from "next/link"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ProductImage } from "@/components/product/ProductImage"
import { QuantityStepper } from "@/components/product/QuantityStepper"
import { FREE_SHIPPING_LIMIT, getCartLines, getSubtotal } from "@/lib/pricing"
import { cn, formatPrice } from "@/lib/utils"
import { useCartStore } from "@/store/cartStore"
import { useUIStore } from "@/store/uiStore"

export function CartDrawer() {
  const { items, removeItem, updateQuantity } = useCartStore()
  const { isCartOpen, closeCart } = useUIStore()
  const lines = getCartLines(items)
  const subtotal = getSubtotal(lines)
  const missing = FREE_SHIPPING_LIMIT - subtotal

  return (
    <Sheet open={isCartOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent side="bottom" className="mx-auto max-h-[85svh] max-w-xl gap-0 rounded-t-[2rem] text-base">
        <SheetHeader className="px-6 pt-6">
          <SheetTitle className="text-2xl">Ostoskori</SheetTitle>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-col items-start gap-4 p-6">
            <p>Korissa ei ole vielä mitään.</p>
            <Link href="/products" onClick={closeCart} className={cn(buttonVariants())}>
              Katso tuotteet
            </Link>
          </div>
        ) : (
          <>
            <MotionConfig reducedMotion="user">
              <ul className="min-h-0 flex-1 overflow-y-auto px-6">
                <AnimatePresence initial={false}>
                  {lines.map(({ product, quantity, lineTotal }) => (
                    <motion.li
                      key={product.id}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden border-b last:border-0"
                    >
                      <div className="flex gap-4 py-4">
                        <Link href={`/products/${product.id}`} onClick={closeCart} className="w-24 shrink-0" tabIndex={-1} aria-hidden="true">
                          <ProductImage product={product} alt="" />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex justify-between gap-3">
                            <Link href={`/products/${product.id}`} onClick={closeCart} className="font-medium underline-offset-4 hover:underline">
                              {product.title}
                            </Link>
                            <p className="shrink-0 tabular-nums">{formatPrice(lineTotal)}</p>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <QuantityStepper
                              label={product.title}
                              value={quantity}
                              max={product.inventoryCount}
                              onChange={(value) => updateQuantity(product.id, value)}
                            />
                            <Button variant="link" className="px-0 text-foreground" onClick={() => removeItem(product.id)} aria-label={`Poista ${product.title}`}>
                              Poista
                            </Button>
                          </div>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </MotionConfig>

            <SheetFooter className="gap-3 border-t px-6 pb-6">
              <p className="text-sm text-muted-foreground">
                {missing > 0 ? `Vielä ${formatPrice(missing)} ilmaiseen toimitukseen.` : "Toimitus on ilmainen."}
              </p>
              <div className="flex justify-between text-lg font-semibold">
                <span>Välisumma</span>
                <span className="tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <Link href="/checkout" onClick={closeCart} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
                Siirry kassalle
              </Link>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
