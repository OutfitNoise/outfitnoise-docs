"use client";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const Zoom = ({
  title,
  open,
  close,
  large,
  className,
  children,
}: {
  title: string;
  open: string;
  close: string;
  large: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <Dialog.Root>
    <Dialog.Trigger aria-label={open} className={cn("relative block w-full cursor-zoom-in overflow-hidden", className)}>
      {children}
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-background data-[state=open]:animate-appear" />
      <Dialog.Content
        aria-describedby={undefined}
        className="fixed inset-0 z-50 flex flex-col items-center gap-2 p-3 pt-safe text-ink data-[state=open]:animate-appear"
      >
        <div className="flex w-full items-center justify-between gap-4">
          <Dialog.Title className="truncate text-small">{title}</Dialog.Title>
          <Dialog.Close
            aria-label={close}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-button hover:bg-hover"
          >
            <X aria-hidden className="size-6" />
          </Dialog.Close>
        </div>
        {large}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);
