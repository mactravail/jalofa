import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  CalendarDays,
  CreditCard,
  History,
  Landmark,
  Lock,
  RotateCcw,
  Wallet,
} from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { PartialRefundButton, PayoutButton } from "@/components/admin/logistic/actions";
import { PayoutHoldButton, StripeValidateButton } from "@/components/admin/logistic/payout-actions";
import { EmptyState, formatDate, PersonAvatar, Pill, SectionHeader, StatTile } from "@/components/admin/logistic/parts";
import { TONES, type Tone } from "@/components/admin/tones";
import { formatPrice } from "@/lib/constants";
import { getAppSettings } from "@/lib/logistic/control-data";
import { listPartialRefunds, listPayouts, type CourierRow } from "@/lib/logistic/data";
import { listPayoutsSplit } from "@/lib/logistic/payouts";
import {
  DELIVERY_STATUS_LABELS,
  formatIban,
  formatMoney,
  formatTotals,
  PAYMENT_METHOD_LABELS,
  daysLabel,
  PAYOUT_METHOD_LABELS,
  type Currency,
} from "@/lib/logistic/labels";
import { cn } from "@/lib/utils";

/**
 * Page Versements, en couleur pour se lire d'un coup d'œil (demande du
 * propriétaire, 03/12/2026). Une couleur par section, reprise sur ses cases :
 * ambre = à verser à la main, bleu = Stripe du lundi, bleu ciel = bientôt,
 * rouge = bloqué, fuchsia = remboursements, vert = déjà versé.
 */

/** Couleur de chaque moyen de versement. */
const METHOD_TONE: Record<string, Tone> = {
  wave: "sky",
  orange_money: "orange",
  bank_transfer: "blue",
  stripe: "violet",
  other: "teal",
};

/** Où verser l'argent de ce livreur, en pastille colorée (rouge s'il manque). */
function PayoutTarget({ courier, currency }: { courier: CourierRow; currency: Currency | string }) {
  if (currency === "EUR") {
    return courier.payout_iban ? (
      <Pill tone="blue" icon={Landmark}>
        Virement · {courier.payout_iban_holder ?? ""} · {formatIban(courier.payout_iban)}
      </Pill>
    ) : (
      <Pill tone="rose" icon={AlertTriangle}>
        En euros : IBAN non renseigné
      </Pill>
    );
  }
  return courier.payout_method ? (
    <Pill tone={METHOD_TONE[courier.payout_method] ?? "teal"} icon={Wallet}>
      {PAYOUT_METHOD_LABELS[courier.payout_method]} {courier.payout_number ?? ""}
    </Pill>
  ) : (
    <Pill tone="rose" icon={AlertTriangle}>
      Moyen de versement non renseigné
    </Pill>
  );
}

/**
 * Envois d'un groupe avec un incident ouvert : « Marquer comme versé » les
 * verserait avec le reste. Lien vers chaque envoi pour le bloquer d'abord.
 */
function DisputedWarning({ ids }: { ids?: string[] }) {
  if (!ids?.length) return null;
  return (
    <p className="flex w-full items-start gap-2 rounded-lg bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-400">
      <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
      <span>
        Incident ouvert sur {ids.length > 1 ? `${ids.length} envois` : "1 envoi"} : bloquez-le
        {ids.length > 1 ? "s" : ""} ou résolvez l&apos;incident avant de verser ·{" "}
        {ids.map((id, i) => (
          <span key={id}>
            {i > 0 && ", "}
            <Link href={`/admin/logistic/envois/${id}`} className="underline">
              envoi {id.slice(0, 8)}
            </Link>
          </span>
        ))}
      </span>
    </p>
  );
}

