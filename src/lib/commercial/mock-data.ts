// Données FICTIVES de l'espace commercial (démonstration). Noms, numéros et
// montants inventés. À remplacer par la base : voir ./data.ts.
// Les numéros de téléphone sont volontairement en « 000 » (aucun vrai numéro).

import { DEFAULT_RULES } from "./rules.ts";
import type { CommercialReport, CommercialSource, Referral, StoreReview, Transaction } from "./types.ts";

/** « Aujourd'hui » des données fictives : fixe, pour des chiffres stables. */
export const MOCK_NOW = new Date("2026-12-09T12:00:00.000Z");

const at = (day: string, hour = 10) => `${day}T${String(hour).padStart(2, "0")}:00:00.000Z`;

const referrals: Referral[] = [
  { id: "r01", name: "Sokhna Couture", phone: "+221 77 000 01 01", profile: "vendor", city: "Plateau", signedUpAt: at("2026-10-03") },
  { id: "r02", name: "Moussa Ndiaye", phone: "+221 77 000 01 02", profile: "courier", city: "Keur Massar", signedUpAt: at("2026-10-10") },
  { id: "r03", name: "Ibrahima Fall", phone: "+33 6 00 00 01 03", profile: "gp", city: "Paris", signedUpAt: at("2026-10-20") },
  { id: "r04", name: "Awa Sarr", phone: "+221 77 000 01 04", profile: "client", city: "Thiès", signedUpAt: at("2026-11-02") },
  { id: "r05", name: "Cheikh Mbaye", phone: "+221 78 000 01 05", profile: "courier", city: "Thiès", signedUpAt: at("2026-11-15") },
  { id: "r06", name: "Kiné Cosmétiques", phone: "+221 76 000 01 06", profile: "vendor", city: "Parcelles Assainies", signedUpAt: at("2026-12-04") },
  { id: "r07", name: "Ousmane Sow", phone: "+39 300 000 0107", profile: "gp", city: "Milan", signedUpAt: at("2026-11-28") },
  { id: "r08", name: "Mame Diarra Ba", phone: "+221 77 000 01 08", profile: "client", city: "Guédiawaye", signedUpAt: at("2026-12-05") },
  { id: "r09", name: "Pape Gueye", phone: "+221 70 000 01 09", profile: "courier", city: "Pikine", signedUpAt: at("2026-11-10") },
  { id: "r10", name: "Restaurant Chez Adja", phone: "+221 77 000 01 10", profile: "vendor", city: "Yoff", signedUpAt: at("2026-11-05") },
  { id: "r11", name: "Ndeye Fatou Thiam", phone: "+221 77 000 01 11", profile: "client", city: "Rufisque", signedUpAt: at("2026-10-12") },
  { id: "r12", name: "Serigne Diop", phone: "+221 77 000 01 12", profile: "gp", city: "Dakar", signedUpAt: at("2026-08-01") },
  { id: "r13", name: "Khady Seck", phone: "+221 78 000 01 13", profile: "client", city: "Mbour", signedUpAt: at("2026-12-07") },
];

