"use client";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { ModeChoices, ThemeChoices } from "@/components/themes/theme-choices";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import type { NavSection } from "@/lib/nav";
import { LanguageSwitch } from "./language-switch";
import { NavTree } from "./nav-tree";

type Props = {
  locale: Locale;
  sections: NavSection[];
  texts: Messages["nav"];
  appearance: Messages["appearance"];
  links: { href: string; label: string }[];
};

/** The navigation on phones and tablets: a drawer from the left. */
export function MobileMenu({ locale, sections, texts, appearance, links }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label={texts.open}
        className="-ml-3 inline-flex size-11 shrink-0 items-center justify-center rounded-button hover:bg-hover lg:hidden"
      >
        <Menu aria-hidden className="size-6" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-appear lg:hidden" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 w-full max-w-96 overflow-y-auto overscroll-contain border-r border-line bg-background px-4 pt-safe pb-safe text-ink data-[state=open]:animate-appear lg:hidden"
        >
          <div className="sticky top-0 z-10 flex h-(--header) items-center justify-between border-b border-line bg-background">
            <Dialog.Title className="type-heading text-sub">{texts.title}</Dialog.Title>
            <Dialog.Close
              aria-label={texts.close}
              className="-mr-2 inline-flex size-11 items-center justify-center rounded-button hover:bg-hover"
            >
              <X aria-hidden className="size-6" />
            </Dialog.Close>
          </div>
          <div className="py-4">
            <NavTree sections={sections} label={texts.main} onNavigate={() => setOpen(false)} />
          </div>
          <LanguageSwitch locale={locale} label={texts.language} full className="-ml-4 border-t border-line pt-4 pl-4" />
          <div className="space-y-4 py-4">
            <p className="type-heading text-sub">{appearance.title}</p>
            <ThemeChoices texts={appearance} />
            <ModeChoices texts={appearance} />
          </div>
          <ul aria-label={texts.links} className="border-t border-line py-4">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="flex min-h-11 items-center gap-2 text-small text-secondary hover:text-ink">
                  {link.label}
                  <ArrowUpRight aria-hidden className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
