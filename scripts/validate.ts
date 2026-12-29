// Checks every article: "pnpm docs:validate". With "--external" it also opens every address outside this documentation once.
// It finds invalid frontmatter and MDX, missing translations, pictures and navigation entries, broken links and heading links,
// headings that exist twice, nearly empty pages and names of variables that src/data/env.ts does not know.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createProcessor } from "@mdx-js/mdx";
import { frontmatter } from "fumadocs-core/content/md/frontmatter";
import { remarkGfm, remarkHeading } from "fumadocs-core/mdx-plugins";
import { SECTION_IDS } from "../src/config/sections.ts";
import { ENV_VARS } from "../src/data/env.ts";
import { type PageData, pageSchema } from "../src/lib/page-schema.ts";

const LOCALES = ["en", "de"] as const;
type Locale = (typeof LOCALES)[number];
/** Words in capitals that are no variable of the app: a setting of Ollama, an error code of the HTTP client. */
const NOT_ENV = new Set(["OLLAMA_CONTEXT_LENGTH", "UND_ERR_CONNECT_TIMEOUT"]);
const MIN_WORDS = 80;

type Node = {
  type: string;
  children?: Node[];
  value?: string;
  url?: string;
  depth?: number;
  lang?: string;
  name?: string;
  attributes?: { name?: string; value?: unknown }[];
  data?: { hProperties?: { id?: string } };
};
type Article = {
  locale: Locale;
  slug: string;
  file: string;
  data?: PageData;
  words: number;
  ids: string[];
  headings: { depth: number; text: string }[];
  links: string[];
  shots: { id?: string; alt?: string; device: string }[];
  env: string[];
  code: string[];
  parts: string[];
};

const walk = (node: Node, visit: (node: Node) => void) => {
  visit(node);
  node.children?.forEach((child) => walk(child, visit));
};
const textOf = (node: Node): string => node.value ?? (node.children ?? []).map(textOf).join("");
const strings = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : [...String((value as { value?: string } | null)?.value ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]!);

const files = (dir: string, prefix = ""): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
        f.isDirectory() ? files(`${dir}/${f.name}`, `${prefix}${f.name}/`) : [`${prefix}${f.name}`],
      )
    : [];

function read(root: string, locale: Locale, path: string, problems: string[]): Article {
  const file = `content/docs/${locale}/${path}`;
  const source = readFileSync(`${root}/${file}`, "utf8").replaceAll("\r\n", "\n");
  const article: Article = {
    locale,
    slug: path.replace(/\.mdx$/, "").replace(/(^|\/)index$/, ""),
    file,
    words: 0,
    ids: [],
    headings: [],
    links: [],
    shots: [],
    env: [],
    code: [],
    parts: [],
  };
  let content = source;
  try {
    const parsed = frontmatter(source);
    content = parsed.content;
    const checked = pageSchema.safeParse(parsed.data);
    if (checked.success) article.data = checked.data;
    else problems.push(...checked.error.issues.map((i) => `${file}: frontmatter ${i.path.join(".")}: ${i.message}`));
  } catch (error) {
    problems.push(`${file}: frontmatter cannot be read: ${(error as Error).message}`);
  }
  const collect = () => (tree: unknown) =>
    walk(tree as Node, (node) => {
      if (node.type === "text") article.words += (node.value ?? "").split(/\s+/).filter(Boolean).length;
      if (node.type === "heading") {
        article.ids.push(node.data?.hProperties?.id ?? "");
        article.headings.push({ depth: node.depth ?? 0, text: textOf(node) });
      }
      if (node.type === "link") article.links.push(node.url ?? "");
      if (node.type === "code") article.code.push(node.lang ?? "");
      if (node.type === "table") article.parts.push(`table with ${node.children?.length} rows`);
      if (node.type === "inlineCode" && /^[A-Z][A-Z0-9]*(_[A-Z0-9]+)+$/.test(node.value ?? "")) article.env.push(node.value!);
      if (!node.type.startsWith("mdxJsx")) return;
      const get = (name: string) => node.attributes?.find((a) => a.name === name)?.value;
      if (/^[A-Z]/.test(node.name ?? "") && node.name !== "NavPath") article.parts.push(node.name!);
      if (node.name === "Card") article.links.push(...strings(get("href")));
      if (node.name === "EnvVar") article.env.push(...strings(get("name")));
      if (node.name === "EnvList") article.env.push(...strings(get("names")));
      if (node.name === "Shot")
        article.shots.push({ id: strings(get("id"))[0], alt: strings(get("alt"))[0], device: strings(get("device"))[0] ?? "desktop" });
    });
  try {
    const processor = createProcessor({ remarkPlugins: [remarkGfm, remarkHeading, collect] });
    processor.runSync(processor.parse(content) as never);
  } catch (error) {
    problems.push(`${file}: MDX cannot be read: ${(error as Error).message}`);
  }
  return article;
}

