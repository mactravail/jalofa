// Règles de rémunération des commerciaux Jalofa Moov, et calcul du tableau de
// bord. Fonctions pures : mêmes données → mêmes chiffres (testées dans
// rules.test.ts). Heure de Dakar = UTC : les mois sont comptés en UTC.
//
// Les valeurs viennent de l'admin (logistic_commercial_rules, une version par
// modification). Règle « contrat » : un filleul garde la version en vigueur le
// jour de son inscription (taux, durée, prime) ; un avis, celle du jour du
// dépôt ; un palier, celle du 1er jour du mois. Changer une règle ne change
// donc jamais un gain déjà calculé.
//
// Choix de Claude, à valider :
//  - durée comptée depuis l'inscription du filleul ;
//  - gain arrondi au franc inférieur (on ne verse jamais plus que la règle) ;
//  - prime d'activation = 1re course non annulée, validée à la livraison ;
//  - palier = filleuls devenus actifs (1re course livrée) dans le mois,
//    validé le dernier jour du mois.

import type {
  BonusState,
  CommercialKind,
  CommercialSource,
  DashboardSummary,
  Earning,
  EarningKind,
  FollowUp,
  PayoutRow,
  PeriodKey,
  Referral,
  ReferralRow,
  ReferralState,
  RuleSet,
  SourceTotal,
  Transaction,
} from "./types.ts";

/** Règles d'origine des commerciaux en télétravail (première version en base). */
export const DEFAULT_RULES: RuleSet = {
  effectiveFrom: "2000-01-01T00:00:00.000Z",
  profiles: {
    vendor: { ratePercent: 2, windowMonths: 3, activationBonusFcfa: 1000 },
    courier: { ratePercent: 2, windowMonths: 3, activationBonusFcfa: 1000 },
    gp: { ratePercent: 2, windowMonths: 3, activationBonusFcfa: 1500 },
    client: { ratePercent: 1.5, windowMonths: 2, activationBonusFcfa: 0 },
  },
  reviewBonusFcfa: 100,
  tierThreshold: 20,
  tierBonusFcfa: 15000,
};

/**
 * Règles d'origine des commerciaux de terrain (document « Présentation JALOFA
 * Moov ») : 2 000 F de prime après 3 livraisons (chauffeur, vendeur) ou 1 colis
 * livré (GP), 2 % pendant 3 mois ; client 1,5 % pendant 3 mois.
 */
export const DEFAULT_FIELD_RULES: RuleSet = {
  effectiveFrom: "2000-01-01T00:00:00.000Z",
  profiles: {
    vendor: { ratePercent: 2, windowMonths: 3, activationBonusFcfa: 2000, activationCourses: 3 },
    courier: { ratePercent: 2, windowMonths: 3, activationBonusFcfa: 2000, activationCourses: 3 },
    gp: { ratePercent: 2, windowMonths: 3, activationBonusFcfa: 2000, activationCourses: 1 },
    client: { ratePercent: 1.5, windowMonths: 3, activationBonusFcfa: 0, activationCourses: 1 },
  },
  reviewBonusFcfa: 100,
  tierThreshold: 20,
  tierBonusFcfa: 15000,
};

export function defaultRules(kind: CommercialKind | undefined): RuleSet {
  return kind === "field" ? DEFAULT_FIELD_RULES : DEFAULT_RULES;
}

/** Courses livrées qui débloquent la prime d'un profil (au moins 1). */
export function activationCoursesOf(rule: { activationCourses?: number }): number {
  return Math.max(1, Math.floor(rule.activationCourses ?? 1));
}

/** « 1re course livrée » / « 3 courses livrées ». */
export function activationCondition(rule: { activationCourses?: number }): string {
  const n = activationCoursesOf(rule);
  return n === 1 ? "1re course livrée" : `${n} courses livrées`;
}

/** Un inscrit sans course est « en suivi » pendant ses 2 premières semaines. */
export const FOLLOW_UP_DAYS = 14;
/** Fin de période « bientôt » : dans 14 jours ou moins. */
export const ENDING_SOON_DAYS = 14;

/** Version des règles en vigueur à une date. */
export function ruleAt(rules: RuleSet[], iso: string): RuleSet {
  if (!rules || rules.length === 0) return DEFAULT_RULES;
  const t = Date.parse(iso);
  const sorted = [...rules].sort((a, b) => Date.parse(a.effectiveFrom) - Date.parse(b.effectiveFrom));
  let found = sorted[0];
  for (const r of sorted) if (Date.parse(r.effectiveFrom) <= t) found = r;
  return found;
}

