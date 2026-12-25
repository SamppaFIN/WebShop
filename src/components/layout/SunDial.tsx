"use client"

import { motion } from "framer-motion"
import { FIRST_HOUR, LAST_HOUR, formatHour, lightAt } from "@/lib/light"
import { useLightStore } from "@/store/lightStore"

/** Aurinko taivaan kaarella. Vetäminen muuttaa kellonaikaa ja koko tilan valoa. */
export function SunDial() {
  const hour = useLightStore((s) => s.hour)
  const setHour = useLightStore((s) => s.setHour)
  const { position } = lightAt(hour)

  return (
    <div className="relative mx-auto h-14 w-full max-w-md">
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
        <path
          d="M0 100 Q50 -100 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="0.1 7"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="opacity-45"
        />
      </svg>
      <input
        type="range"
        min={FIRST_HOUR}
        max={LAST_HOUR}
        step={0.25}
        value={hour}
        onChange={(e) => setHour(Number(e.target.value))}
        aria-label="Tilan kellonaika"
        aria-valuetext={`Kello ${formatHour(hour)}`}
        className="peer absolute -inset-x-2 -top-4 z-10 h-24 w-[calc(100%+1rem)] cursor-grab touch-none opacity-0 active:cursor-grabbing"
      />
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ left: `${position * 100}%`, top: `${100 - 400 * position * (1 - position)}%` }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="absolute -mt-5 -ml-5 size-10 rounded-full bg-sun shadow-[0_0_40px_8px_var(--sun)] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring"
      />
      <p aria-hidden="true" className="absolute inset-x-0 bottom-0 text-center font-medium tabular-nums">
        {formatHour(hour)}
      </p>
    </div>
  )
}
