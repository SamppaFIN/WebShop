import Link from "next/link"
import { getCategories } from "@/lib/api/products"

const groups = [
  {
    title: "Tuotteet",
    links: [
      { href: "/products", label: "Kaikki tuotteet" },
      ...getCategories().map((c) => ({ href: `/products?category=${c.slug}`, label: c.name })),
    ],
  },
  {
    title: "Asiointi",
    links: [
      { href: "/orders", label: "Omat tilaukset" },
      { href: "/account", label: "Oma tili" },
      { href: "/contact", label: "Yhteystiedot" },
    ],
  },
  {
    title: "Ehdot",
    links: [
      { href: "/terms", label: "Toimitus ja palautus" },
      { href: "/privacy", label: "Tietosuoja" },
    ],
  },
]

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-muted">
      <div className="page-x grid grid-cols-2 gap-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 max-w-sm sm:col-span-3 lg:col-span-1">
          <p className="font-heading text-2xl font-bold tracking-tight">WebShop</p>
          <p className="mt-2 text-muted-foreground">
            Demokauppa. Tuotteet ja maksut ovat kuvitteellisia, eikä tilauksia toimiteta.
          </p>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="font-sans text-base font-semibold tracking-normal">{group.title}</h2>
            <ul className="mt-2">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-block py-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  )
}
