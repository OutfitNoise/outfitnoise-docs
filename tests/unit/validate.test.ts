import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { validate } from "../../scripts/validate";

let root = "";
beforeEach(() => void (root = mkdtempSync(join(tmpdir(), "docs-"))));
afterEach(() => rmSync(root, { recursive: true, force: true }));

const words = "word ".repeat(100);
const article = (body: string, front = "") =>
  `---\ntitle: Some title\ndescription: A description that is long enough for the rule.\n${front}---\n\n${words}\n\n${body}\n`;
async function problemsOf(files: Record<string, string>) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, "content/docs", path, ".."), { recursive: true });
    writeFileSync(join(root, "content/docs", path), text);
  }
  return (await validate(root)).problems.join("\n");
}
const both = (body: string, front?: string) => ({ "en/ai/one.mdx": article(body, front), "de/ai/one.mdx": article(body, front) });

test("a correct pair of articles has no problem of its own", async () => {
  const text = await problemsOf({
    ...both("## Title here\n\n[Same page](#title-here) and `DB_HOST`"),
    "en/ai/meta.json": '{"title":"AI","pages":["one"]}',
    "de/ai/meta.json": '{"title":"KI","pages":["one"]}',
  });
  expect(text.split("\n").every((line) => /content\/docs\/(en|de)\/meta\.json is missing/.test(line))).toBe(true);
});

test.each([
  ["a link that leads nowhere", "[x](/ai/two)", "/ai/two leads nowhere"],
  ["a heading that does not exist", "## Here\n\n[x](/ai/one#there)", "/ai/one#there: this heading does not exist"],
  ["a link with a language", "[x](/en/ai/one)", "names a language"],
  ["a card that leads nowhere", '<Card title="x" href="/nowhere">x</Card>', "/nowhere leads nowhere"],
  [
    "a picture that is missing",
    '<Shot id="nothing" alt="A long description" device="both" />',
    "public/screenshots/de/nothing-mobile.webp is missing",
  ],
  ["an unknown variable", "`MADE_UP_NAME`", "MADE_UP_NAME is not in src/data/env.ts"],
  ["an unknown variable in a list", '<EnvList names={["DB_HOST", "NO_SUCH"]} />', "NO_SUCH is not in src/data/env.ts"],
  ["a heading that exists twice", "## Same\n\n## Same", "headings exist twice: Same"],
  ["broken MDX", "<Card title=", "MDX cannot be read"],
])("%s is found", async (_name, body, wanted) => expect(await problemsOf(both(body))).toContain(wanted));

test("missing translations, other structures, thin pages and wrong frontmatter are found", async () => {
  const text = await problemsOf({
    "en/ai/one.mdx": article("## A\n\n## B"),
    "de/ai/one.mdx": article("## A"),
    "en/ai/two.mdx": article("text").replace("Some title", "Other title"),
    "en/ai/three.mdx":
      "---\ntitle: Third title\ndescription: A description that is long enough for the rule.\nauthor: x\n---\n\nToo short.",
    "en/ai/meta.json": '{"title":"AI","pages":["one","gone"]}',
  });
  for (const wanted of [
    "other headings than",
    'en/ai/two.mdx: the translation into "de" is missing',
    "only 2 words",
    "frontmatter",
    '"gone" does not exist',
    '"two" is missing, nobody finds it',
  ])
    expect(text).toContain(wanted);
});
