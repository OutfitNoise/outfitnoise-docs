import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { LOCALE_LIST } from "@/i18n/config";
import { languageAlternates } from "@/lib/metadata";
import { source } from "@/lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...source.getPages(LOCALE_LIST[0]).map((page) => `/${page.slugs.join("/")}`)];
  return paths.flatMap((path) =>
    LOCALE_LIST.map((locale) => ({ url: `${SITE_URL}/${locale}${path}`, alternates: { languages: languageAlternates(path, SITE_URL) } })),
  );
}
