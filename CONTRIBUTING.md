# Contributing

Thank you for making this documentation better. You can write in English or German.

## Report an error

Something is wrong, missing or hard to understand? Select **Report a documentation issue** on the page, or open an [issue](https://github.com/OutfitNoise/outfitnoise-docs/issues/new/choose). Name the page and what you expected.

Errors in the app itself belong in the [repository of the app](https://github.com/OutfitNoise/OUTFITNOISE/issues/new/choose). Never report a security problem in a public issue: use the [private form](https://github.com/OutfitNoise/OUTFITNOISE/security/advisories/new) instead.

## Change something

1. For a small change, select **Edit this page** on the website. GitHub creates the copy and the pull request for you.
2. For more, fork the repository, create a branch and follow the [README](README.md).
3. Read [docs/authoring.md](docs/authoring.md). The two most important rules: check every statement against the app, and change English and German together.
4. Run `pnpm docs:validate`. If you changed code, run the other checks from [docs/development.md](docs/development.md) too.
5. Open a pull request against `main` and say how you checked the content. **Quality gate** has to be green.

You speak only one of the two languages? Open the pull request anyway and say so. Somebody will help with the other one.

Do not add tracking, external fonts, or requests to other services. Ask in an issue before you add a package.

## License

Your contribution is published under the [AGPL-3.0-only](LICENSE), like everything here.
