import { describe, it, expect } from "vitest"
import { validateContact } from "@/lib/checkout"
import { PaymentDeclinedError, payWithTestCard } from "@/lib/payment"
import { deliveryMethods, getCartLines, getTotals } from "@/lib/pricing"
import { createOrderId } from "@/store/orderStore"

const [locker, home] = deliveryMethods

function form(values: Record<string, string>): FormData {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

const valid = {
  email: "matti@esimerkki.fi",
  fullName: "Matti Meikäläinen",
  phone: "040 123 4567",
  addressLine1: "Esimerkkikatu 1 A 2",
  postalCode: "00100",
  city: "Helsinki",
}

describe("getTotals", () => {
  it("laskee toimituksen ja arvonlisäveron mukaan", () => {
    const lines = getCartLines([{ productId: "usva-muki", quantity: 3 }])
    expect(getTotals(lines, locker)).toEqual({ subtotal: 56.7, shipping: 4.9, total: 61.6, vat: 12.52 })
    expect(getTotals(lines, home).total).toBe(65.6)
  })

  it("toimitus on ilmainen 80 eurosta alkaen", () => {
    const lines = getCartLines([{ productId: "saunakiulu-ja-kauha", quantity: 1 }])
    expect(getTotals(lines, home)).toMatchObject({ shipping: 0, total: 89 })
  })
})

describe("validateContact", () => {
  it("hyväksyy kelvolliset tiedot ja siistii välilyönnit", () => {
    const { data, errors } = validateContact(form({ ...valid, city: " Helsinki " }))
    expect(errors).toBeNull()
    expect(data).toEqual(valid)
  })

  it("kertoo virheen jokaisesta puuttuvasta kentästä", () => {
    const { errors } = validateContact(form(Object.fromEntries(Object.keys(valid).map((k) => [k, ""]))))
    expect(Object.keys(errors ?? {}).sort()).toEqual(Object.keys(valid).sort())
  })

  it.each([
    ["postalCode", "123"],
    ["email", "matti@"],
    ["phone", "soita"],
  ])("hylkää kentän %s arvolla ”%s”", (field, value) => {
    const { errors } = validateContact(form({ ...valid, [field]: value }))
    expect(Object.keys(errors ?? {})).toEqual([field])
  })
})

describe("payWithTestCard", () => {
  it("hyväksytty kortti palauttaa maksutunnisteen", async () => {
    await expect(payWithTestCard("hyvaksytty", 0)).resolves.toMatch(/^test_/)
  })

  it("hylätty kortti heittää virheen", async () => {
    await expect(payWithTestCard("hylatty", 0)).rejects.toBeInstanceOf(PaymentDeclinedError)
  })
})

it("tilausnumerossa on päivämäärä", () => {
  expect(createOrderId(new Date("2026-12-24T10:00:00Z"))).toMatch(/^WS-261224-[0-9A-F]{4}$/)
})
