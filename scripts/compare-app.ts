// Compares this documentation with a checkout of the app: "pnpm docs:compare-app ../OUTFITNOISE".
// Only for maintenance, after a new version of the app. Neither the build nor the pipeline needs the app.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { RELEASE } from "../src/config/release.ts";
import { ENV_VARS } from "../src/data/env.ts";

const app = process.argv[2];
if (!app || !existsSync(`${app}/docker-compose.coolify.yml`)) {
  console.error("Name the folder with the source code of the app: pnpm docs:compare-app ../OUTFITNOISE");
  process.exit(1);
}
const root = fileURLToPath(new URL("..", import.meta.url));
const readApp = (file: string) => readFileSync(`${app}/${file}`, "utf8");
const problems: string[] = [];

// 1. The version
const version = /^## \[?(\d+\.\d+\.\d+)/m.exec(readApp("CHANGELOG.md"))?.[1];
if (version !== RELEASE.version)
  problems.push(`The newest version in the changelog of the app is ${version}, src/config/release.ts says ${RELEASE.version}`);
if (!readApp("CHANGELOG.md").includes(RELEASE.digest))
  problems.push("The digest in src/config/release.ts is not in the changelog of the app");

// 2. The names of the variables
const known = new Set(ENV_VARS.map((v) => v.name));
const used = new Map<string, string>();
const add = (file: string, pattern: RegExp) => {
  for (const match of readApp(file).matchAll(pattern)) used.set(match[1]!, file);
};
for (const file of ["docker-compose.yml", "docker-compose.coolify.yml"]) {
  add(file, /^ {4,}([A-Z][A-Z0-9_]+):/gm);
  add(file, /\$\{([A-Z][A-Z0-9_]+)/g);
}
add(".env.example", /^#? ?([A-Z][A-Z0-9_]+)=/gm);
add("lib/env.ts", /^\s+([A-Z][A-Z0-9_]+):/gm);
add("docs/configuration/environment-variables.md", /^\| `([A-Z][A-Z0-9_]+)`/gm);
for (const [name, file] of used) if (!known.has(name)) problems.push(`${name} (${file}) is not in src/data/env.ts`);
const everything = [
  "docker-compose.yml",
  "docker-compose.coolify.yml",
  ".env.example",
  "docs/configuration/environment-variables.md",
  "docs/configuration/coolify-variables.md",
  "playwright.config.ts",
  "ci/run.mjs",
  ".github/workflows/publish.yml",
]
  .filter((f) => existsSync(`${app}/${f}`))
  .map(readApp)
  .join("\n");
for (const name of known)
  if (!new RegExp(`\\b${name}\\b`).test(everything) && !used.has(name))
    problems.push(`${name} is in src/data/env.ts, but the app does not mention it`);

// 3. Paths in the app and error messages, word for word
const texts = (value: unknown): string[] => (typeof value === "string" ? [value] : Object.values(value as object).flatMap(texts));
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
    f.isDirectory() ? files(`${dir}/${f.name}`) : f.name.endsWith(".mdx") ? [`${dir}/${f.name}`] : [],
  );
for (const locale of ["en", "de"]) {
  const labels = texts(JSON.parse(readApp(`messages/${locale}.json`)));
  const exact = new Set(labels);
  // A message with a placeholder fits every value.
  const patterns = labels
    .filter((l) => l.includes("{"))
    .map(
      (l) =>
        new RegExp(
          `^${l
            .split(/\{\w+\}/)
            .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
            .join(".+")}$`,
        ),
    );
  const exists = (text: string) => exact.has(text) || patterns.some((p) => p.test(text));
  for (const file of files(`${root}/content/docs/${locale}`)) {
    const source = readFileSync(file, "utf8");
    const place = file.slice(file.indexOf("content/docs"));
    for (const [, path] of source.matchAll(/<NavPath path="([^"]+)"/g))
      for (const part of path!.split(" > ")) if (!exists(part)) problems.push(`${place}: "${part}" is no text of the app`);
    if (!file.endsWith("reference/errors.mdx")) continue;
    const table = source.slice(0, source.search(/^## (Lines in the log|Zeilen im Log)/m));
    for (const [, message] of table.matchAll(/^\| ([^|]+?) \|/gm)) {
      if (/^(-+|Message|Meldung)$/.test(message!)) continue;
      const start = message!.replace(/ …$/, "");
      if (!exists(start) && !labels.some((l) => l.startsWith(start.replace(/\.$/, ""))))
        problems.push(`${place}: the app has no message "${message}"`);
    }
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} differences`);
  process.exit(1);
}
console.log(`Version ${version}: ${known.size} variables, all paths and all messages agree with the app`);
