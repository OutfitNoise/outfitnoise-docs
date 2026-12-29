import type { Metadata } from "next";
import { isSection } from "@/config/sections";
import { DEFAULT_LOCALE, LOCALE_LIST, LOCALES, type Locale } from "@/i18n/config";

/** `path` is the address without the language: "" or "/ai/connect". Every page exists in every language. */
export const languageAlternates = (path: string, base = "") => ({
  ...Object.fromEntries(LOCALE_LIST.map((l) => [l, `${base}/${l}${path}`])),
  "x-default": `${base}/${DEFAULT_LOCALE}${path}`,
});

export function pageMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
}): Metadata {
  const section = path.split("/")[1] ?? "";
  const image = {
    url: `/social/${locale}/${isSection(section) ? section : "home"}.jpg`,
    type: "image/jpeg",
    width: 1200,
    height: 630,
    alt: title,
  };
  return {
    title: path ? title : { absolute: title },
    description,
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    alternates: { canonical: `/${locale}${path}`, languages: languageAlternates(path) },
    openGraph: {
      type: path ? "article" : "website",
      siteName: "OUTFITNOISE Docs",
      title,
      description,
      url: `/${locale}${path}`,
      locale: LOCALES[locale].openGraph,
      alternateLocale: LOCALE_LIST.filter((l) => l !== locale).map((l) => LOCALES[l].openGraph),
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
