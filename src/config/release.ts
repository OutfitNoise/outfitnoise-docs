/**
 * The version of the app that these pages describe. Change it only after every page was checked against that version, see docs/authoring.md.
 * A second documented version gets a second entry here and a folder of its own in content/docs, see docs/development.md.
 */
export const RELEASE = {
  version: "0.9.0",
  /** Day of the release. */ released: "2026-12-28",
  /** Day of the last check against the source code of this version. */ verified: "2026-12-28",
  image: "ghcr.io/outfitnoise/outfitnoise",
  digest: "sha256:6b4148d44d82ae47872c0dd1c76aa550f97af721a2e3f699c153d907965d9f00",
  notes: "https://github.com/OutfitNoise/OUTFITNOISE/releases/tag/v0.9.0",
  changelog: "https://github.com/OutfitNoise/OUTFITNOISE/blob/main/CHANGELOG.md",
} as const;
