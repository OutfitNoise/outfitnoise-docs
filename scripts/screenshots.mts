// Pictures of the real app for the articles, only with drawn clothes and invented people. docs/screenshots.md explains the way.
// Run it in the folder of the app, which brings its test stack, its test provider and its demo wardrobe:
//   GARDEROBE_IMAGE=<image> pnpm -s screenshots
//   GARDEROBE_IMAGE=<image> pnpm exec tsx ../outfitnoise-docs/scripts/screenshots.mts [id …]
// The first command makes the pictures that the app shows in its own README. The second one copies them and makes the others.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium, devices, type Page } from "@playwright/test";
import sharp from "sharp";
import { createTranslator } from "use-intl/core";

const app = process.cwd();
if (!existsSync(`${app}/ops/stack.mjs`)) throw new Error("Run this script in the folder of the app");
const target = fileURLToPath(new URL("../public/screenshots", import.meta.url));
const load = (file: string) => import(pathToFileURL(`${app}/${file}`).href);
const { stack } = await load("ops/stack.mjs");
const { startWithDevData } = await load("tests/support/copy-dev-data.mts");
const { startMockProvider } = await load("tests/support/mock-provider.ts");
const { startMockWeather } = await load("tests/support/mock-weather.ts");
const { settled } = await load("tests/support/settled.ts");

const SIZES = { desktop: { width: 1440, height: 1000 }, mobile: { width: 390, height: 844 } } as const;
type Size = keyof typeof SIZES;
const LANGUAGES = ["en", "de"] as const;
type Language = (typeof LANGUAGES)[number];
const wanted = process.argv.slice(2);

/** The demo pieces have German names. The English pictures show the same pieces with these names. */
const ENGLISH: Record<string, string> = {
  "Dunkelblaue Wollhose": "Navy wool trousers",
  "Feinstrickpullover in Off-White": "Off-white fine-knit sweater",
  "Grauer Rollkragenpullover": "Grey turtleneck",
  "Camelfarbener Cardigan": "Camel cardigan",
  "Weißes Hemd": "White shirt",
  "Blau gestreiftes Hemd": "Blue striped shirt",
  "Weißes T-Shirt": "White T-shirt",
  "Anthrazitfarbenes T-Shirt": "Charcoal T-shirt",
  "Kurze dunkelgrüne Regenjacke": "Short dark green rain jacket",
  "Langer grauer Wollmantel": "Long grey wool coat",
  "Marineblauer Blazer": "Navy blazer",
  "Olivgrüne Feldjacke": "Olive field jacket",
  "Schwarze Lederschuhe": "Black leather shoes",
  "Dunkelbraune Chelsea-Boots": "Dark brown Chelsea boots",
  "Weiße Sneaker": "White sneakers",
  "Dunkelgrüne Umhängetasche": "Dark green messenger bag",
  "Beige Chinohose": "Beige chinos",
  "Dunkle Jeans": "Dark jeans",
  "Bordeaux Midirock": "Burgundy midi skirt",
  "Cremefarbenes Kleid mit Blumenmuster": "Cream floral dress",
  "Karierter Wollschal in Bordeaux": "Burgundy checked wool scarf",
  "Braune Derby-Schuhe": "Brown derby shoes",
  "Brauner Ledergürtel": "Brown leather belt",
  "Hellblaue Bluse": "Light blue blouse",
  "Schwarzer Wollpullover": "Black wool sweater",
  "Off-white karierter Feinstrick-Cardigan": "Off-white checked cardigan",
  "Dunkelblaues Basic-Shirt": "Navy basic T-shirt",
  "Schwarzer Feinstrickpullover": "Black fine-knit sweater",
  "Bordeaux Minirock": "Burgundy mini skirt",
  "Schwarz gestreiftes Hemd": "Black striped shirt",
  "Grauer Feinstrick-Cardigan": "Grey fine-knit cardigan",
  "Beige Feldjacke": "Beige field jacket",
  "Rostrot gestreifter Wollschal": "Rust striped wool scarf",
  "Rostroter Strick-Rollkragenpullover": "Rust turtleneck",
  "Braune Chelsea-Boots": "Brown Chelsea boots",
  "Indigoblaue Jeans": "Indigo jeans",
  "Hellgrau gestreiftes Flanellhemd": "Light grey striped flannel shirt",
  "Schwarzes Kleid mit Blumenmuster": "Black floral dress",
  "Grauer Jeansrock": "Grey denim skirt",
  "Weiße Canvas-Sneaker": "White canvas sneakers",
  "Anthrazitfarbene Chinohose": "Charcoal chinos",
  "Graue Weite Hose": "Grey wide-leg trousers",
  "Blaue Seidenbluse": "Blue silk blouse",
  "Weißes Basic-Shirt": "White basic T-shirt",
  "Schwarze Weite Wollhose": "Black wide-leg wool trousers",
  "Bordeaux Oxford-Schuhe": "Burgundy Oxford shoes",
  "Off-white Wollpullover": "Off-white wool sweater",
  "Anthrazitfarbene Wollhose": "Charcoal wool trousers",
  "Schwarze Jeans": "Black jeans",
  "Petrol Regenjacke": "Petrol rain jacket",
  "Dunkelblaues Kleid mit Blumenmuster": "Navy floral dress",
  "Schwarzer Wollmantel": "Black wool coat",
  "Schwarze Canvastasche": "Black canvas bag",
  "Schwarze Anzughose": "Black suit trousers",
  "Grauer Leinensakko": "Grey linen blazer",
};
/** Types appear inside sentences of the app. */
const TYPES: Record<string, string> = {
  Regenjacke: "rain jacket",
  Pullover: "sweater",
  Rollkragenpullover: "turtleneck",
  Mantel: "coat",
  Feldjacke: "field jacket",
  Hemd: "shirt",
  Bluse: "blouse",
  Stoffhose: "trousers",
  Stiefelette: "Chelsea boots",
};
/** The details of the piece that the pictures show in full. */
const DETAILS: Record<string, string> = { "Bundfalte · Gürtelschlaufen": "Pleats · belt loops" };

