"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { isPath } from "@/lib/utils"

const links = [
  { href: "/products", label: "Luettelo" },
  { href: "/orders", label: "Omat tilaukset" },
  { href: "/account", label: "Oma tili" },
  { href: "/contact", label: "Yhteystiedot" },
  { href: "/terms", label: "Toimitus ja palautus" },
  { href: "/privacy", label: "Tietosuoja" },
]

export function Footer() {
  // Etusivu on yksi ruudun kokoinen tila, jota ei vieritetä
  if (isPath(usePathname(), "/")) return null

  return (
    <footer className="pointer-events-none relative z-20 mt-24">
      <div className="page-x pointer-events-auto bg-card pt-10 pb-32 text-card-foreground">
        <nav aria-label="Alatunniste">
          <ul className="flex flex-wrap gap-x-8 gap-y-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-block py-1.5 underline-offset-4 hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mt-6 text-muted-foreground">Demokauppa. Tuotteet ja maksut ovat kuvitteellisia, eikä tilauksia toimiteta.</p>
      </div>
    </footer>
  )
}
