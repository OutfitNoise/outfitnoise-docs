/** The top folders of content/docs, in the order of the sidebar. Titles stand in the meta.json of each folder. */
export const SECTIONS = {
  "getting-started": "Rocket",
  installation: "Server",
  "user-guide": "User",
  wardrobe: "Shirt",
  outfits: "Layers",
  ai: "Sparkles",
  themes: "Palette",
  administration: "UserCog",
  configuration: "SlidersHorizontal",
  maintenance: "Wrench",
  security: "ShieldCheck",
  troubleshooting: "LifeBuoy",
  developer: "Code",
  community: "Users",
  reference: "BookOpen",
} as const;
export type SectionId = keyof typeof SECTIONS;
export const SECTION_IDS = Object.keys(SECTIONS) as SectionId[];
export const isSection = (value: string): value is SectionId => Object.hasOwn(SECTIONS, value);
