/**
 * The version of the app that these pages describe. Change it only after every page was checked against that version, see docs/authoring.md.
 * A second documented version gets a second entry here and a folder of its own in content/docs, see docs/development.md.
 */
export const RELEASE = {
  version: "0.12.1",
  /** Day of the release. */ released: "2026-12-30",
  /** Day of the last check against the source code of this version. */ verified: "2026-12-30",
  image: "ghcr.io/outfitnoise/outfitnoise",
  digest: "sha256:ade6fc03f8efd9979d190d8cd550763a89075fa50990ac9c0c0845e0b1e31350",
  notes: "https://github.com/OutfitNoise/OUTFITNOISE/releases/tag/v0.12.1",
  changelog: "https://github.com/OutfitNoise/OUTFITNOISE/blob/main/CHANGELOG.md",
} as const;
