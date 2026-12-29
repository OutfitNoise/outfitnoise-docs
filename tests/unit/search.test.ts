import { describe, expect, test } from "vitest";
import { exactHits, excerpt, plain, type SearchRecord, split } from "@/lib/search-exact";

const page = (url: string, title: string, ...rest: Omit<SearchRecord, "url" | "page">[]): SearchRecord[] => [
  { url, page: title, text: title },
  ...rest.map((r) => ({ ...r, url: `${url}#${r.heading ?? ""}`, page: title })),
];
const records = [
  ...page("/en/network", "Network", { text: "DB_HOST and DB_HOST and once more DB_HOST" }),
  ...page(
    "/en/env",
    "Environment variables",
    { heading: "DB_HOST_OLD", text: "DB_HOST_OLD" },
    { heading: "DB_HOST", text: "DB_HOST" },
    { heading: "DB_HOST", text: "DB_HOST: name of the database server" },
  ),
  ...page("/en/errors", "Messages and errors", { heading: "AI", text: "The model’s answer could not be used. Try again." }),
];

describe("exact hits", () => {
  test("the entry of a variable stands before pages that only mention it", () => {
    expect(exactHits(records, "db_host").map((h) => h.url)).toEqual([
      "/en/env#DB_HOST",
      "/en/env#DB_HOST",
      "/en/env#DB_HOST_OLD",
      "/en/network#",
    ]);
  });
  test("an error message is found with other quotes, other case and extra spaces", () => {
    expect(exactHits(records, "the model's  answer could NOT be used")[0]).toMatchObject({ url: "/en/errors#AI", exact: true });
  });
  test("short words are left to the search engine", () => expect(exactHits(records, "the")).toEqual([]));
});

test("plain text has no signs of Markdown", () => {
  expect(plain('Open <NavPath path="A > B" /> or [the **page**](/x), then `run`')).toBe("Open A > B or the page, then run");
  expect(plain('<Card title="a > b" href="/x">Text</Card> with <EnvVar name="DB_HOST" />')).toBe("Text with DB_HOST");
  expect(plain("Set `DB_HOST` in *one* place")).toBe("Set DB_HOST in one place");
});

test("the excerpt shows the place with the word", () => {
  const text = `${"before ".repeat(60)}needle ${"after ".repeat(60)}`;
  expect(excerpt(text, "needle")).toContain("needle");
  expect(excerpt(text, "needle").length).toBeLessThan(170);
  expect(excerpt("short", "x")).toBe("short");
});

test("found words are marked, and signs of a pattern are only text", () => {
  expect(split("Set DB_HOST now", "db_host")).toEqual(["Set ", "DB_HOST", " now"]);
  expect(split("a (b) c", "(b")).toEqual(["a ", "(b", ") c"]);
  expect(split("anything", " ")).toEqual(["anything"]);
});
