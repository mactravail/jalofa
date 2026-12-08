import { Activity, Clock, Download, PackageX, Smartphone, Trash2, UserMinus, Users } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { StatCard } from "@/components/admin/stat-card";
import { EmptyState, FilterTabs, SectionHeader, formatDate, formatDateTime } from "@/components/admin/logistic/parts";
import { RefreshAppStatsButton } from "@/components/admin/logistic/control/app-stats";
import {
  DELETION_REASON_LABELS,
  formatDuration,
  getAppMetrics,
  getAppPlatforms,
  type AppPlatforms,
  type MetricsDay,
} from "@/lib/logistic/app-metrics";
import { cn } from "@/lib/utils";

const PERIODS: Record<string, number> = { "7": 7, "90": 90, "365": 365 };
const n = (v: number | null | undefined) => Number(v ?? 0).toLocaleString("fr-FR");

/** Histogramme jour par jour, sans bibliothèque (une ou deux séries). */
function DailyBars({
  series,
  values,
  colors,
  legend,
  format = n,
}: {
  series: MetricsDay[];
  values: ((d: MetricsDay) => number)[];
  colors: string[];
  legend: string[];
  format?: (v: number) => string;
}) {
  const max = Math.max(1, ...series.flatMap((d) => values.map((v) => v(d))));
  const total = values.map((v) => series.reduce((s, d) => s + v(d), 0));
  return (
    <div className="bg-card rounded-xl border p-4">
      <div className="mb-3 flex flex-wrap gap-4 text-xs">
        {legend.map((l, i) => (
          <span key={l} className="text-muted-foreground flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-sm", colors[i])} />
            {l} <span className="text-foreground font-semibold">{format(total[i])}</span>
          </span>
        ))}
        <span className="text-muted-foreground ml-auto">max {format(max)} / jour</span>
      </div>
      <div className="flex h-36 items-end gap-px">
        {series.map((d) => (
          <div
            key={d.day}
            className="flex h-full min-w-0 flex-1 items-end justify-center gap-px"
            title={`${formatDate(d.day)} · ${legend.map((l, i) => `${l} : ${format(values[i](d))}`).join(" · ")}`}
          >
            {values.map((v, i) => (
              <div
                key={i}
                className={cn("w-full rounded-t-sm", colors[i])}
                style={{ height: `${(v(d) / max) * 100}%`, minHeight: v(d) > 0 ? 2 : 0 }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="text-muted-foreground mt-1 flex justify-between text-[11px]">
        <span>{formatDate(series[0]?.day)}</span>
        <span>{formatDate(series[series.length - 1]?.day)}</span>
      </div>
    </div>
  );
}

const PLATFORM_LABELS: Record<string, string> = { android: "Android", ios: "iPhone" };
const pct = (part: number, all: number) => (all > 0 ? `${Math.round((part / all) * 100)} %` : "—");

/** Tableau Android / iPhone : téléphones, actifs, temps passé. */
function PlatformSplit({ p }: { p: AppPlatforms }) {
  const sum = (k: "installed" | "active_month") => p.platforms.reduce((s, x) => s + Number(x[k] ?? 0), 0);
  const installedAll = sum("installed");
  const activeAll = sum("active_month");
  return (
    <div className="bg-card overflow-x-auto rounded-xl border">
      <table className="w-full text-sm">
        <thead className="text-muted-foreground text-left text-xs">
          <tr className="border-b">
            <th className="p-3 font-medium"></th>
            <th className="p-3 font-medium">Ont l&apos;app</th>
            <th className="p-3 font-medium">Actifs 30 j</th>
            <th className="p-3 font-medium">Actifs 7 j</th>
            <th className="p-3 font-medium">Actifs 24 h</th>
            <th className="p-3 font-medium">Téléchargements ({p.days} j)</th>
            <th className="p-3 font-medium">Désinstallations ({p.days} j)</th>
            <th className="p-3 font-medium">Temps ({p.days} j)</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {p.platforms.map((x) => (
            <tr key={x.platform}>
              <td className="p-3 font-medium">
                <span
                  className={cn(
                    "mr-2 inline-block size-2.5 rounded-sm",
                    x.platform === "ios" ? "bg-slate-500" : "bg-emerald-500",
                  )}
                />
                {PLATFORM_LABELS[x.platform] ?? x.platform}
              </td>
              <td className="p-3">
                <span className="font-semibold">{n(x.installed)}</span>
                <span className="text-muted-foreground ml-1 text-xs">{pct(x.installed, installedAll)}</span>
              </td>
              <td className="p-3">
                <span className="font-semibold">{n(x.active_month)}</span>
                <span className="text-muted-foreground ml-1 text-xs">{pct(x.active_month, activeAll)}</span>
              </td>
              <td className="p-3">{n(x.active_week)}</td>
              <td className="p-3">{n(x.active_day)}</td>
              <td className="p-3">{n(x.period_installs)}</td>
              <td className="p-3">{n(x.period_uninstalls)}</td>
              <td className="p-3">{formatDuration(x.seconds)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function LogisticAppStatsPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  const { periode } = await searchParams;
  const current = periode && periode in PERIODS ? periode : undefined;
  const days = current ? PERIODS[current] : 30;
  const [m, platforms] = await Promise.all([getAppMetrics(days), getAppPlatforms(days)]);
  const series = m?.series ?? [];
  // Actifs par jour, Android et iPhone, alignés sur la série principale.
  const byDay = new Map((platforms?.active_series ?? []).map((d) => [d.day, d]));

  return (
    <AdminPage
      title="Statistiques de l'app"
      subtitle="Téléchargements, désinstallations, utilisateurs actifs, temps passé dans Jalofa Moov et comptes supprimés."
    >
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <FilterTabs
          base="/admin/logistic/statistiques"
          param="periode"
          current={current}
          options={[
            { value: "7", label: "7 jours" },
            { value: undefined, label: "30 jours" },
            { value: "90", label: "90 jours" },
            { value: "365", label: "1 an" },
          ]}
        />
        <RefreshAppStatsButton />
      </div>

      {!m ? (
        <EmptyState>
          Statistiques indisponibles : la migration 20261127000005_app_usage_metrics.sql n&apos;est peut-être pas
          encore appliquée.
        </EmptyState>
      ) : (
        <div className="space-y-8">
          <section>
            <SectionHeader title={`Sur les ${m.days} derniers jours`} />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard
                icon={Download}
                label="Téléchargements"
                value={n(m.installs.period)}
                hint={`premiers lancements · ${n(m.installs.total)} depuis le début`}
                accent
                tone="emerald"
              />
              <StatCard
                icon={UserMinus}
                label="Désinstallations"
                value={n(m.installs.uninstalls)}
                hint={`${n(m.installs.installed)} téléphones ont encore l'app`}
                tone="rose"
              />
              <StatCard
                icon={Users}
                label="Utilisateurs actifs"
                value={n(m.active.month)}
                hint={`30 j · ${n(m.active.week)} sur 7 j · ${n(m.active.day)} sur 24 h`}
                tone="blue"
              />
              <StatCard
                icon={Clock}
                label="Temps par jour"
                value={formatDuration(m.usage.avg_daily_per_active)}
                hint={`par personne active · séance moyenne ${formatDuration(m.usage.avg_session)}`}
                tone="violet"
              />
              <StatCard
                icon={Trash2}
                label="Départs"
                value={n(m.deletions.period)}
                hint={`comptes supprimés · ${n(m.deletions.total)} depuis le début`}
                tone="amber"
              />
              <StatCard
                icon={Activity}
                label="Séances"
                value={n(m.usage.sessions)}
                hint={`${formatDuration(m.usage.seconds)} passées dans l'app au total`}
                tone="sky"
              />
              <StatCard
                icon={Users}
                label="Comptes actifs"
                value={n(m.active.accounts_month)}
                hint="connectés, sur 30 jours"
                tone="indigo"
              />
              <StatCard
                icon={PackageX}
                label="Inactifs"
                value={n(m.installs.dormant)}
                hint="app pas ouverte depuis 30 jours"
                tone="slate"
              />
            </div>
          </section>

          <section>
            <SectionHeader title="Téléchargements et désinstallations" tone="emerald" />
            <DailyBars
              series={series}
              values={[(d) => d.installs, (d) => d.uninstalls]}
              colors={["bg-emerald-500", "bg-rose-500"]}
              legend={["Téléchargements", "Désinstallations"]}
            />
          </section>

          {platforms && (
            <section>
              <SectionHeader title="Android et iPhone" tone="sky" />
              <PlatformSplit p={platforms} />
            </section>
          )}

          <section>
            <SectionHeader title="Utilisateurs actifs par jour" tone="sky" />
            {platforms ? (
              <DailyBars
                series={series}
                values={[(d) => byDay.get(d.day)?.android ?? 0, (d) => byDay.get(d.day)?.ios ?? 0]}
                colors={["bg-emerald-500", "bg-slate-500"]}
                legend={["Android", "iPhone"]}
              />
            ) : (
              <DailyBars
                series={series}
                values={[(d) => d.active]}
                colors={["bg-blue-500"]}
                legend={["Téléphones qui ont ouvert l'app"]}
              />
            )}
          </section>

          <section>
            <SectionHeader title="Temps passé dans l'app par jour" tone="violet" />
            <DailyBars
              series={series}
              values={[(d) => d.seconds]}
              colors={["bg-violet-500"]}
              legend={["Temps total"]}
              format={formatDuration}
            />
          </section>

          <section>
            <SectionHeader title="Google Play (chiffres officiels)" tone="orange" />
            {m.play.last_day ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                  <StatCard
                    icon={Download}
                    label="Installations Play"
                    value={n(m.play.installs)}
                    hint={`sur ${m.days} jours`}
                    tone="emerald"
                  />
                  <StatCard
                    icon={UserMinus}
                    label="Désinstallations Play"
                    value={n(m.play.uninstalls)}
                    hint={`sur ${m.days} jours`}
                    tone="rose"
                  />
                  <StatCard
                    icon={Smartphone}
                    label="Appareils actifs"
                    value={n(m.play.active_devices)}
                    hint={`au ${formatDate(m.play.last_day)}`}
                    tone="blue"
                  />
                </div>
                <DailyBars
                  series={series}
                  values={[(d) => d.play_installs ?? 0, (d) => d.play_uninstalls ?? 0]}
                  colors={["bg-emerald-500", "bg-rose-500"]}
                  legend={["Installations", "Désinstallations"]}
                />
                <p className="text-muted-foreground text-xs">
                  Importé le {formatDateTime(m.play.imported_at)}. Google Play publie ses chiffres avec 1 à 2 jours de
                  retard.
                </p>
              </div>
            ) : (
              <div className="bg-card text-muted-foreground rounded-xl border p-4 text-sm">
                Pas encore de chiffres Google Play. Ils arrivent tout seuls chaque matin dès que l&apos;app est publiée
                et que l&apos;accès aux rapports est donné. En attendant, les chiffres ci-dessus viennent de l&apos;app
                elle-même.
              </div>
            )}
          </section>

          <section>
            <SectionHeader title="Pourquoi les gens partent" tone="amber" count={Number(m.deletions.period ?? 0)} />
            {m.deletions.reasons.length === 0 ? (
              <EmptyState>Aucun compte supprimé sur la période.</EmptyState>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="bg-card divide-y rounded-xl border">
                  {m.deletions.reasons.map((r) => (
                    <div key={`${r.role}-${r.reason}`} className="flex items-center justify-between gap-3 p-3 text-sm">
                      <span>
                        {DELETION_REASON_LABELS[r.reason] ?? r.reason}
                        <span className="text-muted-foreground ml-2 text-xs">
                          {r.role === "courier" ? "livreur" : "client"}
                        </span>
                      </span>
                      <span className="font-semibold">{n(r.n)}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-card divide-y rounded-xl border">
                  {m.deletions.recent.map((r, i) => (
                    <div key={i} className="p-3 text-sm">
                      <p>
                        {DELETION_REASON_LABELS[r.reason] ?? r.reason}
                        <span className="text-muted-foreground ml-2 text-xs">
                          {r.role === "courier" ? "livreur" : "client"} · {formatDateTime(r.created_at)}
                        </span>
                      </p>
                      {r.details && <p className="text-muted-foreground mt-1 whitespace-pre-line">{r.details}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </AdminPage>
  );
}
