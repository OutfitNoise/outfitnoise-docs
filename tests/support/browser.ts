import { AxeBuilder } from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";
import { THEME_KEY, type ThemeId } from "../../src/themes/registry";

export { expect };
/** Every test fails for errors in the console and for requests to other servers. */
export const test = base.extend<{ quiet: void }>({
  quiet: [
    async ({ page, baseURL }, use, info) => {
      const problems: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error" || /hydrat/i.test(m.text())) problems.push(m.text());
      });
      page.on("pageerror", (e) => problems.push(e.message));
      page.on("request", (r) => {
        const { protocol, hostname } = new URL(r.url());
        if (protocol.startsWith("http") && hostname !== new URL(baseURL!).hostname) problems.push(`Request to ${hostname}`);
      });
      await use();
      const expected = info.annotations.filter((a) => a.type === "expected-error").map((a) => a.description!);
      expect(problems.filter((p) => !expected.some((e) => p.includes(e)))).toEqual([]);
    },
    { auto: true },
  ],
});

/** The addresses of all pages, from the sitemap. */
export async function allPaths(page: Page) {
  const xml = await (await page.request.get("/sitemap.xml")).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
}

export const wear = (page: Page, theme: ThemeId, mode: "light" | "dark" | "system") =>
  page.addInitScript(
    ([key, value]) => {
      if (!sessionStorage.getItem("test-theme")) localStorage.setItem(key!, value!);
      sessionStorage.setItem("test-theme", "set");
    },
    [THEME_KEY, `${theme}.${mode}`],
  );

/** Nothing is wider than the screen, except inside a frame that scrolls on its own. */
export async function expectNoOverflow(page: Page, where = "") {
  await page.waitForLoadState();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const wide = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const inOwnScroller = (e: Element | null): boolean =>
      !!e && (/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowX) || inOwnScroller(e.parentElement));
    return [...document.querySelectorAll("body *")]
      .filter((e) => e.getBoundingClientRect().right > width + 1 && !e.closest(".sr-only") && !inOwnScroller(e.parentElement))
      .map((e) => `${e.tagName}.${e.getAttribute("class")}`.slice(0, 90));
  });
  expect(wide.slice(0, 5), where).toEqual([]);
}

export async function expectAccessible(page: Page) {
  // Soft changes have to be over. Inside a closed <details> they never end, so there is a limit.
  await page.evaluate(() => {
    const running = document.getAnimations().map((a) => a.finished.catch(() => null));
    return Promise.race([Promise.all(running), new Promise((done) => setTimeout(done, 1000))]).then(() => undefined);
  });
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(
    violations.map(
      (v) =>
        `${v.id}: ${v.nodes
          .slice(0, 3)
          .map((n) => `${n.target.join(" ")} ${n.any[0]?.message ?? ""}`)
          .join(" | ")}`,
    ),
  ).toEqual([]);
}
