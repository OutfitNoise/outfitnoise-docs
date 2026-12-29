# Deployment with Coolify and Railpack

Coolify gets the source code from GitHub, and Railpack builds and starts it. The repository contains no Dockerfile and no Compose file, and needs none. The documentation has no database, no login and no secrets, and stores no files. It needs neither the app nor the website, only its own repository.

The names of menus are those of Coolify 4.5 to 4.7. Coolify marks Railpack as **Beta**. If a menu has another name in your version, see the [Coolify documentation](https://coolify.io/docs/applications/builds/railpack).

## Settings

| Setting               | Value                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------- |
| Repository, branch    | `OutfitNoise/outfitnoise-docs`, `main`                                                      |
| Build pack            | Railpack                                                                                    |
| Site type             | Dynamic, **not** a static site: search and language need a server                           |
| Base Directory        | `/`                                                                                         |
| Install, Build, Start | Leave empty. Railpack finds `pnpm install --frozen-lockfile`, `pnpm build` and `pnpm start` |
| Ports Exposes         | `3000`                                                                                      |
| Domain                | For example `https://docs.example.org`                                                      |
| Environment variable  | `NEXT_PUBLIC_SITE_URL`, available at **build time** and runtime                             |
| Health check          | `GET`, port `3000`, path `/api/health`                                                      |
| Volumes               | None                                                                                        |

## Step by step

1. In your Coolify project, select **New Resource** and create an application from a Git repository. This is a resource of its own, next to the app and the website.
2. Select the repository and the branch `main`. A public repository needs only its address.
3. Choose **Railpack** as build pack. The server needs Docker Buildx.
4. Under **Ports Exposes**, enter `3000`. Do not map a port to the host.
5. Create a DNS record that leads to your server, and enter the domain with `https://`. The proxy of Coolify gets the certificate on its own. For that, ports 80 and 443 must be open.
6. Under **Environment Variables**, add `NEXT_PUBLIC_SITE_URL` with exactly this address, without a slash at the end. Leave **build time** on. Next.js writes the value into the pages, so a change needs a new build and not only a restart.
7. Under **Healthcheck**, choose **HTTP** with the values from the table. The answer is `{"status":"ok"}`.
8. Select **Deploy**.

`railpack.json` sets one thing: the finished image starts from the newest `railpack-runtime`, so that it contains the current security updates of Debian.

## Deploy only checked code

Coolify does not wait for GitHub Actions. With **Deploy on push**, it starts at the same moment as the CI run. Choose one way:

- **Protected branch (recommended).** In GitHub, create a rule for `main`: changes only by pull request, required status check **Quality gate**. Then only checked code gets to `main`, and **Deploy on push** is safe.
- **By hand.** Choose **Manual deployments only** and select **Deploy** when **Quality gate** is green.

## Check a deployment

1. The deployment log shows `pnpm build` and no warning about `NEXT_PUBLIC_SITE_URL`.
2. `https://<your domain>/api/health` answers `{"status":"ok"}`.
3. `/` leads to `/en` or `/de`, depending on your browser.
4. `/sitemap.xml` contains your domain and not `localhost`.
5. The search finds `BETTER_AUTH_URL`.

## Problems

| What you see                                            | Cause and solution                                                                            |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Links or the sitemap contain `localhost`                | `NEXT_PUBLIC_SITE_URL` was not there at build time. Allow it at build time and build again    |
| The build stops because of an invalid URL               | Enter a complete address with `https://`                                                      |
| `ERR_PNPM_OUTDATED_LOCKFILE`                            | Run `pnpm install` on your computer and commit `pnpm-lock.yaml`                               |
| The build stops without an error, or with exit code 137 | The server has too little memory. Add memory or swap, or build on another server              |
| 502, or "No available server"                           | **Ports Exposes** is not 3000, or the health check fails. Look at the logs of the application |

## Update and go back

A new commit on `main` and a new deployment are the whole update. To go back, open **Rollback** and choose the last good image. There is no data that could be lost.
