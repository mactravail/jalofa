"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Check, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { resetAppContent, saveAppContent, type SectionInput } from "@/lib/actions/logistic-control";

/**
 * Éditeur d'une page de textes de l'app : une liste de sections (titre +
 * texte), en français, en italien et en anglais (08/12/2026). Italien ou
 * anglais vide = le français est montré.
 * Repères remplacés par l'app et le site : {commission}, {frais_service} et {delai_versement}.
 */
export function ContentEditor({ pageKey, initial }: { pageKey: string; initial: SectionInput[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [sections, setSections] = useState<SectionInput[]>(initial);
  const dirty = JSON.stringify(sections) !== JSON.stringify(initial);

  const update = (i: number, patch: Partial<SectionInput>) =>
    setSections((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: -1 | 1) =>
    setSections((s) => {
      const j = i + d;
      if (j < 0 || j >= s.length) return s;
      const c = [...s];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
  const remove = (i: number) => {
    if (!window.confirm("Supprimer cette section ?")) return;
    setSections((s) => s.filter((_, j) => j !== i));
  };

  const save = () =>
    start(async () => {
      const res = await saveAppContent(pageKey, sections);
      if (res.ok) {
        toast.success("Texte enregistré. Il apparaît dans l'app à la prochaine ouverture de la page.");
        router.refresh();
      } else toast.error(res.error);
    });

  const reset = () => {
    if (!window.confirm("Remettre le texte d'origine ? Vos modifications de cette page seront perdues.")) return;
    start(async () => {
      const res = await resetAppContent(pageKey);
      if (res.ok) {
        toast.success("Texte d'origine remis.");
        // La page remonte l'éditeur avec le texte d'origine (clé = date de mise à jour).
        router.refresh();
      } else toast.error(res.error);
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-muted/50 rounded-lg p-3 text-sm">
        Écrivez <code className="bg-background rounded px-1">{"{commission}"}</code>,{" "}
        <code className="bg-background rounded px-1">{"{frais_service}"}</code> ou{" "}
        <code className="bg-background rounded px-1">{"{delai_versement}"}</code> (ex. « 3 jours ») : l&apos;app et le site les
        remplacent par les valeurs en vigueur (page Réglages). Pour une liste, commencez chaque ligne par « • ». Laissez l&apos;italien ou l&apos;anglais vide pour montrer le français.
      </div>

      {sections.map((s, i) => (
        <div key={i} className="bg-card rounded-xl border p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-muted-foreground text-sm font-medium">Section {i + 1}</p>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" aria-label="Monter" disabled={i === 0} onClick={() => move(i, -1)}>
                <ArrowUp />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Descendre"
                disabled={i === sections.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Supprimer" onClick={() => remove(i)}>
                <Trash2 />
              </Button>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="space-y-2">
              <Label>Titre (français)</Label>
              <Input value={s.title_fr} onChange={(e) => update(i, { title_fr: e.target.value })} />
              <Label>Texte (français)</Label>
              <Textarea rows={5} value={s.body_fr} onChange={(e) => update(i, { body_fr: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Titre (italien)</Label>
              <Input value={s.title_it} onChange={(e) => update(i, { title_it: e.target.value })} />
              <Label>Texte (italien)</Label>
              <Textarea rows={5} value={s.body_it} onChange={(e) => update(i, { body_it: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Titre (anglais)</Label>
              <Input value={s.title_en} onChange={(e) => update(i, { title_en: e.target.value })} />
              <Label>Texte (anglais)</Label>
              <Textarea rows={5} value={s.body_en} onChange={(e) => update(i, { body_en: e.target.value })} />
            </div>
          </div>
        </div>
      ))}

      <Button
        variant="outline"
        onClick={() => setSections((s) => [...s, { title_fr: "", body_fr: "", title_it: "", body_it: "", title_en: "", body_en: "" }])}
      >
        <Plus /> Ajouter une section
      </Button>

      <div className="bg-background/95 sticky bottom-0 flex flex-wrap gap-2 border-t py-3">
        <Button disabled={pending || !dirty} onClick={save}>
          {pending ? <Loader2 className="animate-spin" /> : <Check />} Enregistrer
        </Button>
        {dirty && (
          <Button variant="ghost" disabled={pending} onClick={() => setSections(initial)}>
            Annuler les changements
          </Button>
        )}
        <Button variant="ghost" className="ml-auto" disabled={pending} onClick={reset}>
          <RotateCcw /> Remettre le texte d&apos;origine
        </Button>
      </div>
    </div>
  );
}
