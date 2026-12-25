# WebShop

Suomenkielinen demokauppa, jossa voi kokeilla koko ostopolun tuotehausta testimaksuun asti.
Testisivu: https://samppafin.github.io/WebShop/

## Kehitys

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # yksikkötestit
npm run build   # staattinen sivusto kansioon out/ (polku /WebShop)
```

Push `main`-haaraan julkaisee sivuston GitHub Pagesiin. Demo ei tarvitse ympäristömuuttujia.

## Miten demo toimii

GitHub Pagesissa ei ole palvelinta, joten kaikki toimii selaimessa:

| Asia | Toteutus |
| --- | --- |
| Tuotteet ja kategoriat | `src/data/products.ts`, kuvat `public/products/` |
| Haku ja suodatus | `src/lib/api/products.ts` |
| Hinnat, toimituskulut, ALV | `src/lib/pricing.ts` |
| Testimaksu | `src/lib/payment.ts`, ei kysy eikä lähetä korttitietoja |
| Ostoskori, tilaukset, demotili | `src/store/`, tallentuvat selaimen localStorageen |

`database/`, `prisma/` ja `scripts/` sekä `src/lib/supabase.ts`, `embeddings.ts` ja `api/recommendations.ts` ovat
tulevaa Supabase-taustajärjestelmää varten. Demo ei käytä niitä.

## Oikeat maksut

Oikea Stripe-maksu vaatii palvelimen (esimerkiksi Vercel tai Supabase Edge Function), joka tarkistaa hinnat, luo
Checkout-istunnon ja vahvistaa maksun webhookilla. Selaimessa laskettuun summaan ei saa luottaa.