const work = ".data/screenshots-docs";
const [email = "", password = ""] = readFileSync(`${app}/.data/demo/screenshots.txt`, "utf8").trim().split("\n");
const s = stack("garderobe-screenshots", 3350);
const sql = (query: string): string =>
  s
    .compose(
      "exec",
      "-T",
      "postgresql",
      "sh",
      "-c",
      'printf %s "$1" | base64 -d | psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -At',
      "sh",
      Buffer.from(query).toString("base64"),
    )
    .trim();
const quoted = (text: string) => `'${text.replaceAll("'", "''")}'`;

async function shot(page: Page, language: Language, id: string, size: Size) {
  if (wanted.length && !wanted.includes(id)) return;
  await settled(page);
  // Pictures below the screen load later, so only the visible ones count.
  await page.waitForFunction(() =>
    [...document.images].every((i) => {
      const { top, bottom, left, right } = i.getBoundingClientRect();
      return (
        !i.checkVisibility() || top >= innerHeight || bottom <= 0 || left >= innerWidth || right <= 0 || (i.complete && i.naturalWidth > 0)
      );
    }),
  );
  // Loaded is not yet painted. The focus ring after a click does not belong into the picture either.
  await page.evaluate(async () => {
    (document.activeElement as HTMLElement | null)?.blur();
    await Promise.all([...document.images].filter((i) => i.complete && i.naturalWidth > 0).map((i) => i.decode().catch(() => {})));
    await new Promise((painted) => requestAnimationFrame(() => requestAnimationFrame(painted)));
  });
  mkdirSync(`${target}/${language}`, { recursive: true });
  const picture = await sharp(await page.screenshot())
    .webp({ quality: 82, effort: 6 })
    .toBuffer();
  writeFileSync(`${target}/${language}/${id}-${size}.webp`, picture);
  console.log(`${language}/${id}-${size}.webp ${Math.round(picture.length / 1024)} kB`);
}

