import { describe, expect, test } from "vitest";
import { editUrl, reportUrl, siteUrl } from "@/config/site";
import { fromAcceptLanguage, inLocale } from "@/i18n/config";
import { readAppearance } from "@/themes/registry";

test("the address of the site loses its last slash, and a wrong one stops the build", () => {
  expect(siteUrl.parse("https://docs.example.org/")).toBe("https://docs.example.org");
  expect(siteUrl.parse("  ")).toBe("http://localhost:3000");
  for (const wrong of ["docs.example.org", "javascript:alert(1)"]) expect(() => siteUrl.parse(wrong)).toThrow();
});

describe("the language", () => {
  test.each([
    ["de-CH,de;q=0.9,en;q=0.8", "de"],
    ["fr-FR,en;q=0.5,de;q=0.7", "de"],
    ["fr", "en"],
    ["de;q=0", "en"],
    [null, "en"],
  ])("%s gives %s", (header, wanted) => expect(fromAcceptLanguage(header)).toBe(wanted));
  test("the other language has the same page", () => {
    expect(inLocale("/de/ai/connect", "en")).toBe("/en/ai/connect");
    expect(inLocale("/de", "en")).toBe("/en");
  });
});

test("only an appearance that exists gets through", () => {
  expect(readAppearance("earth.system")).toEqual({ theme: "earth", mode: "system" });
  for (const wrong of [null, "", "earth", "earth.blue", "constructor.dark", '"><script>.dark']) expect(readAppearance(wrong)).toBeNull();
});

test("links to GitHub carry the page, also with special signs", () => {
  expect(editUrl("de/ai/connect.mdx")).toMatch(/\/edit\/main\/content\/docs\/de\/ai\/connect\.mdx$/);
  const url = new URL(reportUrl("Q & A #1", "https://docs.example.org/en/x"));
  expect(url.searchParams.get("title")).toBe("Docs: Q & A #1");
  expect(url.searchParams.get("body")).toContain("https://docs.example.org/en/x");
});
