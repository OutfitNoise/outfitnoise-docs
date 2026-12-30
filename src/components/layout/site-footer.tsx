import { LINKS } from "@/config/site";
import { RELEASE } from "@/config/release";
import { getPage } from "@/i18n/server";

export async function SiteFooter() {
  const { locale, t, messages: m } = await getPage();
  const links = [
    { href: RELEASE.notes, label: m.footer.release },
    { href: RELEASE.changelog, label: m.footer.changelog },
    { href: LINKS.roadmap, label: m.footer.roadmap },
    { href: LINKS.discord, label: m.common.discord },
    { href: LINKS.license, label: m.footer.license },
    { href: `${LINKS.website}/${locale}/imprint`, label: m.footer.imprint },
    { href: `${LINKS.website}/${locale}/privacy`, label: m.footer.privacy },
  ];
  return (
    <footer aria-label={m.footer.label} className="border-t border-line pb-safe">
      <div className="page flex flex-wrap items-center gap-x-6 gap-y-1 py-6 text-small text-secondary">
        <p className="mr-auto py-2">{t("footer.describes", { version: RELEASE.version })}</p>
        {links.map((link) => (
          <a key={link.href} href={link.href} className="inline-flex min-h-11 items-center hover:text-ink hover:underline">
            {link.label}
          </a>
        ))}
      </div>
    </footer>
  );
}
