"use client";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { useAppearance } from "@/themes/store";

/** Mermaid needs real colours, but tokens are light-dark(…). The browser resolves them on an element. */
function colors(host: HTMLElement) {
  const probe = document.createElement("span");
  host.append(probe);
  const read = (token: string) => {
    probe.style.color = `var(--${token})`;
    const [r = 0, g = 0, b = 0] = (getComputedStyle(probe).color.match(/[\d.]+/g) ?? []).map(Number);
    return `#${[r, g, b].map((n) => Math.round(n).toString(16).padStart(2, "0")).join("")}`;
  };
  const found = {
    ground: read("background"),
    surface: read("surface"),
    raised: read("surface-active"),
    ink: read("foreground"),
    line: read("border-strong"),
    second: read("foreground-secondary"),
  };
  probe.remove();
  return found;
}

/** ```mermaid blocks. The library loads only on pages with a diagram, and only when one comes near. */
export function Mermaid({ chart }: { chart: string }) {
  const host = useRef<HTMLDivElement>(null);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { theme, mode } = useAppearance();
  const [near, setNear] = useState(false);
  const [svg, setSvg] = useState("");

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "400px" });
    watcher.observe(host.current!);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let current = true;
    const device = window.matchMedia("(prefers-color-scheme: dark)");
    const draw = async () => {
      const { default: mermaid } = await import("mermaid");
      if (!current || !host.current) return;
      const c = colors(host.current);
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily: "Inter, system-ui, sans-serif",
        flowchart: { curve: "linear", useMaxWidth: true },
        themeVariables: {
          background: c.ground,
          primaryColor: c.surface,
          primaryTextColor: c.ink,
          primaryBorderColor: c.line,
          secondaryColor: c.raised,
          tertiaryColor: c.ground,
          tertiaryBorderColor: c.line,
          tertiaryTextColor: c.ink,
          lineColor: c.second,
          textColor: c.ink,
          noteBkgColor: c.raised,
          noteTextColor: c.ink,
          noteBorderColor: c.line,
          actorLineColor: c.line,
          signalColor: c.second,
          signalTextColor: c.ink,
          edgeLabelBackground: c.ground,
          clusterBkg: c.ground,
          clusterBorder: c.line,
          fontSize: "15px",
        },
      });
      const drawn = await mermaid.render(`diagram${id}`, chart);
      // The frame around it is the picture and has the caption as its name.
      if (current) setSvg(drawn.svg.replace(/ (?:role|aria-roledescription)="[^"]*"/g, ""));
    };
    // The picture of the page changes softly, so the new colours are there one frame later.
    const timer = setTimeout(() => void draw(), svg ? 80 : 0);
    device.addEventListener("change", draw);
    return () => {
      current = false;
      clearTimeout(timer);
      device.removeEventListener("change", draw);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new drawing must not start the next one
  }, [near, chart, theme, mode, id]);

  return (
    <div
      ref={host}
      className="flex min-h-48 min-w-xl justify-center [&_svg]:h-auto [&_svg]:max-w-full"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

/** Around a mermaid block. The caption says in words what the picture shows. */
export function Diagram({ caption, children }: { caption: string; children: ReactNode }) {
  const id = useId();
  return (
    <figure className="not-prose">
      <div role="img" aria-labelledby={id} tabIndex={0} className="overflow-x-auto rounded-card border border-line p-4">
        {children}
      </div>
      <figcaption id={id} className="mt-2 text-small text-secondary">
        {caption}
      </figcaption>
    </figure>
  );
}
