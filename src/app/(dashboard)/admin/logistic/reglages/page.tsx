import { ArrowRight, History } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, formatDateTime } from "@/components/admin/logistic/parts";
import { SettingsPanels } from "@/components/admin/logistic/control/settings-panels";
import {
  getAppSettings,
  listSettingsLog,
  type AppSettings,
  type SettingsChange,
} from "@/lib/logistic/control-data";
import { isSupabaseConfigured } from "@/lib/queries";

/**
 * Mode démonstration (site lancé sans Supabase) : des réglages d'exemple, pour
 * voir la page remplie. Jamais utilisés quand la base est connectée.
 */
const DEMO_SETTINGS: AppSettings = {
  commission_percent: 6,
  service_fee_percent: 2,
  response_local_minutes: 30,
  response_trip_hours: 24,
  response_trip_europe_hours: 3,
  referral_enabled: true,
  referral_credit_1_fcfa: 200,
  referral_credit_5_fcfa: 1000,
  referral_credit_10_fcfa: 3000,
  free_delivery_cap_fcfa: 2000,
  support_phone: "+221770000000",
  support_whatsapp: "+221770000000",
  support_email: "support@jalofa.com",
  support_hours_fr: "Lun – Sam · 9 h – 19 h",
  support_hours_it: "Lun – Sab · 9 – 19",
  min_build: 5,
  latest_build: 7,
  store_url: "https://play.google.com/store/apps/details?id=com.jalofa.logistic",
  update_message_fr: null,
  update_message_it: null,
  maintenance: false,
  maintenance_message_fr: "L'app est en maintenance. Revenez dans une heure.",
  maintenance_message_it: "L'app è in manutenzione. Torna tra un'ora.",
  deliveries_paused: false,
  pause_message_fr: "Les envois reprennent lundi. Merci de votre patience.",
  pause_message_it: "Le spedizioni riprendono lunedì. Grazie per la pazienza.",
  courier_signups_open: true,
  sender_id_required: false,
  payout_delay_days: 3,
  updated_at: "2026-11-26T10:00:00Z",
};

const DEMO_LOG: SettingsChange[] = [
  {
    id: 2,
    changed_at: "2026-11-26T09:12:00Z",
    author: "Administrateur JALOFA",
    changes: [{ key: "payout_delay_days", before: 7, after: 3 }],
  },
  {
    id: 1,
    changed_at: "2026-11-22T15:40:00Z",
    author: "Administrateur JALOFA",
    changes: [
      { key: "commission_percent", before: 3, after: 6 },
      { key: "service_fee_percent", before: 0, after: 2 },
    ],
  },
];

/** Libellés lisibles des réglages, pour le journal des changements. */
const LABELS: Record<string, string> = {
  commission_percent: "Commission (%)",
  service_fee_percent: "Frais de service (%)",
  response_local_minutes: "Délai en ville (min)",
  response_trip_hours: "Délai voyage (h)",
  response_trip_europe_hours: "Délai voyage Europe (h)",
  payout_delay_days: "Versement des livreurs (jours)",
  referral_enabled: "Parrainage actif",
  referral_credit_1_fcfa: "Parrainage 1 ami (FCFA)",
  referral_credit_5_fcfa: "Parrainage 5 amis (FCFA)",
  referral_credit_10_fcfa: "Parrainage 10 amis (FCFA)",
  free_delivery_cap_fcfa: "Plafond livraison gratuite (FCFA)",
  support_phone: "Téléphone du support",
  support_whatsapp: "WhatsApp du support",
  support_email: "E-mail du support",
  support_hours_fr: "Horaires (FR)",
  support_hours_it: "Horaires (IT)",
  min_build: "Version minimale",
  latest_build: "Dernière version",
  store_url: "Lien Play Store",
  update_message_fr: "Message de mise à jour (FR)",
  update_message_it: "Message de mise à jour (IT)",
  maintenance: "Maintenance",
  maintenance_message_fr: "Message de maintenance (FR)",
  maintenance_message_it: "Message de maintenance (IT)",
  deliveries_paused: "Envois suspendus",
  pause_message_fr: "Message de pause (FR)",
  pause_message_it: "Message de pause (IT)",
  courier_signups_open: "Inscriptions livreurs ouvertes",
  sender_id_required: "Pièce d'identité obligatoire entre deux pays",
};

function show(v: unknown) {
  if (v === null || v === undefined || v === "") return "vide";
  if (v === true) return "oui";
  if (v === false) return "non";
  const s = String(v);
  return s.length > 60 ? `${s.slice(0, 60)}…` : s;
}

export default async function LogisticSettingsPage() {
  const demo = !isSupabaseConfigured();
  const [settings, log] = demo
    ? [DEMO_SETTINGS, DEMO_LOG]
    : await Promise.all([getAppSettings(), listSettingsLog()]);

  return (
    <AdminPage
      title="Réglages de l'app"
      subtitle="Tout ce qui se règle sans recoder ni republier l'app : état, version, commission, délais, parrainage, contact."
    >
      {!settings ? (
        <EmptyState>
          Réglages introuvables. Appliquez la migration 20261125000003_admin_control_center.sql.
        </EmptyState>
      ) : (
        <SettingsPanels s={settings} />
      )}

      <section className="mt-10">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <span className="grid size-8 place-items-center rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-400">
            <History className="size-4" />
          </span>
          Historique des changements
        </h2>
        {log.length === 0 ? (
          <EmptyState>Aucun changement pour le moment.</EmptyState>
        ) : (
          <ol className="relative space-y-3 border-l border-violet-500/30 pl-5">
            {log.map((l) => (
              <li key={l.id} className="bg-card relative rounded-xl border p-4 text-sm">
                <span
                  aria-hidden
                  className="ring-background absolute top-5 -left-[27px] size-3 rounded-full bg-violet-500 ring-4"
                />
                <p className="text-muted-foreground text-xs">
                  <span className="text-foreground font-medium">{formatDateTime(l.changed_at)}</span>
                  {l.author ? ` · ${l.author}` : ""}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {l.changes.map((c) => (
                    <li key={c.key} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-medium">{LABELS[c.key] ?? c.key}</span>
                      <span className="text-muted-foreground rounded-md bg-rose-500/10 px-1.5 py-0.5 text-xs line-through decoration-rose-500/60">
                        {show(c.before)}
                      </span>
                      <ArrowRight className="text-muted-foreground size-3.5" />
                      <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {show(c.after)}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
      </section>
    </AdminPage>
  );
}
