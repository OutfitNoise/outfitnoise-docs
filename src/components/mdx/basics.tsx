import { ArrowRight, ArrowUpRight, ChevronDown, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { SectionIcon } from "@/components/ui/section-icon";
import { RELEASE } from "@/config/release";
import { isSection } from "@/config/sections";
import { getPage } from "@/i18n/server";
import { cn } from "@/lib/cn";
import { InlineCode } from "./code";

/** Articles link without a language: "/ai/connect". The link gets the language of the page, so both translations stay the same. */
export async function DocLink({ href = "", children, className, ...rest }: ComponentProps<"a">) {
  const { locale, messages: m } = await getPage();
  if (href.startsWith("/"))
    return (
      <Link href={`/${locale}${href}`} className={cn("link", className)} {...rest}>
        {children}
      </Link>
    );
  if (href.startsWith("#"))
    return (
      <a href={href} className={cn("link", className)} {...rest}>
        {children}
      </a>
    );
  return (
    <a href={href} className={cn("link", className)} {...rest}>
      {children}
      <ArrowUpRight role="img" aria-label={`(${m.common.newTab})`} className="mb-0.5 ml-0.5 inline size-3.5" />
    </a>
  );
}

const Heading = (Tag: "h2" | "h3" | "h4") =>
  async function DocHeading({ id, children, className, ...rest }: ComponentProps<"h2">) {
    const { messages: m } = await getPage();
    return (
      <Tag id={id} className={cn("group", className)} {...rest}>
        {children}
        {id && (
          <a
            href={`#${id}`}
            aria-label={m.page.headingLink}
            className="ml-2 inline-block text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:text-ink focus-visible:opacity-100"
          >
            <span aria-hidden>{"#"}</span>
          </a>
        )}
      </Tag>
    );
  };
export const H2 = Heading("h2");
export const H3 = Heading("h3");
export const H4 = Heading("h4");

export async function Table(props: ComponentProps<"table">) {
  const { messages: m } = await getPage();
  return (
    <div
      role="region"
      aria-label={m.components.table}
      tabIndex={0}
      className="not-prose relative overflow-x-auto rounded-card border border-line text-small [&_td]:border-t [&_td]:border-line [&_td]:px-3 [&_td]:py-2.5 [&_td]:align-top [&_th]:bg-surface [&_th]:px-3 [&_th]:py-2.5 [&_th]:text-left [&_th]:align-bottom [&_th]:type-label"
    >
      <table className="w-full min-w-md border-collapse" {...props} />
    </div>
  );
}

export const Steps = ({ children }: { children: ReactNode }) => <div className="steps">{children}</div>;

/** The way to a place in the app: <NavPath path="Settings > AI > Provider" />. "docs:compare-app" checks every part against the texts of the app. */
export async function NavPath({ path }: { path: string }) {
  const { messages: m } = await getPage();
  const parts = path.split(" > ");
  return (
    <span className="nav-path rounded-badge border border-line bg-surface box-decoration-clone px-1.5 py-0.5 font-bold">
      <span className="sr-only">{`${m.components.navPath}: `}</span>
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && <ChevronRight role="img" aria-label="→" className="mx-1 mb-0.5 inline size-3.5 text-muted" />}
          {part}
        </span>
      ))}
    </span>
  );
}

export const Accordion = ({ title, children }: { title: string; children: ReactNode }) => (
  <details className="group rounded-card border border-line">
    <summary className="flex min-h-12 items-center justify-between gap-3 px-4 py-2.5">
      <span className="min-w-0 hyphens-auto">{title}</span>
      <ChevronDown aria-hidden className="size-4 shrink-0 transition-transform group-open:rotate-180" />
    </summary>
    <div className="space-y-4 border-t border-line px-4 py-4 [&_ul]:list-[square] [&_ul]:space-y-1.5 [&_ul]:pl-5">{children}</div>
  </details>
);

export const Cards = ({ children }: { children: ReactNode }) => (
  <div className="not-prose grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
);

export async function Card({ title, href, children }: { title: string; href: string; children?: ReactNode }) {
  const { locale } = await getPage();
  const section = href.split("/")[1] ?? "";
  return (
    <Link
      href={`/${locale}${href}`}
      className="group flex flex-col rounded-card border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-hover"
    >
      <span className="flex items-center gap-2 type-label">
        {isSection(section) && <SectionIcon id={section} className="size-4.5 shrink-0 text-primary" />}
        <span className="min-w-0 hyphens-auto">{title}</span>
        <ArrowRight aria-hidden className="ml-auto size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
      </span>
      {children && <span className="mt-1.5 text-small text-secondary">{children}</span>}
    </Link>
  );
}

export const FileTree = ({ children }: { children: ReactNode }) => (
  <div className="file-tree not-prose overflow-x-auto rounded-card border border-line bg-surface p-4 code-block">{children}</div>
);

/** From which version of the app something exists. */
export async function Since({ version }: { version: string }) {
  const { t } = await getPage();
  return (
    <span className="inline-flex items-center rounded-badge border border-line-strong px-2 py-0.5 align-middle text-meta font-bold whitespace-nowrap">
      {t("components.since", { version })}
    </span>
  );
}

/** The facts about the documented version. They stand once, in src/config/release.ts. */
export async function ReleaseInfo() {
  const { locale, messages: m } = await getPage();
  const day = (value: string) => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(value));
  const rows: [string, ReactNode][] = [
    [m.components.release.version, <strong key="v">{RELEASE.version}</strong>],
    [m.components.release.released, day(RELEASE.released)],
    [m.components.release.verified, day(RELEASE.verified)],
    [m.components.release.image, <InlineCode key="i">{`${RELEASE.image}@${RELEASE.digest}`}</InlineCode>],
    [m.components.release.notes, <DocLink key="n" href={RELEASE.notes}>{`OUTFITNOISE ${RELEASE.version}`}</DocLink>],
  ];
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-card border border-line bg-surface p-5 sm:grid-cols-[auto_minmax(0,1fr)]">
      {rows.map(([label, value]) => (
        <div key={label} className="sm:contents">
          <dt className="text-secondary">{label}</dt>
          <dd className="m-0 min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A drawn browser window. For pages that belong to a browser and look a little different in each one. */
export const BrowserPage = ({ address, title, text, caption }: { address: string; title: string; text: string; caption: string }) => (
  <figure className="not-prose">
    <div className="overflow-hidden rounded-card border border-line-strong">
      <div className="border-b border-line bg-surface p-3">
        <div className="rounded-button border-2 border-primary bg-background px-3 py-2 font-mono text-small wrap-anywhere">{address}</div>
      </div>
      <div className="px-4 py-8 text-center">
        <p className="font-bold">{title}</p>
        <p className="mt-1 text-small text-secondary">{text}</p>
      </div>
    </div>
    <figcaption className="mt-2 text-small text-secondary">{caption}</figcaption>
  </figure>
);

export const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd className="rounded-badge border border-b-2 border-line-strong bg-surface px-1.5 py-0.5 text-small font-bold">{children}</kbd>
);
