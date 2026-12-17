import {
  Ban,
  Building2,
  Clock,
  MapPin,
  Phone,
  Trophy,
  User,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { SenderActions, SenderBadgeSelect } from "@/components/admin/logistic/actions";
import { ClientBadge } from "@/components/admin/logistic/badges";
import { RemovePhotoButton } from "@/components/admin/logistic/control/moderation";
import {
  EmptyState,
  FilterTabs,
  PersonAvatar,
  Pill,
  SectionHeader,
  StatTile as Tile,
} from "@/components/admin/logistic/parts";
import { TONES, type Tone } from "@/components/admin/tones";
import { Badge } from "@/components/ui/badge";
import { formatTimeAgo } from "@/lib/constants";
import {
  listDeliveries,
  listSenders,
  placeLabel,
  type SenderRow,
} from "@/lib/logistic/data";
import { getProfilePhotoUrls } from "@/lib/logistic/control-data";
import { formatTotals, SENDER_KIND_LABELS, type Currency } from "@/lib/logistic/labels";
import { cn } from "@/lib/utils";

/**
 * Page Expéditeurs, en couleur pour se lire d'un coup d'œil (demande du
 * propriétaire, 03/12/2026). Une couleur par sens, toujours la même :
 * bleu ciel = particulier, violet = entreprise, vert = nouveau / a payé,
 * orange = argent et meilleurs clients, rouge = suspendu.
 */

type Stats = {
  /** Envois payés (argent bloqué ou versé). */
  paid: number;
  /** Envois livrés : base du classement des meilleurs clients. */
  delivered: number;
  spent: { amount: number; currency: Currency }[];
};

const FILTERS = ["nouveaux", "particuliers", "entreprises", "clients", "suspendus"] as const;
type Filter = (typeof FILTERS)[number];

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Début de la fenêtre « nouveaux » (page rendue côté serveur, à chaque visite). */
function weekAgo() {
  return Date.now() - WEEK_MS;
}

/** Couleur d'une ligne selon le type de compte (rouge s'il est suspendu). */
function toneOf(s: SenderRow): Tone {
  if (s.is_suspended) return "rose";
  return s.kind === "business" ? "violet" : "sky";
}

/** Couleurs du rang : or, argent, bronze, puis orange. */
const RANK_STYLE = [
  "bg-yellow-400 text-yellow-950",
  "bg-slate-300 text-slate-800",
  "bg-orange-700 text-white",
];

export default async function LogisticSendersPage({
  searchParams,
}: {
  searchParams: Promise<{ filtre?: string }>;
}) {
  const { filtre } = await searchParams;
  const filter = FILTERS.find((f) => f === filtre);

  const [senders, deliveries] = await Promise.all([listSenders(), listDeliveries({ limit: 2000 })]);
  // Photos de profil (l'admin peut retirer une photo inappropriée).
  const photos = await getProfilePhotoUrls(senders.map((s) => s.id));

  const stats = new Map<string, Stats>();
  for (const d of deliveries) {
    const s = stats.get(d.sender_id) ?? { paid: 0, delivered: 0, spent: [] };
    if (d.status === "delivered") s.delivered += 1;
    if (d.payment_status === "held" || d.payment_status === "released") {
      s.paid += 1;
      // FCFA et euros (centimes) additionnés séparément.
      s.spent.push({ amount: d.price_fcfa, currency: d.currency === "EUR" ? "EUR" : "XOF" });
    }
    stats.set(d.sender_id, s);
  }
  const statsOf = (id: string): Stats => stats.get(id) ?? { paid: 0, delivered: 0, spent: [] };
  const spentFcfa = (st: Stats) =>
    st.spent.filter((x) => x.currency === "XOF").reduce((n, x) => n + x.amount, 0);

  const since = weekAgo();
  const isNew = (s: SenderRow) => new Date(s.created_at).getTime() > since;

  const matches: Record<Filter, (s: SenderRow) => boolean> = {
    nouveaux: isNew,
    particuliers: (s) => s.kind === "individual",
    entreprises: (s) => s.kind === "business",
    clients: (s) => statsOf(s.id).paid > 0,
    suspendus: (s) => s.is_suspended,
  };
  const count = (f: Filter) => senders.filter(matches[f]).length;
  const shown = filter ? senders.filter(matches[filter]) : senders;

  // Meilleurs clients : envois livrés, puis montant payé en FCFA.
  const top = senders
    .filter((s) => statsOf(s.id).delivered > 0)
    .sort((a, b) => {
      const sa = statsOf(a.id);
      const sb = statsOf(b.id);
      return sb.delivered - sa.delivered || spentFcfa(sb) - spentFcfa(sa);
    })
    .slice(0, 10);

  const base = "/admin/logistic/expediteurs";

  return (
    <AdminPage
      title="Expéditeurs"
      subtitle="Entreprises et particuliers, au Sénégal ou dans la diaspora, qui envoient des colis. Donnez un badge Bronze, Argent ou Or à vos meilleurs clients : il s'affiche dans leur profil et sur leurs demandes, sans changer les prix."
    >
      {/* Les chiffres en tête : un clic ouvre la liste filtrée. */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Tile tone="sky" icon={Users} label="Comptes" value={senders.length} href={base} />
        <Tile
          tone="emerald"
          icon={UserPlus}
          label="Nouveaux (7 jours)"
          value={count("nouveaux")}
          href={`${base}?filtre=nouveaux`}
          highlight
        />
        <Tile
          tone="blue"
          icon={User}
          label="Particuliers"
          value={count("particuliers")}
          href={`${base}?filtre=particuliers`}
        />
        <Tile
          tone="violet"
          icon={Building2}
          label="Entreprises"
          value={count("entreprises")}
          href={`${base}?filtre=entreprises`}
        />
        <Tile
          tone="orange"
          icon={Wallet}
          label="Ont déjà payé"
          value={count("clients")}
          href={`${base}?filtre=clients`}
        />
        <Tile
          tone="rose"
          icon={Ban}
          label="Suspendus"
          value={count("suspendus")}
          href={`${base}?filtre=suspendus`}
          highlight
        />
      </div>

      <SectionHeader title="Meilleurs clients" count={top.length} tone="amber" />
      <p className="text-muted-foreground -mt-1 mb-3 text-sm">
        Classés par envois livrés, puis par montant payé. Choisissez leur badge ici.
      </p>
      {top.length === 0 ? (
        <div className="mb-8">
          <EmptyState>Aucun envoi livré pour l&apos;instant.</EmptyState>
        </div>
      ) : (
        <div className="mb-8 overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-transparent">
          <div className="divide-y divide-amber-500/15">
            {top.map((s, i) => {
              const st = statsOf(s.id);
              return (
                <div key={s.id} className="flex flex-wrap items-center gap-3 p-4">
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold tabular-nums",
                      RANK_STYLE[i] ?? TONES.orange.tile,
                    )}
                  >
                    {i < 3 ? <Trophy className="size-4" /> : i + 1}
                  </span>
                  <PersonAvatar name={s.display_name} photo={photos.get(s.id)} tone={toneOf(s)} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate font-semibold">
                      {s.display_name}
                      {s.badge && <ClientBadge badge={s.badge} />}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                      <Pill tone="emerald">
                        {st.delivered} envoi{st.delivered > 1 ? "s" : ""} livré{st.delivered > 1 ? "s" : ""}
                      </Pill>
                      <Pill tone="orange">{formatTotals(st.spent)} payés</Pill>
                    </p>
                  </div>
                  <SenderBadgeSelect id={s.id} name={s.display_name} badge={s.badge ?? null} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      <SectionHeader title="Tous les expéditeurs" count={senders.length} tone="sky" />
      <FilterTabs
        base={base}
        param="filtre"
        current={filter}
        tone="sky"
        options={[
          { value: undefined, label: "Tous", count: senders.length },
          { value: "nouveaux", label: "Nouveaux", count: count("nouveaux") },
          { value: "particuliers", label: "Particuliers", count: count("particuliers") },
          { value: "entreprises", label: "Entreprises", count: count("entreprises") },
          { value: "clients", label: "Ont payé", count: count("clients") },
          { value: "suspendus", label: "Suspendus", count: count("suspendus") },
        ]}
      />
      {shown.length === 0 ? (
        <EmptyState>Aucun expéditeur ici.</EmptyState>
      ) : (
        <div className="bg-card divide-y overflow-hidden rounded-2xl border">
          {shown.map((s) => {
            const st = statsOf(s.id);
            const t = TONES[toneOf(s)];
            return (
              <div
                key={s.id}
                className={cn(
                  "relative flex flex-wrap items-center gap-3 p-4 pl-5",
                  s.is_suspended && "bg-rose-500/5",
                )}
              >
                <span aria-hidden className={cn("absolute top-3 bottom-3 left-0 w-1 rounded-r-full", t.solid)} />
                <PersonAvatar name={s.display_name} photo={photos.get(s.id)} tone={toneOf(s)} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    <span className="truncate">{s.display_name}</span>
                    <Badge
                      variant="outline"
                      className={cn("gap-1 border-transparent", TONES[s.kind === "business" ? "violet" : "sky"].tile)}
                    >
                      {s.kind === "business" ? <Building2 className="size-3" /> : <User className="size-3" />}
                      {SENDER_KIND_LABELS[s.kind]}
                    </Badge>
                    {isNew(s) && (
                      <Badge className="border-transparent bg-emerald-500 text-white">Nouveau</Badge>
                    )}
                    {s.badge && <ClientBadge badge={s.badge} />}
                    {s.is_suspended && (
                      <Badge className="border-transparent bg-rose-500 text-white">Suspendu</Badge>
                    )}
                  </p>
                  <p className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="size-3 text-emerald-600 dark:text-emerald-400" />
                      {s.phone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3 text-orange-600 dark:text-orange-400" />
                      {s.pickup_zone ? placeLabel(s.pickup_zone) : "Zone non choisie"}
                    </span>
                    <span className="inline-flex items-center gap-1" suppressHydrationWarning>
                      <Clock className="size-3 text-sky-600 dark:text-sky-400" />
                      inscrit {formatTimeAgo(s.created_at)}
                    </span>
                  </p>
                  {s.id_rejected_reason && (
                    <p className="mt-2 rounded-lg bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-400">
                      Pièce refusée : {s.id_rejected_reason}
                    </p>
                  )}
                  {s.suspension_note && (
                    <p className="mt-2 rounded-lg bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-400">
                      Motif : {s.suspension_note}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  {st.paid > 0 ? (
                    <>
                      <p className="font-bold text-emerald-600 dark:text-emerald-400">{formatTotals(st.spent)}</p>
                      <p className="text-muted-foreground text-xs">
                        {st.paid} envoi{st.paid > 1 ? "s" : ""} payé{st.paid > 1 ? "s" : ""}
                        {st.delivered > 0 && ` · ${st.delivered} livré${st.delivered > 1 ? "s" : ""}`}
                      </p>
                    </>
                  ) : (
                    <p className="text-muted-foreground bg-muted rounded-full px-2.5 py-1 text-xs">
                      Aucun envoi payé
                    </p>
                  )}
                </div>
                <SenderBadgeSelect id={s.id} name={s.display_name} badge={s.badge ?? null} />
                {photos.has(s.id) && <RemovePhotoButton userId={s.id} />}
                <SenderActions id={s.id} name={s.display_name} suspended={s.is_suspended} />
              </div>
            );
          })}
        </div>
      )}
    </AdminPage>
  );
}