for (const language of LANGUAGES) {
  cpSync(`${app}/docs/assets/screenshots/${language}`, `${target}/${language}`, { recursive: true });
  cpSync(`${app}/docs/assets/themes/${language}`, `${target}/${language}/themes`, { recursive: true });
}

const provider = await startMockProvider({ port: 4010, host: "0.0.0.0" });
const weather = await startMockWeather(4011);
const browser = await chromium.launch();
/** Every screen in both languages and both sizes, each time in a new browser. */
async function everywhere(before: (language: Language) => void, work: (tools: Tools) => Promise<void>) {
  for (const language of LANGUAGES) {
    const messages = JSON.parse(readFileSync(`${app}/messages/${language}.json`, "utf8"));
    const t = createTranslator({ locale: language, messages }) as unknown as Tools["t"];
    before(language);
    for (const size of Object.keys(SIZES) as Size[]) {
      const mobile = size === "mobile";
      const context = await browser.newContext({
        viewport: SIZES[size],
        deviceScaleFactor: mobile ? 2 : 1,
        hasTouch: mobile,
        // The app explains some steps for the device that somebody uses.
        ...(mobile && { userAgent: devices["Pixel 7"].userAgent }),
        reducedMotion: "reduce",
        locale: language === "en" ? "en-GB" : "de-DE",
        timezoneId: "Europe/Berlin",
      });
      context.setDefaultTimeout(20_000);
      const page = await context.newPage();
      await page.addInitScript("globalThis.__name = (f) => f"); // tsx marks nested functions with this helper
      const go = async (path: string) => {
        // The app keeps the page when only the part after # changes.
        await page.goto("about:blank");
        await page.goto(s.url + path);
        await settled(page);
      };
      await work({ language, page, t, go, out: (id) => shot(page, language, id, size) });
      await context.close();
    }
  }
}
type Tools = {
  language: Language;
  page: Page;
  t: (key: string) => string;
  go: (path: string) => Promise<void>;
  out: (id: string) => Promise<void>;
};

startWithDevData(s, `${work}/backup`);
const user = quoted(sql(`SELECT id FROM auth."user" WHERE email = ${quoted(email)}`));
sql(`UPDATE app.profiles SET display_name = 'Alex', theme_id = 'noise', appearance_mode = 'dark', theme_updated_at = now() WHERE user_id = ${user};
  UPDATE auth."user" SET name = 'Alex', email = 'alex@example.org', role = 'operator' WHERE id = ${user}`);

