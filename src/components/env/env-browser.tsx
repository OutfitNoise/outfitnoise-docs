"use client";
import { ChevronDown, Hash, LockKeyhole, Search } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { CATEGORIES, DEPLOYMENTS, NEEDS, type EnvEntry } from "@/data/env-types";
import type { Messages } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { type EnvFilter, filterEnv, NO_FILTER } from "@/lib/env-filter";
import { fill } from "@/lib/fill";
import { NeedBadge } from "./need-badge";

type Texts = Messages["env"];

/** The searchable reference. Nothing that someone types here leaves the browser. */
export function EnvBrowser({ vars, texts, copied }: { vars: EnvEntry[]; texts: Texts; copied: string }) {
  const [filter, setFilter] = useState<EnvFilter>(NO_FILTER);
  const [open, setOpen] = useState<string>();
  const shown = useMemo(() => filterEnv(vars, filter), [vars, filter]);
  const set = (part: Partial<EnvFilter>) => setFilter((f) => ({ ...f, ...part }));

  // A link to one variable opens it, also when a filter hides it at the moment.
  useEffect(() => {
    const show = () => {
      const name = decodeURIComponent(location.hash.slice(1));
      if (!vars.some((v) => v.name === name)) return;
      setFilter(NO_FILTER);
      setOpen(name);
      requestAnimationFrame(() => document.getElementById(name)?.scrollIntoView());
    };
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, [vars]);

  return (
    <div className="not-prose">
      <div className="space-y-3 rounded-card border border-line bg-surface p-4">
        <label className="block">
          <span className="type-label text-small">{texts.search}</span>
          <span className="relative mt-1 block">
            <Search aria-hidden className="absolute top-3.5 left-3 size-4.5 text-muted" />
            <input
              type="search"
              value={filter.query}
              onChange={(e) => set({ query: e.target.value })}
              placeholder={texts.searchPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="min-h-12 w-full rounded-input border border-control bg-background pr-3 pl-10 text-body placeholder:text-muted"
            />
          </span>
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Choice
            label={texts.category}
            all={texts.all}
            value={filter.category}
            options={CATEGORIES}
            names={texts.categories}
            onChange={(category) => set({ category })}
          />
          <Choice
            label={texts.need}
            all={texts.all}
            value={filter.need}
            options={NEEDS}
            names={texts.needs}
            onChange={(need) => set({ need })}
          />
          <Choice
            label={texts.deployment}
            all={texts.all}
            value={filter.deployment}
            options={DEPLOYMENTS}
            names={texts.deployments}
            onChange={(deployment) => set({ deployment })}
          />
        </div>
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 text-small text-secondary">
          <p role="status">{shown.length ? fill(texts.count, { count: shown.length, total: vars.length }) : texts.none}</p>
          {shown.length < vars.length && (
            <button type="button" onClick={() => setFilter(NO_FILTER)} className="min-h-11 link">
              {texts.reset}
            </button>
          )}
        </div>
      </div>
      <ul className="mt-4 space-y-3">
        {shown.map((v) => (
          <Entry
            key={v.name}
            v={v}
            texts={texts}
            copied={copied}
            open={open === v.name}
            onToggle={() => setOpen(open === v.name ? undefined : v.name)}
          />
        ))}
      </ul>
    </div>
  );
}

function Choice<T extends string>(props: {
  label: string;
  all: string;
  value: T | "";
  options: readonly T[];
  names: Record<T, string>;
  onChange: (value: T | "") => void;
}) {
  return (
    <label className="block">
      <span className="type-label text-small">{props.label}</span>
      <span className="relative mt-1 block">
        <select
          value={props.value}
          onChange={(e) => props.onChange(e.target.value as T | "")}
          className="min-h-11 w-full appearance-none rounded-input border border-control bg-background pr-9 pl-3 text-small text-ink"
        >
          <option value="">{props.all}</option>
          {props.options.map((o) => (
            <option key={o} value={o}>
              {props.names[o]}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-3.5 right-3 size-4" />
      </span>
    </label>
  );
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid grid-cols-1 gap-x-4 border-t border-line py-2.5 sm:grid-cols-[10rem_1fr]">
    <dt className="type-label text-small text-secondary">{label}</dt>
    <dd className="min-w-0">{children}</dd>
  </div>
);
const Code = ({ children }: { children: ReactNode }) => (
  <code translate="no" className="code">
    {children}
  </code>
);

function Entry({ v, texts, copied, open, onToggle }: { v: EnvEntry; texts: Texts; copied: string; open: boolean; onToggle: () => void }) {
  const places = v.need === "automatic" ? [texts.places.automatic] : v.deployments.map((d) => texts.places[d]);
  return (
    <li id={v.name} className={cn("rounded-card border bg-background", open ? "border-line-strong" : "border-line")}>
      <div className="px-4 pt-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="font-metadata text-body font-bold [overflow-wrap:anywhere] normal-case" translate="no">
            {v.name}
          </h3>
          <span title={texts.needHints[v.need]}>
            <NeedBadge need={v.need} label={texts.needs[v.need]} />
          </span>
          {v.sensitive && (
            <span title={texts.sensitiveHint} className="inline-flex items-center gap-1 text-meta font-bold text-warn">
              <LockKeyhole aria-hidden className="size-3.5" />
              {texts.sensitive}
            </span>
          )}
        </div>
        <p className="mt-1.5">{v.purpose}</p>
        <p className="mt-1.5 text-small text-secondary">
          {`${texts.default}: `}
          {v.fallback ? <Code>{v.fallback}</Code> : texts.noDefault}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-1 px-2 py-1">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-button px-2 type-label text-small hover:bg-hover"
        >
          <ChevronDown aria-hidden className={cn("size-4 transition-transform", open && "rotate-180")} />
          {texts.details}
          <span className="sr-only">{v.name}</span>
        </button>
        <CopyButton text={v.name} label={texts.copyName} done={copied} className="px-2 text-small">
          {texts.copyName}
        </CopyButton>
        {v.need !== "automatic" && (
          <CopyButton text={`${v.name}=${v.example}`} label={texts.copyExample} done={copied} className="px-2 text-small">
            {texts.copyExample}
          </CopyButton>
        )}
        <a
          href={`#${v.name}`}
          aria-label={fill(texts.link, { name: v.name })}
          className="ml-auto inline-flex size-11 items-center justify-center rounded-button text-secondary hover:bg-hover hover:text-ink"
        >
          <Hash aria-hidden className="size-4" />
        </a>
      </div>
      {open && (
        <dl className="px-4 pb-3">
          <Row label={texts.example}>
            <Code>{`${v.name}=${v.example}`}</Code>
          </Row>
          <Row label={texts.type}>{v.format}</Row>
          {v.allowed && (
            <Row label={texts.allowed}>
              <span className="flex flex-wrap gap-1.5">
                {v.allowed.map((a) => (
                  <Code key={a}>{a}</Code>
                ))}
              </span>
            </Row>
          )}
          {v.range && <Row label={texts.range}>{`${v.range[0]} – ${v.range[1]}`}</Row>}
          <Row label={texts.where}>{places.join(" · ")}</Row>
          {v.generate && (
            <Row label={texts.generate}>
              <Code>{v.generate}</Code>
            </Row>
          )}
          <Row label={texts.usage}>{v.need === "development" || v.need === "ci" ? texts.tool : texts.runtime}</Row>
          <Row label={texts.change}>{texts.changes[v.change]}</Row>
          {v.depends && (
            <Row label={texts.depends}>
              <span className="flex flex-wrap gap-1.5">
                {v.depends.map((d) => (
                  <a key={d} href={`#${d}`} className="code link">
                    {d}
                  </a>
                ))}
              </span>
            </Row>
          )}
          <Row label={texts.wrong}>{v.wrong}</Row>
          {v.compose && <Row label={texts.compose}>{v.compose}</Row>}
          {v.coolify && <Row label={texts.coolify}>{v.coolify}</Row>}
        </dl>
      )}
    </li>
  );
}
