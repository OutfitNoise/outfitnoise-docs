import { ArrowRight, CircleHelp, KeyRound, LifeBuoy, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SearchButton } from "@/components/search/search";
import { ButtonLink, buttonStyle } from "@/components/ui/button";
import { DiscordMark } from "@/components/ui/discord-mark";
import { GithubMark } from "@/components/ui/github-mark";
import { SectionIcon } from "@/components/ui/section-icon";
import { LINKS } from "@/config/site";
import { getPage } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";
import { navigation, pagesOf } from "@/lib/nav";
import { source } from "@/lib/source";

/** The first links for each kind of reader. */
const AUDIENCES = {
  users: { firstSteps: "getting-started/first-steps", navigation: "user-guide/navigation", aiConnect: "ai/connect" },
  hosts: {
    compose: "installation/docker-compose",
    coolify: "installation/coolify",
    minimal: "configuration/minimal",
    updates: "maintenance/updates",
    backup: "maintenance/backup",
  },
  admins: {
    admin: "administration/overview",
    invitations: "administration/invitations",
    defaultAi: "ai/default-provider",
    email: "administration/email",
  },
  developers: {
    architecture: "developer/architecture",
    localDevelopment: "developer/local-development",
    contributing: "community/contributing",
  },
} as const;
const SHORTCUTS = {
  env: { href: "configuration/environment-variables", icon: KeyRound },
  providers: { href: "ai/providers", icon: Sparkles },
  troubleshooting: { href: "troubleshooting", icon: LifeBuoy },
  faq: { href: "reference/faq", icon: CircleHelp },
} as const;
const keys = <T extends object>(value: T) => Object.keys(value) as (keyof T)[];

export async function generateMetadata(): Promise<Metadata> {
  const { locale, messages: m } = await getPage();
  return pageMetadata({ locale, path: "", title: m.home.metaTitle, description: m.home.description });
}

export default async function Home() {
  const { locale, t, messages: m } = await getPage();
  const titleOf = (path: string) => source.getPage(path.split("/"), locale)?.data.title;
  return (
    <main id="content" tabIndex={-1} className="page py-10 outline-none lg:py-14">
      <h1>{m.home.title}</h1>
      <p className="mt-4 max-w-2xl text-lead text-secondary">{m.home.intro}</p>
      <div className="mt-6">
        <SearchButton texts={m.search} full />
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <ButtonLink look="primary" size="small" href={`/${locale}/getting-started/quick-start`}>
          {titleOf("getting-started/quick-start")}
          <ArrowRight aria-hidden className="size-4" />
        </ButtonLink>
        <ButtonLink size="small" href={`/${locale}/getting-started/introduction`}>
          {titleOf("getting-started/introduction")}
        </ButtonLink>
      </div>

      <h2 className="mt-14 border-t border-line pt-8">{m.home.startTitle}</h2>
      <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
        {keys(AUDIENCES).map((id) => (
          <section key={id} aria-labelledby={id}>
            <h3 id={id}>{m.home.audiences[id].title}</h3>
            <p className="mt-2 text-small text-secondary">{m.home.audiences[id].text}</p>
            <ul className="mt-3 border-t border-line">
              {Object.entries(AUDIENCES[id]).map(([link, href]) => (
                <li key={href} className="border-b border-line">
                  <Link
                    href={`/${locale}/${href}`}
                    className="group flex min-h-11 items-center justify-between gap-2 py-1.5 hover:underline"
                  >
                    {m.home.links[link as keyof typeof m.home.links]}
                    <ArrowRight aria-hidden className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <h2 className="mt-14 border-t border-line pt-8">{m.home.shortcutsTitle}</h2>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {keys(SHORTCUTS).map((id) => {
          const { href, icon: Icon } = SHORTCUTS[id];
          return (
            <Link
              key={id}
              href={`/${locale}/${href}`}
              className="rounded-card border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-hover"
            >
              <span className="flex items-center gap-2 type-label">
                <Icon aria-hidden className="size-5 shrink-0 text-primary" />
                {m.home.shortcuts[id].title}
              </span>
              <span className="mt-1.5 block text-small text-secondary">{m.home.shortcuts[id].text}</span>
            </Link>
          );
        })}
      </div>

      <h2 className="mt-14 border-t border-line pt-8">{m.home.sectionsTitle}</h2>
      <ul className="mt-4 grid grid-cols-1 gap-x-10 sm:grid-cols-2 xl:grid-cols-3">
        {navigation(locale).map((section) => (
          <li key={section.url} className="border-b border-line">
            <Link href={section.url} className="flex min-h-13 flex-wrap items-center gap-x-3 py-2 hover:underline">
              <SectionIcon id={section.id} className="size-5 shrink-0 text-secondary" />
              <span className="flex-1 type-label">{section.title}</span>
              <span className="text-small text-muted">{t("home.articles", { count: pagesOf(section).length })}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="community" className="mt-14 border-t border-line pt-8">
        <h2 id="community">{m.home.communityTitle}</h2>
        <p className="mt-3 max-w-2xl text-secondary">{m.home.communityText}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href={LINKS.discord} className={buttonStyle({ size: "small" })}>
            <DiscordMark className="size-5" />
            {m.common.discord}
          </a>
          <a href={LINKS.issues} className={buttonStyle({ size: "small" })}>
            <GithubMark className="size-5" />
            {m.common.github}
          </a>
        </div>
      </section>
    </main>
  );
}