await everywhere(
  (language) => {
    const own = (map: Record<string, string>, column: string) =>
      Object.entries(map).map(
        ([de, en]) =>
          `UPDATE app.items SET ${column} = ${quoted(language === "en" ? en : de)} WHERE user_id = ${user} AND ${column} IN (${quoted(de)}, ${quoted(en)});`,
      );
    sql(
      [
        `UPDATE app.profiles SET locale = '${language}' WHERE user_id = ${user};`,
        ...own(ENGLISH, "name"),
        ...own(TYPES, "subcategory"),
        ...own(DETAILS, "detail"),
      ].join("\n"),
    );
  },
  async ({ language, page, t, go, out }) => {
    const piece = (name: string) =>
      sql(`SELECT id FROM app.items WHERE user_id = ${user} AND name = ${quoted(language === "en" ? ENGLISH[name]! : name)} LIMIT 1`);
    const top = (text: string) =>
      page
        .getByRole("heading", { name: text, exact: true })
        .evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - 90 }));
    await go("/anmelden");
    await page.getByLabel(t("auth.email")).fill("alex@example.org");
    await page.getByLabel(t("auth.password"), { exact: true }).fill(password);
    await page.getByRole("button", { name: t("auth.signIn.submit") }).click();
    await page.waitForURL((u) => u.pathname === "/");

    await go("/");
    await page
      .getByRole("button", { name: t("navigation.add"), exact: true })
      .first()
      .click();
    await out("add");
    await go(`/schrank?teil=${piece("Dunkelblaue Wollhose")}`);
    await page.getByRole("button", { name: t("wardrobe.detail.more"), exact: true }).click();
    await page.getByRole("menuitem", { name: t("wardrobe.detail.edit"), exact: true }).click();
    await out("item-edit");
    await go(`/outfits/neu?teil=${piece("Dunkelblaue Wollhose")}`);
    const choose = async (slot: string, name: string) => {
      await page.getByRole("button", { name: t(`vocabulary.slots.${slot}`), exact: true }).click();
      await page
        .locator("li button[aria-pressed]")
        .filter({ hasText: language === "en" ? ENGLISH[name] : name })
        .first()
        .click();
    };
    await choose("mid", "Feinstrickpullover in Off-White");
    await choose("shoes", "Dunkelbraune Chelsea-Boots");
    await page.evaluate(() => window.scrollTo(0, 0));
    await out("builder");
    await go("/einstellungen");
    await out("settings-general");
    // The share menu of a phone sends a form to the installed app. Here the page sends the same form, with the photo of a piece.
    // Only with a model for pictures the dialog offers all choices.
    sql(`INSERT INTO app.ai_settings (user_id, base_url, vision_model) VALUES (${user}, 'http://localhost:4010/v1', 'mock-vision')`);
    await go(`/schrank?teil=${piece("Dunkelblaue Wollhose")}`);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    const photo = await page.locator("main img").first().getAttribute("src");
    await page.evaluate(async (address) => {
      const manifest = await (await fetch(document.querySelector<HTMLLinkElement>("link[rel=manifest]")!.href)).json();
      const { action, method, enctype, params } = manifest.share_target;
      const data = new DataTransfer();
      data.items.add(new File([await (await fetch(address)).blob()], "photo.webp", { type: "image/webp" }));
      const input = Object.assign(document.createElement("input"), { type: "file", name: params.files[0].name });
      input.files = data.files;
      const form = Object.assign(document.createElement("form"), { action, method, enctype });
      form.append(input);
      document.body.append(form);
      form.submit();
    }, photo!);
    await page
      .getByRole("dialog", { name: t("wardrobe.shared.title") })
      .getByRole("button", { name: t("navigation.addSheet.rate") })
      .waitFor();
    await out("share");
    sql(`DELETE FROM app.ai_settings WHERE user_id = ${user}`);
    await go("/einstellungen#alltag");
    await out("settings-everyday");
    await go("/einstellungen#konto");
    await top(t("settings.account.title"));
    await out("settings-account");
    sql(`UPDATE app.profiles SET onboarding = 'open' WHERE user_id = ${user}`);
    await go("/start");
    await out("setup-language");
    await go("/start/ki");
    await out("setup-ai");
    sql(`UPDATE app.profiles SET onboarding = 'done' WHERE user_id = ${user}`);
    await go("/schrank?art=accessory");
    await out("accessories");
    await go("/einstellungen#ki");
    await page.getByLabel(t("settings.ai.baseUrl")).fill("https://api.openai.com/v1");
    await top(t("settings.ai.title"));
    await out("ai-settings");
    await page.getByText(t("settings.ai.access.chatgpt"), { exact: true }).click();
    await top(t("settings.ai.chatgpt.step1"));
    await out("chatgpt-plan");
    if (!sql("SELECT 1 FROM auth.invitation LIMIT 1"))
      for (const who of ["Sam", "Kim"]) {
        await go("/einstellungen#konto");
        await page.getByLabel(t("settings.invitations.who")).fill(who);
        await page.getByRole("button", { name: t("settings.invitations.create") }).click();
        await page.getByLabel(t("settings.invitations.link")).waitFor();
      }
    await go("/einstellungen#konto");
    await top(t("settings.invitations.title"));
    await out("invitations");
  },
);

// An empty installation, before the first account exists.
if (!wanted.length || wanted.includes("first-account")) {
  s.down();
  s.prepare();
  s.up();
  await everywhere(
    () => {},
    async ({ go, out }) => {
      await go("/einrichten");
      await out("first-account");
    },
  );
}
await browser.close();
await Promise.all([provider.close(), weather.close()]);
s.down();
