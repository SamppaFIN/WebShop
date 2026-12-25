import type { Metadata } from "next"
import { Google_Sans_Flex } from "next/font/google"
import { Dock } from "@/components/dock/Dock"
import { CartDrawer } from "@/components/layout/CartDrawer"
import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"
import { StageCanvas } from "@/components/stage/StageCanvas"
import { StageFallback } from "@/components/stage/StageFallback"
import { StageName } from "@/components/stage/StageName"
import { StageSky } from "@/components/stage/StageSky"
import { lightAt } from "@/lib/light"
import "./globals.css"

const flex = Google_Sans_Flex({ subsets: ["latin"], axes: ["wdth", "ROND"], variable: "--font-flex", adjustFontFallback: false })

export const metadata: Metadata = {
  title: { default: "WebShop", template: "%s | WebShop" },
  description: "Keramiikkaa, valaisimia, huonekaluja ja saunatarvikkeita kolmiulotteisessa tilassa. Demokauppa, jossa voi kokeilla koko ostopolun testimaksuun asti.",
}

// Asettaa kellonajan valon ennen ensimmäistä piirtoa, jotta yö ei välähdä päivänä
const lights = Array.from({ length: 96 }, (_, quarter) => lightAt(quarter / 4)).map(({ night, warm }) => [night, warm].map((x) => +x.toFixed(2)))
const lightScript = `(function(r,l){r.style.setProperty("--night",l[0]);r.style.setProperty("--warm",l[1]);r.classList.toggle("dark",l[0]>.5)})(document.documentElement,${JSON.stringify(lights)}[(function(d){return Math.round(d.getHours()*4+d.getMinutes()/15)%96})(new Date())])`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fi" className={flex.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: lightScript }} />
      </head>
      <body className="flex min-h-svh flex-col antialiased">
        <StageSky />
        <StageName />
        <StageCanvas />
        <StageFallback />
        <Header />
        <main className="pointer-events-none relative z-20 flex-1 *:pointer-events-auto">{children}</main>
        <Footer />
        <Dock />
        <CartDrawer />
      </body>
    </html>
  )
}
