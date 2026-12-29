import type { Page } from "@playwright/test";
import de from "../../messages/de.json" with { type: "json" };
import en from "../../messages/en.json" with { type: "json" };
import { expect, expectAccessible, expectNoOverflow, test } from "../support/browser";

const search = async (page: Page, text: string, texts = en.search) => {
  await page.getByRole("combobox", { name: texts.title }).fill(text);
  await expect(page.getByRole("status").filter({ hasText: /\d+ / }).first()).toBeVisible();
  return page.getByRole("option");
};

test("the keyboard opens the search, walks through the hits and opens one", async ({ page }) => {
  await page.goto("/en");
  await page.keyboard.press("Control+k");
  const field = page.getByRole("combobox", { name: en.search.title });
  await expect(field).toBeFocused();
  // Before the first letter it offers pages that many people need.
  await expect(page.getByRole("option").first()).toBeVisible();
  const hits = await search(page, "backup");
  await expect(hits.first()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowDown");
  await expect(hits.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(field).toHaveAttribute("aria-activedescendant", (await hits.nth(1).getAttribute("id"))!);
  await page.keyboard.press("ArrowUp");
  await expect(hits.first().locator("mark").first()).toHaveText(/backup/i);
  await expectAccessible(page);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/en\/maintenance\/backup/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the name of a variable leads to its entry, already open", async ({ page }) => {
  await page.goto("/en/ai/connect");
  await page.getByRole("button", { name: en.search.open }).first().click();
  const hits = await search(page, "MEDIA_QUOTA_MB");
  await expect(hits.first()).toContainText("MEDIA_QUOTA_MB");
  await hits.first().click();
  await expect(page).toHaveURL(/\/en\/configuration\/environment-variables#MEDIA_QUOTA_MB$/);
  await expect(page.locator("#MEDIA_QUOTA_MB").getByRole("button", { expanded: true })).toBeInViewport();
});

for (const [locale, message, wanted] of [
  ["en", "The API key is missing or not accepted", /troubleshooting\/ai-provider|reference\/errors/],
  ["de", "Dieser Einrichtungscode stimmt nicht", /troubleshooting\/sign-in-setup|reference\/errors/],
] as const)
  test(`an error message finds its article: ${locale}`, async ({ page }) => {
    const answer = await page.request.get(`/api/search?${new URLSearchParams({ query: message, locale })}`);
    const hits = (await answer.json()) as { url: string; exact: boolean }[];
    expect(hits[0]).toMatchObject({ exact: true });
    expect(hits[0]!.url).toMatch(wanted);
    expect(hits.every((h) => h.url.startsWith(`/${locale}/`))).toBe(true);
  });

test("no hit says so and gives advice, in the language of the page", async ({ page }) => {
  await page.goto("/de");
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox", { name: de.search.title }).fill("xqzwvkj");
  await expect(page.getByText(de.search.noneHint)).toBeVisible();
  await expect(page.getByRole("option")).toHaveCount(0);
  await expectNoOverflow(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a failed request is not shown as no hit", async ({ page }, info) => {
  info.annotations.push({ type: "expected-error", description: "500" });
  await page.route("**/api/search*", (route) => route.fulfill({ status: 500 }));
  await page.goto("/en");
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("backup");
  await expect(page.getByText(en.search.error)).toBeVisible();
});
