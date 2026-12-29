/**
 * The version of the app that these pages describe. Change it only after every page was checked against that version, see docs/authoring.md.
 * A second documented version gets a second entry here and a folder of its own in content/docs, see docs/development.md.
 */
export const RELEASE = {
  version: "0.11.0",
  /** Day of the release. */ released: "2026-12-29",
  /** Day of the last check against the source code of this version. */ verified: "2026-12-29",
  image: "ghcr.io/outfitnoise/outfitnoise",
  digest: "sha256:52f847757fdd3962513e41be879f584042d61596cf4871c82f29203d6cab850f",
  notes: "https://github.com/OutfitNoise/OUTFITNOISE/releases/tag/v0.11.0",
  changelog: "https://github.com/OutfitNoise/OUTFITNOISE/blob/main/CHANGELOG.md",
} as const;
