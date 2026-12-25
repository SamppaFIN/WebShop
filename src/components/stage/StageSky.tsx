"use client"

import { useEffect } from "react"
import { getProductById } from "@/lib/api/products"
import { lightAt, toQuarter } from "@/lib/light"
import { useLightStore } from "@/store/lightStore"
import { useStageStore } from "@/store/stageStore"

const CLOCK_INTERVAL = 10_000

/** Välittää kellonajan ja esineen värin tyyleille (globals.css) */
export function StageSky() {
  const hour = useLightStore((s) => s.hour)
  const aura = useStageStore((s) => (s.focusId ? getProductById(s.focusId)?.aura : undefined))

  useEffect(() => {
    const update = () => {
      const { live, followClock } = useLightStore.getState()
      if (live) followClock()
    }
    const timer = window.setInterval(update, CLOCK_INTERVAL)
    // Taustalla ollut välilehti saa oikean ajan heti, kun siihen palataan
    document.addEventListener("visibilitychange", update)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", update)
    }
  }, [])

  useEffect(() => {
    const { night, warm } = lightAt(toQuarter(hour))
    const root = document.documentElement
    root.style.setProperty("--night", night.toFixed(3))
    root.style.setProperty("--warm", warm.toFixed(3))
    root.classList.toggle("dark", night > 0.5)
  }, [hour])

  useEffect(() => {
    if (aura) document.documentElement.style.setProperty("--aura", aura)
  }, [aura])

  return <div aria-hidden="true" className="sky fixed inset-0 -z-10" />
}
