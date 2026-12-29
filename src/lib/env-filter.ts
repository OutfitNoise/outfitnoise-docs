import type { Category, Deployment, EnvEntry, Need } from "@/data/env-types";

export type EnvFilter = { query: string; category: Category | ""; need: Need | ""; deployment: Deployment | "" };
export const NO_FILTER: EnvFilter = { query: "", category: "", need: "", deployment: "" };

/** Every word must fit somewhere. Hits in the name come first, then the order of the data. */
export function filterEnv(vars: readonly EnvEntry[], { query, category, need, deployment }: EnvFilter): EnvEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const inName = (v: EnvEntry) => words.length > 0 && words.every((w) => v.name.toLowerCase().includes(w));
  return vars
    .filter(
      (v) => (!category || v.category === category) && (!need || v.need === need) && (!deployment || v.deployments.includes(deployment)),
    )
    .filter((v) => {
      const text = [v.name, v.purpose, v.format, v.wrong, v.compose, v.coolify].join(" ").toLowerCase();
      return words.every((w) => text.includes(w));
    })
    .sort((a, b) => Number(inName(b)) - Number(inName(a)));
}
