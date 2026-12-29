"use client"

import { Suspense } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { ShoppingBag } from "lucide-react"
import { DockAnswer } from "@/components/dock/DockAnswer"
import { DockSearch } from "@/components/dock/DockSearch"
import { getCartLines, getSubtotal } from "@/lib/pricing"
import { formatPrice, isPath } from "@/lib/utils"
import { totalItems, useCartStore } from "@/store/cartStore"
import { useUIStore } from "@/store/uiStore"

function ViewLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="flex h-12 shrink-0 items-center rounded-full px-4 font-medium whitespace-nowrap hover:bg-background/15">
      {children}
    </Link>
  )
}

/** Vaihtaa 3D-tilan ja luettelon välillä. Haku säilyy vaihdossa. */
function ViewToggle() {
  const inCatalog = isPath(usePathname(), "/products")
  const search = useSearchParams().get("search")
  const query = search ? `?search=${encodeURIComponent(search)}` : ""
  return inCatalog ? <ViewLink href={`/${query}`}>3D-tila</ViewLink> : <ViewLink href={`/products${query}`}>Luettelo</ViewLink>
}

export function Dock() {
  const pathname = usePathname()
  const items = useCartStore((s) => s.items)
  const openCart = useUIStore((s) => s.openCart)
  const count = totalItems(items)
  const subtotal = formatPrice(getSubtotal(getCartLines(items)))

  // Kassalla maksupainike tarvitsee ruudun alareunan
  if (isPath(pathname, "/checkout")) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-3 md:pb-6">
      <div className="pointer-events-auto relative flex w-full max-w-xl items-center gap-1 rounded-full bg-foreground p-1.5 text-background [--ring:var(--background)]">
        <DockAnswer />
        <Suspense fallback={<div className="h-12 flex-1" />}>
          <DockSearch />
        </Suspense>
        <Suspense fallback={<ViewLink href="/products">Luettelo</ViewLink>}>
          <ViewToggle />
        </Suspense>
        <motion.button
          type="button"
          key={count}
          initial={{ scale: count > 0 ? 1.12 : 1 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 16 }}
          onClick={openCart}
          aria-label={count > 0 ? `Ostoskori, ${count} tuotetta, ${subtotal}` : "Ostoskori"}
          className="flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-background px-4 font-semibold text-foreground tabular-nums"
        >
          <ShoppingBag className="size-5" aria-hidden />
          {count > 0 && <span>{count}</span>}
        </motion.button>
        <p role="status" className="sr-only">
          {count > 0 && `Korissa ${count} tuotetta, ${subtotal}`}
        </p>
      </div>
    </div>
  )
}
