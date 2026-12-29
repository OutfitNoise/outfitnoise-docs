import { loader } from "fumadocs-core/source";
import { metaSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";
import { DEFAULT_LOCALE, LOCALE_LIST } from "@/i18n/config";
import { pageSchema } from "./page-schema";

const docs = defineDocs({
  dir: "content/docs",
  docs: { schema: pageSchema },
  meta: { schema: metaSchema },
});

/** Every article in every language. A page without a translation is an error of docs:validate, so nothing falls back. */
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: "/",
  i18n: { languages: LOCALE_LIST, defaultLanguage: DEFAULT_LOCALE, parser: "dir", fallbackLanguage: null },
});
export type DocPage = ReturnType<typeof source.getPages>[number];
