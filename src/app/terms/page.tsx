import type { Metadata } from "next"
import { InfoPage } from "@/components/layout/InfoPage"
import { FREE_SHIPPING_LIMIT, deliveryMethods } from "@/lib/pricing"
import { formatPrice } from "@/lib/utils"

export const metadata: Metadata = { title: "Toimitus ja palautus" }

export default function TermsPage() {
  return (
    <InfoPage
      title="Toimitus ja palautus"
      sections={[
        {
          title: "Tämä on demokauppa",
          body: "Tuotteet, hinnat ja varastosaldot ovat kuvitteellisia. Tilauksen tekeminen ei synnytä kauppaa, eikä mitään veloiteta, toimiteta tai voi palauttaa.",
        },
        {
          title: "Toimitustavat kassalla",
          body: `${deliveryMethods.map((m) => `${m.name} ${formatPrice(m.price)}`).join(", ")}. Vähintään ${FREE_SHIPPING_LIMIT} euron tilauksissa toimitus on ilmainen. Hinnat näyttävät, miten kassa laskee toimituskulut.`,
        },
        {
          title: "Maksaminen",
          body: "Kassalla valitaan jompikumpi kahdesta testikortista: toinen hyväksytään, toinen hylätään. Oikean kortin tietoja ei kysytä missään vaiheessa.",
        },
      ]}
    />
  )
}
