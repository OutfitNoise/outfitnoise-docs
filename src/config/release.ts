/**
 * The version of the app that these pages describe. Change it only after every page was checked against that version, see docs/authoring.md.
 * A second documented version gets a second entry here and a folder of its own in content/docs, see docs/development.md.
 */
export const RELEASE = {
  version: "0.14.0",
  /** Day of the release. */ released: "2026-12-30",
  /** Day of the last check against the source code of this version. */ verified: "2026-12-30",
  image: "ghcr.io/outfitnoise/outfitnoise",
  digest: "sha256:1bd81608eb16aaf9d28444e923aeeccdad702ec3a192a1d2eeeb2068c6efa795",
  notes: "https://github.com/OutfitNoise/OUTFITNOISE/releases/tag/v0.14.0",
  changelog: "https://github.com/OutfitNoise/OUTFITNOISE/blob/main/CHANGELOG.md",
} as const;
