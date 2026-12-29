# OUTFITNOISE-Dokumentation

[English](README.md) | **Deutsch**

Die offizielle Dokumentation von [OUTFITNOISE](https://github.com/OutfitNoise/OUTFITNOISE), einem digitalen Kleiderschrank für den eigenen Server: Installation, Konfiguration, alle Funktionen, KI-Anbieter, Wartung und Lösungen für Fehler, auf Englisch und Deutsch.

Das ist ein eigenes Projekt. Es braucht weder die App noch deren Datenbank und enthält keine Geheimnisse. Es gibt kein Tracking und keine Anfragen an andere Firmen.

## Starten

Du brauchst Node.js 24 und pnpm (`corepack enable`).

```sh
pnpm install
pnpm dev
```

Öffne http://localhost:3000.

## Schreiben

Die Artikel sind MDX-Dateien in `content/docs/en` und `content/docs/de`. Jede Umgebungsvariable steht genau einmal, in `src/data/env.ts`. Nach einer Änderung:

```sh
pnpm docs:validate
```

Das findet kaputte Links, fehlende Übersetzungen und Bilder und unbekannte Variablen. [docs/authoring.md](docs/authoring.md) erklärt neue Artikel, Komponenten, Übersetzungen und die Anpassung an eine neue Version der App (Englisch).

## Testen

```sh
pnpm typecheck && pnpm lint && pnpm format:check && pnpm docs:validate && pnpm test
pnpm exec playwright install chromium   # einmalig
pnpm build && pnpm test:e2e
```

## Bereitstellen

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm start      # 0.0.0.0, Port aus PORT oder 3000
```

Eine Variable ist wichtig: `NEXT_PUBLIC_SITE_URL`, die öffentliche Adresse, gesetzt beim Bauen. [docs/deployment.md](docs/deployment.md) beschreibt jeden Schritt in Coolify mit Railpack (Englisch). Eine Docker-Konfiguration ist nicht nötig.

## Mehr

| Dokument                                   | Inhalt                                                         |
| ------------------------------------------ | -------------------------------------------------------------- |
| [docs/authoring.md](docs/authoring.md)     | Artikel, Komponenten, Übersetzungen, eine neue Version der App |
| [docs/screenshots.md](docs/screenshots.md) | Wie die Bilder der App entstehen                               |
| [docs/development.md](docs/development.md) | Aufbau, Skripte, Suche, Themes, Sprachen, Tests, CI            |
| [docs/deployment.md](docs/deployment.md)   | Coolify und Railpack                                           |
| [CONTRIBUTING.md](CONTRIBUTING.md)         | Fehler melden und Änderungen schicken                          |

Gebaut mit Next.js, Fumadocs, Tailwind CSS und Radix UI.

## Lizenz

Copyright 2026 [panic-Patrick](https://github.com/panic-Patrick). Diese Dokumentation ist Open Source unter der [GNU Affero General Public License, Version 3](LICENSE) (`AGPL-3.0-only`), wie OUTFITNOISE selbst. Das gilt auch für Texte, Logo, Themes und Screenshots.

Die Schriften stehen unter der SIL Open Font License 1.1, die Texte liegen in `public/fonts/v1/licences`. Die Zeichen von GitHub und Discord gehören ihren Inhabern.
