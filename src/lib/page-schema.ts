import { z } from "zod";

/** The frontmatter of an article. docs/authoring.md explains every field. */
export const pageSchema = z.strictObject({
  title: z.string().min(3).max(70),
  /** One or two sentences: the introduction of the page, its text in search engines and on cards. */
  description: z.string().min(40).max(220),
  /** Other words that people search for. */
  keywords: z.array(z.string().min(2)).default([]),
  /** Articles for "Related documentation", as paths without the language: "ai/connect". */
  related: z.array(z.string().regex(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/)).default([]),
  /** Only while the described function is not part of a stable version. */
  unreleased: z.boolean().default(false),
});
export type PageData = z.infer<typeof pageSchema>;
