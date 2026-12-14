import type { MetadataRoute } from "next";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://jalofa.com").replace(/\/+$/, "");

// Google peut tout lire sauf les espaces privés (compte, pros, admin, paiement).
// Les filtres, tris et pages de /afrique (« ?prix=…&tri=…&page=… ») créent des
// milliers d'adresses : les robots ne les suivent pas (requêtes Vercel).
// Les robots d'IA qui aspirent le site sans y amener de clients sont refusés.
const PRIVATE = [
  "/api/",
  "/auth/",
  "/admin",
  "/compte",
  "/tailleur/espace",
  "/vendeur/espace",
  "/caisse",
  "/panier",
  "/paiement",
  "/commande/",
];

const FILTERED = ["/afrique?", "/it/afrique?", "/europe?", "/it/europe?"];

const AI_CRAWLERS = [
  "meta-externalagent",
  "GPTBot",
  "ClaudeBot",
  "CCBot",
  "Bytespider",
  "Amazonbot",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: AI_CRAWLERS, disallow: "/" },
      {
        userAgent: "*",
        allow: "/",
        disallow: [...PRIVATE, ...FILTERED],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
