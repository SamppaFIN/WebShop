"use client"

import { useEffect } from "react"
import { getProductById } from "@/lib/api/products"
import { lightAt, localHour } from "@/lib/light"
import { useLightStore } from "@/store/lightStore"
import { useStageStore } from "@/store/stageStore"

/** Välittää kellonajan ja esineen värin tyyleille (globals.css) */
export function StageSky() {
  const hour = useLightStore((s) => s.hour)
  const setHour = useLightStore((s) => s.setHour)
  const aura = useStageStore((s) => (s.focusId ? getProductById(s.focusId)?.aura : undefined))

  useEffect(() => setHour(localHour()), [setHour])

  useEffect(() => {
    const { night, warm } = lightAt(hour)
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
