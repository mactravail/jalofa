import "server-only";

import { logisticAdminDb as db, logisticRows as rows } from "@/lib/logistic/data";
import type { PickupCapacity, PickupDay, PickupPlace } from "@/lib/logistic/pickup-points";

/** Inscriptions « point de récupération » (15/12/2026). Admin seulement (garde de data.ts). */
export type PickupPointStatus = "new" | "approved" | "rejected";

export type PickupPointRow = {
  id: string;
  created_at: string;
  place_type: PickupPlace;
  place_name: string | null;
  full_name: string;
  phone: string;
  email: string;
  country_code: string;
  city: string;
  address: string;
  capacity: PickupCapacity;
  days: PickupDay[];
  opens_at: string;
  closes_at: string;
  message: string | null;
  lang: string;
  email_sent: boolean;
  status: PickupPointStatus;
};

export async function listPickupPointRequests(): Promise<PickupPointRow[]> {
  const c = await db();
  if (!c) return [];
  return rows<PickupPointRow>(
    c
      .from("logistic_pickup_point_requests")
      .select(
        "id, created_at, place_type, place_name, full_name, phone, email, country_code, city, address, capacity, days, opens_at, closes_at, message, lang, email_sent, status",
      )
      .order("created_at", { ascending: false })
      .limit(500),
  );
}
