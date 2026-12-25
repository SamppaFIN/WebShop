import type { Metadata } from "next"
import { InfoPage } from "@/components/layout/InfoPage"

export const metadata: Metadata = { title: "Yhteystiedot" }

export default function ContactPage() {
  return (
    <InfoPage
      title="Yhteystiedot"
      sections={[
        {
          title: "Palaute ja virheet",
          body: (
            <>
              Demokaupalla ei ole asiakaspalvelua. Jos jokin ei toimi,{" "}
              <a href="https://github.com/SamppaFIN/WebShop/issues" className="text-primary underline underline-offset-4 hover:no-underline">
                kirjoita siitä GitHubiin
              </a>
              .
            </>
          ),
        },
      ]}
    />
  )
}
