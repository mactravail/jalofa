// Espace commercial Jalofa Moov — types des données.
//
// Deux familles :
//  1. Les données BRUTES (`CommercialSource`) : ce que la base / l'API doit
//     fournir (commercial, filleuls, courses, avis Store, versements). C'est la
//     seule partie à remplacer pour brancher Supabase (voir ./data.ts).
//  2. Les données CALCULÉES (`Earning`, `ReferralRow`, `DashboardSummary`) :
//     produites par ./rules.ts à partir des données brutes. Aucun montant n'est
//     saisi à la main : chaque franc affiché se recalcule depuis une course,
//     un avis ou un palier.

/** Profil du filleul. */
export type ReferralProfile = "vendor" | "courier" | "gp" | "client";

/** Type de commercial : terrain (accompagne en direct) ou télétravail. Chaque
 *  type a ses propres règles de rémunération. */
export type CommercialKind = "remote" | "field";

/** Course / expédition liée à un filleul (il l'a envoyée ou portée). */
export type TransactionStatus =
  | "in_progress" // payée par le client, livraison pas encore validée (code secret)
  | "delivered" // livrée, code secret saisi : validée
  | "cancelled"; // annulée ou remboursée : ne rapporte rien

export type ReviewStatus = "submitted" | "verified" | "rejected";
export type Store = "google_play" | "app_store";
export type PayoutMethod = "wave" | "orange_money" | "virement";
export type PeriodKey = "ce-mois" | "mois-dernier" | "tout";

// ---------------------------------------------------------------- brutes

export interface Commercial {
  id: string;
  name: string;
  /** Code de parrainage : 6 caractères A-Z et 2-9, comme l'app. */
  code: string;
  city: string;
  /** Absent avant la migration 20261212000001 = télétravail. */
  kind?: CommercialKind;
}

export interface Referral {
  id: string;
  name: string;
  phone: string;
  profile: ReferralProfile;
  city: string;
  /** ISO 8601. */
  signedUpAt: string;
}

export interface Transaction {
  id: string;
  referralId: string;
  /** Trajet lisible, ex. « Keur Massar → Plateau ». */
  route: string;
  /** Prix payé par le client, en F CFA. */
  amountFcfa: number;
  /** Commission réellement prise par Jalofa sur cette course (F CFA). */
  jalofaFcfa?: number;
  status: TransactionStatus;
  paidAt: string;
  deliveredAt?: string;
}

export interface StoreReview {
  id: string;
  referralId: string;
  store: Store;
  submittedAt: string;
  status: ReviewStatus;
  /** Date de vérification (avis vérifié ou refusé). */
  checkedAt?: string;
  /** Motif d'un refus, montré au commercial. */
  rejectReason?: string;
}

/**
 * Versement au commercial. Jalofa verse le solde validé « arrêté » à une date :
 * le versement couvre tous les gains validés au plus tard à `settledUntil`.
 * Le montant n'est pas saisi : il se recalcule depuis ces gains.
 */
export interface Payout {
  id: string;
  paidAt: string;
  settledUntil: string;
  method: PayoutMethod;
  reference: string;
  /** Montant saisi par l'admin au versement (preuve ; doit égaler le calcul). */
  recordedAmountFcfa?: number;
}

/** Règles d'un profil de filleul. */
export interface ProfileRule {
  ratePercent: number;
  windowMonths: number;
  activationBonusFcfa: number;
  /** Courses livrées qu'il faut pour débloquer la prime (1 si absent). */
  activationCourses?: number;
}

/**
 * Une version des règles (réglées dans l'admin). Un filleul garde la version en
 * vigueur le jour de son inscription ; un avis, celle du jour du dépôt ; un
 * palier, celle du 1er jour du mois.
 */
export interface RuleSet {
  effectiveFrom: string;
  profiles: Record<ReferralProfile, ProfileRule>;
  reviewBonusFcfa: number;
  tierThreshold: number;
  tierBonusFcfa: number;
}

