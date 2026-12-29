import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { searchDocs } from "@/lib/search";

/** Searches the articles of one language. The query is not stored or logged. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const locale = params.get("locale");
  const results = await searchDocs((params.get("query") ?? "").slice(0, 200), isLocale(locale) ? locale : DEFAULT_LOCALE);
  return Response.json(results, { headers: { "Cache-Control": "public, max-age=300" } });
}
