import { MetadataRoute } from "next"
import { getProducts } from "@/lib/api/products"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || "https://samppafin.github.io/WebShop"
  return [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/products/`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    ...getProducts().map((p) => ({ url: `${base}/products/${p.id}/`, lastModified: new Date(p.createdAt), changeFrequency: "weekly" as const, priority: 0.7 })),
  ]
}
