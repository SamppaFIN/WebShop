"use client"

import Link from "next/link"
import { Menu, Moon, Search, ShoppingBag, Sun, User as UserIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useAccountStore } from "@/store/accountStore"
import { totalItems, useCartStore } from "@/store/cartStore"
import { useThemeStore } from "@/store/themeStore"
import { useUIStore } from "@/store/uiStore"
import { getCategories } from "@/lib/api/products"
import { cn } from "@/lib/utils"

const links = [
  { href: "/products", label: "Kaikki tuotteet" },
  ...getCategories().map((c) => ({ href: `/products?category=${c.slug}`, label: c.name })),
]

export function Navbar() {
  const count = useCartStore((s) => totalItems(s.items))
  const user = useAccountStore((s) => s.user)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)
  const { openCart, isMobileMenuOpen, openMobileMenu, closeMobileMenu } = useUIStore()
  const iconLink = cn(buttonVariants({ variant: "ghost", size: "icon-lg" }))

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="page-x flex h-16 items-center gap-2">
        <Button variant="ghost" size="icon-lg" className="-ml-3 lg:hidden" onClick={openMobileMenu} aria-label="Avaa valikko">
          <Menu className="size-5" aria-hidden />
        </Button>
        <Link href="/" className="font-heading text-2xl font-bold tracking-tight">
          WebShop
        </Link>

        <nav aria-label="Päävalikko" className="ml-8 hidden gap-6 lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="py-2 text-[0.95rem] underline-offset-8 hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="-mr-3 ml-auto flex items-center">
          <Link href="/products?search=" className={iconLink} aria-label="Hae tuotteita">
            <Search className="size-5" aria-hidden />
          </Link>
          <Button variant="ghost" size="icon-lg" className="hidden sm:inline-flex" onClick={toggleTheme} aria-label="Vaihda vaalea tai tumma tila">
            <Moon className="size-5 dark:hidden" aria-hidden />
            <Sun className="hidden size-5 dark:block" aria-hidden />
          </Button>
          <Link href={user ? "/account" : "/login"} className={iconLink} aria-label={user ? "Oma tili" : "Kirjaudu"}>
            <UserIcon className="size-5" aria-hidden />
          </Link>
          <Button
            variant="ghost"
            size="icon-lg"
            className="relative"
            onClick={openCart}
            aria-label={count > 0 ? `Ostoskori, ${count} tuotetta` : "Ostoskori"}
          >
            <ShoppingBag className="size-5" aria-hidden />
            {count > 0 && (
              <span className="absolute top-1 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground tabular-nums">
                {count}
              </span>
            )}
          </Button>
        </div>
      </div>

      <Sheet open={isMobileMenuOpen} onOpenChange={(open) => !open && closeMobileMenu()}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle className="text-xl">Valikko</SheetTitle>
          </SheetHeader>
          <nav aria-label="Mobiilivalikko" className="flex flex-col px-4">
            {[...links, { href: "/orders", label: "Omat tilaukset" }].map((link) => (
              <Link key={link.href} href={link.href} onClick={closeMobileMenu} className="border-b py-3 text-lg">
                {link.label}
              </Link>
            ))}
            <Button variant="outline" className="mt-6" onClick={toggleTheme}>
              Vaihda vaalea tai tumma tila
            </Button>
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  )
}
