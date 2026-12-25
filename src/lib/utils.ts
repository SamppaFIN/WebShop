import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const euro = new Intl.NumberFormat("fi-FI", { style: "currency", currency: "EUR" })

export function formatPrice(amount: number): string {
  return euro.format(amount)
}

/** public/-tiedoston osoite. next/image ei lisää basePathia itse. */
export function asset(path: string): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`
}

/** Vertaa usePathname-arvoa polkuun lopun kauttaviivasta välittämättä */
export function isPath(pathname: string, path: string): boolean {
  return (pathname.replace(/\/$/, "") || "/") === path
}
