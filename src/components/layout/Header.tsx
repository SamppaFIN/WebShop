"use client"

import Link from "next/link"
import { SunDial } from "@/components/layout/SunDial"
import { useAccountStore } from "@/store/accountStore"

export function Header() {
  const user = useAccountStore((s) => s.user)

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 *:pointer-events-auto">
      <div className="page-x grid grid-cols-2 items-start gap-y-3 pt-4 md:grid-cols-[1fr_minmax(0,28rem)_1fr] md:pt-6">
        <div className="justify-self-start">
          <Link href="/" className="wide block text-2xl leading-tight font-extrabold tracking-tight">
            WebShop
          </Link>
          <p className="text-sm">
            Demokauppa<span className="max-lg:sr-only">, mitään ei veloiteta</span>
          </p>
        </div>
        <nav aria-label="Tili" className="flex gap-5 justify-self-end font-medium md:order-last">
          <Link href="/orders" className="py-1 underline-offset-4 hover:underline">
            Tilaukset
          </Link>
          <Link href={user ? "/account" : "/login"} className="py-1 underline-offset-4 hover:underline">
            {user ? "Oma tili" : "Kirjaudu"}
          </Link>
        </nav>
        <div className="col-span-2 px-6 md:col-span-1 md:px-0">
          <SunDial />
        </div>
      </div>
    </header>
  )
}
