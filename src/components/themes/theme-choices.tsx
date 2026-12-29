"use client";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import type { Messages } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { APPEARANCE_MODES, THEME_IDS, THEMES } from "@/themes/registry";
import { setAppearance, useAppearance } from "@/themes/store";

type Texts = Messages["appearance"];
const ICONS = { light: Sun, dark: Moon, system: Monitor };

/** The six themes as buttons, each in its own look. What you see is what you get: a theme comes on with the brightness it was made for. */
export function ThemeChoices({ texts }: { texts: Texts }) {
  const { theme } = useAppearance();
  return (
    <div role="group" aria-label={texts.title} className="grid grid-cols-2 gap-3">
      {THEME_IDS.map((id) => {
        const active = id === theme;
        return (
          <button
            key={id}
            type="button"
            data-theme={id}
            data-mode={THEMES[id].defaultMode}
            aria-pressed={active}
            onClick={() => setAppearance({ theme: id, mode: THEMES[id].defaultMode })}
            className={cn(
              "flex flex-col items-start rounded-card border p-3 text-left outline-offset-3 transition-[border-color]",
              active ? "border-primary ring-2 ring-primary" : "border-line-strong hover:border-ink",
            )}
          >
            <span className="flex w-full items-center justify-between gap-1">
              <span translate="no" className="type-display text-sub">
                {THEMES[id].name}
              </span>
              {active && <Check aria-hidden className="size-5 shrink-0 text-primary" />}
            </span>
            <span className="text-small text-secondary">{texts.themes[id].subtitle}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ModeChoices({ texts, className }: { texts: Texts; className?: string }) {
  const { theme, mode } = useAppearance();
  return (
    <div role="group" aria-label={texts.mode} className={cn("flex flex-wrap gap-2", className)}>
      {APPEARANCE_MODES.map((m) => {
        const Icon = ICONS[m];
        return (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setAppearance({ theme, mode: m })}
            className="inline-flex min-h-11 items-center gap-2 rounded-button border border-control px-3 type-label text-small transition-colors hover:bg-hover aria-pressed:border-selected aria-pressed:bg-selected aria-pressed:text-on-selected"
          >
            <Icon aria-hidden className="size-4" />
            {texts.modes[m]}
          </button>
        );
      })}
    </div>
  );
}
