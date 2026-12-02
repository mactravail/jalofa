"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, RotateCcw, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveAppSettings } from "@/lib/actions/logistic-control";
import { TONES, type Tone } from "@/components/admin/tones";
import { cn } from "@/lib/utils";

/**
 * Un bloc de réglages : quelques champs et son propre bouton « Enregistrer ».
 * Seuls les champs de ce bloc sont envoyés ; la base vérifie chaque valeur et
 * garde l'ancienne dans le journal des changements.
 */

type Value = string | number | boolean | null;

/** dependsOn : champ lié à un interrupteur, grisé tant qu'il est éteint. */
type Common = { key: string; label: string; hint?: string; dependsOn?: string };

export type Field =
  | (Common & { kind: "toggle"; danger?: string; onLabel?: string; offLabel?: string })
  | (Common & { kind: "number"; suffix?: string; step?: number; min?: number; max?: number })
  | (Common & { kind: "text"; placeholder?: string })
  | (Common & { kind: "textarea"; placeholder?: string; lang?: "fr" | "it" });

export function SettingsSection({
  id,
  icon: Icon,
  tone = "sky",
  title,
  description,
  fields,
  initial,
  preview,
}: {
  /** Ancre de la section (liens du tableau d'état). */
  id?: string;
  icon?: LucideIcon;
  tone?: Tone;
  title: string;
  description: string;
  fields: Field[];
  initial: Record<string, Value>;
  /** Petit aperçu calculé à partir des valeurs en cours (ex. exemple de prix). */
  preview?: (v: Record<string, Value>) => React.ReactNode;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [values, setValues] = useState<Record<string, Value>>(initial);
  const dirty = useMemo(
    () => fields.some((f) => String(values[f.key] ?? "") !== String(initial[f.key] ?? "")),
    [fields, values, initial],
  );

  const set = (k: string, v: Value) => setValues((s) => ({ ...s, [k]: v }));

  const save = () => {
    // Confirmation des interrupteurs sensibles (maintenance, pause…).
    for (const f of fields) {
      if (f.kind === "toggle" && f.danger && values[f.key] !== initial[f.key] && values[f.key] === true) {
        if (!window.confirm(f.danger)) return;
      }
    }
    const patch: Record<string, Value> = {};
    for (const f of fields) {
      const v = values[f.key];
      if (f.kind === "number") {
        const n = typeof v === "number" ? v : Number(String(v ?? "").replace(",", "."));
        if (!Number.isFinite(n)) {
          toast.error(`« ${f.label} » : entrez un nombre.`);
          return;
        }
        patch[f.key] = n;
      } else if (f.kind === "toggle") {
        patch[f.key] = v === true;
      } else {
        patch[f.key] = typeof v === "string" ? v : "";
      }
    }
    start(async () => {
      const res = await saveAppSettings(patch);
      if (res.ok) {
        toast.success(`${title} : enregistré. L'app l'applique à sa prochaine ouverture.`);
        router.refresh();
      } else {
        toast.error(res.error);
      }
    });
  };

  const t = TONES[tone];
  const labelOf = (k: string) => fields.find((f) => f.key === k)?.label ?? k;

  return (
    <section
      id={id}
      className={cn("bg-card scroll-mt-6 rounded-2xl border transition-colors", dirty && t.border)}
    >
      <header
        className={cn(
          "flex items-start gap-3 rounded-t-2xl border-b bg-gradient-to-r to-transparent p-4 sm:p-5",
          t.glow,
        )}
      >
        {Icon && (
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", t.tile)}>
            <Icon className="size-5" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-muted-foreground mt-0.5 text-sm">{description}</p>
        </div>
      </header>

      <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
        {fields.map((f) => {
          const off = f.dependsOn !== undefined && values[f.dependsOn] !== true;
          return (
            <FieldInput
              key={f.key}
              field={f}
              tone={tone}
              value={values[f.key]}
              changed={String(values[f.key] ?? "") !== String(initial[f.key] ?? "")}
              dimmed={off && f.dependsOn ? `Affiché quand « ${labelOf(f.dependsOn)} » est activé.` : undefined}
              onChange={(v) => set(f.key, v)}
            />
          );
        })}
      </div>

      {preview && (
        <div className={cn("mx-4 mb-4 rounded-xl border p-3 text-sm sm:mx-5 sm:mb-5", t.soft, t.border)}>
          {preview(values)}
        </div>
      )}

      {/* Tant qu'il reste des changements, la barre d'enregistrement reste visible en bas de l'écran. */}
      <footer
        className={cn(
          "bg-card flex flex-wrap items-center gap-2 rounded-b-2xl border-t px-4 py-3 sm:px-5",
          dirty && "sticky bottom-0 z-10 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.5)]",
        )}
      >
        <Button disabled={pending || !dirty} onClick={save}>
          {pending ? <Loader2 className="animate-spin" /> : <Check />} Enregistrer
        </Button>
        {dirty ? (
          <>
            <Button variant="ghost" disabled={pending} onClick={() => setValues(initial)}>
              <RotateCcw /> Annuler les changements
            </Button>
            <span className={cn("ml-auto flex items-center gap-1.5 text-xs font-medium", t.text)}>
              <span className={cn("size-2 animate-pulse rounded-full", t.solid)} />
              Modifications non enregistrées
            </span>
          </>
        ) : (
          <span className="text-muted-foreground ml-auto flex items-center gap-1.5 text-xs">
            <Check className="size-3.5 text-emerald-500" /> À jour
          </span>
        )}
      </footer>
    </section>
  );
}

function FieldInput({
  field: f,
  tone,
  value,
  changed,
  dimmed,
  onChange,
}: {
  field: Field;
  tone: Tone;
  value: Value;
  /** Valeur différente de celle enregistrée. */
  changed: boolean;
  /** Pourquoi le champ est grisé (interrupteur lié éteint). */
  dimmed?: string;
  onChange: (v: Value) => void;
}) {
  const id = `set-${f.key}`;
  const t = TONES[tone];

  if (f.kind === "toggle") {
    const on = value === true;
    // Un interrupteur « d'urgence » allumé (maintenance, pause) passe au rouge.
    const alarm = on && !!f.danger;
    return (
      <div className="sm:col-span-2">
        <button
          type="button"
          role="switch"
          aria-checked={on}
          id={id}
          onClick={() => onChange(!on)}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors",
            alarm ? "border-rose-500/40 bg-rose-500/10" : on ? cn(t.border, t.soft) : "hover:bg-accent/50",
          )}
        >
          <span
            className={cn(
              "inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
              alarm ? "bg-rose-500" : on ? t.solid : "bg-muted-foreground/30",
            )}
          >
            <span
              className={cn("size-5 rounded-full bg-white shadow transition-transform", on && "translate-x-5")}
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
              {f.label}
              {changed && <ChangedDot tone={tone} />}
            </span>
            {f.hint && <span className="text-muted-foreground mt-0.5 block text-xs">{f.hint}</span>}
          </span>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
              alarm
                ? "bg-rose-500 text-white"
                : on
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "bg-muted text-muted-foreground",
            )}
          >
            {on ? (f.onLabel ?? "Activé") : (f.offLabel ?? "Désactivé")}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className={cn("space-y-1.5 transition-opacity", dimmed && "opacity-55")}>
      <Label htmlFor={id} className="flex flex-wrap items-center gap-2">
        {f.kind === "textarea" && f.lang && (
          <span
            className={cn(
              "rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide",
              f.lang === "fr" ? "bg-blue-500/15 text-blue-600 dark:text-blue-400" : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
            )}
          >
            {f.lang === "fr" ? "FR" : "IT"}
          </span>
        )}
        {f.label}
        {changed && <ChangedDot tone={tone} />}
      </Label>
      {f.kind === "textarea" ? (
        <Textarea
          id={id}
          rows={2}
          value={String(value ?? "")}
          placeholder={f.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : f.kind === "number" ? (
        <div className="flex items-center gap-2">
          <Input
            id={id}
            type="number"
            inputMode="decimal"
            step={f.step ?? 1}
            min={f.min}
            max={f.max}
            value={value === null || value === undefined ? "" : String(value)}
            onChange={(e) => onChange(e.target.value)}
            className="max-w-36 text-base font-semibold"
          />
          {f.suffix && <span className={cn("text-sm font-medium", t.text)}>{f.suffix}</span>}
        </div>
      ) : (
        <Input id={id} value={String(value ?? "")} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
      {(dimmed ?? f.hint) && <p className="text-muted-foreground text-xs">{dimmed ?? f.hint}</p>}
    </div>
  );
}

/** Petit repère « modifié » à côté du libellé d'un champ changé. */
function ChangedDot({ tone }: { tone: Tone }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium", TONES[tone].text)}>
      <span className={cn("size-1.5 rounded-full", TONES[tone].solid)} /> modifié
    </span>
  );
}
