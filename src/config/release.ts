/**
 * The version of the app that these pages describe. Change it only after every page was checked against that version, see docs/authoring.md.
 * A second documented version gets a second entry here and a folder of its own in content/docs, see docs/development.md.
 */
export const RELEASE = {
  version: "0.18.0",
  /** Day of the release. */ released: "2027-01-02",
  /** Day of the last check against the source code of this version. */ verified: "2027-01-02",
  image: "ghcr.io/outfitnoise/outfitnoise",
  digest: "sha256:1b1c19c798c36c3b53afccdc34862ddf1c258aa167fce32143062c2ff6fe405b",
  notes: "https://github.com/OutfitNoise/OUTFITNOISE/releases/tag/v0.18.0",
  changelog: "https://github.com/OutfitNoise/OUTFITNOISE/blob/main/CHANGELOG.md",
} as const;
