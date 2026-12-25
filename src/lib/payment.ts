// Testimaksu. Sivusto on staattinen, joten oikeaa maksupalvelua ei kutsuta eikä korttitietoja kysytä.
// Oikea maksu vaatii palvelimen, joka laskee summan ja luo maksun (esim. Stripe Checkout).

export interface TestCard {
  id: string
  number: string
  description: string
  approved: boolean
}

export const testCards: TestCard[] = [
  { id: "hyvaksytty", number: "4242 4242 4242 4242", description: "Maksu hyväksytään", approved: true },
  { id: "hylatty", number: "4000 0000 0000 0002", description: "Pankki hylkää maksun", approved: false },
]

export class PaymentDeclinedError extends Error {}

export async function payWithTestCard(cardId: string, delayMs = 1200): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, delayMs))
  const card = testCards.find((c) => c.id === cardId)
  if (!card?.approved) throw new PaymentDeclinedError("Pankki hylkäsi maksun.")
  return `test_${crypto.randomUUID()}`
}
