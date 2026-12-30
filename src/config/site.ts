import { z } from "zod";

/** The public address of this documentation. It is part of the build, so a change needs a new build. */
export const siteUrl = z
  .string()
  .optional()
  .transform((value) => (value?.trim() || "http://localhost:3000").replace(/\/+$/, ""))
  .pipe(z.url({ protocol: /^https?$/ }));
export const SITE_URL = siteUrl.parse(process.env.NEXT_PUBLIC_SITE_URL);

const APP = "https://github.com/OutfitNoise/OUTFITNOISE";
const DOCS = "https://github.com/OutfitNoise/outfitnoise-docs";

/** Every address outside this documentation that the interface uses. */
export const LINKS = {
  website: "https://outfitnoise.app",
  app: APP,
  docs: DOCS,
  issues: `${APP}/issues/new/choose`,
  roadmap: "https://github.com/orgs/OutfitNoise/projects/1",
  license: `${APP}/blob/main/LICENSE`,
  discord: "https://discord.gg/TGqtqbKYub",
} as const;

export const editUrl = (file: string) => `${DOCS}/edit/main/content/docs/${file}`;
export const reportUrl = (title: string, url: string) =>
  `${DOCS}/issues/new?${new URLSearchParams({ title: `Docs: ${title}`, body: `Page: ${url}\n\n` })}`;
