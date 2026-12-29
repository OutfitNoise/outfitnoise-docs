import { ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, ChevronRight, FilePen, MessageSquareWarning } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Toc, TocFold } from "@/components/layout/toc";
import { Card, Cards } from "@/components/mdx/basics";
import { Callout } from "@/components/mdx/callout";
import { mdxComponents } from "@/components/mdx/components";
import { CopyButton } from "@/components/ui/copy-button";
import { RELEASE } from "@/config/release";
import { editUrl, reportUrl, SITE_URL } from "@/config/site";
import { LOCALE_LIST } from "@/i18n/config";
import { getPage } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";
import { findFolder, navigation, pagesOf, trail } from "@/lib/nav";
import { source } from "@/lib/source";

type Props = { params: Promise<{ slug: string[] }> };

/** Every article, and an overview for every folder without a page of its own. */
export function generateStaticParams() {
  const folders = new Set<string>();
  const slugs = source.getPages(LOCALE_LIST[0]).map((page) => {
    page.slugs.slice(0, -1).forEach((_, i) => folders.add(page.slugs.slice(0, i + 1).join("/")));
    return page.slugs;
  });
  const known = new Set(slugs.map((s) => s.join("/")));
  return [...slugs, ...[...folders].filter((f) => !known.has(f)).map((f) => f.split("/"))].map((slug) => ({ slug }));
}

async function find({ params }: Props) {
  const { slug } = await params;
  const context = await getPage();
  const path = `/${slug.join("/")}`;
  const sections = navigation(context.locale);
  const page = source.getPage(slug, context.locale);
  const folder = page ? undefined : findFolder(sections, `/${context.locale}${path}`);
  if (!page && !folder) notFound();
  return { ...context, path, url: `/${context.locale}${path}`, sections, page, folder };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, path, page, folder } = await find(props);
  const titles = folder ? pagesOf(folder).map((p) => p.title) : [];
  return pageMetadata({
    locale,
    path,
    title: page?.data.title ?? folder!.title,
    description: page?.data.description ?? `${folder!.title}: ${titles.slice(0, 5).join(", ")}`,
  });
}

export default async function Article(props: Props) {
  const { locale, t, messages: m, path, url, sections, page, folder } = await find(props);
  const title = page?.data.title ?? folder!.title;
  const above = trail(sections, url) ?? [];
  const order = sections.flatMap(pagesOf);
  const index = order.findIndex((p) => p.url === url);
  const [previous, next] = index < 0 ? [] : [order[index - 1], order[index + 1]];
  const content = page && (await page.data.load());
  const Body = content?.body;
  const toc = (content?.toc ?? []).filter((item) => item.depth <= 3);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(RELEASE.verified));
  const action = "min-h-9 justify-start px-0 text-small text-secondary hover:bg-transparent hover:text-ink max-xl:min-h-11";
  const related = (page?.data.related ?? []).flatMap((slug) => source.getPage(slug.split("/"), locale) ?? []);

  return (
    <div className="grid grid-cols-1 min-w-0 xl:grid-cols-[minmax(0,1fr)_15rem] xl:gap-12">
      <main id="content" tabIndex={-1} className="mx-auto w-full max-w-3xl min-w-0 py-8 outline-none lg:py-10">
        <nav aria-label={m.nav.breadcrumbs}>
          <ol className="flex flex-wrap items-center gap-x-1.5 text-small text-muted">
            {[{ title: m.nav.home, url: `/${locale}` }, ...above].map((item, i) => (
              <li key={item.url} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight aria-hidden className="size-3.5" />}
                <Link href={item.url} className="inline-flex min-h-8 items-center hover:text-ink hover:underline">
                  {item.title}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-2">{title}</h1>
        {page && <p className="mt-4 text-lead text-secondary">{page.data.description}</p>}
        {page?.data.unreleased && (
          <div className="mt-6">
            <Callout type="warning" title={m.page.unreleased}>
              {t("page.unreleasedText", { version: RELEASE.version })}
            </Callout>
          </div>
        )}
        {toc.length > 1 && <TocFold items={toc} label={m.page.toc} />}
        {Body && (
          <article className="prose mt-8">
            <Body components={mdxComponents} />
          </article>
        )}
        {folder && (
          <div className="mt-8">
            <h2 className="sr-only">{m.page.sectionPages}</h2>
            <Cards>
              {pagesOf(folder).map((p) => (
                <Card key={p.url} title={p.title} href={p.url.slice(locale.length + 1)}>
                  {source.getPage(p.url.split("/").slice(2), locale)?.data.description}
                </Card>
              ))}
            </Cards>
          </div>
        )}
        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-14 border-t border-line pt-6">
            <h2 id="related" className="text-sub">
              {m.page.related}
            </h2>
            <ul className="mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {related.map((r) => (
                <li key={r.url}>
                  <Link href={r.url} className="inline-flex min-h-11 items-center link [overflow-wrap:anywhere]">
                    {r.data.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {(previous || next) && (
          <nav aria-label={m.nav.neighbours} className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {previous && (
              <Link
                href={previous.url}
                className="flex items-center gap-3 rounded-card border border-line p-4 transition-colors hover:border-line-strong hover:bg-hover"
              >
                <ArrowLeft aria-hidden className="size-5 shrink-0" />
                <span className="min-w-0">
                  <span className="block text-small text-muted">{m.nav.previous}</span>
                  <span className="type-label">{previous.title}</span>
                </span>
              </Link>
            )}
            {next && (
              <Link
                href={next.url}
                className="flex items-center justify-end gap-3 rounded-card border border-line p-4 text-right transition-colors hover:border-line-strong hover:bg-hover sm:col-start-2"
              >
                <span className="min-w-0">
                  <span className="block text-small text-muted">{m.nav.next}</span>
                  <span className="type-label">{next.title}</span>
                </span>
                <ArrowRight aria-hidden className="size-5 shrink-0" />
              </Link>
            )}
          </nav>
        )}
      </main>
      <aside className="border-line pb-8 max-xl:mx-auto max-xl:w-full max-xl:max-w-3xl max-xl:border-t max-xl:pt-4 xl:sticky xl:top-(--header) xl:h-[calc(100dvh-var(--header))] xl:overflow-y-auto xl:overscroll-contain xl:py-10">
        {toc.length > 1 && (
          <div className="mb-6 hidden xl:block">
            <Toc items={toc} label={m.page.toc} />
          </div>
        )}
        <ul className="border-line xl:border-t xl:pt-4">
          <li>
            <CopyButton page label={m.page.copyLink} done={m.page.linkCopied} className={action}>
              {m.page.copyLink}
            </CopyButton>
          </li>
          {page && (
            <li>
              <a href={editUrl(page.path)} className={`inline-flex items-center gap-2 ${action}`}>
                <FilePen aria-hidden className="size-4 shrink-0" />
                {m.page.edit}
              </a>
            </li>
          )}
          <li>
            <a href={reportUrl(title, `${SITE_URL}/${locale}${path}`)} className={`inline-flex items-center gap-2 ${action}`}>
              <MessageSquareWarning aria-hidden className="size-4 shrink-0" />
              {m.page.report}
            </a>
          </li>
          <li>
            <a href={RELEASE.notes} className={`inline-flex items-center gap-2 ${action}`}>
              <BadgeCheck aria-hidden className="size-4 shrink-0" />
              <span>{t("page.verified", { version: RELEASE.version, date })}</span>
              <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
            </a>
          </li>
        </ul>
      </aside>
    </div>
  );
}