export interface CommercialSource {
  commercial: Commercial;
  /** Versions des règles, de la plus ancienne à la plus récente. */
  rules: RuleSet[];
  /** Commission actuelle de Jalofa (%), pour les textes. */
  jalofaPercent: number;
  referrals: Referral[];
  transactions: Transaction[];
  reviews: StoreReview[];
  payouts: Payout[];
  /** Déclarations du mois (avis obtenus, clients). Absent = aucune. */
  reports?: CommercialReport[];
}

// ---------------------------------------------------------------- calculées

export type EarningKind = "activation" | "commission" | "review" | "tier";
export type EarningStatus = "pending" | "validated" | "paid" | "rejected";

export interface Earning {
  id: string;
  kind: EarningKind;
  referralId?: string;
  /** Ex. « Commission · Keur Massar → Plateau ». */
  label: string;
  /** Explication courte du calcul ou du statut. */
  detail: string;
  /** Date de l'événement (paiement de la course, dépôt de l'avis…). */
  occurredAt: string;
  /** Date de validation (livraison, avis vérifié, fin du mois). */
  validatedAt?: string;
  /** Pour une commission : prix de la course, part Jalofa et taux. */
  courseAmountFcfa?: number;
  jalofaCommissionFcfa?: number;
  ratePercent?: number;
  /** Gain du commercial, en F CFA. */
  amountFcfa: number;
  status: EarningStatus;
  payoutId?: string;
}

export type ReferralState = "registered" | "pending" | "active";
export type FollowUp = "week-1" | "week-2" | "relaunch" | null;
export type BonusState =
  | { kind: "unlocked"; amountFcfa: number }
  | { kind: "pending"; amountFcfa: number; delivered: number; needed: number }
  | { kind: "locked"; amountFcfa: number; delivered: number; needed: number }
  | { kind: "review"; status: ReviewStatus | null };

export interface ReferralRow {
  referral: Referral;
  state: ReferralState;
  transactionCount: number;
  lastActivityAt: string;
  bonus: BonusState;
  /** Commissions sur courses : validées (payées comprises) et en attente. */
  commissionsFcfa: number;
  commissionsPendingFcfa: number;
  /** Fin de la période où ses courses rapportent une commission. */
  commissionEndsAt: string;
  /** La période de commission court encore. */
  commissionActive: boolean;
  /** Jours restants avant la fin (négatif : terminé depuis). */
  daysLeft: number;
  /** Courses payées après la fin : jamais comptées. */
  coursesAfterWindow: number;
  /** Règles du filleul (version du jour de son inscription). */
  rule: ProfileRule;
  followUp: FollowUp;
}

export interface SourceTotal {
  kind: EarningKind;
  validatedFcfa: number;
  pendingFcfa: number;
  count: number;
}

export interface PayoutRow extends Payout {
  amountFcfa: number;
  earningCount: number;
}

export interface DashboardSummary {
  /** Gains validés dans la période (versés ou non). */
  validatedFcfa: number;
  /** Gains en attente à ce jour (courses en cours, avis à vérifier, palier du mois). */
  pendingFcfa: number;
  /** Versé dans la période. */
  paidFcfa: number;
  /** Solde validé pas encore versé, à ce jour. */
  balanceFcfa: number;
  activeCount: number;
  registeredCount: number;
  bySource: SourceTotal[];
  tier: { month: string; newActives: number; threshold: number; bonusFcfa: number };
  /** Règles en vigueur aujourd'hui et commission de Jalofa. */
  rules: RuleSet;
  jalofaPercent: number;
}

// ---------------------------------------------------------------- déclaration

/**
 * Déclaration mensuelle du commercial (migration 20261218000001) : nombre
 * d'avis Store obtenus et de clients. Jalofa la vérifie avant de verser ; elle
 * ne change aucun montant calculé par rules.ts.
 */
export interface CommercialReport {
  id: string;
  /** « AAAA-MM ». */
  month: string;
  reviews: number;
  clients: number;
  note: string | null;
  proofCount: number;
  status: ReviewStatus;
  submittedAt: string;
  checkedAt: string | null;
  /** Chiffres retenus par Jalofa (déclaration vérifiée). */
  reviewsOk: number | null;
  clientsOk: number | null;
  rejectReason: string | null;
}