/** Une section en couleur : trait en haut et bord teintés. */
function Box({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  const t = TONES[tone];
  return (
    <div className={cn("bg-card relative overflow-hidden rounded-2xl border", t.border, className)}>
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1", t.solid)} />
      <div className="divide-y">{children}</div>
    </div>
  );
}

/** Montant mis en avant, dans la couleur de la section. */
function Amount({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={cn("text-lg font-bold tracking-tight tabular-nums", TONES[tone].text)}>{children}</span>;
}

export default async function LogisticPayoutsPage() {
  const [{ ready, soon, delayDays, stripeDue, stripeNext, held }, refunds, history, settings] = await Promise.all([
    listPayoutsSplit(),
    listPartialRefunds(),
    listPayouts(),
    getAppSettings(),
  ]);
  const delay = daysLabel(delayDays);
  const commission = settings ? String(settings.commission_percent).replace(".", ",") : "6";
  // Un versement anticipé verse TOUT l'argent bloqué du livreur dans cette
  // monnaie (« à verser » + « bientôt ») : montant et nombre affichés en conséquence.
  const readyOf = (courierId: string, currency: string) =>
    ready.find((r) => r.courier.id === courierId && r.currency === currency);
  const totalDue = formatTotals(ready);
  const totalSoon = formatTotals(soon);
  const totalHeld = formatTotals(held.map((d) => ({ amount: d.courier_amount_fcfa, currency: d.currency })));
  const totalRefunds = refunds.reduce((s, r) => s + r.price_fcfa, 0);
  const stripeTotal = stripeDue.reduce((s, x) => s + x.amount, 0);
  const stripeCount = stripeDue.reduce((s, x) => s + x.deliveries.length, 0);
  const stripeNextTotal = stripeNext.reduce((s, x) => s + x.amount, 0);

  return (
    <AdminPage
      title="Versements aux livreurs"
      subtitle={`L'argent reste bloqué chez Jalofa jusqu'à la livraison. Euros des livreurs au compte Stripe prêt : versés par Stripe le lundi qui suit la livraison, après votre validation ci-dessous. FCFA : ${delay} après la livraison (délai réglable dans Réglages → Versement des livreurs ; « Verser maintenant » pour verser avant) ; Jalofa paie elle-même (Wave Business, Orange Money ou virement), puis appuie sur « Marquer comme versé ». Un envoi bloqué n'est jamais versé. Les montants sont déjà diminués de la commission de ${commission} %.`}
    >
      {/* Les chiffres en tête : un clic descend à la section. */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatTile
          tone="amber"
          icon={Wallet}
          label="À verser à la main"
          value={ready.length}
          hint={ready.length ? totalDue : undefined}
          href="#a-verser"
          highlight
        />
        <StatTile
          tone="blue"
          icon={CreditCard}
          label="Stripe · à valider"
          value={stripeCount}
          hint={stripeCount ? formatMoney(stripeTotal, "EUR") : undefined}
          href="#stripe"
          highlight
        />
        <StatTile
          tone="sky"
          icon={CalendarClock}
          label="Bientôt"
          value={soon.length}
          hint={soon.length ? totalSoon : undefined}
          href="#bientot"
        />
        <StatTile
          tone="rose"
          icon={Lock}
          label="Bloqués"
          value={held.length}
          hint={held.length ? totalHeld : undefined}
          href="#bloques"
          highlight
        />
        <StatTile
          tone="fuchsia"
          icon={RotateCcw}
          label="Remboursements à faire"
          value={refunds.length}
          hint={refunds.length ? formatPrice(totalRefunds) : undefined}
          href="#remboursements"
          highlight
        />
        <StatTile tone="emerald" icon={History} label="Versements faits" value={history.length} href="#historique" />
      </div>

      <section id="a-verser" className="mb-8 scroll-mt-20">
        <SectionHeader title={`À verser à la main · ${totalDue}`} count={ready.length} tone="amber" />
        {ready.length === 0 ? (
          <EmptyState>
            Rien à verser à la main : FCFA {delay} après la livraison ; euros sans compte Stripe le
            lundi qui suit la livraison.
          </EmptyState>
        ) : (
          <Box tone="amber">
            {ready.map((d) => (
              <div key={`${d.courier.id}:${d.currency}`} className="flex flex-wrap items-center gap-3 p-4 pt-5">
                <PersonAvatar name={d.courier.full_name} tone="amber" />
                <Link href={`/admin/logistic/livreurs/${d.courier.id}`} className="group min-w-0 flex-1">
                  <p className="truncate font-semibold group-hover:underline">{d.courier.full_name}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {d.count} envoi{d.count > 1 ? "s" : ""} livré{d.count > 1 ? "s" : ""} · depuis le{" "}
                    {formatDate(d.oldest)}
                  </p>
                  <p className="mt-1.5">
                    <PayoutTarget courier={d.courier} currency={d.currency} />
                  </p>
                </Link>
                <Amount tone="amber">{formatMoney(d.amount, d.currency)}</Amount>
                <PayoutButton
                  courierId={d.courier.id}
                  name={d.courier.full_name}
                  currency={d.currency}
                  amount={d.amount}
                  count={d.count}
                  defaultMethod={d.courier.payout_method}
                  number={d.courier.payout_number}
                  ibanHolder={d.courier.payout_iban_holder ?? null}
                  iban={d.courier.payout_iban ?? null}
                />
                <DisputedWarning ids={d.disputed} />
              </div>
            ))}
          </Box>
        )}
      </section>

      <section id="stripe" className="mb-8 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionHeader title={`Stripe · lundi · ${formatMoney(stripeTotal, "EUR")}`} count={stripeCount} tone="blue" />
          {stripeCount > 0 && (
            <StripeValidateButton total={stripeTotal} count={stripeCount} couriers={stripeDue.length} />
          )}
        </div>
        <p className="text-muted-foreground -mt-1 mb-3 text-sm">
          Courses en euros livrées avant ce lundi, par des livreurs au compte Stripe prêt. Bloquez ce
          qui pose problème, puis validez : Stripe envoie la part du livreur sur son compte Stripe, puis
          sur sa banque. Les frais Stripe restent sur la part de Jalofa.
        </p>
        {stripeDue.length === 0 ? (
          <EmptyState>Rien à valider : les courses de la semaine passent le lundi suivant.</EmptyState>
        ) : (
          <Box tone="blue">
            {stripeDue.map((s) => (
              <div key={s.courier.id} className="p-4 pt-5">
                <div className="flex flex-wrap items-center gap-3">
                  <PersonAvatar name={s.courier.full_name} tone="blue" />
                  <Link href={`/admin/logistic/livreurs/${s.courier.id}`} className="group min-w-0 flex-1">
                    <p className="truncate font-semibold group-hover:underline">{s.courier.full_name}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Pill tone="blue">
                        {s.deliveries.length} envoi{s.deliveries.length > 1 ? "s" : ""}
                      </Pill>
                      <Pill tone="violet" icon={CreditCard}>
                        Stripe {s.courier.stripe_account_id}
                      </Pill>
                    </p>
                  </Link>
                  <Amount tone="blue">{formatMoney(s.amount, "EUR")}</Amount>
                  <StripeValidateButton
                    total={s.amount}
                    count={s.deliveries.length}
                    couriers={1}
                    courierId={s.courier.id}
                    name={s.courier.full_name}
                  />
                </div>
                <div className="mt-3 space-y-1.5 border-l-2 border-blue-500/30 pl-3">
                  {s.deliveries.map((d) => (
                    <div
                      key={d.id}
                      className={cn(
                        "text-muted-foreground flex flex-wrap items-center gap-2 rounded-lg px-2 py-1 text-xs",
                        d.disputed && "bg-rose-500/10",
                      )}
                    >
                      <Link href={`/admin/logistic/envois/${d.id}`} className="hover:underline">
                        Livré le {formatDate(d.delivered_at)}
                      </Link>
                      {d.disputed && (
                        <Pill tone="rose" icon={AlertTriangle}>
                          Incident ouvert
                        </Pill>
                      )}
                      <span className="text-foreground ml-auto font-semibold">
                        {formatMoney(d.courier_amount_fcfa, "EUR")}
                      </span>
                      <PayoutHoldButton deliveryId={d.id} courierId={d.courier_id} held={false} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </Box>
        )}
        {stripeNext.length > 0 && (
          <p className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-blue-500/10 px-3 py-2 text-sm text-blue-700 dark:text-blue-400">
            <CalendarDays className="size-4 shrink-0" />
            <span>
              <span className="font-semibold">Lundi prochain : {formatMoney(stripeNextTotal, "EUR")}</span> ·{" "}
              {stripeNext.map((s) => `${s.courier.full_name} (${formatMoney(s.amount, "EUR")})`).join(", ")}.
            </span>
          </p>
        )}
      </section>

      {soon.length > 0 && (
        <section id="bientot" className="mb-8 scroll-mt-20">
          <SectionHeader title={`Bientôt · ${totalSoon}`} count={soon.length} tone="sky" />
          <p className="text-muted-foreground -mt-1 mb-3 text-sm">
            Livré depuis moins de {delay} (euros : avant ce lundi) : versé normalement à la fin du
            délai. Pour payer un livreur plus tôt, appuyez sur « Verser maintenant ».
          </p>
          <Box tone="sky">
            {soon.map((d) => {
              const r = readyOf(d.courier.id, d.currency);
              return (
                <div key={`${d.courier.id}:${d.currency}`} className="flex flex-wrap items-center gap-3 p-4 pt-5">
                  <PersonAvatar name={d.courier.full_name} tone="sky" />
                  <Link href={`/admin/logistic/livreurs/${d.courier.id}`} className="group min-w-0 flex-1">
                    <p className="truncate font-semibold group-hover:underline">{d.courier.full_name}</p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {d.count} envoi{d.count > 1 ? "s" : ""} · première livraison le {formatDate(d.oldest)}
                    </p>
                  </Link>
                  <Amount tone="sky">{formatMoney(d.amount, d.currency)}</Amount>
                  <PayoutButton
                    early
                    delayDays={delayDays}
                    courierId={d.courier.id}
                    name={d.courier.full_name}
                    currency={d.currency}
                    amount={d.amount + (r?.amount ?? 0)}
                    count={d.count + (r?.count ?? 0)}
                    defaultMethod={d.courier.payout_method}
                    number={d.courier.payout_number}
                    ibanHolder={d.courier.payout_iban_holder ?? null}
                    iban={d.courier.payout_iban ?? null}
                  />
                  <DisputedWarning ids={[...(d.disputed ?? []), ...(r?.disputed ?? [])]} />
                </div>
              );
            })}
          </Box>
        </section>
      )}

      {held.length > 0 && (
        <section id="bloques" className="mb-8 scroll-mt-20">
          <SectionHeader title={`Versements bloqués · ${totalHeld}`} count={held.length} tone="rose" />
          <Box tone="rose" className="bg-rose-500/5">
            {held.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center gap-3 p-4 pt-5">
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", TONES.rose.tile)}>
                  <Lock className="size-4" />
                </span>
                <Link href={`/admin/logistic/envois/${d.id}`} className="group min-w-0 flex-1">
                  <p className="truncate font-semibold group-hover:underline">{d.courier?.full_name ?? "—"}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">Livré le {formatDate(d.delivered_at)}</p>
                  <p className="mt-1.5 text-xs text-rose-700 dark:text-rose-400">
                    Motif : {d.payout_hold_reason ?? "—"}
                  </p>
                </Link>
                <Amount tone="rose">{formatMoney(d.courier_amount_fcfa, d.currency ?? "XOF")}</Amount>
                <PayoutHoldButton deliveryId={d.id} courierId={d.courier_id} held />
              </div>
            ))}
          </Box>
        </section>
      )}

      <section id="remboursements" className="mb-8 scroll-mt-20">
        <SectionHeader
          title={`Remboursements à faire à la main · ${formatPrice(totalRefunds)}`}
          count={refunds.length}
          tone="fuchsia"
        />
        <p className="text-muted-foreground -mt-1 mb-3 text-sm">
          Envois en 2 étapes : une étape est tombée (livreur local qui refuse, par exemple) alors que
          l&apos;autre continue. Bictorys ne rembourse qu&apos;un paiement entier : rendez cette part au
          client vous-même, puis enregistrez la référence.
        </p>
        {refunds.length === 0 ? (
          <EmptyState>Aucun remboursement partiel en attente.</EmptyState>
        ) : (
          <Box tone="fuchsia">
            {refunds.map((r) => (
              <div key={r.delivery_id} className="flex flex-wrap items-center gap-3 p-4 pt-5">
                <PersonAvatar name={r.sender_name} tone="fuchsia" />
                <Link href={`/admin/logistic/envois/${r.delivery_id}`} className="group min-w-0 flex-1">
                  <p className="truncate font-semibold group-hover:underline">{r.sender_name}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {DELIVERY_STATUS_LABELS[r.status]}
                    {r.since ? ` · depuis le ${formatDate(r.since)}` : ""}
                    {r.sender_phone ? ` · ${r.sender_phone}` : ""}
                  </p>
                  <p className="mt-1.5">
                    <Pill tone="fuchsia" icon={Wallet}>
                      Payé par {PAYMENT_METHOD_LABELS[r.payment_method]}
                    </Pill>
                  </p>
                </Link>
                <Amount tone="fuchsia">{formatPrice(r.price_fcfa)}</Amount>
                <PartialRefundButton
                  deliveryId={r.delivery_id}
                  name={r.sender_name}
                  phone={r.sender_phone}
                  amount={r.price_fcfa}
                  method={PAYMENT_METHOD_LABELS[r.payment_method]}
                />
              </div>
            ))}
          </Box>
        )}
      </section>

      <section id="historique" className="scroll-mt-20">
        <SectionHeader title="Historique" count={history.length} tone="emerald" />
        {history.length === 0 ? (
          <EmptyState>Aucun versement enregistré.</EmptyState>
        ) : (
          <Box tone="emerald">
            {history.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-3 p-4 pt-5">
                <PersonAvatar name={p.courier?.full_name ?? "?"} tone="emerald" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.courier?.full_name ?? "—"}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                    <Pill tone="emerald" icon={CalendarDays}>
                      {formatDate(p.created_at)}
                    </Pill>
                    <Pill tone={METHOD_TONE[p.method] ?? "teal"} icon={Wallet}>
                      {PAYOUT_METHOD_LABELS[p.method]}
                    </Pill>
                    <span className="text-muted-foreground">
                      réf. {p.reference}
                      {p.note ? ` · ${p.note}` : ""}
                    </span>
                  </p>
                </div>
                <span className="text-right">
                  <span className={cn("block font-bold tabular-nums", TONES.emerald.text)}>
                    {formatMoney(p.amount_fcfa, p.currency)}
                  </span>
                  {p.fee_fcfa ? (
                    <span className="text-muted-foreground block text-xs">+ {formatPrice(p.fee_fcfa)} de frais</span>
                  ) : null}
                </span>
              </div>
            ))}
          </Box>
        )}
      </section>
    </AdminPage>
  );
}