const DAY = 86_400_000;
export const EARNING_KINDS: EarningKind[] = ["activation", "commission", "review", "tier"];

// ---------------------------------------------------------------- dates

export function addMonths(iso: string, months: number): string {
  const d = new Date(iso);
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d.getUTCDate(), lastDay));
  target.setUTCHours(d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCMilliseconds());
  return target.toISOString();
}

/** « 2026-11 » */
export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

function monthEnd(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m, 1) - 1000).toISOString(); // 23:59:59 le dernier jour
}

export interface PeriodRange {
  key: PeriodKey;
  start: number; // inclus, ms
  end: number; // exclu, ms
}

export function periodRange(key: PeriodKey, now: Date): PeriodRange {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  if (key === "ce-mois") return { key, start: Date.UTC(y, m, 1), end: Date.UTC(y, m + 1, 1) };
  if (key === "mois-dernier") return { key, start: Date.UTC(y, m - 1, 1), end: Date.UTC(y, m, 1) };
  return { key, start: -Infinity, end: Infinity };
}

function inRange(iso: string | undefined, r: PeriodRange): boolean {
  if (!iso) return false;
  const t = Date.parse(iso);
  return t >= r.start && t < r.end;
}

export function parsePeriod(raw: string | string[] | undefined): PeriodKey {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return v === "mois-dernier" || v === "tout" ? v : "ce-mois";
}

// ---------------------------------------------------------------- gains

/** Part du commercial sur une course : taux × prix, au franc inférieur. */
export function commissionFor(amountFcfa: number, ratePercent: number, jalofaPercent = 10, jalofaFcfa?: number) {
  return {
    jalofaCommissionFcfa: jalofaFcfa ?? Math.round((amountFcfa * jalofaPercent) / 100),
    commercialFcfa: Math.floor((amountFcfa * ratePercent) / 100),
  };
}

function byDate<T>(get: (x: T) => string) {
  return (a: T, b: T) => Date.parse(get(a)) - Date.parse(get(b));
}

function txByReferral(source: CommercialSource): Map<string, Transaction[]> {
  const map = new Map<string, Transaction[]>();
  for (const tx of [...source.transactions].sort(byDate((t) => t.paidAt))) {
    const list = map.get(tx.referralId) ?? [];
    list.push(tx);
    map.set(tx.referralId, list);
  }
  return map;
}

/** Date à laquelle un filleul est devenu actif (1re course livrée), ou null. */
function activeSince(txs: Transaction[]): string | null {
  const delivered = txs
    .filter((t) => t.status === "delivered" && t.deliveredAt)
    .map((t) => t.deliveredAt!)
    .sort();
  return delivered[0] ?? null;
}

/** Nombre de filleuls devenus actifs dans un mois donné (« 2026-11 »). */
export function newActivesInMonth(source: CommercialSource, key: string): number {
  let n = 0;
  for (const txs of txByReferral(source).values()) {
    const since = activeSince(txs);
    if (since && monthKey(since) === key) n++;
  }
  return n;
}

/**
 * Tous les gains du commercial, avec leur statut. Les versements passent en
 * « payé » chaque gain validé au plus tard à leur date d'arrêt.
 */
