import type { Need } from "@/data/env";
import { cn } from "@/lib/cn";

const LOOK: Record<Need, string> = {
  required: "border-primary bg-primary text-on-primary",
  conditional: "border-warn text-warn",
  optional: "border-line-strong text-secondary",
  automatic: "border-ok text-ok",
  development: "border-line text-muted",
  ci: "border-line text-muted",
};
export const NeedBadge = ({ need, label }: { need: Need; label: string }) => (
  <span className={cn("inline-flex items-center rounded-badge border px-2 py-0.5 text-meta font-bold whitespace-nowrap", LOOK[need])}>
    {label}
  </span>
);
