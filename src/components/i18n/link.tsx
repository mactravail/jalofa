"use client";

import NextLink from "next/link";
import { forwardRef, type ComponentProps } from "react";

import { useLocale } from "@/components/i18n/locale-provider";
import { localeSupportsPath, localizeHref } from "@/lib/i18n/config";

type LinkProps = ComponentProps<typeof NextLink>;

/**
 * `next/link` qui garde la langue : sur la version italienne, `/modeles`
 * devient `/it/modeles`. À importer à la place de `next/link` partout.
 */
const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ href, ...props }, ref) {
  const locale = useLocale();
  // Depuis une page anglaise (Moov) vers une page qui n'existe qu'en français
  // ou en italien : rechargement complet, pour que toute la page (en-tête
  // compris) passe en français au lieu de garder l'anglais.
  const path = typeof href === "string" ? href : href.pathname;
  if (locale === "en" && path?.startsWith("/") && !localeSupportsPath(locale, path)) {
    const { onClick, ...rest } = props;
    return (
      <NextLink
        ref={ref}
        href={href}
        {...rest}
        prefetch={false}
        onClick={(e) => {
          onClick?.(e);
          const newTab = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
          if (e.defaultPrevented || newTab || rest.target === "_blank") return;
          e.preventDefault();
          window.location.assign(e.currentTarget.href);
        }}
      />
    );
  }
  const localized =
    typeof href === "string"
      ? localizeHref(href, locale)
      : href.pathname
        ? { ...href, pathname: localizeHref(href.pathname, locale) }
        : href;
  return <NextLink ref={ref} href={localized} {...props} />;
});

export default Link;
