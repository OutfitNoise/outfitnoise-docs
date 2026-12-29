# OUTFITNOISE documentation

**English** | [Deutsch](README.de.md)

The official documentation of [OUTFITNOISE](https://github.com/OutfitNoise/OUTFITNOISE), a digital wardrobe that people run on their own server: installation, configuration, every function, AI providers, maintenance and solutions for errors, in English and German.

This is a separate project. It needs neither the app nor its database, and it contains no secrets. There is no tracking and no request to other companies.

## Start

You need Node.js 24 and pnpm (`corepack enable`).

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Write

The articles are MDX files in `content/docs/en` and `content/docs/de`. Every environment variable stands once, in `src/data/env.ts`. After a change, run:

```sh
pnpm docs:validate
```

It finds broken links, missing translations and pictures, and unknown variables. [docs/authoring.md](docs/authoring.md) explains new articles, components, translations and updates for a new version of the app.

## Test

```sh
pnpm typecheck && pnpm lint && pnpm format:check && pnpm docs:validate && pnpm test
pnpm exec playwright install chromium   # once
pnpm build && pnpm test:e2e
```

## Deploy

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm start      # 0.0.0.0, port from PORT or 3000
```

One variable matters: `NEXT_PUBLIC_SITE_URL`, the public address, set at build time. [docs/deployment.md](docs/deployment.md) describes each step in Coolify with Railpack. No Docker configuration is needed.

## More

| Document                                   | Content                                                      |
| ------------------------------------------ | ------------------------------------------------------------ |
| [docs/authoring.md](docs/authoring.md)     | Articles, components, translations, a new version of the app |
| [docs/screenshots.md](docs/screenshots.md) | How the pictures of the app are made                         |
| [docs/development.md](docs/development.md) | Structure, scripts, search, themes, languages, tests, CI     |
| [docs/deployment.md](docs/deployment.md)   | Coolify and Railpack                                         |
| [CONTRIBUTING.md](CONTRIBUTING.md)         | Report errors and send changes                               |

Built with Next.js, Fumadocs, Tailwind CSS and Radix UI.

## License

Copyright 2026 [panic-Patrick](https://github.com/panic-Patrick). This documentation is open source under the [GNU Affero General Public License, version 3](LICENSE) (`AGPL-3.0-only`), like OUTFITNOISE itself. This includes texts, logo, themes and screenshots.

The fonts are under the SIL Open Font License 1.1, with the texts in `public/fonts/v1/licences`. The marks of GitHub and Discord belong to their owners.