const transactions: Transaction[] = [
  // Sokhna Couture (vendeur) : expéditions de tenues.
  { id: "t001", referralId: "r01", route: "Plateau → Keur Massar", amountFcfa: 2500, status: "delivered", paidAt: at("2026-10-06"), deliveredAt: at("2026-10-06", 15) },
  { id: "t002", referralId: "r01", route: "Médina → Almadies", amountFcfa: 3000, status: "delivered", paidAt: at("2026-10-21"), deliveredAt: at("2026-10-21", 16) },
  { id: "t003", referralId: "r01", route: "Plateau → Thiès", amountFcfa: 5000, status: "delivered", paidAt: at("2026-11-14"), deliveredAt: at("2026-11-15", 11) },
  { id: "t004", referralId: "r01", route: "Plateau → Mermoz", amountFcfa: 2000, status: "delivered", paidAt: at("2026-12-03"), deliveredAt: at("2026-12-03", 14) },
  { id: "t005", referralId: "r01", route: "Plateau → Paris", amountFcfa: 32000, status: "in_progress", paidAt: at("2026-12-08") },
  // Moussa Ndiaye (tiak-tiak).
  { id: "t010", referralId: "r02", route: "Keur Massar → Plateau", amountFcfa: 2000, status: "delivered", paidAt: at("2026-10-14"), deliveredAt: at("2026-10-14", 12) },
  { id: "t011", referralId: "r02", route: "Keur Massar → Liberté 6", amountFcfa: 1500, status: "delivered", paidAt: at("2026-11-03"), deliveredAt: at("2026-11-03", 13) },
  { id: "t012", referralId: "r02", route: "Pikine → Sacré-Cœur", amountFcfa: 1800, status: "cancelled", paidAt: at("2026-11-20") },
  { id: "t013", referralId: "r02", route: "Keur Massar → Plateau", amountFcfa: 2000, status: "delivered", paidAt: at("2026-12-02"), deliveredAt: at("2026-12-02", 11) },
  { id: "t014", referralId: "r02", route: "Mbao → Point E", amountFcfa: 2500, status: "delivered", paidAt: at("2026-12-07"), deliveredAt: at("2026-12-07", 17) },
  // Ibrahima Fall (GP Paris).
  { id: "t020", referralId: "r03", route: "Paris → Dakar · 5 kg", amountFcfa: 30000, status: "delivered", paidAt: at("2026-10-24"), deliveredAt: at("2026-10-29", 18) },
  { id: "t021", referralId: "r03", route: "Paris → Dakar · 3 kg", amountFcfa: 18000, status: "delivered", paidAt: at("2026-11-18"), deliveredAt: at("2026-11-22", 19) },
  { id: "t022", referralId: "r03", route: "Paris → Dakar · 8 kg", amountFcfa: 48000, status: "in_progress", paidAt: at("2026-12-06") },
  // Awa Sarr (cliente).
  { id: "t030", referralId: "r04", route: "Dakar → Thiès", amountFcfa: 3500, status: "delivered", paidAt: at("2026-11-08"), deliveredAt: at("2026-11-08", 17) },
  { id: "t031", referralId: "r04", route: "Thiès → Mbour", amountFcfa: 3000, status: "delivered", paidAt: at("2026-12-05"), deliveredAt: at("2026-12-05", 15) },
  // Cheikh Mbaye (chauffeur) : 1re course en cours.
  { id: "t040", referralId: "r05", route: "Thiès → Mbour", amountFcfa: 4000, status: "in_progress", paidAt: at("2026-12-09", 9) },
  // Restaurant Chez Adja.
  { id: "t050", referralId: "r10", route: "Yoff → Ngor", amountFcfa: 1500, status: "delivered", paidAt: at("2026-11-12"), deliveredAt: at("2026-11-12", 13) },
  { id: "t051", referralId: "r10", route: "Yoff → Almadies", amountFcfa: 2000, status: "cancelled", paidAt: at("2026-11-26") },
  { id: "t052", referralId: "r10", route: "Yoff → Ouakam", amountFcfa: 1500, status: "delivered", paidAt: at("2026-12-04"), deliveredAt: at("2026-12-04", 13) },
  // Ndeye Fatou Thiam (cliente) : sa période de 2 mois finit le 12/12.
  { id: "t060", referralId: "r11", route: "Rufisque → Plateau", amountFcfa: 3000, status: "delivered", paidAt: at("2026-10-15"), deliveredAt: at("2026-10-15", 16) },
  { id: "t061", referralId: "r11", route: "Rufisque → Grand Yoff", amountFcfa: 2500, status: "delivered", paidAt: at("2026-12-01"), deliveredAt: at("2026-12-01", 15) },
  // Serigne Diop (GP) : inscrit le 01/08, période terminée le 01/11 → plus de commission.
  { id: "t070", referralId: "r12", route: "Dakar → Paris · 4 kg", amountFcfa: 26000, status: "delivered", paidAt: at("2026-08-20"), deliveredAt: at("2026-08-25", 12) },
  { id: "t071", referralId: "r12", route: "Dakar → Paris · 6 kg", amountFcfa: 39000, status: "delivered", paidAt: at("2026-12-01"), deliveredAt: at("2026-12-05", 12) },
];

const reviews: StoreReview[] = [
  { id: "v01", referralId: "r04", store: "google_play", submittedAt: at("2026-11-09"), status: "verified", checkedAt: at("2026-11-10") },
  { id: "v02", referralId: "r08", store: "app_store", submittedAt: at("2026-12-08"), status: "submitted" },
  { id: "v03", referralId: "r11", store: "google_play", submittedAt: at("2026-10-16"), status: "rejected", checkedAt: at("2026-10-17"), rejectReason: "capture illisible" },
  { id: "v04", referralId: "r13", store: "google_play", submittedAt: at("2026-12-08", 18), status: "submitted" },
];