function checkNavigation(root: string, locale: Locale, slugs: Set<string>, problems: string[]) {
  const base = `${root}/content/docs/${locale}`;
  const folders = new Set([
    "",
    ...[...slugs].flatMap((s) =>
      s
        .split("/")
        .slice(0, -1)
        .map((_, i, all) => all.slice(0, i + 1).join("/")),
    ),
  ]);
  for (const folder of folders) {
    const file = `content/docs/${locale}/${folder ? `${folder}/` : ""}meta.json`;
    if (!existsSync(`${root}/${file}`)) {
      problems.push(`${file} is missing`);
      continue;
    }
    const meta = JSON.parse(readFileSync(`${root}/${file}`, "utf8")) as { title?: string; pages?: string[] };
    if (!meta.title?.trim()) problems.push(`${file}: title is missing`);
    const listed = meta.pages ?? [];
    if (new Set(listed).size !== listed.length) problems.push(`${file}: an entry stands there twice`);
    const inside = new Set(
      readdirSync(folder ? `${base}/${folder}` : base, { withFileTypes: true })
        .filter((f) => f.isDirectory() || f.name.endsWith(".mdx"))
        .map((f) => f.name.replace(/\.mdx$/, ""))
        .filter((name) => name !== "index"),
    );
    for (const name of listed) if (!inside.has(name)) problems.push(`${file}: "${name}" does not exist`);
    for (const name of inside) if (!listed.includes(name)) problems.push(`${file}: "${name}" is missing, nobody finds it`);
    if (!folder && listed.join() !== SECTION_IDS.join())
      problems.push(`${file}: other sections or another order than in src/config/sections.ts`);
  }
  return folders;
}

