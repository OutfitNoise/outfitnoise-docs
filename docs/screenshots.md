# Screenshots

All pictures show the real app with drawn clothes, invented people and an AI provider that answers with fixed texts. No picture may show a real person, a real address or a key.

| Property | Value                                                                                   |
| -------- | --------------------------------------------------------------------------------------- |
| Place    | `public/screenshots/<language>/<id>-<desktop or mobile>.webp`                           |
| Desktop  | 1440 × 1000 CSS pixels                                                                  |
| Mobile   | 390 × 844 CSS pixels, at double density                                                 |
| Theme    | NOISE, dark. Pictures of all themes are in `themes/<theme>-<light or dark>-<size>.webp` |

Every picture exists in both languages and both sizes. `pnpm docs:validate` fails if an article names a picture that is missing.

## Make them again

You need Docker, a checkout of the app next to this repository, and the image of the version that the documentation describes.

```sh
cd ../OUTFITNOISE
git checkout v0.11.0
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
export GARDEROBE_IMAGE=ghcr.io/outfitnoise/outfitnoise:0.11.0

pnpm screenshots
pnpm exec tsx ../outfitnoise-docs/scripts/screenshots.mts
```

The first script belongs to the app and makes the pictures of its README. The second one copies them and makes the others. It starts a separate installation on port 3350 and removes it at the end, together with its data. It does not touch other installations. The app must not have local changes afterwards: run `git status` and restore what the first script changed.

To make only some pictures, add their names: `… screenshots.mts ai-settings invitations`.

Look at every new picture before you commit it: right language, nothing cut off, no loading state, no private data.

## Add a picture

1. Add the way to the screen in `scripts/screenshots.mts`: address, clicks and what has to be visible.
2. Run the script with the new name.
3. Use it in the article, in both languages with a text of its own:

```mdx
<Shot id="ai-settings" device="both" alt="The AI settings with provider, base URL, key and models" />
```

`alt` says what the picture shows. The steps themselves always stand in the article too, because not everybody sees the picture.
