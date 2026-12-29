import de from "../../messages/de.json" with { type: "json" };
import en from "../../messages/en.json" with { type: "json" };
import { expect, expectAccessible, expectNoOverflow, test } from "../support/browser";

test("the language changes, the page stays", async ({ page, isMobile }) => {
  await page.goto("/en/configuration/secrets");
  if (isMobile) await page.getByRole("button", { name: en.nav.open }).click();
  await page
    .getByRole("navigation", { name: en.nav.language })
    .filter({ visible: true })
    .getByRole("link", { name: /Deutsch/ })
    .click();
  await expect(page).toHaveURL(/\/de\/configuration\/secrets$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.getByRole("link", { name: de.common.skip })).toBeAttached();
});

test("the drawer on a phone leads to an article and closes", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The sidebar is always visible there");
  await page.goto("/en/installation/coolify");
  await page.getByRole("button", { name: en.nav.open }).click();
  const drawer = page.getByRole("dialog", { name: en.nav.title });
  // The section with the open page is unfolded.
  await expect(drawer.getByRole("link", { name: "Install with Coolify" })).toHaveAttribute("aria-current", "page");
  await drawer.getByRole("button", { name: "Outfits" }).click();
  await expectAccessible(page);
  await drawer.getByRole("link", { name: "Noise AI" }).click();
  await expect(page).toHaveURL(/\/en\/outfits\/noise-ai$/);
  await expect(drawer).toHaveCount(0);
});

test("the sidebar folds sections and marks the open page", async ({ page, isMobile }) => {
  test.skip(isMobile, "There it is a drawer");
  await page.goto("/en/installation/coolify");
  const nav = page.getByRole("complementary").getByRole("navigation", { name: en.nav.main });
  const section = nav.getByRole("button", { name: "Installation" });
  await expect(section).toHaveAttribute("aria-expanded", "true");
  await section.click();
  await expect(section).toHaveAttribute("aria-expanded", "false");
  await nav.getByRole("button", { name: "Maintenance" }).click();
  await nav.getByRole("link", { name: "Backup" }).click();
  await expect(page).toHaveURL(/\/en\/maintenance\/backup$/);
  await expect(nav.getByRole("link", { name: "Backup" })).toHaveAttribute("aria-current", "page");
});

test("the table of contents follows the reading", async ({ page, isMobile }) => {
  await page.goto("/en/installation/reverse-proxy");
  const toc = page.getByRole("navigation", { name: en.page.toc }).filter({ visible: true });
  if (isMobile) await page.locator("summary", { hasText: en.page.toc }).click();
  const link = toc.getByRole("link").nth(3);
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${await link.getAttribute("href")}$`));
  await expect(link).toHaveAttribute("data-active", "true");
  await expect(page.locator(decodeURIComponent((await link.getAttribute("href"))!))).toBeInViewport();
});

test("commands, links and names are copied", async ({ page, context, isMobile }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText()).then((text) => text.replaceAll("\r", ""));
  await page.goto("/en/installation/docker-compose");
  const block = page.locator("[data-code]").filter({ visible: true }).first();
  await block.getByRole("button", { name: en.common.copy }).click();
  await expect(block.getByRole("status")).toHaveText(en.common.copied);
  expect((await clipboard()).trim()).toBe((await block.locator("pre").innerText()).trim());
  await page.getByRole("button", { name: en.page.copyLink }).click();
  expect(await clipboard()).toMatch(/\/en\/installation\/docker-compose$/);
  if (isMobile) return;
  await page.goto("/en/configuration/environment-variables");
  await page.locator("#SMTP_URL, #MEDIA_QUOTA_MB").first().getByRole("button", { name: en.env.copyName }).click();
  expect(await clipboard()).toMatch(/^[A-Z_]+$/);
});

test("who chose Coolify once sees Coolify everywhere", async ({ page }) => {
  await page.goto("/en/maintenance/updates");
  await page.getByRole("tab", { name: "Coolify" }).first().click();
  await page.goto("/en/maintenance/backup");
  await expect(page.getByRole("tab", { name: "Coolify" }).first()).toHaveAttribute("aria-selected", "true");
});

test("a picture opens large and closes with the keyboard", async ({ page }) => {
  await page.goto("/en/getting-started/introduction");
  const opener = page.getByRole("button", { name: new RegExp(`^${en.components.enlarge}`) }).first();
  await opener.click();
  const picture = page.getByRole("dialog").getByRole("img");
  await expect.poll(() => picture.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(300);
  await expectNoOverflow(page);
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});

test("the variables can be searched and filtered, and a filter never hides a link", async ({ page }) => {
  await page.goto("/en/configuration/environment-variables");
  const list = page.locator("main li[id]");
  const all = await list.count();
  expect(all).toBeGreaterThan(70);
  await page.getByRole("searchbox", { name: en.env.search }).fill("smtp");
  await expect(list.first()).toHaveAttribute("id", /SMTP/);
  expect(await list.count()).toBeLessThan(15);
  await page.getByRole("searchbox", { name: en.env.search }).fill("nothing like this");
  await expect(page.getByText(en.env.none)).toBeVisible();
  await page.getByRole("button", { name: en.env.reset }).click();
  await expect(list).toHaveCount(all);
  await page.getByRole("combobox", { name: en.env.need }).selectOption({ label: en.env.needs.required });
  await expect(list).toHaveCount(10);
  await page.evaluate(() => (location.hash = "MEDIA_QUOTA_MB"));
  await expect(page.locator("#MEDIA_QUOTA_MB").getByRole("button", { expanded: true })).toBeInViewport();
});

test("large text and narrow screens keep everything reachable", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/de", "/de/configuration/environment-variables", "/de/troubleshooting/ai-provider", "/en/developer/testing"]) {
    await page.goto(path);
    await expectNoOverflow(page, path);
    await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    await expectNoOverflow(page, `${path} at 200 %`);
  }
});

test("the first key leads past the navigation", async ({ page }) => {
  await page.goto("/en/ai/connect");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: en.common.skip });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
});
