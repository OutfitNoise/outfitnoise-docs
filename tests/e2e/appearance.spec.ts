import en from "../../messages/en.json" with { type: "json" };
import { THEME_IDS, THEMES } from "../../src/themes/registry";
import { expect, expectAccessible, expectNoOverflow, test, wear } from "../support/browser";

const html = "html";
for (const theme of THEME_IDS)
  for (const mode of ["light", "dark"] as const)
    test(`${theme} ${mode} is on from the first paint and readable`, async ({ page }) => {
      await wear(page, theme, mode);
      await page.goto("/en", { waitUntil: "commit" });
      await expect(page.locator(html)).toHaveAttribute("data-theme", theme);
      const wanted = THEMES[theme].previewColors[mode][0].match(/\w\w/g)!.map((h) => parseInt(h, 16));
      await expect(page.locator(html)).toHaveCSS("background-color", `rgb(${wanted.join(", ")})`);
      await expectNoOverflow(page);
      await expectAccessible(page);
      // Callouts, code, tabs and tables in one article
      await page.goto("/en/maintenance/backup");
      await expectNoOverflow(page);
      await expectAccessible(page);
    });

test("a theme is chosen once and stays, on every page and in both languages", async ({ page }) => {
  await page.goto("/en/ai/connect");
  await page.getByRole("button", { name: /^Theme: / }).click();
  const popover = page.getByRole("dialog", { name: en.appearance.title });
  await popover.getByRole("button", { name: /^EARTH/ }).click();
  await expect(page.locator(html)).toHaveAttribute("data-theme", "earth");
  await popover.getByRole("button", { name: en.appearance.modes.dark }).click();
  await expect(page.locator(html)).toHaveAttribute("data-mode", "dark");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /EARTH/ })).toBeFocused();
  await page.goto("/de/ai/connect");
  await expect(page.locator(html)).toHaveAttribute("data-theme", "earth");
  await expect(page.locator(html)).toHaveAttribute("data-mode", "dark");
});

test("a diagram takes the colours of the new theme", async ({ page }) => {
  await wear(page, "pure", "light");
  await page.goto("/en/developer/ai");
  const node = page.locator("figure svg .node rect").first();
  await expect(node).toBeVisible();
  const before = await node.evaluate((e) => getComputedStyle(e).fill);
  await page.getByRole("button", { name: /^Theme: / }).click();
  await page.getByRole("button", { name: /^CHROME/ }).click();
  await expect.poll(() => node.evaluate((e) => getComputedStyle(e).fill)).not.toBe(before);
});
