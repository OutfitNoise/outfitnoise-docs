# Development

## Structure

| Path                          | Content                                                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `content/docs/en`, `/de`      | The articles, one folder per section, with a `meta.json` for title and order. See [authoring.md](authoring.md) |
| `src/data/env.ts`             | Every environment variable of the app. The only place where they are described                                 |
| `src/config/release.ts`       | The documented version of the app                                                                              |
| `src/config/site.ts`          | Addresses of the website, GitHub and Discord                                                                   |
| `src/config/sections.ts`      | The top folders with their icons and their order                                                               |
| `messages/en.json`, `de.json` | All texts of the interface, one file per language                                                              |
| `src/app`                     | Pages, search, health check, sitemap                                                                           |
| `src/components/mdx`          | What articles can use                                                                                          |
| `src/themes`, `src/styles`    | The six themes, copied from the app                                                                            |
| `public/screenshots`          | Pictures of the app, see [screenshots.md](screenshots.md)                                                      |
| `scripts`                     | Validation, comparison with the app, pictures                                                                  |
| `tests`                       | Unit tests (Vitest) and browser tests (Playwright)                                                             |

[Fumadocs](https://fumadocs.dev) reads the articles, builds the navigation tree and the search index. The interface is our own, because it has to follow the themes of the app.

## Scripts

| Command                          | What it does                                                                                                                                 |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                       | Development server on http://localhost:3000                                                                                                  |
| `pnpm build`                     | Production build. An unknown variable name or broken MDX stops it                                                                            |
| `pnpm start`                     | Starts the build on `0.0.0.0` and the port from `PORT`, or 3000                                                                              |
| `pnpm lint`                      | ESLint. Texts in components are an error, they belong in `messages`                                                                          |
| `pnpm typecheck`                 | TypeScript                                                                                                                                   |
| `pnpm format`                    | Prettier, without the articles. `pnpm format:check` only checks                                                                              |
| `pnpm docs:validate`             | Frontmatter, MDX, links, headings, pictures, variables, navigation and both languages. With `--external` it also opens every outside address |
| `pnpm docs:compare-app <folder>` | Compares version, variable names, paths and messages with a checkout of the app. Only for updates, never part of the build                   |
| `pnpm test`                      | Unit tests                                                                                                                                   |
| `pnpm test:e2e`                  | Browser tests against the finished build                                                                                                     |
| `pnpm social-images`             | Draws the preview pictures for shared links again                                                                                            |

## Search

`GET /api/search?query=…&locale=en` searches an index in memory that is made from the articles when the server starts (`src/instrumentation.ts`). Places that contain the whole query, such as `BETTER_AUTH_URL` or an error message, come before the hits of the search engine (`src/lib/search-exact.ts`). Queries are not stored or logged, and no other service is asked.

## Themes

`src/styles/themes` and `src/themes` contain the tokens of the app. When a theme changes there, copy its file again. Components use only token classes such as `bg-surface` or `text-secondary`, never a fixed colour or the name of a theme. The choice stays in the local storage of the browser, and a small script in the `<head>` applies it before the first paint.

## Another language

1. Add it to `src/i18n/config.ts`.
2. Translate `messages/en.json` into a new file and register it in `src/i18n/messages.ts`.
3. Copy `content/docs/en` and translate every article. File names stay English.
4. Add the texts in `src/data/env.ts`, and the language to `LOCALES` in `scripts/validate.ts` and to `LANGUAGES` in `scripts/screenshots.mts`.
5. Make the pictures with `scripts/screenshots.mts` and `pnpm social-images`.

`pnpm typecheck` and `pnpm docs:validate` name everything that is missing.

## Another version of the app

Today there is one documented version. The version never stands in an address or in the text of an article, only in `src/config/release.ts`. To offer an older version next to the current one:

1. Copy `content/docs` to `content/versions/<version>` and add a second collection in `src/lib/source.ts` with the base path `/<language>/v/<version>`.
2. Turn `RELEASE` into a list and give the pages of the older version their own entry.
3. Set the canonical address of old pages to the current page.

Do this only when people really stay on an older version. Until then, a second copy only gets old.

## Tests

The unit tests cover search, filter, configuration and the validation itself. The browser tests open every page at the size of a phone and of a computer, follow every internal link, and check search, keyboard, languages, themes, menus, copy buttons and WCAG 2.2 AA with axe. Every test fails for an error in the console or a request to another server.

```sh
pnpm exec playwright install chromium   # once
pnpm build && pnpm test:e2e
```

## CI

`.github/workflows/ci.yml` runs for pull requests, for `main` and by hand: first validation and tests side by side, then the build, then the browser tests on this build. **Quality gate** is the only check that a rule for `main` has to require. It also fails when a job was skipped.
