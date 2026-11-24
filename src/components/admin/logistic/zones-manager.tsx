"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Globe2, Loader2, MapPin, Pencil, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveCity, saveZone, type ActionResult } from "@/lib/actions/logistic";
import { cn } from "@/lib/utils";

/**
 * Villes et zones de Jalofa Logistic. Rien n'est codé en dur dans l'app : ce
 * que l'admin ajoute ou désactive ici apparaît (ou disparaît) aussitôt dans
 * les choix des expéditeurs et des livreurs. On désactive plutôt que de
 * supprimer, pour ne jamais casser un envoi passé.
 */

type Zone = { id: string; name: string; is_city_wide: boolean; is_active: boolean };
type City = { id: string; name: string; country: string; is_active: boolean; zones: Zone[] };

function useSave() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const save = (fn: () => Promise<ActionResult>, ok: string, after?: () => void) =>
    start(async () => {
      const res = await fn();
      if (res.ok) {
        toast.success(ok);
        after?.();
        router.refresh();
      } else toast.error(res.error);
    });
  return { pending, save };
}

export function ZonesManager({ cities }: { cities: City[] }) {
  const [adding, setAdding] = useState(false);
  return (
    <div className="space-y-4">
      {cities.map((city) => (
        <CityCard key={city.id} city={city} />
      ))}
      {adding ? (
        <NewCity onDone={() => setAdding(false)} />
      ) : (
        <Button variant="outline" onClick={() => setAdding(true)}>
          <Plus /> Ajouter une ville
        </Button>
      )}
    </div>
  );
}

function NewCity({ onDone }: { onDone: () => void }) {
  const { pending, save } = useSave();
  const [name, setName] = useState("");
  const [country, setCountry] = useState("Sénégal");
  return (
    <div className="bg-card rounded-xl border p-4">
      <p className="mb-3 font-medium">Nouvelle ville</p>
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <Input placeholder="Ville (ex. Thiès)" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Pays" value={country} onChange={(e) => setCountry(e.target.value)} />
        <div className="flex gap-2">
          <Button
            disabled={pending || !name.trim() || !country.trim()}
            onClick={() =>
              save(
                () => saveCity({ id: null, name, country, active: true }),
                `${name.trim()} ajoutée`,
                onDone,
              )
            }
          >
            {pending ? <Loader2 className="animate-spin" /> : <Check />} Ajouter
          </Button>
          <Button variant="ghost" size="icon" aria-label="Annuler" onClick={onDone}>
            <X />
          </Button>
        </div>
      </div>
      <p className="text-muted-foreground mt-2 text-xs">
        La ville entière est créée automatiquement comme lieu de départ ou d&apos;arrivée pour
        les voyages. Ajoutez ensuite ses zones si vous y faites des livraisons locales.
      </p>
    </div>
  );
}

