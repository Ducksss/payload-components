# Payload Components sandbox

[Explore Relay](https://sandbox.payload-components.xyz/) · [Open Payload CMS](https://sandbox.payload-components.xyz/admin) · [Try the blog](https://sandbox.payload-components.xyz/posts)

**Relay** is a black-and-white Payload Components sandbox running Payload 3 and Next.js. Its five **SaaS Launch** pages use 28 of the 79 page blocks available in the editor. The sandbox installs them directly from this checkout. Its lockfile, database, environment and deployment are separate from the documentation site.

Choose **Edit in Payload** to start a private 30-minute session. Edit a headline, check the preview and publish it. Only your browser sees the change. Use sample data and avoid uploading anything sensitive.

## Start locally

Use Node 22.23.5 (the version tested in CI) and pnpm 10.24.0. The locked Payload packages support Node `^22.23.5 || ^24.22.3 || >=26.13.1`. From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm sandbox
```

Open [localhost:3200](http://localhost:3200) and choose **Open CMS** for the native dashboard or **Edit in Payload** to jump to the current page. Direct visits to [/admin](http://localhost:3200/admin) show a one-click session entry until you start editing. No signup or credentials are needed.

1. Under **Pages**, open Home. The editor opens with **Live Preview**. Expand the first block and edit the title. The preview follows draft autosaves. Use the responsive size menu to try mobile, tablet and desktop widths. The site keeps the last published version.
2. Choose **Add Layout** to browse the block library. Drag a row to move it or use its menu to remove it. **Publish changes** updates your private copy. **Versions** lets you compare and restore earlier changes.
3. Choose **New page**, enter a title and add a **Collection Query** block. Publishing adds the new page to the navigation. Its slug sets the URL. The slug `home` serves `/`.
4. Open **Posts** to edit an article in Lexical. Assign **Categories**, set the card description and choose an image. The [blog](http://localhost:3200/posts) lists your published posts and filters by category. The homepage shows the three newest stories.
5. Open **Media** to browse the sample gallery or upload a private still JPEG, PNG or WebP. Uploads are limited to 2 MiB and 16 megapixels each. The server strips metadata, scales images to fit 1600 pixels and stores WebP files up to 768 KiB in the sandbox database.
6. **Reset** on the frontend replaces all content with fresh samples. **End session** in the admin menu deletes your copy and signs you out.

Use the exact origin above. To change it, set `SANDBOX_ORIGIN` in the sandbox environment and run Next on the corresponding host and port. Another browser profile or private window gets a different copy.

## Explore the blocks behind the demo

Choose **How we built this** on the homepage or **Blog** in the navigation. The public blog uses the same article content and Post Card renderer as a new session. You can read and filter the guides without creating an editor. **Edit in Payload** opens the current post or the Posts list. Each guide also links straight to its example, the block docs and a copyable install command for a supported Payload project.

- [Hero Aurora](http://localhost:3200/posts/editable-hero) opens Home so you can change the headline in Live Preview.
- [Pricing Cards](http://localhost:3200/posts/pricing-plans) opens Pricing so you can change the Growth plan and move its featured badge.
- [Collection Query](http://localhost:3200/posts/post-archive) opens the post itself. Publish a new description to see the blog and homepage cards update together.

To use the template blocks together, the blog includes `npx payload-components add-template saas-launch`. Run it in a supported project. The CLI installs the page blocks and prints each page’s layout. The sandbox’s copy, theme and private editor stay here.

The public examples come from `src/articles.ts`. Session creation copies the articles into Lexical and resolves their category and media IDs. After that, the site only reads your own published posts. The guide panel is keyed by the three starter slugs. A post with another slug uses the plain article layout. Re-run `pnpm sandbox` after changing the illustrations in `scripts/artwork.tsx`. Check new samples in a private window to keep existing edits intact.

## How sessions work

- Visitors see sample pages without allocating a user. A same-origin form POST creates an editor, five pages, three posts and two categories in one transaction. A random HTTP-only cookie identifies the session.
- Guest access expires after 30 minutes. The server checks expiry on every authentication. Starting a session reclaims up to 20 expired sessions. For cleanup during idle periods, run `pnpm db:cleanup` in this directory from a scheduled job. On Vercel, a daily authenticated cron job handles idle periods. Cleanup removes users, preferences, pages, posts, versions, categories and private images.
- Content, drafts and version history are private to each editor. Guests can create, edit and delete their own documents. They can choose from read-only sample images. Account administration and first-user signup are disabled, as is GraphQL. The REST API uses the same access policies as the admin.
- Each editor can have up to 20 pages, 20 posts, 20 categories and 10 uploads. Pages support up to 20 blocks. Payload retains up to 12 versions per page or post.
- The example company and contact details are fictional. Contact and signup forms show local feedback and have no delivery backend. Use sample data only.
- The local database is `examples/sandbox/sandbox.db`. A local dev secret is generated in memory. Do not reuse a production app's database, tokens or secret.

## Change the example

Run the following commands in this directory after installing both lockfiles.

| Command                                        | Purpose                                                                                              |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `pnpm prepare:app`                             | Generate the consumer, Payload types and admin import map. Both dev and build do this automatically. |
| `pnpm db:setup`                                | Apply committed migrations and fill the read-only gallery. Dev runs this automatically.              |
| `pnpm typecheck`                               | Check generated consumer code and the source generator with their respective aliases.                |
| `node ../../bin/payload-components.mjs doctor` | Verify the generated install, wiring, and dependencies.                                              |
| `node ../../bin/payload-components.mjs diff`   | Compare installed sources to the registry.                                                           |
| `pnpm test`                                    | Run unit and browser tests against an existing production build.                                     |

`scripts/blocks.ts` reads the page-block manifests and the SaaS Launch recipe. File-only article components and Lexical editor blocks stay outside the Pages drawer. It reuses the CLI's canonical file preparation, project detection, fragment patcher and install-state writer directly. This avoids fetching shadcn items from a live registry during builds. The sandbox supplies its own UI primitives and access rules. Edit the recipe or the generator, as the next preparation replaces generated files listed in `.gitignore`. It also regenerates the SVGs under `public/samples`. Restart the dev command after registry changes and reset an existing session to see fresh content.

The database stores layouts as JSON. Live Preview uses Payload’s server refresh after autosave, so Collection Query and media run with the same server-side permissions as published content. For schema changes, run `pnpm exec payload migrate:create <name>`, review the generated migration and commit it with the schema change.

Back up the database before rolling back the publishing migration. The earlier schema keeps the base page rows with placeholders for missing draft fields. It cannot retain draft status, version history, posts, categories or uploaded image data. Reapplying the migration marks legacy pages as published within their owner’s session.

## Verify from a clean checkout

From this directory, with root dependencies installed, run

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
export PAYLOAD_SECRET="$(openssl rand -hex 32)"
pnpm verify
```

Verification includes lint, formatting, a production build, type checks, CLI diagnostics, SQLite rollback and expiry checks, and Playwright tests for publishing, access controls, uploads, accessibility and the monochrome theme on port 3230. The tests use disposable local databases, independent of the development database. The sandbox workflow runs these checks on relevant pull requests.

## Deploy independently

Create a second [Vercel project](https://vercel.com/docs/monorepos) from the same repository. Keep the docs project unchanged. Use `examples/sandbox` as the root directory and enable including source files outside it. Set the install command to `pnpm --dir ../.. install --frozen-lockfile && pnpm install --frozen-lockfile`. Set the build command to `pnpm build`.

Set the following variables on the sandbox project only.

| Variable                 | Value                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| `SANDBOX_ORIGIN`         | The exact public HTTPS origin, for example `https://sandbox.payload-components.xyz`.             |
| `PAYLOAD_SECRET`         | A stable, independently generated random secret for this app.                                    |
| `SANDBOX_DATABASE_URL`   | A dedicated `libsql://` database URL. A serverless filesystem cannot persist local SQLite edits. |
| `SANDBOX_DATABASE_TOKEN` | The credential for that database.                                                                |

The Turso Marketplace integration can supply `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` instead of the two `SANDBOX_DATABASE_*` variables on Vercel. Connect a dedicated production database in the same region as the functions (`iad1`). Set a separate random production `CRON_SECRET` for the daily Vercel job at `/session/cleanup`. Without that secret the endpoint rejects every request. Local commands use the explicit `SANDBOX_DATABASE_*` names so a global Turso login cannot redirect your development database.

Before the first release, run `pnpm prepare:app && pnpm db:setup` from this directory in a trusted release environment with the production database variables and dependencies. Repeat this step for new migrations or gallery assets before merging the code that needs them. Keep migrations compatible with the currently serving version. Neither the build nor the GitHub workflow migrates the live database.

Give previews separate databases and origins or keep them private. Restrict request rates for `POST /session` and write requests at the hosting edge before public use. Set a request size limit that accommodates a 2 MiB upload and multipart headers. The app caps active editors at 100 and limits each layout to 20 blocks.

The hosted sandbox uses the `payload-components-sandbox` Vercel project. Its firewall allows ten requests to `POST /session` per IP per minute. The project runs a daily cleanup at 06:00 UTC. Access expires after 30 minutes even if cleanup has yet to run. Starting a session also cleans up expired data.

### Automatic releases

Every push to `main` runs [Payload sandbox](../../.github/workflows/sandbox.yml), including merges that change only files outside this example. After `pnpm verify` passes, a separate job stages that commit from the repository root and promotes it to [sandbox.payload-components.xyz](https://sandbox.payload-components.xyz). Pull requests and manual runs only test. Keep the native Vercel Git integration disconnected to avoid duplicate deployments.

The GitHub environment `payload-components-sandbox-production` allows only the `main` branch. Set its `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` variables to the team and sandbox project IDs. The Vercel CLI [OIDC policy](https://vercel.com/docs/cli/oidc) `payload-components-sandbox-main` grants deployment access only to this project. It matches the GitHub audience, repository ID, environment subject, workflow path, branch and push event. Update the policy before renaming the workflow or environment. Database credentials and the Payload secret stay on Vercel.

The job skips superseded commits and respects rollback holds. It checks [sandbox-release.txt](https://sandbox.payload-components.xyz/sandbox-release.txt) for the exact `<commit>.<run-id>.<attempt>` before and after checking the home page, blog and CMS entry. To repeat these checks from the repository root, use the release identifier from the job log.

```bash
node --input-type=module -e "import { sandbox, verifyRelease } from './tools/ci/deploy-production.mjs'; await verifyRelease(process.argv[1], sandbox)" '<commit>.<run-id>.<attempt>'
```

For a failed run or rollback, follow the [recovery steps](../../CONTRIBUTING.md#recovery) using the sandbox project and the check above. For an editor smoke test, open two isolated browser sessions, publish a change in one, verify the other is unchanged and end both sessions.