export function computeEarnings(source: CommercialSource, now: Date): Earning[] {
  const earnings: Earning[] = [];
  const names = new Map(source.referrals.map((r) => [r.id, r.name]));
  const txMap = txByReferral(source);

  for (const ref of source.referrals) {
    const rule = ruleAt(source.rules, ref.signedUpAt).profiles[ref.profile];
    const txs = txMap.get(ref.id) ?? [];
    const windowEnd = Date.parse(addMonths(ref.signedUpAt, rule.windowMonths));

    // Prime d'activation : N courses livrées (1 en télétravail ; 3 pour un
    // chauffeur ou un vendeur suivi sur le terrain). Montrée en attente dès la
    // 1re course réelle (non annulée).
    const first = txs.find((t) => t.status !== "cancelled");
    if (rule.activationBonusFcfa > 0 && first) {
      const needed = activationCoursesOf(rule);
      const delivered = txs
        .filter((t) => t.status === "delivered" && t.deliveredAt)
        .sort(byDate((t) => t.deliveredAt!));
      const done = delivered.length >= needed;
      const last = done ? delivered[needed - 1] : undefined;
      earnings.push({
        id: `act-${ref.id}`,
        kind: "activation",
        referralId: ref.id,
        label: `Prime d'activation · ${ref.name}`,
        detail: done
          ? needed === 1
            ? `1re course livrée (${last!.route})`
            : `${needed} courses livrées (la dernière : ${last!.route})`
          : needed === 1
            ? `1re course en cours (${first.route}) : validée quand le code secret est saisi`
            : `${delivered.length} course${delivered.length > 1 ? "s" : ""} livrée${delivered.length > 1 ? "s" : ""} sur ${needed} : validée à la ${needed}e`,
        occurredAt: first.paidAt,
        validatedAt: done ? last!.deliveredAt : undefined,
        amountFcfa: rule.activationBonusFcfa,
        status: done ? "validated" : "pending",
      });
    }

    // Commissions : chaque course non annulée payée pendant la période du filleul.
    for (const tx of txs) {
      if (tx.status === "cancelled" || Date.parse(tx.paidAt) >= windowEnd) continue;
      const { jalofaCommissionFcfa, commercialFcfa } = commissionFor(tx.amountFcfa, rule.ratePercent, source.jalofaPercent, tx.jalofaFcfa);
      const done = tx.status === "delivered";
      earnings.push({
        id: `com-${tx.id}`,
        kind: "commission",
        referralId: ref.id,
        label: `${tx.route}`,
        detail: done ? "Course livrée" : "Course en cours : validée à la livraison (code secret)",
        occurredAt: tx.paidAt,
        validatedAt: done ? tx.deliveredAt : undefined,
        courseAmountFcfa: tx.amountFcfa,
        jalofaCommissionFcfa,
        ratePercent: rule.ratePercent,
        amountFcfa: commercialFcfa,
        status: done ? "validated" : "pending",
      });
    }
  }

  // Déclarations vérifiées, par mois (« AAAA-MM »).
  const verifiedReports = new Map(
    (source.reports ?? []).filter((r) => r.status === "verified" && r.checkedAt).map((r) => [r.month, r]),
  );

  // Avis sur les stores (100 F par avis vérifié). Un avis vérifié APRÈS la
  // déclaration vérifiée de son mois est déjà compté dans la déclaration.
  for (const rv of source.reviews) {
    const store = rv.store === "google_play" ? "Google Play" : "App Store";
    const report = verifiedReports.get(monthKey(rv.submittedAt));
    const inReport = rv.status === "verified" && !!report && !!rv.checkedAt && Date.parse(rv.checkedAt) > Date.parse(report.checkedAt!);
    earnings.push({
      id: `rev-${rv.id}`,
      kind: "review",
      referralId: rv.referralId,
      label: `Avis ${store} · ${names.get(rv.referralId) ?? "?"}`,
      detail:
        inReport
          ? `Déjà compté dans la déclaration de ${monthLabel(report!.month)}`
          : rv.status === "verified"
          ? "Avis publié et vérifié"
          : rv.status === "rejected"
            ? `Refusé : ${rv.rejectReason ?? "preuve non valable"}`
            : "Preuve reçue, vérification en cours",
      occurredAt: rv.submittedAt,
      validatedAt: rv.status === "verified" ? rv.checkedAt : undefined,
      amountFcfa: inReport ? 0 : ruleAt(source.rules, rv.submittedAt).reviewBonusFcfa,
      status: rv.status === "verified" ? "validated" : rv.status === "rejected" ? "rejected" : "pending",
    });
  }

  // Déclarations du mois : chaque avis retenu par Jalofa rapporte le bonus
  // d'avis (règles du 1er du mois), moins les avis de ce mois déjà vérifiés un
  // par un avant la déclaration (jamais payés deux fois). Les clients déclarés
  // servent de contrôle : ils rapportent déjà par leurs courses.
  for (const r of source.reports ?? []) {
    const bonus = ruleAt(source.rules, `${r.month}-01T00:00:00.000Z`).reviewBonusFcfa;
    const label = `Avis déclarés · ${monthLabel(r.month)}`;
    if (r.status === "verified" && r.checkedAt) {
      const already = source.reviews.filter(
        (rv) => rv.status === "verified" && rv.checkedAt && monthKey(rv.submittedAt) === r.month && Date.parse(rv.checkedAt) <= Date.parse(r.checkedAt!),
      ).length;
      const retained = r.reviewsOk ?? r.reviews;
      const paid = Math.max(0, retained - already);
      earnings.push({
        id: `rep-${r.id}`,
        kind: "review",
        label,
        detail:
          already > 0
            ? `${retained} avis retenus, dont ${already} déjà payé${already > 1 ? "s" : ""} un par un : ${paid} × ${bonus} F`
            : `${retained} avis retenus × ${bonus} F`,
        occurredAt: r.submittedAt,
        validatedAt: r.checkedAt,
        amountFcfa: paid * bonus,
        status: "validated",
      });
    } else if (r.status === "submitted") {
      earnings.push({
        id: `rep-${r.id}`,
        kind: "review",
        label,
        detail: `${r.reviews} avis déclarés : vérification en cours`,
        occurredAt: r.submittedAt,
        // Estimation : les avis du mois déjà vérifiés un par un ne comptent pas.
        amountFcfa:
          Math.max(0, r.reviews - source.reviews.filter((rv) => rv.status === "verified" && monthKey(rv.submittedAt) === r.month).length) * bonus,
        status: "pending",
      });
    } else {
      earnings.push({
        id: `rep-${r.id}`,
        kind: "review",
        label,
        detail: `Refusée : ${r.rejectReason ?? "à corriger"}`,
        occurredAt: r.submittedAt,
        amountFcfa: r.reviews * bonus,
        status: "rejected",
      });
    }
  }

  // Paliers mensuels : chaque mois où le seuil est atteint.
  const months = new Set<string>();
  for (const txs of txMap.values()) {
    const since = activeSince(txs);
    if (since) months.add(monthKey(since));
  }
  const current = monthKey(now.toISOString());
  for (const key of [...months].sort()) {
    const count = newActivesInMonth(source, key);
    const tierRule = ruleAt(source.rules, `${key}-01T00:00:00.000Z`);
    if (count < tierRule.tierThreshold) continue;
    const closed = key < current;
    earnings.push({
      id: `tier-${key}`,
      kind: "tier",
      label: `Bonus de palier · ${monthLabel(key)}`,
      detail: closed
        ? `${count} nouveaux actifs (seuil ${tierRule.tierThreshold})`
        : `${count} nouveaux actifs : validé à la fin du mois`,
      occurredAt: `${key}-01T00:00:00.000Z`,
      validatedAt: closed ? monthEnd(key) : undefined,
      amountFcfa: tierRule.tierBonusFcfa,
      status: closed ? "validated" : "pending",
    });
  }

  // Versements : le plus ancien couvre d'abord.
  const payouts = [...source.payouts].sort(byDate((p) => p.settledUntil));
  for (const e of earnings) {
    if (e.status !== "validated" || !e.validatedAt) continue;
    const p = payouts.find((p) => Date.parse(e.validatedAt!) <= Date.parse(p.settledUntil));
    if (p) {
      e.status = "paid";
      e.payoutId = p.id;
    }
  }

  return earnings.sort((a, b) => Date.parse(b.validatedAt ?? b.occurredAt) - Date.parse(a.validatedAt ?? a.occurredAt));
}

