import Image from "next/image";

import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * Le logo JALOFA — lettres sable avec la tête au centre (logo image depuis le
 * 26/11/2026, remplace l'ancien logotype en Cormorant Garamond ; sable depuis
 * le 27/11/2026, avant : orange).
 *
 * Image : public/brand/jalofa-logo-sable.png (1935 × 377, fond transparent) —
 * logo sable #E2DCCE aux yeux orange (décision du propriétaire, 27/11/2026 ;
 * source : assets/brand/couleurs/logo-sable.png de l'app). Fait pour le fond
 * noir du site (thème sombre imposé). L'ancien logo orange reste dans
 * public/brand/jalofa-logo.png. Mêmes tailles qu'avant (xs → lg) ; en mode
 * `spread`, le logo occupe toute la largeur disponible.
 */
const LOGO_SRC = "/brand/jalofa-logo-sable.png";
const LOGO_W = 1935;
const LOGO_H = 377;

const SIZES = {
  xs: "h-4",
  sm: "h-6",
  md: "h-8",
  lg: "h-12",
} as const;

export function Wordmark({
  size = "md",
  spread = false,
  className,
}: {
  size?: keyof typeof SIZES;
  /** Logo pleine largeur. */
  spread?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={LOGO_SRC}
      alt={APP_NAME}
      width={LOGO_W}
      height={LOGO_H}
      priority
      className={cn(
        "inline-block max-w-none select-none",
        spread ? "h-auto w-full" : cn("w-auto", SIZES[size]),
        className,
      )}
    />
  );
}
