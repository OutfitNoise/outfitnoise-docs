# Write and change articles

## Rules

- **Check everything against the app.** Behaviour comes from its source code and its own documentation, not from memory. What you could not check does not go into an article.
- **Write for a person who sees the app for the first time.** Short sentences, one action per step, and after a step what the reader sees now.
- An article answers: What is it and why would I want it? Where is it? What do I enter? What do I need before? How do I see that it works? What if it does not?
- Say where something is with the exact words of the app: `<NavPath path="Settings > AI" />`. Not "open the settings and set up the AI".
- Always write both languages in the same change. Same file name, same headings in the same order, same components.
- No real names, addresses, domains or keys. Use `example.org` and `alex@example.org`. Never write a password that could work: an example shows the command that creates one.
- No number of a version in the text. Use `<Version />`, which comes from `src/config/release.ts`.

## New article

1. Create `content/docs/en/<section>/<name>.mdx` and `content/docs/de/<section>/<name>.mdx`. The name is English and becomes the address.
2. Write the frontmatter, then the text. Do not repeat the title as a heading.
3. Add the name to `pages` in the `meta.json` of both folders. The order there is the order in the sidebar.
4. Link to it from the articles that a reader comes from.
5. Run `pnpm docs:validate` and look at it with `pnpm dev`.

To change an article, use **Edit this page** on the website or edit the two files. To move one, change its links too: `pnpm docs:validate` lists them.

### Frontmatter

```yaml
---
title: Connect an AI provider
description: From the API key to the first test in seven steps. For everybody who uses the app; you need no access to the server.
keywords: [api key, base url, openai]
related: [ai/choose-models, troubleshooting/ai-provider]
unreleased: false
---
```

| Field         | Needed | Meaning                                                                                             |
| ------------- | ------ | --------------------------------------------------------------------------------------------------- |
| `title`       | Yes    | 3 to 70 characters                                                                                  |
| `description` | Yes    | 40 to 220 characters. The introduction under the title, and the text in search engines and on cards |
| `keywords`    | No     | Other words that people search for. Put numbers in quotes: `"403"`                                  |
| `related`     | No     | Articles for "Related documentation", without a language                                            |
| `unreleased`  | No     | `true` shows a warning that the function is not part of the stable version yet                      |

"Last checked" is not a field of an article. It is the same for all pages, because all pages are checked together for a release.

## Navigation

- **Sections** are the folders in `content/docs/<language>`. A new one also needs a line in `src/config/sections.ts`, with an icon and its place, and a preview picture from `pnpm social-images`.
- `meta.json` contains the `title` of the folder in its language and the order in `pages`.
- A folder without an `index.mdx` gets an overview of its articles on its own.
- Breadcrumbs, previous and next page, sitemap and search follow from this.

## Links

Write internal links without a language: `[Connect an AI](/ai/connect)`, `[Ports](/configuration/network#ports)`. The page adds its own language. The name of a heading link is the heading in small letters with hyphens, so it is different in the two languages. A heading must not appear twice in an article.

## Components

They need no import.

### Callouts

```mdx
<Callout type="danger" title="This deletes all data">
  Make a backup first.
</Callout>
```

Types: `info`, `tip`, `important`, `warning`, `security` and `danger` for steps that delete data. The title is optional.

### Steps

```mdx
<Steps>

### Create the key

…

### Enter it

…

</Steps>
```

Every `###` heading inside is a numbered step. Keep the empty lines, otherwise the text inside is not read as Markdown.

### Tabs

```mdx
<Tabs group="deployment" items={["Docker Compose", "Coolify"]}>
<Tab>

…

</Tab>
<Tab>

…

</Tab>
</Tabs>
```

Tabs with the same `group` change together, on every page. Use the same names in `items` everywhere.

### Code

Name the place where it belongs: `title="Terminal"` for commands, a file name for files. Every block gets a button to copy, so it contains only what people have to enter, without `$` and without the output.

````mdx
```bash title="Terminal"
docker compose up -d --wait
```
````

### Variables

```mdx
<EnvVar name="BETTER_AUTH_URL" />
<EnvList names={["SMTP_URL", "MAIL_FROM"]} />
```

The first is a link to the reference, the second a table with purpose and need. `<EnvReference />` is the complete reference and stands on one page.

### Everything else

| Component                                                    | For                                                                                                 |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `<NavPath path="Settings > AI" />`                           | The way to a place in the app                                                                       |
| `<Shot id="closet" device="both" alt="…" caption="…" />`     | A picture of the app. `device`: `desktop`, `mobile` or `both`. See [screenshots.md](screenshots.md) |
| `<Gallery>…</Gallery>`                                       | Several pictures side by side                                                                       |
| `<Cards><Card title="…" href="/ai/connect">…</Card></Cards>` | Links with a short text                                                                             |
| `<Accordion title="…">…</Accordion>`                         | An answer that opens                                                                                |
| `<FileTree>` with a nested list                              | Folders and files                                                                                   |
| `<Diagram caption="…">` around a `mermaid` code block        | A diagram. The caption says in words what it shows                                                  |
| `<Kbd>Ctrl</Kbd>`                                            | A key                                                                                               |
| `<BrowserPage address="…" title="…" text="…" caption="…" />` | A drawn browser window, for a page that belongs to the browser and not to the app                   |
| `<Since version="0.9.0" />`                                  | From which version something exists                                                                 |
| `<Version />`, `<ReleaseInfo />`                             | The documented version, and all facts about it                                                      |

Tables, lists and quotes are normal Markdown. A wide table scrolls on a phone. Put the most important column first.

## A new or changed variable

Change only `src/data/env.ts`. The reference, the small tables, the search and the copy buttons follow. Every entry has its purpose, format, default, an example, where it applies, and what happens with a wrong value, in both languages.

An example of a password or key is always empty, and `generate` contains the command that creates one. A copied placeholder would work as a password.

## A new version of the app

1. Get the version: `git -C ../OUTFITNOISE checkout v<version>`.
2. Run `pnpm docs:compare-app ../OUTFITNOISE`. It lists new and removed variables, paths in the app that have another name now, and changed error messages.
3. Read the changelog of the app and change the articles for every line that people notice. Remove `unreleased` where the function is there now.
4. Make the [screenshots](screenshots.md) again if screens have changed.
5. Only then change `src/config/release.ts`: version, day of the release, day of your check and digest. The digest stands in the release on GitHub.

`docs:compare-app` finds names. It does not find changed behaviour. Step 3 is the real work.

## Check before a pull request

```sh
pnpm docs:validate
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test
pnpm build && pnpm test:e2e
```

For a change of a text, the first line is enough. GitHub runs all of them.
