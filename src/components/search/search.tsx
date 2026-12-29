"use client";
import { FileText, Hash, Search as SearchIcon, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useId, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { fill } from "@/lib/fill";
import { excerpt, type SearchHit, split } from "@/lib/search-exact";

const OPEN = "docs:search";
type Texts = Messages["search"];

/** Opens the one search dialog of the page. `full` is the large field of the home page. */
export function SearchButton({ texts, full }: { texts: Texts; full?: boolean }) {
  return (
    <button
      type="button"
      aria-keyshortcuts="Control+K Meta+K"
      onClick={() => window.dispatchEvent(new Event(OPEN))}
      className={cn(
        "inline-flex items-center gap-2 rounded-input text-left text-secondary transition-colors hover:bg-hover hover:text-ink",
        full
          ? "min-h-14 w-full max-w-xl border border-control bg-surface px-4"
          : "min-h-11 min-w-11 justify-center md:w-56 md:justify-start md:border md:border-control md:px-3 xl:w-72",
      )}
    >
      <SearchIcon aria-hidden className="size-5 shrink-0" />
      {!full && <span className="sr-only">{texts.open}</span>}
      <span aria-hidden={!full} className={cn("flex-1 truncate", !full && "text-small max-md:hidden")}>
        {full ? texts.placeholder : texts.short}
      </span>
      <kbd
        aria-hidden
        className={cn(
          "rounded-badge border border-line px-1.5 text-meta whitespace-nowrap",
          !full && "max-md:hidden",
          full && "max-sm:hidden",
        )}
      >
        {"Ctrl K"}
      </kbd>
    </button>
  );
}

const Marked = ({ text, query }: { text: string; query: string }) => (
  <>
    {split(text, query).map((part, i) =>
      i % 2 ? (
        <mark key={i} className="bg-primary text-on-primary">
          {part}
        </mark>
      ) : (
        part
      ),
    )}
  </>
);

export function SearchDialog({
  locale,
  texts,
  close,
  popular,
}: {
  locale: Locale;
  texts: Texts;
  close: string;
  popular: { url: string; title: string }[];
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    const key = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      setOpen((o) => !o);
    };
    window.addEventListener(OPEN, show);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener(OPEN, show);
      window.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-appear" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 top-0 z-50 mx-auto flex max-h-dvh flex-col overflow-hidden border-line-strong bg-popover text-ink shadow-dialog data-[state=open]:animate-appear max-sm:h-dvh max-sm:pt-safe sm:top-[10vh] sm:max-h-[75vh] sm:max-w-2xl sm:rounded-dialog sm:border"
        >
          <Dialog.Title className="sr-only">{texts.title}</Dialog.Title>
          <Panel locale={locale} texts={texts} close={close} popular={popular} onDone={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type State = { query: string; hits: SearchHit[]; failed?: boolean };

function Panel({
  locale,
  texts,
  close,
  popular,
  onDone,
}: {
  locale: Locale;
  texts: Texts;
  close: string;
  popular: { url: string; title: string }[];
  onDone: () => void;
}) {
  const router = useRouter();
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [state, setState] = useState<State>({ query: "", hits: [] });
  const [selected, setSelected] = useState(0);
  const term = query.trim();
  const asked = term.length > 1;

  useEffect(() => {
    if (!asked) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const answer = await fetch(`/api/search?${new URLSearchParams({ query: term, locale })}`, { signal: stop.signal });
        if (!answer.ok) throw new Error(String(answer.status));
        setState({ query: term, hits: (await answer.json()) as SearchHit[] });
      } catch {
        if (!stop.signal.aborted) setState({ query: term, hits: [], failed: true });
      }
      if (!stop.signal.aborted) setSelected(0);
    }, 120);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [term, asked, locale]);

  const hits: SearchHit[] = asked ? state.hits : popular.map((p) => ({ url: p.url, page: p.title, text: "", exact: false }));
  const waiting = asked && state.query !== term;
  const go = (url: string) => {
    onDone();
    router.push(url);
  };
  const move = (step: number) => {
    const next = (selected + step + hits.length) % hits.length;
    setSelected(next);
    list.current?.children[next]?.scrollIntoView({ block: "nearest" });
  };

  return (
    <>
      <div className="flex items-center gap-2 border-b border-line pr-2 pl-4">
        <SearchIcon aria-hidden className="size-5 shrink-0 text-muted" />
        <input
          type="text"
          role="combobox"
          aria-label={texts.title}
          aria-expanded={hits.length > 0}
          aria-controls={`${id}list`}
          aria-activedescendant={hits.length ? `${id}${selected}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          value={query}
          placeholder={texts.placeholder}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(0);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || !hits.length) return;
            if (event.key === "ArrowDown") move(1);
            else if (event.key === "ArrowUp") move(-1);
            else if (event.key === "Enter" && hits[selected] && !waiting) go(hits[selected].url);
            else return;
            event.preventDefault();
          }}
          className="min-h-14 min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-muted"
        />
        <Dialog.Close aria-label={close} className="inline-flex size-11 shrink-0 items-center justify-center rounded-button hover:bg-hover">
          <X aria-hidden className="size-5" />
        </Dialog.Close>
      </div>
      <p role="status" className="px-4 pt-3 text-small text-secondary">
        {!asked
          ? texts.hint
          : waiting
            ? texts.loading
            : state.failed
              ? texts.error
              : hits.length
                ? fill(texts.count, { count: hits.length })
                : fill(texts.none, { query: term })}
      </p>
      {asked && !waiting && !state.failed && !hits.length && <p className="px-4 pt-1 pb-5 text-small text-secondary">{texts.noneHint}</p>}
      {!asked && <p className="px-4 pt-4 type-label text-small">{texts.popular}</p>}
      <ul ref={list} id={`${id}list`} role="listbox" aria-label={texts.title} className="min-h-0 flex-1 overflow-y-auto p-2">
        {hits.map((hit, i) => {
          const Icon = hit.heading ? Hash : FileText;
          return (
            <li
              key={hit.url}
              id={`${id}${i}`}
              role="option"
              aria-selected={i === selected}
              onPointerMove={() => i !== selected && setSelected(i)}
              onClick={() => go(hit.url)}
              className="flex cursor-pointer gap-3 rounded-button px-3 py-2.5 aria-selected:bg-active"
            >
              <Icon aria-hidden className="mt-1 size-4 shrink-0 text-muted" />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="type-label [overflow-wrap:anywhere]">
                    <Marked text={hit.heading ?? hit.page} query={term} />
                  </span>
                  {hit.heading && <span className="text-small text-muted">{hit.page}</span>}
                </span>
                {hit.text && (
                  <span className="mt-0.5 block text-small text-secondary [overflow-wrap:anywhere]">
                    <Marked text={excerpt(hit.text, term)} query={term} />
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <p aria-hidden className="border-t border-line px-4 py-2 text-meta text-muted max-sm:hidden">
        {texts.keys}
      </p>
    </>
  );
}
