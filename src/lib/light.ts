// Tilan valo kellonajan mukaan. Sama laskenta ohjaa 3D-valoja ja sivun värejä.

export interface Light {
  /** 0 = päivä, 1 = yö */
  night: number
  /** 0–1, aamun ja illan lämpö */
  warm: number
  /** Valon suunta radiaaneina, negatiivinen = vasemmalta */
  azimuth: number
  /** Auringon korkeus, 0 = horisontissa, 1 = korkeimmillaan */
  elevation: number
}

const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x))

function smoothstep(from: number, to: number, x: number): number {
  const t = clamp((x - from) / (to - from))
  return t * t * (3 - 2 * t)
}

export function lightAt(time: number): Light {
  const hour = ((time % 24) + 24) % 24
  // Hämärä on lyhyt: neljännestunnin välein taivas ei koskaan ole keskisävyinen, jolla teksti ei erottuisi
  const night = Math.max(smoothstep(20.45, 21.45, hour), 1 - smoothstep(5.05, 6.05, hour))
  const dawn = smoothstep(5, 6.5, hour) * (1 - smoothstep(7, 10, hour))
  const dusk = smoothstep(15.5, 18.5, hour) * (1 - smoothstep(20, 22, hour))
  return {
    night,
    warm: Math.max(dawn * 0.5, dusk),
    // Jaksollinen, jotta varjot eivät hyppää keskiyöllä
    azimuth: 1.1 * Math.sin((2 * Math.PI * (hour - 16.5)) / 24),
    elevation: Math.sin(Math.PI * clamp((hour - 5) / 16)),
  }
}

/** Kävijän oma kellonaika tunteina, esim. 14.5 = 14.30 */
export function clockHour(date = new Date()): number {
  return date.getHours() + date.getMinutes() / 60
}

export function toQuarter(hour: number): number {
  return Math.round(hour * 4) / 4
}

export function formatHour(hour: number): string {
  const minutes = Math.round(hour * 60)
  return `${Math.floor(minutes / 60) % 24}.${String(minutes % 60).padStart(2, "0")}`
}
