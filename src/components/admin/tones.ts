/**
 * Les couleurs de l'administration : une teinte par rubrique du menu
 * (reprise sur l'icône de la page ouverte), et par bloc de réglages.
 * Les classes sont écrites en entier pour que Tailwind les trouve.
 */
export type Tone =
  | "sky"
  | "emerald"
  | "violet"
  | "amber"
  | "orange"
  | "fuchsia"
  | "teal"
  | "rose"
  | "blue";

export type ToneClasses = {
  /** Pastille d'icône : fond teinté + icône colorée. */
  tile: string;
  /** Texte coloré. */
  text: string;
  /** Fond très léger (entrée active, encart). */
  soft: string;
  /** Couleur pleine (trait, point, interrupteur allumé). */
  solid: string;
  /** Bord teinté. */
  border: string;
  /** Dégradé léger pour un en-tête. */
  glow: string;
};

export const TONES: Record<Tone, ToneClasses> = {
  sky: {
    tile: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
    text: "text-sky-600 dark:text-sky-400",
    soft: "bg-sky-500/10",
    solid: "bg-sky-500",
    border: "border-sky-500/30",
    glow: "from-sky-500/15",
  },
  emerald: {
    tile: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    text: "text-emerald-600 dark:text-emerald-400",
    soft: "bg-emerald-500/10",
    solid: "bg-emerald-500",
    border: "border-emerald-500/30",
    glow: "from-emerald-500/15",
  },
  violet: {
    tile: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
    text: "text-violet-600 dark:text-violet-400",
    soft: "bg-violet-500/10",
    solid: "bg-violet-500",
    border: "border-violet-500/30",
    glow: "from-violet-500/15",
  },
  amber: {
    tile: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    text: "text-amber-600 dark:text-amber-400",
    soft: "bg-amber-500/10",
    solid: "bg-amber-500",
    border: "border-amber-500/30",
    glow: "from-amber-500/15",
  },
  orange: {
    tile: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
    text: "text-orange-600 dark:text-orange-400",
    soft: "bg-orange-500/10",
    solid: "bg-orange-500",
    border: "border-orange-500/30",
    glow: "from-orange-500/15",
  },
  fuchsia: {
    tile: "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400",
    text: "text-fuchsia-600 dark:text-fuchsia-400",
    soft: "bg-fuchsia-500/10",
    solid: "bg-fuchsia-500",
    border: "border-fuchsia-500/30",
    glow: "from-fuchsia-500/15",
  },
  teal: {
    tile: "bg-teal-500/15 text-teal-600 dark:text-teal-400",
    text: "text-teal-600 dark:text-teal-400",
    soft: "bg-teal-500/10",
    solid: "bg-teal-500",
    border: "border-teal-500/30",
    glow: "from-teal-500/15",
  },
  rose: {
    tile: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
    text: "text-rose-600 dark:text-rose-400",
    soft: "bg-rose-500/10",
    solid: "bg-rose-500",
    border: "border-rose-500/30",
    glow: "from-rose-500/15",
  },
  blue: {
    tile: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
    text: "text-blue-600 dark:text-blue-400",
    soft: "bg-blue-500/10",
    solid: "bg-blue-500",
    border: "border-blue-500/30",
    glow: "from-blue-500/15",
  },
};
