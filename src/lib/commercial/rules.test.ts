// Tests des règles de rémunération des commerciaux. Lancer : npm test
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MOCK_NOW, MOCK_SOURCE } from "./mock-data.ts";
import {
  DEFAULT_FIELD_RULES,
  DEFAULT_RULES,
  addMonths,
  commissionFor,
  computeEarnings,
  payoutRows,
  periodRange,
  referralRows,
  summarize,
} from "./rules.ts";

const earnings = computeEarnings(MOCK_SOURCE, MOCK_NOW);
const byId = (id: string) => earnings.find((e) => e.id === id)!;

describe("calcul d'une commission", () => {
  it("10 000 F : Jalofa 1 000 F, commercial 200 F à 2 %, 150 F à 1,5 %", () => {
    assert.deepEqual(commissionFor(10000, 2), { jalofaCommissionFcfa: 1000, commercialFcfa: 200 });
    assert.equal(commissionFor(10000, 1.5).commercialFcfa, 150);
  });
  it("arrondi au franc inférieur", () => {
    assert.equal(commissionFor(1999, 1.5).commercialFcfa, 29);
  });
  it("fin de mois gérée", () => {
    assert.equal(addMonths("2026-11-30T10:00:00.000Z", 3), "2027-02-28T10:00:00.000Z");
  });
});

describe("gains", () => {
  it("une course annulée ne rapporte rien", () => {
    assert.equal(earnings.some((e) => e.id === "com-t012"), false);
  });
  it("course en cours = commission en attente", () => {
    assert.equal(byId("com-t022").status, "pending");
    assert.equal(byId("com-t022").amountFcfa, 960); // 48 000 × 2 %
  });
  it("prime d'activation en attente tant que la 1re course n'est pas livrée", () => {
    assert.equal(byId("act-r05").status, "pending");
    assert.equal(byId("act-r03").amountFcfa, 1500); // GP
  });
  it("après la période du filleul, plus de commission", () => {
    assert.equal(earnings.some((e) => e.id === "com-t071"), false);
  });
  it("un client ne donne pas de prime d'activation ; avis refusé = refusé", () => {
    assert.equal(earnings.some((e) => e.id === "act-r04"), false);
    assert.equal(byId("rev-v03").status, "rejected");
  });
  it("palier de novembre atteint, payé par le versement du 4 décembre", () => {
    assert.equal(byId("tier-2026-11").status, "paid");
    assert.equal(byId("tier-2026-11").payoutId, "p02");
  });
  it("gain de décembre validé mais pas encore versé", () => {
    assert.equal(byId("com-t004").status, "validated");
  });
});

describe("tableau de bord", () => {
  const payouts = payoutRows(MOCK_SOURCE, earnings);
  it("le montant d'un versement = somme de ses gains", () => {
    for (const p of payouts) {
      const sum = earnings.filter((e) => e.payoutId === p.id).reduce((s, e) => s + e.amountFcfa, 0);
      assert.equal(p.amountFcfa, sum);
    }
  });
  it("tout l'historique : validé = versé + solde", () => {
    const s = summarize(MOCK_SOURCE, earnings, payouts, periodRange("tout", MOCK_NOW), MOCK_NOW);
    assert.equal(s.validatedFcfa, s.paidFcfa + s.balanceFcfa);
  });
  it("suivi des inscrits", () => {
    const rows = referralRows(MOCK_SOURCE, earnings, MOCK_NOW);
    const f = (id: string) => rows.find((r) => r.referral.id === id)!;
    assert.equal(f("r06").followUp, "week-1");
    assert.equal(f("r07").followUp, "week-2");
    assert.equal(f("r09").followUp, "relaunch");
    assert.equal(f("r01").followUp, null);
    assert.equal(f("r08").state, "pending");
  });
});

describe("règles réglables dans l'admin", () => {
  // Le 1er décembre 2026, l'admin passe les clients à 3 % pendant 4 mois.
  const changed = {
    ...DEFAULT_RULES,
    effectiveFrom: "2026-12-01T00:00:00.000Z",
    profiles: { ...DEFAULT_RULES.profiles, client: { ratePercent: 3, windowMonths: 4, activationBonusFcfa: 0 } },
  };
  const source = { ...MOCK_SOURCE, rules: [DEFAULT_RULES, changed] };
  const e2 = computeEarnings(source, MOCK_NOW);
  const rows = referralRows(source, e2, MOCK_NOW);
  const row = (id: string) => rows.find((r) => r.referral.id === id)!;

  it("un filleul inscrit avant le changement garde ses règles (1,5 %, 2 mois)", () => {
    const e = e2.find((x) => x.id === "com-t031")!; // Awa Sarr, inscrite le 02/11
    assert.equal(e.ratePercent, 1.5);
    assert.equal(row("r04").rule.windowMonths, 2);
  });
  it("un filleul inscrit après le changement a les nouvelles règles (3 %, 4 mois)", () => {
    assert.equal(row("r08").rule.ratePercent, 3); // Mame Diarra Ba, inscrite le 05/12
    assert.equal(row("r08").commissionEndsAt.slice(0, 10), "2027-04-05");
  });
  it("une course payée après la fin de la période est signalée et jamais comptée", () => {
    assert.equal(row("r12").coursesAfterWindow, 1); // Serigne Diop, période finie le 01/11
    assert.ok(row("r12").daysLeft < 0);
    assert.equal(e2.some((x) => x.id === "com-t071"), false);
  });
});

