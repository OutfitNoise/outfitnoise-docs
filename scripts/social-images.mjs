// Draws public/social/<language>/<section>.jpg (1200 x 630), the cards that other apps show for a link: the logo, the title of
// the section and a screen of the app. Run "pnpm social-images" after a change of a section title, the logo or a screenshot
// that is used below, and commit the pictures.
import { mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

/** Some apps, WhatsApp for example, show no picture that is much larger. */
const MAX_BYTES = 300_000;
/** The screenshot that stands for a section. Everything else shows a command line. */
const SCREENS = {
  home: "today",
  "getting-started": "closet",
  "user-guide": "today",
  wardrobe: "item",
  outfits: "builder",
  ai: "noise-ai",
  themes: "themes/earth-light",
  administration: "invitations",
  community: "rating",
};
/** Real commands from the articles of the section. */
const COMMANDS = {
  installation: ["sh scripts/setup.sh", "docker compose up -d"],
  configuration: ["openssl rand -hex 32", "docker compose up -d"],
  maintenance: ["docker compose pull", "docker compose up -d"],
  security: ["openssl rand -base64 32"],
  troubleshooting: ["docker compose ps -a", "docker compose logs"],
  developer: ["pnpm install", "pnpm dev:env"],
  reference: ["docker compose version"],
};
const root = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => readFileSync(root + file, "utf8");
const data = (file, type) => `data:${type};base64,${readFileSync(root + file).toString("base64")}`;
const font = (family, file, more = "") =>
  `@font-face{font-family:"${family}";src:url(${data(`public/fonts/v1/${file}.woff2`, "font/woff2")});${more}}`;
const STYLE = `<style>
  ${font("Exo 2", "exo-2-latin", "font-style:italic;font-weight:900")}${font("Anton", "anton-latin")}${font("JetBrains Mono", "jetbrains-mono-latin")}
  body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#0b0b0b;color:#f2f0eb}
  .ground{position:absolute;inset:0 0 0 740px;background:#d6d3cb}
  .logo{position:absolute;left:56px;top:56px;display:flex;align-items:center;gap:.35cap;font:italic 900 50px/1 "Exo 2";letter-spacing:-.016em}
  .mark{height:1.35cap;aspect-ratio:960/612;background:#ff3b30;mask:url(${data("public/branding/mark.svg", "image/svg+xml")}) center/contain no-repeat}
  .text{position:absolute;left:56px;bottom:50px;width:600px;font:400 120px/1.08 Anton;text-transform:uppercase}
  .label{font-size:44px;margin-bottom:14px;color:#ff3b30}
  .phone{position:absolute;left:838px;top:70px;width:264px;border:7px solid #0b0b0b;border-radius:30px;box-shadow:0 24px 50px #0006}
  .terminal{position:absolute;left:690px;top:200px;width:430px;padding:36px 32px;background:#1b1b1b;font:26px/2 "JetBrains Mono";white-space:nowrap;box-shadow:0 24px 50px #0006}
  .terminal b{color:#ff3b30}
</style>`;
const scene = (locale, id) =>
  SCREENS[id]
    ? `<img class="phone" src="${data(`public/screenshots/${locale}/${SCREENS[id]}-mobile.webp`, "image/webp")}">`
    : `<div class="terminal">${COMMANDS[id].map((c) => `<div><b>$</b> ${c}</div>`).join("")}</div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const locale of readdirSync(`${root}content/docs`)) {
  const label = JSON.parse(read(`messages/${locale}.json`)).common.docs;
  mkdirSync(`${root}public/social/${locale}`, { recursive: true });
  const sections = readdirSync(`${root}content/docs/${locale}`, { withFileTypes: true }).filter((e) => e.isDirectory());
  const titles = sections.map((e) => [e.name, JSON.parse(read(`content/docs/${locale}/${e.name}/meta.json`)).title]);
  for (const [id, title] of [["home", ""], ...titles]) {
    const text = title ? `<div class="label">${label}</div><div class="title">${title}</div>` : `<div class="title">${label}</div>`;
    await page.setContent(`${STYLE}<div class="ground"></div>${scene(locale, id)}
      <div class="logo"><span class="mark"></span><span>OUTFITNOISE</span></div><div class="text">${text}</div>`);
    // The title is as large as the dark side allows, also with its longest word.
    await page.evaluate(async () => {
      await document.fonts.ready;
      const title = document.querySelector(".title");
      for (let size = 120; size > 40 && (title.scrollWidth > 600 || title.offsetHeight > 280); size -= 2)
        title.style.fontSize = `${size}px`;
    });
    const path = `${root}public/social/${locale}/${id}.jpg`;
    await page.screenshot({ path, type: "jpeg", quality: 88 });
    const { size } = statSync(path);
    if (size > MAX_BYTES) throw new Error(`${path} is larger than ${MAX_BYTES} bytes`);
  }
}
await browser.close();
