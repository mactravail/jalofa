import "server-only";

import { isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import type { PaymentMethod } from "@/lib/logistic/labels";

/**
 * Finances Jalofa Logistic (migration 20261123000001_service_fee_and_finance.sql).
 *
 * Circuit de l'argent :
 *   client → Bictorys (PAYIN : prix + 2 % de frais de service)
 *   Bictorys → Wave professionnel de Jalofa (net, après commission PAYIN + frais opérateur)
 *   Jalofa → livreur (Wave Business / Orange Money, prix − 6 %, après livraison validée + 3 jours)
 *
 * Lectures par les fonctions `logistic_admin_*` avec la SESSION de l'admin :
 * la base vérifie elle-même `is_admin()`. Hors admin ou base non connectée,
 * tout est vide.
 */
async function sessionRpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const untyped = supabase as unknown as {
    rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
  };
  const { data, error } = await untyped.rpc(fn, args);
  if (error) {
    console.error(fn, error.message);
    return null;
  }
  return data as T;
}

export type FinanceSummary = {
  payins: number;
  payins_with_estimated_fees: number;
  client_paid: number;
  refunded: number;
  service_fees: number;
  courier_prices: number;
  commission: number;
  bictorys_fees: number;
  operator_fees: number;
  net_expected: number;
  settled: number;
  unsettled: number;
  courier_held: number;
  courier_due: number;
  courier_paid: number;
  payout_fees: number;
  platform_margin: number;
};

export const EMPTY_SUMMARY: FinanceSummary = {
  payins: 0,
  payins_with_estimated_fees: 0,
  client_paid: 0,
  refunded: 0,
  service_fees: 0,
  courier_prices: 0,
  commission: 0,
  bictorys_fees: 0,
  operator_fees: 0,
  net_expected: 0,
  settled: 0,
  unsettled: 0,
  courier_held: 0,
  courier_due: 0,
  courier_paid: 0,
  payout_fees: 0,
  platform_margin: 0,
};

export async function getFinanceSummary(from: Date | null): Promise<FinanceSummary> {
  const data = await sessionRpc<FinanceSummary>("logistic_admin_finance_summary", {
    p_from: from?.toISOString() ?? null,
    p_to: null,
  });
  return { ...EMPTY_SUMMARY, ...(data ?? {}) };
}

export type Payin = {
  id: string;
  delivery_id: string | null;
  provider: "bictorys" | "stripe";
  transaction_id: string | null;
  payment_method: PaymentMethod;
  currency: string;
  paid_at: string;
  amount_paid_fcfa: number;
  courier_price_fcfa: number;
  service_fee_fcfa: number;
  bictorys_fee_fcfa: number;
  operator_fee_fcfa: number;
  fees_estimated: boolean;
  net_expected_fcfa: number;
  refunded_fcfa: number;
  settlement_id: string | null;
  sender_name: string | null;
};

export async function listPayins(opts: { from: Date | null; unsettledOnly?: boolean; limit?: number }): Promise<Payin[]> {
  const data = await sessionRpc<Payin[]>("logistic_admin_payins", {
    p_from: opts.from?.toISOString() ?? null,
    p_to: null,
    p_unsettled_only: opts.unsettledOnly ?? false,
    p_limit: opts.limit ?? 200,
  });
  return Array.isArray(data) ? data : [];
}

export type Settlement = {
  id: string;
  received_at: string;
  amount_fcfa: number;
  wallet: string;
  reference: string;
  note: string | null;
  payins: number;
  expected_fcfa: number;
  gap_fcfa: number;
};

export async function listSettlements(): Promise<Settlement[]> {
  const data = await sessionRpc<Settlement[]>("logistic_admin_settlements", { p_limit: 100 });
  return Array.isArray(data) ? data : [];
}

export type FeeRate = {
  payment_method: PaymentMethod;
  bictorys_percent: number;
  bictorys_fixed_fcfa: number;
  operator_percent: number;
  operator_fixed_fcfa: number;
  updated_at: string;
};

export async function listFeeRates(): Promise<FeeRate[]> {
  const data = await sessionRpc<FeeRate[]>("logistic_admin_fee_rates");
  return Array.isArray(data)
    ? data.map((r) => ({
        ...r,
        bictorys_percent: Number(r.bictorys_percent),
        operator_percent: Number(r.operator_percent),
      }))
    : [];
}
