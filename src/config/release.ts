/**
 * The version of the app that these pages describe. Change it only after every page was checked against that version, see docs/authoring.md.
 * A second documented version gets a second entry here and a folder of its own in content/docs, see docs/development.md.
 */
export const RELEASE = {
  version: "0.11.1",
  /** Day of the release. */ released: "2026-12-29",
  /** Day of the last check against the source code of this version. */ verified: "2026-12-29",
  image: "ghcr.io/outfitnoise/outfitnoise",
  digest: "sha256:c499b8263db1d2c728f4ba3c72751842cfb0ae8d3ed53821a6e6c619d8615aec",
  notes: "https://github.com/OutfitNoise/OUTFITNOISE/releases/tag/v0.11.1",
  changelog: "https://github.com/OutfitNoise/OUTFITNOISE/blob/main/CHANGELOG.md",
} as const;
