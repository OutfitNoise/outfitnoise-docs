/**
 * The version of the app that these pages describe. Change it only after every page was checked against that version, see docs/authoring.md.
 * A second documented version gets a second entry here and a folder of its own in content/docs, see docs/development.md.
 */
export const RELEASE = {
  version: "0.13.0",
  /** Day of the release. */ released: "2026-12-30",
  /** Day of the last check against the source code of this version. */ verified: "2026-12-30",
  image: "ghcr.io/outfitnoise/outfitnoise",
  digest: "sha256:6732156c1e43fc149e5b44e8c95abf4d9de6c02336a972e4ba03497ef29090c0",
  notes: "https://github.com/OutfitNoise/OUTFITNOISE/releases/tag/v0.13.0",
  changelog: "https://github.com/OutfitNoise/OUTFITNOISE/blob/main/CHANGELOG.md",
} as const;
