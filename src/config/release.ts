/**
 * The version of the app that these pages describe. Change it only after every page was checked against that version, see docs/authoring.md.
 * A second documented version gets a second entry here and a folder of its own in content/docs, see docs/development.md.
 */
export const RELEASE = {
  version: "0.10.0",
  /** Day of the release. */ released: "2026-12-29",
  /** Day of the last check against the source code of this version. */ verified: "2026-12-29",
  image: "ghcr.io/outfitnoise/outfitnoise",
  digest: "sha256:46363cdfbef8a4fc6fe3a07dfd5859ba90cbb9fc8d9dc1a4e49dcdf79a0115ff",
  notes: "https://github.com/OutfitNoise/OUTFITNOISE/releases/tag/v0.10.0",
  changelog: "https://github.com/OutfitNoise/OUTFITNOISE/blob/main/CHANGELOG.md",
} as const;
