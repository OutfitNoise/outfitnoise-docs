"use client";
import { Check, Copy } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/** Copies `text`, the address of the page, or without both the code block around the button. Screen readers hear the result. */
export function CopyButton({
  text,
  page,
  label,
  done,
  children,
  className,
}: {
  text?: string;
  page?: boolean;
  label: string;
  done: string;
  children?: ReactNode;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  const Icon = copied ? Check : Copy;
  return (
    <button
      type="button"
      aria-label={children ? undefined : label}
      title={children ? undefined : label}
      onClick={async (event) => {
        const block = event.currentTarget.closest("[data-code]")?.querySelector("pre");
        await navigator.clipboard.writeText(page ? location.href.split("#")[0]! : (text ?? block?.textContent ?? ""));
        setCopied(true);
      }}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-button text-secondary hover:bg-hover hover:text-ink",
        className,
      )}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      {children && <span>{copied ? done : children}</span>}
      <span role="status" className="sr-only">
        {copied ? done : ""}
      </span>
    </button>
  );
}
