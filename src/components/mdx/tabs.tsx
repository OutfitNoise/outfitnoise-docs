"use client";
import { Tabs as Radix } from "radix-ui";
import { Children, isValidElement, type ReactNode, useSyncExternalStore } from "react";

/** Tabs with the same `group` change together, on every page: who chose Coolify once sees Coolify everywhere. */
const KEY = "outfitnoise-docs-tabs";
const listeners = new Set<() => void>();
let choices: Record<string, string> | undefined;
function all(): Record<string, string> {
  if (choices) return choices;
  try {
    choices = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, string>;
  } catch {
    choices = {};
  }
  return choices;
}
function choose(group: string, value: string) {
  choices = { ...all(), [group]: value };
  try {
    localStorage.setItem(KEY, JSON.stringify(choices));
  } catch {
    // Without storage the choice lasts until the page is left.
  }
  listeners.forEach((listener) => listener());
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function Tabs({ group, items, children }: { group: string; items: string[]; children: ReactNode }) {
  const chosen = useSyncExternalStore(
    subscribe,
    () => all()[group],
    () => undefined,
  );
  const panels = Children.toArray(children).filter(isValidElement);
  return (
    // The place is the value, because Radix makes an id of it and names can contain spaces.
    <Radix.Root value={String(Math.max(0, items.indexOf(chosen ?? "")))} onValueChange={(value) => choose(group, items[Number(value)]!)}>
      <Radix.List className="flex gap-1 overflow-x-auto border-b border-line no-bar">
        {items.map((item, i) => (
          <Radix.Trigger
            key={item}
            value={String(i)}
            className="min-h-11 shrink-0 border-b-3 border-transparent px-3 type-label text-small text-secondary outline-offset-[-3px] transition-colors hover:text-ink data-[state=active]:border-primary data-[state=active]:text-ink"
          >
            {item}
          </Radix.Trigger>
        ))}
      </Radix.List>
      {items.map((item, i) => (
        // Hidden panels stay in the page, so that search engines and the search in the browser know them.
        <Radix.Content
          key={item}
          value={String(i)}
          forceMount
          className="mt-4 space-y-4 data-[state=inactive]:hidden [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-[square] [&_ul]:pl-6"
        >
          {panels[i]}
        </Radix.Content>
      ))}
    </Radix.Root>
  );
}
export const Tab = ({ children }: { children: ReactNode }) => <>{children}</>;
