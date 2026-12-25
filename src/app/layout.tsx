import type { Metadata } from "next"
import { Familjen_Grotesk, Hanken_Grotesk } from "next/font/google"
import { ThemeProvider } from "@/components/providers/ThemeProvider"
import { Navbar } from "@/components/layout/Navbar"
import { CartDrawer } from "@/components/layout/CartDrawer"
import { Footer } from "@/components/layout/Footer"
import "./globals.css"

const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body" })
const display = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-display" })

export const metadata: Metadata = {
  title: { default: "WebShop", template: "%s | WebShop" },
  description: "Keramiikkaa, valaisimia, huonekaluja ja saunatarvikkeita. Demokauppa, jossa voi kokeilla koko ostopolun testimaksuun asti.",
}

// Asettaa tumman tilan ennen ensimmäistä piirtoa, jotta sivu ei välähdä vaaleana
const themeScript = `try{if(JSON.parse(localStorage.getItem("webshop-theme")).state.theme==="dark")document.documentElement.classList.add("dark")}catch{}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fi" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <ThemeProvider>
          <p className="bg-foreground px-4 py-2 text-center text-sm text-background dark:bg-secondary dark:text-secondary-foreground">
            Demokauppa: maksu on testimaksu, eikä mitään veloiteta tai toimiteta.
          </p>
          <Navbar />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  )
}
