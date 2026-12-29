import "server-only";
import { initAdvancedSearch } from "fumadocs-core/search/server";
import { ENV_VARS } from "@/data/env";
import type { Locale } from "@/i18n/config";
import { exactHits, plain, type SearchHit, type SearchRecord } from "./search-exact";
import { source } from "./source";

const ENV_PAGE = "configuration/environment-variables";

/** Titles, headings and text of every article, plus the data of the variables, which stands in no article. */
async function buildIndex() {
  return Promise.all(
    source.getPages().map(async (page) => {
      const { structuredData } = await page.data.load();
      const locale = page.locale as Locale;
      const variables = page.slugs.join("/") === ENV_PAGE ? ENV_VARS : [];
      return {
        id: page.url,
        url: page.url,
        locale,
        title: page.data.title,
        description: page.data.description,
        structuredData: {
          headings: [
            ...structuredData.headings.map((h) => ({ ...h, content: plain(h.content) })),
            ...variables.map((v) => ({ id: v.name, content: v.name })),
          ],
          contents: [
            ...structuredData.contents.map((c) => ({ heading: c.heading, content: plain(c.content) })).filter((c) => c.content.length > 1),
            ...variables.map((v) => ({ heading: v.name, content: `${v.name}: ${v.purpose[locale]}` })),
            ...(page.data.keywords.length ? [{ heading: undefined, content: page.data.keywords.join(", ") }] : []),
          ],
        },
      };
    }),
  );
}

type Index = Awaited<ReturnType<typeof buildIndex>>;
type Prepared = { records: Record<string, SearchRecord[]>; engine: ReturnType<typeof initAdvancedSearch> };
/** Next.js loads this file once for the start of the server and once for the search. Both share one index. */
const shared = globalThis as { docsSearch?: Promise<Prepared> };
export const prepare = () =>
  (shared.docsSearch ??= buildIndex().then((index) => ({
    records: toRecords(index),
    engine: initAdvancedSearch({ indexes: index, localeFilter: true }),
  })));
function toRecords(index: Index) {
  const records: Record<string, SearchRecord[]> = {};
  for (const page of index) {
    const names = new Map(page.structuredData.headings.map((h) => [h.id, h.content]));
    const list = (records[page.locale] ??= []);
    list.push({ url: page.url, page: page.title, text: page.title });
    for (const h of page.structuredData.headings)
      list.push({ url: `${page.url}#${h.id}`, page: page.title, heading: h.content, text: h.content });
    for (const c of page.structuredData.contents)
      list.push({
        url: c.heading ? `${page.url}#${c.heading}` : page.url,
        page: page.title,
        heading: c.heading && names.get(c.heading),
        text: c.content,
      });
  }
  return records;
}

const MAX = 24;
/** Exact names and messages first, then what the search engine finds. Every place appears once. */
export async function searchDocs(query: string, locale: Locale): Promise<SearchHit[]> {
  const term = query.trim();
  if (term.length < 2) return [];
  const { records, engine } = await prepare();
  const own = records[locale] ?? [];
  const byUrl = new Map(own.map((r) => [r.url, r]));
  const found = (await engine.search(term, { locale, limit: 60 })).map(({ url, content, type }): SearchHit => {
    const place = byUrl.get(url);
    return { url, page: place?.page ?? content, heading: place?.heading, text: type === "text" ? content : "", exact: false };
  });
  const hits = new Map<string, SearchHit>();
  for (const hit of [...exactHits(own, term), ...found]) {
    const known = hits.get(hit.url);
    if (!known) hits.set(hit.url, hit);
    else if (!known.text && hit.text) known.text = hit.text;
  }
  return [...hits.values()].slice(0, MAX);
}
