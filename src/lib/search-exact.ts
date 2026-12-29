export type SearchRecord = { url: string; page: string; heading?: string; text: string };
export type SearchHit = { url: string; page: string; heading?: string; text: string; exact: boolean };

/** Text without the signs of Markdown and MDX. Paths in the app and names of variables stand in attributes and stay. */
export const plain = (markdown: string) =>
  markdown
    .replace(/<(?:NavPath path|EnvVar name)="([^"]*)" \/>/g, "$1")
    .replace(/<\/?[A-Za-z](?:"[^"]*"|[^">])*>/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\|?[\s|:-]+\|$/gm, " ")
    .replace(/[`*]|\\(?=[_*[\]<>{}])/g, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const simple = (text: string) =>
  text
    .toLowerCase()
    .replace(/[“”„"'’`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Places that contain the whole query: names of variables, error messages and titles. The search engine splits "DB_HOST" and
 * sentences into words, so without this an exact name could stand below pages that only use its words often.
 */
export function exactHits(records: readonly SearchRecord[], query: string): SearchHit[] {
  const term = simple(query);
  const name = /^[a-z0-9]+(_[a-z0-9]+)+$/.test(term);
  const short = !name && term.length < 4;
  return records
    .flatMap((r) => {
      const own = simple(r.heading ?? r.page);
      const text = simple(r.text);
      if (short && own !== term) return [];
      if (!text.includes(term) && !own.includes(term)) return [];
      // The place that has this name, then titles of articles, headings and at last the text.
      const rank = own === term ? 0 : r.text === r.page ? 1 : r.text === r.heading ? (own.startsWith(term) ? 2 : 3) : 4;
      return [
        {
          rank,
          hit: { url: r.url, page: r.page, heading: r.heading, text: r.text === r.page || r.text === r.heading ? "" : r.text, exact: true },
        },
      ];
    })
    .sort((a, b) => a.rank - b.rank)
    .map((r) => r.hit)
    .slice(0, 12);
}

/** A part of the text around the first found word. */
export function excerpt(text: string, query: string, length = 160): string {
  if (text.length <= length) return text;
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const lower = text.toLowerCase();
  const at = [query.toLowerCase(), ...words].map((w) => lower.indexOf(w)).find((i) => i >= 0) ?? 0;
  const start = Math.max(0, Math.min(at - 50, text.length - length));
  return `${start ? "… " : ""}${text.slice(start, start + length).trim()}${start + length < text.length ? " …" : ""}`;
}

/** The text in pieces, every second one is a found word. */
export function split(text: string, query: string): string[] {
  const words = query
    .split(/\s+/)
    .filter((w) => w.length > 1)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return words.length ? text.split(new RegExp(`(${words.sort((a, b) => b.length - a.length).join("|")})`, "gi")) : [text];
}
