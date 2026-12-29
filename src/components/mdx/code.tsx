import { Terminal } from "lucide-react";
import type { ComponentProps } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { getPage } from "@/i18n/server";
import { cn } from "@/lib/cn";

/** Every code block: an optional title, a button to copy and a frame that scrolls sideways. ```bash title="Terminal" is a command. */
export async function Pre({ title, children }: ComponentProps<"pre">) {
  const { messages: m } = await getPage();
  return (
    <figure data-code className="not-prose relative overflow-hidden rounded-card border border-line bg-surface">
      {title ? (
        <figcaption className="flex min-h-11 items-center gap-2 border-b border-line pr-1 pl-4 text-small text-secondary">
          {title === m.components.terminal && <Terminal aria-hidden className="size-4" />}
          <span className="min-w-0 flex-1 truncate">{title}</span>
          <CopyButton label={m.common.copy} done={m.common.copied} />
        </figcaption>
      ) : (
        <div className="absolute top-0 right-0 bg-surface">
          <CopyButton label={m.common.copy} done={m.common.copied} />
        </div>
      )}
      <pre
        tabIndex={0}
        role="region"
        aria-label={title ?? m.components.code}
        className={cn("code-block overflow-x-auto py-3.5 outline-offset-[-3px]", !title && "pr-11")}
      >
        {children}
      </pre>
    </figure>
  );
}
/** Code in a sentence. Inside a block, the frame around it does the work. */
export const InlineCode = (props: ComponentProps<"code">) =>
  typeof props.children === "string" ? <code translate="no" {...props} className="code" /> : <code translate="no" {...props} />;
