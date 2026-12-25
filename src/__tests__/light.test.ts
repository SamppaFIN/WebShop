import { describe, it, expect } from "vitest"
import { FIRST_HOUR, LAST_HOUR, formatHour, lightAt, localHour } from "@/lib/light"

describe("tilan valo", () => {
  it("keskipäivällä on päivä ja myöhään illalla yö", () => {
    expect(lightAt(13)).toMatchObject({ night: 0, warm: 0 })
    expect(lightAt(23).night).toBe(1)
  })

  it("ilta on lämmin ennen pimeää", () => {
    const evening = lightAt(19)
    expect(evening.warm).toBeGreaterThan(0.8)
    expect(evening.night).toBe(0)
  })

  it("aurinko kulkee kaaren alusta loppuun", () => {
    expect(lightAt(FIRST_HOUR).position).toBe(0)
    expect(lightAt(LAST_HOUR).position).toBe(1)
  })

  it("pikkutunnit näytetään keskiyönä", () => {
    expect(localHour(new Date(2030, 0, 1, 2, 30))).toBe(LAST_HOUR)
    expect(localHour(new Date(2030, 0, 1, 14, 30))).toBe(14.5)
  })

  it("kellonaika näytetään neljännestunnin tarkkuudella", () => {
    expect(formatHour(13)).toBe("13.00")
    expect(formatHour(18.25)).toBe("18.15")
    expect(formatHour(24)).toBe("0.00")
  })
})