// Campagne « UCAD » (novembre) : 20 étudiants actifs dans le mois → palier atteint.
const ucad = [
  "Aïssatou Diallo", "Babacar Ndour", "Coumba Faye", "Daouda Cissé", "Fatou Ndiaye",
  "Gora Thiaw", "Habib Kane", "Isseu Gaye", "Lamine Badji", "Maimouna Sy",
  "Modou Lo", "Nafi Mbengue", "Omar Touré", "Penda Sall", "Racine Wade",
  "Rokhaya Diouf", "Saliou Niang", "Seynabou Camara", "Tidiane Barry", "Yacine Dème",
];
const ucadRoutes = ["Fann → Médina", "Point E → Liberté 6", "Fann → Grand Yoff", "Mermoz → Ouakam", "Sicap → Plateau"];

ucad.forEach((name, i) => {
  const n = String(i + 1).padStart(2, "0");
  const signDay = `2026-11-${String(2 + (i % 8)).padStart(2, "0")}`;
  const txDay = `2026-11-${String(12 + (i % 15)).padStart(2, "0")}`;
  referrals.push({ id: `u${n}`, name, phone: `+221 77 000 20 ${n}`, profile: "client", city: "Fann", signedUpAt: at(signDay) });
  transactions.push({
    id: `tu${n}`,
    referralId: `u${n}`,
    route: ucadRoutes[i % ucadRoutes.length],
    amountFcfa: 1500 + (i % 5) * 500,
    status: "delivered",
    paidAt: at(txDay),
    deliveredAt: at(txDay, 16),
  });
  if (i % 3 === 0) {
    reviews.push({ id: `vu${n}`, referralId: `u${n}`, store: i % 2 ? "app_store" : "google_play", submittedAt: at(txDay, 18), status: "verified", checkedAt: at(txDay, 20) });
  }
});

// Commerçants du marché Sandaga (décembre) : en route vers le palier du mois.
const sandaga = ["Abdou Seck", "Bineta Fall", "Dieynaba Kâ", "Elhadji Mané", "Marième Gning", "Samba Diaw", "Astou Sène", "Bassirou Guèye"];
sandaga.forEach((name, i) => {
  const n = String(i + 1).padStart(2, "0");
  const signDay = `2026-11-${String(24 + (i % 6)).padStart(2, "0")}`;
  const txDay = `2026-12-0${1 + (i % 8)}`;
  const last = i === sandaga.length - 1; // le dernier : course en cours
  referrals.push({ id: `s${n}`, name, phone: `+221 76 000 30 ${n}`, profile: i % 4 === 0 ? "vendor" : "client", city: "Plateau", signedUpAt: at(signDay) });
  transactions.push({
    id: `ts${n}`,
    referralId: `s${n}`,
    route: ["Sandaga → Keur Massar", "Sandaga → Thiès", "Sandaga → Pikine", "Sandaga → Rufisque"][i % 4],
    amountFcfa: 2000 + (i % 4) * 1000,
    status: last ? "in_progress" : "delivered",
    paidAt: at(txDay),
    deliveredAt: last ? undefined : at(txDay, 15),
  });
});

export const MOCK_SOURCE: CommercialSource = {
  commercial: { id: "c01", name: "Aminata Diop", code: "AMI7K2", city: "Dakar", kind: "remote" },
  rules: [DEFAULT_RULES],
  jalofaPercent: 10,
  referrals,
  transactions,
  reviews,
  payouts: [
    { id: "p01", paidAt: at("2026-11-05", 11), settledUntil: "2026-10-31T23:59:59.000Z", method: "wave", reference: "WAV-8F3K21" },
    { id: "p02", paidAt: at("2026-12-04", 11), settledUntil: "2026-11-30T23:59:59.000Z", method: "orange_money", reference: "OM-2612-77410" },
  ],
};

/** Déclaration fictive du mois dernier, déjà vérifiée par Jalofa. */
export const MOCK_REPORTS: CommercialReport[] = [
  {
    id: "rep-2026-11",
    month: "2026-11",
    reviews: 9,
    clients: 6,
    note: "Marché HLM et Parcelles",
    proofCount: 3,
    status: "verified",
    submittedAt: at("2026-11-30", 18),
    checkedAt: at("2026-12-02", 9),
    reviewsOk: 8,
    clientsOk: 6,
    rejectReason: null,
  },
];
