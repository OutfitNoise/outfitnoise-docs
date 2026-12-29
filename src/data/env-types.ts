export const NEEDS = ["required", "conditional", "optional", "automatic", "development", "ci"] as const;
export type Need = (typeof NEEDS)[number];
export const CATEGORIES = [
  "application",
  "authentication",
  "database",
  "encryption",
  "storage",
  "email",
  "ai",
  "network",
  "coolify",
  "development",
  "ci",
] as const;
export type Category = (typeof CATEGORIES)[number];
export const DEPLOYMENTS = ["compose", "coolify", "local", "ci"] as const;
export type Deployment = (typeof DEPLOYMENTS)[number];
/** What to do after a change of the value. */
export type Change = "restart" | "redeploy" | "rotation" | "never" | "none";

type Fields<Text> = {
  name: string;
  need: Need;
  category: Category;
  /** Where someone can set it, or with "automatic": where it exists. */ deployments: readonly Deployment[];
  sensitive?: boolean;
  /** The value without an entry. */ fallback?: string;
  example: string;
  allowed?: readonly string[];
  range?: readonly [string, string];
  /** A command that makes a fitting value. */ generate?: string;
  change: Change;
  /** Names of other variables. */ depends?: readonly string[];
  purpose: Text;
  format: Text;
  wrong: Text;
  compose?: Text;
  coolify?: Text;
};
export type EnvVariable = Fields<{ en: string; de: string }>;
/** One variable in the language of the page. */
export type EnvEntry = Fields<string>;