export async function validate(root: string) {
  const problems: string[] = [];
  const names = new Set(ENV_VARS.map((v) => v.name));
  const articles = LOCALES.flatMap((locale) =>
    files(`${root}/content/docs/${locale}`)
      .filter((f) => f.endsWith(".mdx"))
      .map((f) => read(root, locale, f, problems)),
  );
  const own = (locale: Locale) => new Map(articles.filter((a) => a.locale === locale).map((a) => [a.slug, a]));

  for (const locale of LOCALES) {
    const pages = own(locale);
    const folders = checkNavigation(root, locale, new Set(pages.keys()), problems);
    const titles = new Map<string, string>();
    for (const article of pages.values()) {
      const report = (text: string) => problems.push(`${article.file}: ${text}`);
      if (article.words < MIN_WORDS) report(`only ${article.words} words. An article needs content of its own`);
      const twice = article.headings.map((h) => h.text).filter((text, i, all) => all.indexOf(text) !== i);
      if (twice.length) report(`headings exist twice: ${twice.join(", ")}`);
      const title = article.data?.title ?? "";
      if (titles.has(title)) report(`has the same title as ${titles.get(title)}`);
      titles.set(title, article.file);
      for (const link of article.links) {
        if (/^https?:\/\//.test(link)) continue;
        const [path = "", anchor] = link.split("#");
        const target = path ? path.slice(1) : article.slug;
        if (path && !path.startsWith("/")) report(`${link} is not a complete path. Write /section/article`);
        else if (/^\/(en|de)(\/|$)/.test(path)) report(`${link} names a language. Links get the language of the page`);
        else if (!pages.has(target) && !(folders.has(target) && !anchor)) report(`${link} leads nowhere`);
        else if (
          anchor &&
          !pages.get(target)!.ids.includes(decodeURIComponent(anchor)) &&
          !(target === "configuration/environment-variables" && names.has(anchor))
        )
          report(`${link}: this heading does not exist`);
      }
      for (const slug of article.data?.related ?? []) if (!pages.has(slug)) report(`related: ${slug} does not exist`);
      for (const { id, alt, device } of article.shots) {
        if (!alt || alt.length < 12) report(`Shot ${id} needs an alt text that describes the picture`);
        for (const d of device === "both" ? ["desktop", "mobile"] : [device])
          if (!existsSync(`${root}/public/screenshots/${locale}/${id}-${d}.webp`))
            report(`public/screenshots/${locale}/${id}-${d}.webp is missing`);
      }
      for (const name of new Set(article.env)) if (!names.has(name) && !NOT_ENV.has(name)) report(`${name} is not in src/data/env.ts`);
    }
  }

  const [source, ...others] = LOCALES;
  for (const locale of others) {
    const pages = own(source);
    const translated = own(locale);
    for (const slug of translated.keys())
      if (!pages.has(slug)) problems.push(`${translated.get(slug)!.file}: there is no ${source} article`);
    for (const [slug, article] of pages) {
      const other = translated.get(slug);
      if (!other) {
        problems.push(`${article.file}: the translation into "${locale}" is missing`);
        continue;
      }
      // Translations change words, not the structure. A difference means that one language was forgotten.
      const paths = (a: Article) =>
        a.links
          .map((l) => (/^https?:/.test(l) ? l : l.split("#")[0]!))
          .sort()
          .join(" ");
      const shape: [string, (a: Article) => string][] = [
        ["headings", (a) => a.headings.map((h) => h.depth).join()],
        ["links", paths],
        ["code blocks", (a) => a.code.join()],
        ["tables and components", (a) => a.parts.join(", ")],
        ["variables", (a) => [...a.env].sort().join()],
        ["related articles", (a) => (a.data?.related ?? []).join()],
      ];
      for (const [name, of] of shape)
        if (of(article) !== of(other))
          problems.push(`${other.file}: other ${name} than in "${source}"\n    ${source}: ${of(article)}\n    ${locale}: ${of(other)}`);
    }
  }
  return { problems, articles };
}

/** Some sites refuse programs, so only "not found" and an unknown host count. */
async function external(urls: string[]) {
  const wrong: string[] = [];
  const queue = [...urls];
  const work = async () => {
    for (let url = queue.pop(); url; url = queue.pop()) {
      const status = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 link check" }, signal: AbortSignal.timeout(15_000) }).then(
        async (r) => (await r.body?.cancel(), r.status),
        () => 0,
      );
      if (status === 0 || status === 404 || status === 410) wrong.push(`${status || "no answer"}: ${url}`);
    }
  };
  await Promise.all(Array.from({ length: 8 }, work));
  return wrong;
}

if (import.meta.main) {
  const { problems, articles } = await validate(fileURLToPath(new URL("..", import.meta.url)));
  if (process.argv.includes("--external")) {
    const urls = [...new Set(articles.flatMap((a) => a.links).filter((l) => /^https?:/.test(l) && !/example\.(org|com)/.test(l)))];
    console.log(`${urls.length} addresses outside`);
    problems.push(...(await external(urls)));
  }
  if (problems.length) {
    console.error(problems.join("\n"));
    console.error(`\n${problems.length} problems`);
    process.exit(1);
  }
  console.log(
    `${articles.length / LOCALES.length} articles in ${LOCALES.length} languages: links, headings, pictures, variables and navigation are complete`,
  );
}
