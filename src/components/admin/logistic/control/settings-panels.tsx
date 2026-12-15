"use client";

import {
  Clock,
  Gift,
  Headphones,
  Percent,
  Power,
  Smartphone,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { SettingsSection } from "@/components/admin/logistic/control/settings-form";
import { TONES, type Tone } from "@/components/admin/tones";
import type { AppSettings } from "@/lib/logistic/control-data";
import { cn } from "@/lib/utils";

/** Tous les blocs de la page Réglages (aperçus calculés dans le navigateur). */

const fcfa = (n: number) => `${Math.round(n).toLocaleString("fr-FR")} FCFA`;
const num = (v: unknown, d: number) => {
  const n = Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : d;
};

export function SettingsPanels({ s }: { s: AppSettings }) {
  return (
    <div className="space-y-5">
      <StatusBoard s={s} />

      <SettingsSection
        id="etat"
        icon={Power}
        tone="rose"
        title="État de l'app"
        description="Interrupteurs d'urgence : ils agissent sur tous les téléphones à la prochaine ouverture de l'app (ou au retour dans l'app)."
        initial={{
          maintenance: s.maintenance,
          maintenance_message_fr: s.maintenance_message_fr,
          maintenance_message_it: s.maintenance_message_it,
          deliveries_paused: s.deliveries_paused,
          pause_message_fr: s.pause_message_fr,
          pause_message_it: s.pause_message_it,
          courier_signups_open: s.courier_signups_open,
          sender_id_required: s.sender_id_required ?? false,
        }}
        fields={[
          {
            key: "maintenance",
            kind: "toggle",
            label: "Mode maintenance",
            onLabel: "En maintenance",
            offLabel: "App en marche",
            hint: "L'app affiche seulement votre message, personne ne peut l'utiliser. Pour une panne ou une grosse mise à jour.",
            danger: "Activer la maintenance ? Plus personne ne pourra utiliser l'app tant que vous ne l'aurez pas désactivée.",
          },
          { key: "maintenance_message_fr", kind: "textarea", lang: "fr", dependsOn: "maintenance", label: "Message de maintenance (français)", placeholder: "L'app est en maintenance. Revenez dans une heure." },
          { key: "maintenance_message_it", kind: "textarea", lang: "it", dependsOn: "maintenance", label: "Message de maintenance (italien)", placeholder: "L'app è in manutenzione. Torna tra un'ora." },
          {
            key: "deliveries_paused",
            kind: "toggle",
            label: "Suspendre les nouveaux envois",
            onLabel: "Envois suspendus",
            offLabel: "Envois ouverts",
            hint: "Les clients ne peuvent plus créer d'envoi ; les envois en cours continuent normalement. Ex. fêtes, problème de paiement.",
            danger: "Suspendre les nouveaux envois ? Les clients verront votre message quand ils essaieront d'envoyer un colis.",
          },
          { key: "pause_message_fr", kind: "textarea", lang: "fr", dependsOn: "deliveries_paused", label: "Message de la pause (français)", placeholder: "Les envois reprennent lundi. Merci de votre patience." },
          { key: "pause_message_it", kind: "textarea", lang: "it", dependsOn: "deliveries_paused", label: "Message de la pause (italien)", placeholder: "Le spedizioni riprendono lunedì. Grazie per la pazienza." },
          {
            key: "courier_signups_open",
            kind: "toggle",
            label: "Inscriptions des livreurs ouvertes",
            onLabel: "Ouvertes",
            offLabel: "Fermées",
            hint: "Désactivé : les boutons « Porter des colis » disparaissent de l'app et les nouvelles demandes sont refusées.",
          },
          {
            key: "sender_id_required",
            kind: "toggle",
            label: "Pièce d'identité obligatoire entre deux pays",
            onLabel: "Exigée",
            offLabel: "Pas exigée",
            hint: "Ailleurs, la pièce est demandée mais facultative : un client sans pièce apparaît « non vérifié » aux livreurs. Activé : pour un envoi ou une annonce entre deux pays, quel que soit le transport, le client doit ajouter sa pièce (recto + selfie) et confirmer son numéro. À activer quand la nouvelle version de l'app est sur Google Play et l'App Store : avec une ancienne version, le client ne peut plus faire ces envois (un message lui dit de mettre l'app à jour).",
            danger: "Rendre la pièce obligatoire entre deux pays ? Les clients qui ont une ancienne version de l'app ne pourront plus faire ces envois avant de la mettre à jour.",
          },
        ]}
      />

      <SettingsSection
        id="version" icon={Smartphone} tone="blue"
        title="Version de l'app (Play Store)"
        description="Le numéro à saisir est le « code de version » (versionCode) : le chiffre après le + dans pubspec.yaml, ex. 1.0.3+7 → 7. Il est aussi affiché dans la Play Console."
        initial={{
          min_build: s.min_build,
          latest_build: s.latest_build,
          store_url: s.store_url,
          update_message_fr: s.update_message_fr,
          update_message_it: s.update_message_it,
        }}
        fields={[
          {
            key: "latest_build",
            kind: "number",
            label: "Dernière version publiée",
            hint: "Les téléphones plus anciens voient « Nouvelle version disponible » (ils peuvent continuer).",
            min: 1,
          },
          {
            key: "min_build",
            kind: "number",
            label: "Version minimale obligatoire",
            hint: "Les téléphones plus anciens sont bloqués sur « Mettez à jour l'app ». À n'augmenter qu'en cas de besoin réel.",
            min: 1,
          },
          { key: "store_url", kind: "text", label: "Lien Play Store", placeholder: "https://play.google.com/store/apps/details?id=com.jalofa.logistic" },
          { key: "update_message_fr", kind: "textarea", lang: "fr", label: "Message de mise à jour (français, facultatif)", placeholder: "Nouvelle version : paiement plus rapide." },
          { key: "update_message_it", kind: "textarea", lang: "it", label: "Message de mise à jour (italien, facultatif)" },
        ]}
      />

      <SettingsSection
        id="argent" icon={Percent} tone="orange"
        title="Commission et frais"
        description="S'appliquent aux nouveaux envois seulement : chaque envoi garde les taux du moment où il a été créé."
        initial={{ commission_percent: s.commission_percent, service_fee_percent: s.service_fee_percent }}
        fields={[
          {
            key: "commission_percent",
            kind: "number",
            label: "Commission Jalofa (retenue sur le livreur)",
            suffix: "%",
            step: 0.5,
            min: 0,
            max: 30,
          },
          {
            key: "service_fee_percent",
            kind: "number",
            label: "Frais de service (payés par le client en plus)",
            suffix: "%",
            step: 0.5,
            min: 0,
            max: 20,
          },
        ]}
        preview={(v) => {
          const c = num(v.commission_percent, s.commission_percent);
          const f = num(v.service_fee_percent, s.service_fee_percent);
          const price = 5000;
          return (
            <p>
              Exemple, course à {fcfa(price)} : le client paie <strong>{fcfa(price + Math.round((price * f) / 100))}</strong>, le
              livreur reçoit <strong>{fcfa(price - Math.round((price * c) / 100))}</strong>, Jalofa garde{" "}
              <strong>{fcfa(Math.round((price * c) / 100) + Math.round((price * f) / 100))}</strong> (avant les frais Bictorys
              / Stripe). Les textes de l&apos;app qui citent la commission se mettent à jour tout seuls.
            </p>
          );
        }}
      />

      <SettingsSection
        id="delais" icon={Clock} tone="amber"
        title="Délai de réponse du livreur"
        description="Temps laissé au livreur pour accepter une demande. Sans réponse, la demande expire : le client n'a encore rien payé, il n'y a rien à rembourser."
        initial={{
          response_local_minutes: s.response_local_minutes,
          response_trip_hours: s.response_trip_hours,
          response_trip_europe_hours: s.response_trip_europe_hours,
        }}
        fields={[
          { key: "response_local_minutes", kind: "number", label: "Course en ville", suffix: "minutes", min: 10, max: 720 },
          { key: "response_trip_hours", kind: "number", label: "Voyage (ex. Paris → Dakar)", suffix: "heures", min: 1, max: 168 },
          { key: "response_trip_europe_hours", kind: "number", label: "Voyage à l'intérieur de l'Europe", suffix: "heures", min: 1, max: 168 },
        ]}
        preview={() => (
          <p>
            Pour un voyage, le délai s&apos;arrête toujours au début du jour du départ (avec au moins le délai d&apos;une course en
            ville). Les demandes déjà envoyées gardent leur heure limite.
          </p>
        )}
      />

      <SettingsSection
        id="versements" icon={Wallet} tone="emerald"
        title="Versement des livreurs"
        description="Nombre de jours d'attente entre la livraison et le paiement du livreur par Jalofa. Ce délai laisse au client le temps de signaler un problème."
        initial={{ payout_delay_days: s.payout_delay_days }}
        fields={[
          {
            key: "payout_delay_days",
            kind: "number",
            label: "Verser le livreur",
            suffix: "jours après la livraison",
            min: 1,
            max: 30,
          },
        ]}
        preview={(v) => {
          const d = Math.round(num(v.payout_delay_days, s.payout_delay_days));
          return (
            <p>
              Un colis livré aujourd&apos;hui sera à verser dans {d} jour{d > 1 ? "s" : ""} (page Versements). Le
              changement vaut tout de suite, aussi pour les livraisons déjà faites ; les textes de l&apos;app et du site
              qui citent ce délai se mettent à jour tout seuls. Pour payer un livreur plus tôt sans changer la règle :
              bouton « Verser maintenant » dans Versements ou sur sa fiche.
            </p>
          );
        }}
      />

      <SettingsSection
        id="parrainage" icon={Gift} tone="fuchsia"
        title="Parrainage (« Inviter un ami »)"
        description="Récompenses du parrain quand ses amis terminent leur première livraison. Les récompenses déjà gagnées ne changent pas."
        initial={{
          referral_enabled: s.referral_enabled,
          referral_credit_1_fcfa: s.referral_credit_1_fcfa,
          referral_credit_5_fcfa: s.referral_credit_5_fcfa,
          referral_credit_10_fcfa: s.referral_credit_10_fcfa,
          free_delivery_cap_fcfa: s.free_delivery_cap_fcfa,
        }}
        fields={[
          {
            key: "referral_enabled",
            kind: "toggle",
            label: "Parrainage actif",
            onLabel: "Actif",
            offLabel: "Arrêté",
            hint: "Désactivé : « Inviter un ami » disparaît de l'app et plus aucune nouvelle récompense n'est donnée.",
          },
          { key: "referral_credit_1_fcfa", kind: "number", label: "1 ami → crédit", suffix: "FCFA", step: 50, min: 0 },
          { key: "free_delivery_cap_fcfa", kind: "number", label: "3 amis → livraison gratuite, plafonnée à", suffix: "FCFA", step: 100, min: 0 },
          { key: "referral_credit_5_fcfa", kind: "number", label: "5 amis → crédit", suffix: "FCFA", step: 50, min: 0 },
          { key: "referral_credit_10_fcfa", kind: "number", label: "10 amis → crédit", suffix: "FCFA", step: 50, min: 0 },
        ]}
        preview={() => <p>20 amis → statut Ambassadeur + cadeau remis à la main (page Parrainage).</p>}
      />

      <SettingsSection
        id="contact" icon={Headphones} tone="sky"
        title="Contact du support"
        description="Affiché dans l'app : Info et aide → Nous contacter. Un champ vide masque son bouton."
        initial={{
          support_phone: s.support_phone,
          support_whatsapp: s.support_whatsapp,
          support_email: s.support_email,
          support_hours_fr: s.support_hours_fr,
          support_hours_it: s.support_hours_it,
        }}
        fields={[
          { key: "support_phone", kind: "text", label: "Téléphone", placeholder: "+221770000000" },
          { key: "support_whatsapp", kind: "text", label: "WhatsApp", placeholder: "+221770000000" },
          { key: "support_email", kind: "text", label: "E-mail", placeholder: "support@jalofa.com" },
          { key: "support_hours_fr", kind: "text", label: "Horaires (français)", placeholder: "Lun – Sam · 9 h – 19 h" },
          { key: "support_hours_it", kind: "text", label: "Horaires (italien)", placeholder: "Lun – Sab · 9 – 19" },
        ]}
      />
    </div>
  );
}

/**
 * Le tableau d'état, en tête de page : l'essentiel d'un coup d'œil (vert = tout
 * va bien, rouge = interrupteur d'urgence allumé). Chaque carte mène à son bloc.
 */
function StatusBoard({ s }: { s: AppSettings }) {
  const cards: {
    href: string;
    icon: LucideIcon;
    label: string;
    value: string;
    note: string;
    state: "ok" | "alert" | "off" | Tone;
  }[] = [
    {
      href: "#etat",
      icon: Power,
      label: "Application",
      value: s.maintenance ? "En maintenance" : "En marche",
      note: s.maintenance ? "Personne ne peut l'utiliser" : "Tout le monde peut l'utiliser",
      state: s.maintenance ? "alert" : "ok",
    },
    {
      href: "#etat",
      icon: Power,
      label: "Nouveaux envois",
      value: s.deliveries_paused ? "Suspendus" : "Ouverts",
      note: s.deliveries_paused ? "Les clients voient votre message" : "Les clients peuvent envoyer",
      state: s.deliveries_paused ? "alert" : "ok",
    },
    {
      href: "#etat",
      icon: Power,
      label: "Inscriptions livreurs",
      value: s.courier_signups_open ? "Ouvertes" : "Fermées",
      note: s.courier_signups_open ? "« Porter des colis » visible" : "Bouton masqué dans l'app",
      state: s.courier_signups_open ? "ok" : "off",
    },
    {
      href: "#argent",
      icon: Percent,
      label: "Commission · frais",
      value: `${fmtPct(s.commission_percent)} · ${fmtPct(s.service_fee_percent)}`,
      note: "Livreur · client",
      state: "orange",
    },
    {
      href: "#delais",
      icon: Clock,
      label: "Délais de réponse",
      value: `${s.response_local_minutes} min · ${s.response_trip_hours} h`,
      note: `Ville · voyage (Europe ${s.response_trip_europe_hours} h)`,
      state: "amber",
    },
    {
      href: "#versements",
      icon: Wallet,
      label: "Versement livreurs",
      value: `J+${s.payout_delay_days}`,
      note: "Après la livraison",
      state: "emerald",
    },
    {
      href: "#parrainage",
      icon: Gift,
      label: "Parrainage",
      value: s.referral_enabled ? "Actif" : "Arrêté",
      note: `1 ami → ${fcfa(s.referral_credit_1_fcfa)}`,
      state: s.referral_enabled ? "fuchsia" : "off",
    },
    {
      href: "#version",
      icon: Smartphone,
      label: "Version de l'app",
      value: `n° ${s.latest_build}`,
      note: `Minimum obligatoire : n° ${s.min_build}`,
      state: "blue",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((c) => {
        const tone: Tone =
          c.state === "ok" ? "emerald" : c.state === "alert" ? "rose" : c.state === "off" ? "sky" : c.state;
        const t = TONES[tone];
        const muted = c.state === "off";
        return (
          <a
            key={c.label}
            href={c.href}
            className={cn(
              "group bg-card relative overflow-hidden rounded-2xl border p-3.5 transition-colors hover:border-foreground/20",
              c.state === "alert" && "border-rose-500/50 bg-rose-500/10",
            )}
          >
            <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1", muted ? "bg-muted-foreground/30" : t.solid)} />
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-lg",
                  muted ? "bg-muted text-muted-foreground" : t.tile,
                )}
              >
                <c.icon className="size-3.5" />
              </span>
              <span className="text-muted-foreground truncate text-xs font-medium">{c.label}</span>
            </span>
            <span
              className={cn(
                "mt-2 flex items-center gap-1.5 text-lg font-bold tracking-tight",
                muted ? "text-muted-foreground" : (c.state === "ok" || c.state === "alert") && t.text,
              )}
            >
              {(c.state === "ok" || c.state === "alert") && (
                <span className={cn("size-2 rounded-full", t.solid, c.state === "alert" && "animate-pulse")} />
              )}
              {c.value}
            </span>
            <span className="text-muted-foreground mt-0.5 block truncate text-xs">{c.note}</span>
          </a>
        );
      })}
    </div>
  );
}

const fmtPct = (n: number) => `${String(n).replace(".", ",")} %`;
