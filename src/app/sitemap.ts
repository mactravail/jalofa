import type { MetadataRoute } from "next";

import { getFabrics, getModels, getTailors } from "@/lib/data";
import { modelHref } from "@/lib/model-href";
import { PICKUP_POINTS_OPEN } from "@/lib/logistic/pickup-points";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://jalofa.com").replace(/\/+$/, "");

const STATIC_PAGES: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/boutiques", priority: 0.9 },
  { path: "/afrique", priority: 0.9 },
  { path: "/europe", priority: 0.9 },
  // /homme et /femme n'existent pas (404) : les collections vivent sur /modeles.
  { path: "/modeles?category=homme", priority: 0.9 },
  { path: "/modeles?category=femme", priority: 0.9 },
  { path: "/modeles", priority: 0.9 },
  { path: "/tissus", priority: 0.8 },
  { path: "/tailleurs", priority: 0.8 },
  { path: "/inspiration", priority: 0.6 },
  { path: "/faq", priority: 0.5 },
  { path: "/moov", priority: 0.8 },
  { path: "/moov/aide", priority: 0.6 },
  ...(PICKUP_POINTS_OPEN ? [{ path: "/moov/point-de-recuperation", priority: 0.6 }] : []),
  { path: "/moov/faq", priority: 0.4 },
  { path: "/moov/conditions", priority: 0.2 },
  { path: "/moov/termes-livreur", priority: 0.2 },
  { path: "/moov/confidentialite", priority: 0.2 },
  { path: "/moov/objets-interdits", priority: 0.2 },
  { path: "/moov/supprimer-mon-compte", priority: 0.2 },
  { path: "/conditions", priority: 0.2 },
  { path: "/confidentialite", priority: 0.2 },
  { path: "/mentions-legales", priority: 0.2 },
];

async function safe<T>(load: () => Promise<T[]>): Promise<T[]> {
  try {
    return await load();
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [models, tailors, fabrics] = await Promise.all([
    safe(() => getModels()),
    safe(() => getTailors()),
    safe(() => getFabrics()),
  ]);

  const entries: MetadataRoute.Sitemap = STATIC_PAGES.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`.replace(/&/g, "&amp;"),
    lastModified: now,
    changeFrequency: "weekly",
    priority,
  }));

  const seen = new Set(entries.map((e) => e.url));
  const add = (path: string, priority: number) => {
    const url = `${SITE_URL}${path}`.replace(/&/g, "&amp;");
    if (seen.has(url)) return;
    seen.add(url);
    entries.push({ url, lastModified: now, changeFrequency: "weekly", priority });
  };

  for (const m of models) add(modelHref(m), 0.7);
  for (const t of tailors) add(`/tailleurs/${t.id}`, 0.6);
  for (const f of fabrics) add(`/tissus/${f.id}`, 0.5);

  return entries;
}
