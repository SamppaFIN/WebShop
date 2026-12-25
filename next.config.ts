import type { NextConfig } from "next";

const basePath = process.env.NODE_ENV === "production" ? "/WebShop" : "";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  basePath,
  // Ilman tätä siirtyminen etusivulle hakee GitHub Pagesissa olemattoman /WebShop.txt-tiedoston ja lataa koko sivun uudelleen
  trailingSlash: true,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
