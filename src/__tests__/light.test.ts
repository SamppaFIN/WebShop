import { describe, it, expect } from "vitest"
import { clockHour, formatHour, lightAt, toQuarter } from "@/lib/light"

describe("tilan valo", () => {
  it("keskipäivällä on päivä, myöhään illalla ja pikkutunneilla yö", () => {
    expect(lightAt(13)).toMatchObject({ night: 0, warm: 0 })
    for (const hour of [23, 0, 2, 4.5]) expect(lightAt(hour).night).toBe(1)
  })

  it("ilta on lämmin ennen pimeää", () => {
    const evening = lightAt(19)
    expect(evening.warm).toBeGreaterThan(0.8)
    expect(evening.night).toBe(0)
  })

  it("valo ei hyppää keskiyöllä", () => {
    const before = lightAt(23.99)
    const after = lightAt(0.01)
    expect(after.night).toBe(before.night)
    expect(after.azimuth).toBeCloseTo(before.azimuth, 1)
    expect(lightAt(-1)).toEqual(lightAt(23))
    expect(lightAt(25)).toEqual(lightAt(1))
  })

  it("aurinko paistaa aamulla vasemmalta ja illalla oikealta", () => {
    expect(lightAt(9).azimuth).toBeLessThan(0)
    expect(lightAt(19).azimuth).toBeGreaterThan(0)
  })

  it("kellonaika on oikea myös yöllä ja minuutilleen", () => {
    expect(formatHour(clockHour(new Date(2030, 0, 1, 4, 33)))).toBe("4.33")
    expect(formatHour(clockHour(new Date(2030, 0, 1, 14, 7)))).toBe("14.07")
    expect(formatHour(clockHour(new Date(2030, 0, 1, 23, 59)))).toBe("23.59")
    expect(formatHour(24)).toBe("0.00")
  })

  it("sivun värit vaihtuvat neljännestunnin välein", () => {
    expect(toQuarter(20.7)).toBe(20.75)
    expect(toQuarter(23.95)).toBe(24)
  })
})