export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, 1)),
  );
}

// ---------------------------------------------------------------- vues

/** Lignes de gains à montrer pour une période : validées/refusées dans la
 *  période, et toujours celles encore en attente. */
export function earningsForPeriod(earnings: Earning[], range: PeriodRange): Earning[] {
  return earnings.filter((e) =>
    e.status === "pending" ? true : inRange(e.validatedAt ?? e.occurredAt, range),
  );
}

export function payoutRows(source: CommercialSource, earnings: Earning[]): PayoutRow[] {
  return [...source.payouts]
    .sort(byDate((p) => p.paidAt))
    .reverse()
    .map((p) => {
      const lines = earnings.filter((e) => e.payoutId === p.id);
      return { ...p, amountFcfa: lines.reduce((s, e) => s + e.amountFcfa, 0), earningCount: lines.length };
    });
}

function followUpFor(ref: Referral, state: ReferralState, now: Date): FollowUp {
  if (state === "active") return null;
  const days = (now.getTime() - Date.parse(ref.signedUpAt)) / DAY;
  if (days < 7) return "week-1";
  if (days < FOLLOW_UP_DAYS) return "week-2";
  return "relaunch";
}

export function referralRows(source: CommercialSource, earnings: Earning[], now: Date): ReferralRow[] {
  const txMap = txByReferral(source);
  return source.referrals
    .map((ref): ReferralRow => {
      const rule = ruleAt(source.rules, ref.signedUpAt).profiles[ref.profile];
      const txs = (txMap.get(ref.id) ?? []).filter((t) => t.status !== "cancelled");
      const endsAt = addMonths(ref.signedUpAt, rule.windowMonths);
      const review = source.reviews.filter((r) => r.referralId === ref.id).sort(byDate((r) => r.submittedAt)).pop();
      const mine = earnings.filter((e) => e.referralId === ref.id);

      const state: ReferralState = txs.some((t) => t.status === "delivered")
        ? "active"
        : txs.length > 0 || review?.status === "submitted"
          ? "pending"
          : "registered";

      let bonus: BonusState;
      if (rule.activationBonusFcfa === 0) {
        bonus = { kind: "review", status: review?.status ?? null };
      } else {
        const act = mine.find((e) => e.kind === "activation");
        const amountFcfa = rule.activationBonusFcfa;
        const needed = activationCoursesOf(rule);
        const delivered = Math.min(needed, txs.filter((t) => t.status === "delivered").length);
        bonus = !act
          ? { kind: "locked", amountFcfa, delivered, needed }
          : act.status === "pending"
            ? { kind: "pending", amountFcfa, delivered, needed }
            : { kind: "unlocked", amountFcfa };
      }

      const com = mine.filter((e) => e.kind === "commission");
      const dates = [ref.signedUpAt, ...txs.map((t) => t.deliveredAt ?? t.paidAt), ...(review ? [review.submittedAt] : [])];
      return {
        referral: ref,
        state,
        transactionCount: txs.length,
        lastActivityAt: dates.sort().pop()!,
        bonus,
        commissionsFcfa: com.filter((e) => e.status !== "pending").reduce((s, e) => s + e.amountFcfa, 0),
        commissionsPendingFcfa: com.filter((e) => e.status === "pending").reduce((s, e) => s + e.amountFcfa, 0),
        commissionEndsAt: endsAt,
        commissionActive: Date.parse(endsAt) > now.getTime(),
        daysLeft: Math.ceil((Date.parse(endsAt) - now.getTime()) / DAY),
        coursesAfterWindow: txs.filter((t) => Date.parse(t.paidAt) >= Date.parse(endsAt)).length,
        rule,
        followUp: followUpFor(ref, state, now),
      };
    })
    .sort((a, b) => Date.parse(b.referral.signedUpAt) - Date.parse(a.referral.signedUpAt));
}

