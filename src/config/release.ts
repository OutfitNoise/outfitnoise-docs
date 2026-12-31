/**
 * The version of the app that these pages describe. Change it only after every page was checked against that version, see docs/authoring.md.
 * A second documented version gets a second entry here and a folder of its own in content/docs, see docs/development.md.
 */
export const RELEASE = {
  version: "0.15.0",
  /** Day of the release. */ released: "2026-12-31",
  /** Day of the last check against the source code of this version. */ verified: "2026-12-31",
  image: "ghcr.io/outfitnoise/outfitnoise",
  digest: "sha256:06398bc066be11128bd17008c2a2800d9f702494a60e3396415e7301bed02444",
  notes: "https://github.com/OutfitNoise/OUTFITNOISE/releases/tag/v0.15.0",
  changelog: "https://github.com/OutfitNoise/OUTFITNOISE/blob/main/CHANGELOG.md",
} as const;
