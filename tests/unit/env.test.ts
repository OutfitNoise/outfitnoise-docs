import { describe, expect, test } from "vitest";
import { ENV_VARS } from "@/data/env";
import type { EnvEntry } from "@/data/env-types";
import { filterEnv, NO_FILTER } from "@/lib/env-filter";

const names = ENV_VARS.map((v) => v.name);
const english: EnvEntry[] = ENV_VARS.map((v) => ({
  ...v,
  purpose: v.purpose.en,
  format: v.format.en,
  wrong: v.wrong.en,
  compose: v.compose?.en,
  coolify: v.coolify?.en,
}));
const find = (part: Partial<typeof NO_FILTER>) => filterEnv(english, { ...NO_FILTER, ...part });

describe("the data", () => {
  test("every name stands there once, and every reference leads somewhere", () => {
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
    expect(ENV_VARS.flatMap((v) => v.depends ?? []).filter((d) => !names.includes(d))).toEqual([]);
  });
  test("both languages say something everywhere", () => {
    const empty = ENV_VARS.flatMap((v) =>
      (["purpose", "format", "wrong", "compose", "coolify"] as const).flatMap((field) =>
        v[field] && (!v[field].en.trim() || !v[field].de.trim()) ? [`${v.name}.${field}`] : [],
      ),
    );
    expect(empty).toEqual([]);
  });
  test("no example of a secret could work as a value", () => {
    expect(
      ENV_VARS.filter((v) => v.sensitive && v.example && !/<[^>]+>|user:password@/.test(v.example)).map((v) => `${v.name}=${v.example}`),
    ).toEqual([]);
  });
});

describe("the filter", () => {
  test("without a filter, everything is there", () => expect(find({})).toHaveLength(names.length));
  test("a hit in the name comes first", () => expect(find({ query: "smtp" })[0]!.name).toContain("SMTP"));
  test("every word has to fit", () => {
    expect(find({ query: "encryption media" }).map((v) => v.name)).toContain("MEDIA_ENCRYPTION_KEY");
    expect(find({ query: "encryption nonsense" })).toEqual([]);
  });
  test("filters work together", () => {
    const hits = find({ category: "encryption", need: "required", deployment: "compose" });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((v) => v.category === "encryption" && v.need === "required" && v.deployments.includes("compose"))).toBe(true);
  });
});
