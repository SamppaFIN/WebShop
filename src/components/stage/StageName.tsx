"use client"

import { useLayoutEffect, useRef } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { getProductById } from "@/lib/api/products"
import { cn } from "@/lib/utils"
import { useStageStore } from "@/store/stageStore"

const NARROWEST = 25
const WIDEST = 151

/** Sovittaa sanan laatikkoon fontin leveysakselilla: ensin korkeus täyteen, sitten leveys */
function fit(box: HTMLElement, text: HTMLElement) {
  const measure = (size: number, stretch: number) => {
    text.style.fontSize = `${size}px`
    text.style.fontStretch = `${stretch}%`
    return text.offsetWidth
  }
  const { clientWidth: width, clientHeight: height } = box
  let size = height
  const narrow = measure(size, NARROWEST)
  if (narrow > width) size *= width / narrow
  let low = NARROWEST
  let high = WIDEST
  for (let i = 0; i < 7; i++) {
    const middle = (low + high) / 2
    if (measure(size, middle) > width) high = middle
    else low = middle
  }
  measure(size, low)
}

function FittedWord({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const text = ref.current
    const box = text?.parentElement
    if (!text || !box) return
    const update = () => fit(box, text)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(box)
    document.fonts.ready.then(update)
    return () => observer.disconnect()
  }, [children])

  return (
    <span ref={ref} className="inline-block leading-none font-extrabold tracking-[-0.03em] whitespace-nowrap">
      {children}
    </span>
  )
}

/** Esineen nimi taivaalla sen takana */
export function StageName() {
  const mode = useStageStore((s) => s.mode)
  const name = useStageStore((s) => (s.focusId ? getProductById(s.focusId)?.name : undefined))
  if (mode !== "row" && mode !== "product") return null

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-x-4 text-name select-none md:inset-x-10",
        mode === "row" ? "top-[19svh] h-[26svh] side:top-[14svh] side:h-[64svh]" : "top-[17svh] h-[20svh] side:top-[18svh] side:right-[44vw] side:h-[56svh]"
      )}
    >
      <AnimatePresence>
        {name && (
          <motion.div
            key={name}
            initial={{ opacity: 0, y: "12%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "-8%" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <FittedWord>{name}</FittedWord>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
