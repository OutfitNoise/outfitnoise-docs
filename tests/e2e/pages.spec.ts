import { allPaths, expect, expectAccessible, expectNoOverflow, test, wear } from "../support/browser";

const PARTS = 8;
for (let part = 0; part < PARTS; part++)
  test(`all pages open without errors and fit the screen, part ${part + 1}`, async ({ page }) => {
    test.setTimeout(120_000);
    const paths = (await allPaths(page)).filter((_, i) => i % PARTS === part);
    expect(paths.length).toBeGreaterThan(10);
    for (const path of paths) {
      const answer = await page.goto(path);
      expect(answer?.status(), path).toBe(200);
      await expect(page.locator("h1"), path).toHaveCount(1);
      await expectNoOverflow(page, path);
    }
  });

test("no link inside the documentation is broken", async ({ page, isMobile }) => {
  test.skip(isMobile, "The same HTML");
  test.setTimeout(120_000);
  const pages = new Map<string, { ids: Set<string>; links: string[] }>();
  const read = async (path: string) => {
    const answer = await page.request.get(path);
    if (answer.status() !== 200) return;
    const html = await answer.text();
    const all = (pattern: RegExp) => [...html.matchAll(pattern)].map((m) => m[1]!.replaceAll("&amp;", "&"));
    pages.set(path, { ids: new Set(all(/\sid="([^"]+)"/g)), links: all(/<a\s[^>]*?href="([^"]+)"/g) });
  };
  for (const path of await allPaths(page)) await read(path);
  const broken = new Set<string>();
  for (const [from, { links }] of [...pages])
    for (const link of links) {
      if (/^(https?:|mailto:)/.test(link)) continue;
      const [path, hash] = link.split("#");
      const target = path || from;
      if (!pages.has(target)) await read(target);
      const found = pages.get(target);
      if (!found) broken.add(`${from}: ${link}`);
      else if (hash && !found.ids.has(decodeURIComponent(hash))) broken.add(`${from}: ${link} (no such heading)`);
    }
  expect([...broken]).toEqual([]);
});

for (const [name, path] of Object.entries({
  home: "/en",
  "German home": "/de",
  "article with pictures and tables": "/en/wardrobe/edit-items",
  "article with tabs and code": "/en/installation/docker-compose",
  "article with diagrams": "/de/developer/database",
  "section overview": "/en/installation",
  "variable reference": "/en/configuration/environment-variables",
  questions: "/de/reference/faq",
}))
  test(`accessible: ${name}`, async ({ page }) => {
    await page.goto(path);
    await expectAccessible(page);
  });

test("addresses without a language follow the browser, unknown ones explain themselves", async ({ page }, info) => {
  const go = (path: string, language: string) => page.request.get(path, { headers: { "Accept-Language": language }, maxRedirects: 0 });
  expect((await go("/ai/connect", "de-DE,de;q=0.9")).headers().location).toMatch(/\/de\/ai\/connect$/);
  expect((await go("/", "fr")).headers().location).toMatch(/\/en$/);
  info.annotations.push({ type: "expected-error", description: "404" });
  await wear(page, "pure", "light");
  const answer = await page.goto("/de/gibt/es/nicht");
  expect(answer?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Diese Seite gibt es nicht");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "pure");
});

test("search engines and other apps get complete information", async ({ page }) => {
  await page.goto("/de/installation/coolify");
  const link = (selector: string) => page.locator(`head link${selector}`).getAttribute("href");
  expect(await link('[rel="canonical"]')).toMatch(/\/de\/installation\/coolify$/);
  expect(await link('[hreflang="en"]')).toMatch(/\/en\/installation\/coolify$/);
  expect(await link('[hreflang="x-default"]')).toMatch(/\/en\/installation\/coolify$/);
  const image = await page.locator('head meta[property="og:image"]').getAttribute("content");
  expect((await page.request.get(new URL(image!).pathname)).headers()["content-type"]).toBe("image/jpeg");
  expect(await (await page.request.get("/robots.txt")).text()).toContain("/sitemap.xml");
  const health = await page.request.get("/api/health");
  expect(await health.json()).toEqual({ status: "ok" });
  expect(health.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
});
