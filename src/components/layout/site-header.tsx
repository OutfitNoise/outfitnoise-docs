import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { SearchButton } from "@/components/search/search";
import { ThemeSwitcher } from "@/components/themes/theme-switcher";
import { buttonStyle } from "@/components/ui/button";
import { GithubMark } from "@/components/ui/github-mark";
import { LINKS } from "@/config/site";
import { getPage } from "@/i18n/server";
import { cn } from "@/lib/cn";
import { navigation } from "@/lib/nav";
import { BrandLogo } from "./brand-logo";
import { LanguageSwitch } from "./language-switch";
import { MobileMenu } from "./mobile-menu";

export async function SiteHeader() {
  const { locale, messages: m } = await getPage();
  const website = `${LINKS.website}/${locale}`;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background pt-safe">
      <div className="page @container">
        <div className="flex h-(--header) items-center gap-1 md:gap-2">
          <MobileMenu
            locale={locale}
            sections={navigation(locale)}
            texts={m.nav}
            appearance={m.appearance}
            links={[
              { href: website, label: m.common.website },
              { href: LINKS.app, label: m.common.github },
              { href: LINKS.discord, label: m.common.discord },
            ]}
          />
          {/* With large text on a phone there is only room for the mark. */}
          <div className="@container min-w-11 flex-1">
            <Link href={`/${locale}`} className="inline-flex min-h-11 min-w-11 items-center gap-3">
              <span className="sr-only">{m.common.homeLink}</span>
              <BrandLogo variant="horizontal" decorative className="text-[1.25rem] @max-[9rem]:hidden" />
              <BrandLogo variant="mark" decorative className="text-[1.25rem] @min-[9rem]:hidden" />
              <span aria-hidden className="border-l border-line-strong pl-3 meta text-secondary @max-[17rem]:hidden">
                {m.common.docs}
              </span>
            </Link>
          </div>
          <SearchButton texts={m.search} />
          <LanguageSwitch locale={locale} label={m.nav.language} className="hidden lg:flex" />
          {/* The menu on the left has the themes too. */}
          <div className="@max-[13rem]:hidden">
            <ThemeSwitcher texts={m.appearance} />
          </div>
          <a
            href={LINKS.app}
            aria-label={m.common.github}
            title={m.common.github}
            className="hidden size-11 items-center justify-center rounded-button hover:bg-hover lg:inline-flex"
          >
            <GithubMark className="size-5" />
          </a>
          <a href={website} className={cn(buttonStyle({ size: "small" }), "hidden lg:inline-flex")}>
            {m.common.website}
            <ArrowUpRight aria-hidden className="size-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
