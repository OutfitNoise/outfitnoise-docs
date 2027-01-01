/**
 * The version of the app that these pages describe. Change it only after every page was checked against that version, see docs/authoring.md.
 * A second documented version gets a second entry here and a folder of its own in content/docs, see docs/development.md.
 */
export const RELEASE = {
  version: "0.17.0",
  /** Day of the release. */ released: "2027-01-01",
  /** Day of the last check against the source code of this version. */ verified: "2027-01-01",
  image: "ghcr.io/outfitnoise/outfitnoise",
  digest: "sha256:c05a05120c4a6d3332f20470a490ba269662add644a3d072208d18706bca6386",
  notes: "https://github.com/OutfitNoise/OUTFITNOISE/releases/tag/v0.17.0",
  changelog: "https://github.com/OutfitNoise/OUTFITNOISE/blob/main/CHANGELOG.md",
} as const;
