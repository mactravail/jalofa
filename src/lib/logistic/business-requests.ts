import "server-only";

import { logisticAdminDb as db, logisticRows as rows } from "@/lib/logistic/data";

/**
 * Demandes des professionnels (jalofa.com/moov/entreprises, 14/12/2026).
 * Lecture avec la clé de service, seulement si l'appelant est admin (garde de data.ts).
 */
export type BusinessRequestRow = {
  id: string;
  created_at: string;
  kind: "company" | "shop" | "ecommerce" | "moving" | "other";
  full_name: string;
  company: string | null;
  email: string;
  phone: string | null;
  city: string | null;
  volume: "lt10" | "10to50" | "50to200" | "gt200" | "once" | null;
  services: string[];
  message: string;
  lang: string;
  email_sent: boolean;
  status: "new" | "done";
};

export async function listBusinessRequests(): Promise<BusinessRequestRow[]> {
  const c = await db();
  if (!c) return [];
  return rows<BusinessRequestRow>(
    c
      .from("logistic_business_requests")
      .select("id, created_at, kind, full_name, company, email, phone, city, volume, services, message, lang, email_sent, status")
      .order("created_at", { ascending: false })
      .limit(300),
  );
}
