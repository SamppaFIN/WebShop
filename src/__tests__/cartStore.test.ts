import { describe, it, expect, beforeEach } from "vitest"
import { products } from "@/data/products"
import { useCartStore, totalItems } from "@/store/cartStore"

const MUG = "usva-muki"
const VASE = "maljakko-ruoko"
const cart = () => useCartStore.getState()

describe("cartStore", () => {
  beforeEach(() => useCartStore.setState({ items: [] }))

  it("addItem lisää tuotteen", () => {
    cart().addItem(MUG)
    expect(cart().items).toEqual([{ productId: MUG, quantity: 1 }])
  })

  it("addItem kahdesti kasvattaa quantityä", () => {
    cart().addItem(MUG)
    cart().addItem(MUG)
    expect(cart().items[0].quantity).toBe(2)
  })

  it("removeItem poistaa tuotteen", () => {
    cart().addItem(MUG)
    cart().removeItem(MUG)
    expect(cart().items).toHaveLength(0)
  })

  it("updateQuantity muuttaa määrän", () => {
    cart().addItem(MUG)
    cart().updateQuantity(MUG, 5)
    expect(cart().items[0].quantity).toBe(5)
  })

  it("updateQuantity 0 poistaa tuotteen", () => {
    cart().addItem(MUG)
    cart().updateQuantity(MUG, 0)
    expect(cart().items).toHaveLength(0)
  })

  it("clearCart tyhjentää", () => {
    cart().addItem(MUG)
    cart().addItem(VASE)
    cart().clearCart()
    expect(cart().items).toHaveLength(0)
  })

  it("totalItems laskee oikein", () => {
    cart().addItem(MUG, 2)
    cart().addItem(VASE, 3)
    expect(totalItems(cart().items)).toBe(5)
  })

  it("määrä ei ylitä varastosaldoa", () => {
    const candles = products.find((p) => p.id === "kynttilanjalat-messinki")!
    cart().addItem(candles.id, candles.inventoryCount + 10)
    expect(cart().items[0].quantity).toBe(candles.inventoryCount)
    cart().addItem(candles.id)
    expect(cart().items[0].quantity).toBe(candles.inventoryCount)
  })

  it("loppunutta tai tuntematonta tuotetta ei voi lisätä", () => {
    cart().addItem("sailytyskori-punos")
    cart().addItem("ei-ole-olemassa")
    expect(cart().items).toHaveLength(0)
  })

  it("vanhan sivuston tallentama kori siivotaan latauksessa", async () => {
    localStorage.setItem(
      "webshop-cart",
      JSON.stringify({
        state: { items: [{ productId: "3f0c-vanha-uuid", quantity: 2 }, { productId: MUG, quantity: 1 }] },
        version: 0,
      })
    )
    await useCartStore.persist.rehydrate()
    expect(cart().items).toEqual([{ productId: MUG, quantity: 1 }])
  })
})
