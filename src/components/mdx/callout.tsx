import { CircleAlert, Info, Lightbulb, type LucideIcon, ShieldAlert, Trash2, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { getPage } from "@/i18n/server";
import { cn } from "@/lib/cn";

const KINDS = {
  info: { icon: Info, line: "border-l-(--info)", color: "text-(--info)" },
  tip: { icon: Lightbulb, line: "border-l-ok", color: "text-ok" },
  important: { icon: CircleAlert, line: "border-l-ink", color: "text-ink" },
  warning: { icon: TriangleAlert, line: "border-l-warn", color: "text-warn" },
  security: { icon: ShieldAlert, line: "border-l-warn", color: "text-warn" },
  /** For actions that delete data. */ danger: { icon: Trash2, line: "border-l-error", color: "text-error" },
} satisfies Record<string, { icon: LucideIcon; line: string; color: string }>;

export async function Callout({ type = "info", title, children }: { type?: keyof typeof KINDS; title?: string; children: ReactNode }) {
  const { messages: m } = await getPage();
  const { icon: Icon, line, color } = KINDS[type];
  return (
    <div role="note" className={cn("rounded-card border border-l-4 border-line bg-surface px-4 py-3.5", line)}>
      <p className={cn("flex items-center gap-2 type-label text-small", color)}>
        <Icon aria-hidden className="size-4.5 shrink-0" />
        {title ?? m.components.callouts[type]}
      </p>
      <div className="mt-1.5 space-y-3 [&_ul]:list-[square] [&_ul]:space-y-1.5 [&_ul]:pl-5">{children}</div>
    </div>
  );
}