describe("commercial de terrain", () => {
  // Mêmes filleuls, mais suivis par un commercial de terrain.
  const source = { ...MOCK_SOURCE, commercial: { ...MOCK_SOURCE.commercial, kind: "field" as const }, rules: [DEFAULT_FIELD_RULES] };
  const e3 = computeEarnings(source, MOCK_NOW);
  const rows = referralRows(source, e3, MOCK_NOW);
  const act = (id: string) => e3.find((x) => x.id === `act-${id}`)!;

  it("vendeur : 2 000 F validés à la 3e livraison, pas à la 1re", () => {
    const e = act("r01"); // Sokhna Couture : livrées le 06/10, le 21/10, le 15/11
    assert.equal(e.amountFcfa, 2000);
    assert.equal(e.validatedAt, "2026-11-15T11:00:00.000Z");
  });
  it("une course annulée ne compte pas parmi les 3", () => {
    const e = act("r02"); // Moussa : livrée, livrée, annulée, livrée le 02/12
    assert.equal(e.validatedAt, "2026-12-02T11:00:00.000Z");
  });
  it("moins de 3 livraisons : prime en attente, avec la progression", () => {
    const pending = rows.find((r) => r.bonus.kind === "pending" && r.referral.profile !== "gp");
    assert.ok(pending, "un filleul vendeur ou livreur avec moins de 3 courses livrées");
    if (pending.bonus.kind === "pending") {
      assert.equal(pending.bonus.needed, 3);
      assert.ok(pending.bonus.delivered < 3);
    }
  });
  it("GP : 2 000 F dès le 1er colis livré", () => {
    const gp = e3.filter((x) => x.kind === "activation" && rows.find((r) => r.referral.id === x.referralId)?.referral.profile === "gp" && x.status !== "pending");
    assert.ok(gp.length > 0);
    assert.ok(gp.every((x) => x.amountFcfa === 2000));
  });
  it("client : 1,5 % pendant 3 mois (télétravail : 2 mois)", () => {
    const r04 = rows.find((r) => r.referral.id === "r04")!;
    assert.equal(r04.rule.windowMonths, 3);
    assert.equal(r04.commissionEndsAt.slice(0, 10), "2027-02-02");
  });
});

describe("déclaration du mois (avis obtenus)", () => {
  const base = {
    ...MOCK_SOURCE,
    referrals: MOCK_SOURCE.referrals.slice(0, 2),
    transactions: [],
    payouts: [],
    reviews: [
      // Vérifié avant la déclaration : déjà payé un par un.
      { id: "a", referralId: MOCK_SOURCE.referrals[0].id, store: "google_play" as const, submittedAt: "2026-11-05T10:00:00.000Z", status: "verified" as const, checkedAt: "2026-11-06T10:00:00.000Z" },
      // Vérifié après la déclaration : compté dedans, ne rapporte plus rien.
      { id: "b", referralId: MOCK_SOURCE.referrals[1].id, store: "app_store" as const, submittedAt: "2026-11-20T10:00:00.000Z", status: "verified" as const, checkedAt: "2026-12-05T10:00:00.000Z" },
    ],
  };
  const report = {
    id: "r1", month: "2026-11", reviews: 10, clients: 4, note: null, proofCount: 0,
    submittedAt: "2026-11-30T10:00:00.000Z", reviewsOk: null, clientsOk: null, rejectReason: null,
  };
  const now = new Date("2026-12-09T12:00:00.000Z");
  const total = (src: typeof base & { reports?: unknown[] }) =>
    computeEarnings(src as never, now).filter((e) => e.kind === "review" && e.status === "validated").reduce((s, e) => s + e.amountFcfa, 0);

  it("vérifiée : avis retenus × 100 F, moins ceux déjà payés un par un", () => {
    const src = { ...base, reports: [{ ...report, status: "verified" as const, checkedAt: "2026-12-02T10:00:00.000Z", reviewsOk: 8, clientsOk: 4 }] };
    const e = computeEarnings(src, now);
    assert.equal(e.find((x) => x.id === "rep-r1")!.amountFcfa, 700); // (8 − 1) × 100
    assert.equal(e.find((x) => x.id === "rev-b")!.amountFcfa, 0);
    assert.equal(total(src), 800); // 100 (avis a) + 700 : 8 avis payés en tout
  });
  it("à vérifier : en attente, rien de validé ; refusée : rien", () => {
    const sub = computeEarnings({ ...base, reports: [{ ...report, status: "submitted" as const, checkedAt: null }] }, now);
    assert.equal(sub.find((x) => x.id === "rep-r1")!.status, "pending");
    const rej = computeEarnings({ ...base, reports: [{ ...report, status: "rejected" as const, checkedAt: "2026-12-02T10:00:00.000Z", rejectReason: "x" }] }, now);
    assert.equal(rej.find((x) => x.id === "rep-r1")!.status, "rejected");
    assert.equal(total({ ...base, reports: [] }), 200); // sans déclaration : 2 avis un par un
  });
  it("retenu moins que déjà payé : 0, jamais négatif", () => {
    const src = { ...base, reports: [{ ...report, status: "verified" as const, checkedAt: "2026-12-02T10:00:00.000Z", reviewsOk: 0, clientsOk: 0 }] };
    assert.equal(computeEarnings(src, now).find((x) => x.id === "rep-r1")!.amountFcfa, 0);
  });
});
