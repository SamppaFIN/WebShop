import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    <div className="page-x min-h-[60vh] py-16">
      <h1 className="text-4xl md:text-6xl">Sivua ei löytynyt</h1>
      <p className="mt-4 text-lg">Osoite on vanhentunut tai tuote on poistunut valikoimasta.</p>
      <Link href="/products" className={cn(buttonVariants({ size: "lg", className: "mt-6" }))}>
        Katso tuotteet
      </Link>
    </div>
  )
}
