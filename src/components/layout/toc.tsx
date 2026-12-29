"use client";
import { AnchorProvider, TOCItem, type TOCItemType } from "fumadocs-core/toc";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

const List = ({ items }: { items: TOCItemType[] }) => (
  <ul>
    {items.map((item) => (
      <li key={item.url}>
        <TOCItem
          href={item.url}
          className={cn(
            "flex min-h-8 items-center border-l-2 border-line py-1 text-small text-secondary transition-colors hover:text-ink data-[active=true]:border-primary data-[active=true]:text-ink max-xl:min-h-11",
            item.depth > 2 ? "pl-6" : "pl-3",
          )}
        >
          {item.title}
        </TOCItem>
      </li>
    ))}
  </ul>
);

/** Beside the article on wide screens. */
export const Toc = ({ items, label }: { items: TOCItemType[]; label: string }) => (
  <AnchorProvider toc={items} single>
    <nav aria-label={label}>
      <p className="mb-2 type-label text-small">{label}</p>
      <List items={items} />
    </nav>
  </AnchorProvider>
);

/** Above the article on small screens, folded. */
export const TocFold = ({ items, label }: { items: TOCItemType[]; label: string }) => (
  <AnchorProvider toc={items} single>
    <details className="group mt-6 rounded-card border border-line xl:hidden">
      <summary className="flex min-h-12 items-center justify-between px-4 text-small">
        {label}
        <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <nav aria-label={label} className="px-4 pb-3">
        <List items={items} />
      </nav>
    </details>
  </AnchorProvider>
);
