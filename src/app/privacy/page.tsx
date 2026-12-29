import type { Metadata } from "next"
import { InfoPage } from "@/components/layout/InfoPage"

export const metadata: Metadata = { title: "Tietosuoja" }

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Tietosuoja"
      sections={[
        {
          title: "Mitä tallennetaan",
          body: "Ostoskori, testitilaukset, vaalea tai tumma tila ja halutessasi yhteystietosi. Ne ovat vain oman selaimesi muistissa, eikä kauppa lähetä niitä mihinkään.",
        },
        {
          title: "Kysymykset ja tarkempi haku",
          body: "Kysymyksiisi vastataan selaimessasi, eikä niitä lähetetä mihinkään. Jos lataat tarkemman haun, malli haetaan Hugging Face -palvelusta, joka näkee silloin IP-osoitteesi. Malli jää selaimesi muistiin.",
        },
        {
          title: "Tietojen poistaminen",
          body: "Kirjaudu ulos poistaaksesi yhteystietosi. Kaikki muutkin tiedot poistuvat, kun tyhjennät tämän sivuston tiedot selaimen asetuksista.",
        },
        {
          title: "Evästeet ja seuranta",
          body: "Kauppa ei käytä evästeitä eikä kävijäseurantaa. Sivuston palvelin on GitHub Pages, ja GitHub kerää kävijöiden IP-osoitteita tietoturvaa varten.",
        },
      ]}
    />
  )
}