export function summarize(
  source: CommercialSource,
  earnings: Earning[],
  payouts: PayoutRow[],
  range: PeriodRange,
  now: Date,
): DashboardSummary {
  const sum = (list: Earning[]) => list.reduce((s, e) => s + e.amountFcfa, 0);
  const validatedInPeriod = earnings.filter(
    (e) => (e.status === "validated" || e.status === "paid") && inRange(e.validatedAt, range),
  );
  const pending = earnings.filter((e) => e.status === "pending");

  const bySource: SourceTotal[] = EARNING_KINDS.map((kind) => ({
    kind,
    validatedFcfa: sum(validatedInPeriod.filter((e) => e.kind === kind)),
    pendingFcfa: sum(pending.filter((e) => e.kind === kind)),
    count: validatedInPeriod.filter((e) => e.kind === kind).length,
  }));

  // Inscrits jusqu'à la fin de la période ; actifs = au moins une course livrée dans la période.
  const txMap = txByReferral(source);
  const registered = source.referrals.filter((r) => Date.parse(r.signedUpAt) < range.end);
  const active = registered.filter((r) =>
    (txMap.get(r.id) ?? []).some((t) => t.status === "delivered" && inRange(t.deliveredAt, range)),
  );

  const month = monthKey(now.toISOString());
  const monthRule = ruleAt(source.rules, `${month}-01T00:00:00.000Z`);
  return {
    validatedFcfa: sum(validatedInPeriod),
    pendingFcfa: sum(pending),
    paidFcfa: payouts.filter((p) => inRange(p.paidAt, range)).reduce((s, p) => s + p.amountFcfa, 0),
    balanceFcfa: sum(earnings.filter((e) => e.status === "validated")),
    activeCount: active.length,
    registeredCount: registered.length,
    bySource,
    tier: { month, newActives: newActivesInMonth(source, month), threshold: monthRule.tierThreshold, bonusFcfa: monthRule.tierBonusFcfa },
    rules: ruleAt(source.rules, now.toISOString()),
    jalofaPercent: source.jalofaPercent,
  };
}
