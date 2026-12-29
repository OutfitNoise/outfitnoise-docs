"use client";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SectionIcon } from "@/components/ui/section-icon";
import { cn } from "@/lib/cn";
import type { NavFolder, NavNode, NavSection } from "@/lib/nav";

const under = (folder: NavFolder, pathname: string): boolean =>
  folder.url === pathname || folder.children.some((c) => (c.type === "page" ? c.url === pathname : under(c, pathname)));

/** All sections, the one with the open page unfolded. What someone opens stays open while they read on. */
export function NavTree({ sections, label, onNavigate }: { sections: NavSection[]; label: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label}>
      <ul className="space-y-1">
        {sections.map((section) => (
          <Branch
            key={section.url}
            node={section}
            pathname={pathname}
            onNavigate={onNavigate}
            icon={<SectionIcon id={section.id} className="size-4.5 shrink-0" />}
          />
        ))}
      </ul>
    </nav>
  );
}

function Branch({
  node,
  pathname,
  onNavigate,
  icon,
}: {
  node: NavNode;
  pathname: string;
  onNavigate?: () => void;
  icon?: React.ReactNode;
}) {
  const active = node.type === "folder" && under(node, pathname);
  const [choice, setChoice] = useState<{ open: boolean; active: boolean }>();
  // A page inside opens its folder again, also when it was closed by hand before.
  const open = choice && choice.active === active ? choice.open : active;
  if (node.type === "page") {
    const current = node.url === pathname;
    return (
      <li>
        <Link
          href={node.url}
          aria-current={current ? "page" : undefined}
          onClick={onNavigate}
          className={cn(
            "flex min-h-9 items-center border-l-2 py-1.5 pr-2 pl-3 text-small transition-colors max-lg:min-h-11",
            current ? "border-primary bg-surface font-bold text-ink" : "border-line text-secondary hover:border-line-strong hover:text-ink",
          )}
        >
          {node.title}
        </Link>
      </li>
    );
  }
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setChoice({ open: !open, active })}
        className={cn(
          "flex min-h-10 w-full items-center gap-2.5 rounded-button px-2 py-1.5 text-left transition-colors hover:bg-hover max-lg:min-h-12",
          icon ? "type-label text-small" : "text-small text-secondary hover:text-ink",
          active && "text-ink",
        )}
      >
        {icon}
        <span className="flex-1">{node.title}</span>
        <ChevronRight aria-hidden className={cn("size-4 shrink-0 text-muted transition-transform", open && "rotate-90")} />
      </button>
      {open && (
        <ul className={cn("mt-1 mb-3", icon ? "ml-4" : "ml-3")}>
          {node.children.map((child) => (
            <Branch key={child.url} node={child} pathname={pathname} onNavigate={onNavigate} />
          ))}
        </ul>
      )}
    </li>
  );
}