function CityCard({ city }: { city: City }) {
  const { pending, save } = useSave();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(city.name);
  const [country, setCountry] = useState(city.country);
  const [newZone, setNewZone] = useState("");
  const local = city.zones.filter((z) => !z.is_city_wide);

  return (
    <div className={cn("bg-card rounded-xl border", !city.is_active && "opacity-70")}>
      <div className="flex flex-wrap items-center gap-2 border-b p-4">
        {editing ? (
          <>
            <Input className="max-w-48" value={name} onChange={(e) => setName(e.target.value)} />
            <Input className="max-w-40" value={country} onChange={(e) => setCountry(e.target.value)} />
            <Button
              size="sm"
              disabled={pending || !name.trim() || !country.trim()}
              onClick={() =>
                save(
                  () => saveCity({ id: city.id, name, country, active: city.is_active }),
                  "Ville modifiée",
                  () => setEditing(false),
                )
              }
            >
              <Check /> Enregistrer
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
              Annuler
            </Button>
          </>
        ) : (
          <>
            <Globe2 className="text-muted-foreground size-4" />
            <p className="font-semibold">
              {city.name} <span className="text-muted-foreground font-normal">· {city.country}</span>
            </p>
            <span className="text-muted-foreground text-xs">
              {local.length} zone{local.length > 1 ? "s" : ""}
            </span>
            <div className="ml-auto flex items-center gap-1">
              <Button size="icon-sm" variant="ghost" aria-label="Renommer" onClick={() => setEditing(true)}>
                <Pencil />
              </Button>
              <ActiveToggle
                active={city.is_active}
                pending={pending}
                onToggle={() =>
                  save(
                    () =>
                      saveCity({ id: city.id, name: city.name, country: city.country, active: !city.is_active }),
                    city.is_active ? `${city.name} désactivée` : `${city.name} activée`,
                  )
                }
              />
            </div>
          </>
        )}
      </div>

      <div className="p-4">
        {local.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2">
            {local.map((z) => (
              <ZoneChip key={z.id} zone={z} cityId={city.id} />
            ))}
          </ul>
        )}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newZone.trim()) return;
            save(
              () => saveZone({ id: null, cityId: city.id, name: newZone, active: true }),
              `${newZone.trim()} ajoutée à ${city.name}`,
              () => setNewZone(""),
            );
          }}
        >
          <Input
            className="max-w-64"
            placeholder={`Nouvelle zone à ${city.name}`}
            value={newZone}
            onChange={(e) => setNewZone(e.target.value)}
          />
          <Button type="submit" variant="outline" disabled={pending || !newZone.trim()}>
            <Plus /> Zone
          </Button>
        </form>
      </div>
    </div>
  );
}

function ZoneChip({ zone, cityId }: { zone: Zone; cityId: string }) {
  const { pending, save } = useSave();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(zone.name);

  if (editing) {
    return (
      <li className="flex items-center gap-1">
        <Input className="h-8 w-40" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        <Button
          size="icon-sm"
          aria-label="Enregistrer"
          disabled={pending || !name.trim()}
          onClick={() =>
            save(
              () => saveZone({ id: zone.id, cityId, name, active: zone.is_active }),
              "Zone renommée",
              () => setEditing(false),
            )
          }
        >
          <Check />
        </Button>
        <Button size="icon-sm" variant="ghost" aria-label="Annuler" onClick={() => setEditing(false)}>
          <X />
        </Button>
      </li>
    );
  }

  return (
    <li
      className={cn(
        "group flex items-center gap-1 rounded-full border py-1 pr-1 pl-3 text-sm",
        !zone.is_active && "text-muted-foreground border-dashed line-through",
      )}
    >
      <MapPin className="size-3 opacity-60" />
      <span>{zone.name}</span>
      <button
        type="button"
        aria-label={`Renommer ${zone.name}`}
        className="text-muted-foreground hover:text-foreground rounded-full p-1"
        onClick={() => setEditing(true)}
      >
        <Pencil className="size-3" />
      </button>
      <button
        type="button"
        disabled={pending}
        aria-label={zone.is_active ? `Désactiver ${zone.name}` : `Réactiver ${zone.name}`}
        title={zone.is_active ? "Désactiver" : "Réactiver"}
        className="text-muted-foreground hover:text-foreground rounded-full p-1"
        onClick={() =>
          save(
            () => saveZone({ id: zone.id, cityId, name: zone.name, active: !zone.is_active }),
            zone.is_active ? `${zone.name} désactivée` : `${zone.name} réactivée`,
          )
        }
      >
        {pending ? (
          <Loader2 className="size-3 animate-spin" />
        ) : zone.is_active ? (
          <X className="size-3" />
        ) : (
          <Plus className="size-3" />
        )}
      </button>
    </li>
  );
}

function ActiveToggle({
  active,
  pending,
  onToggle,
}: {
  active: boolean;
  pending: boolean;
  onToggle: () => void;
}) {
  return (
    <Button size="sm" variant={active ? "ghost" : "outline"} disabled={pending} onClick={onToggle}>
      {pending && <Loader2 className="animate-spin" />}
      {active ? "Désactiver" : "Activer"}
    </Button>
  );
}
