"use client"

import { useEffect } from "react"
import { useStageStore, type StageMode } from "@/store/stageStore"

/** Kertoo tilalle, mitä sivulla on esillä */
export function StageScene({ mode, ids = [] }: { mode: StageMode; ids?: string[] }) {
  const key = ids.join()

  useEffect(() => {
    const shown = key ? key.split(",") : []
    useStageStore.getState().show({ mode, ids: shown, focusId: shown[0] ?? null })
  }, [mode, key])

  return null
}
