import Link from "next/link"
import { StageScene } from "@/components/stage/StageScene"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    <div className="page-x page-top min-h-[60vh]">
      <StageScene mode="off" />
      <h1 className="text-4xl md:text-6xl">Sivua ei löytynyt</h1>
      <p className="mt-4 text-lg">Osoite on vanhentunut tai tuote on poistunut valikoimasta.</p>
      <Link href="/products" className={cn(buttonVariants({ size: "lg", className: "mt-6" }))}>
        Katso tuotteet
      </Link>
    </div>
  )
}
