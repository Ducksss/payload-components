# Contributing to Payload Components

Thanks for helping improve Payload Components. This repository contains a
Fumadocs-powered Next.js site plus registry tooling for installing Payload CMS
blocks into supported Payload v3 projects (and, experimentally, Payload v4).
The website itself is not a Payload CMS runtime app.

## Good First Contributions

Useful contributions usually fit one of these tracks:

- Improve or add installable component source files under `payload-components/source`.
- Add or update component manifests, docs, support metadata, and installer tests
  together.
- Tighten `payload-components` CLI behavior in `tools/payload-components`.
- Improve the Fumadocs site, catalog pages, search, LLM text surfaces, or
  registry checks.
- Fix Payload target code, Next.js, TypeScript, accessibility, or test issues.

Open an issue before large architectural changes so we can keep the registry,
CLI, and Payload integration direction coherent.

## Local Setup

Use Node.js `^20.19.0 || >=22.12.0` and pnpm `^9 || ^10`.
`packageManager` in `package.json` pins pnpm 10.24.0, the version CI installs, and
pnpm 10 or later switches to it automatically. Bump it together with every
`pnpm/action-setup` `version:` in `.github/workflows`. The pin also keeps Dependabot
on pnpm 10: its default pnpm 11 ignores the `pnpm` settings in `package.json`.
TypeScript stays on 5.x until `vite-tsconfig-paths` stops pulling `tsconfck`
with a `typescript@^5.0.0` peer range.

```sh
pnpm install --frozen-lockfile --ignore-workspace
pnpm source:build
pnpm dev
```

Open `http://localhost:3000`. `pnpm source:build` compiles `content/docs` into
`.source/`; rerun it in a fresh clone or worktree before `pnpm dev` or
`pnpm exec tsc --noEmit`, or types fail on the missing generated source.

The docs site does not require Postgres, Payload admin routes, collections,
globals, a database adapter, or `PAYLOAD_SECRET`. Copy `.env.example` to `.env`
only when you need to override site metadata URLs or the GitHub content branch.

## Development Rules

- Keep changes TypeScript-first and follow the existing project patterns.
- Keep public site code in `src/app`, `src/components`, `src/lib`, and
  `content/docs`.
- Keep installable Payload target code in `payload-components/source`.
- Keep wrapper metadata in `payload-components/manifests`,
  `payload-components/schema`, and `payload-components/support-matrix.json`.
- Keep CLI behavior in `tools/payload-components` and `bin/payload-components.mjs`.
- Do not reintroduce Payload runtime routes, database adapters, waitlist APIs,
  or `PAYLOAD_SECRET` requirements for the docs site.
- Generated registry output belongs in ignored `public/r`.
- Start a new component with `pnpm payload-components new <slug>`, or
  `pnpm payload-components new <slug> --file-only` for a file-only article
  component. It writes the mechanical files and prints the decisions it leaves to
  you; the full workflow is in `payload-components/component-template/README.md`.
- New or edited components must meet the accessibility checklist in
  `payload-components/component-template/README.md` (label association,
  `autocomplete` tokens, reduced-motion, and accessible link/image names).
- Changing shipped component source, including a shared file, requires a version
  and changelog bump in every affected manifest, then `pnpm registry:snapshot`.
  Published source baselines are immutable; the snapshot refuses to overwrite one.

When editing Payload target code, use real Payload types, keep block configs
explicit, preserve optional wrapper props, pass `req` to nested Payload
operations, and set `overrideAccess: false` when examples pass `user` to the
Local API.

## Branches

- `main` is the only long-lived branch and the production release line.
- Fork the repository before contributing.
- Create feature branches from `main`.
- Open pull requests into `main`. They are squash-merged after the `pr-gate`
  check passes and a maintainer approves.

## Production site

The `deploy-production` job in [Registry Verification](.github/workflows/registry-verification.yml)
deploys the checked commit to [www.payload-components.xyz](https://www.payload-components.xyz)
after `pr-gate` succeeds on a push to `main`. Pull requests, schedules and manual
verification runs cannot publish the site. The CLI package has its own release workflow.

Vercel builds the source and generates the registry with the project's production
settings. Before upload the workflow saves the Git author dates for tracked docs
in `src/generated/doc-dates.json` so the sitemap stays accurate without Git history
on Vercel. Keep the native Git integration disconnected to avoid duplicate builds.
The GitHub environment `payload-components-production` allows only the `main`
branch and supplies `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` as variables.
[OIDC](https://vercel.com/docs/cli/oidc) supplies a short-lived token scoped to
this project for staging and promotion. The Vercel policy `payload-components-main`
checks the GitHub audience, repository ID, environment subject, workflow path,
branch and push event. Update that policy before renaming the workflow or environment.

The job checks the tip of `main` before requesting credentials and again just
before promotion. If the commit is stale at either check, the job skips publishing.
It [stages the production build](https://vercel.com/docs/deployments/promoting-a-deployment)
with `--prod --skip-domain` so a build that finishes after the runner stops cannot
take over the custom domains. Only the separate `vercel promote` step can do that.
A push after the final check does not cancel a promotion already in flight.

### Checking a release

The job logs the staged deployment ID and a public release identifier
(`<commit>.<run-id>.<attempt>`). It verifies that
`www.payload-components.xyz/site-release.txt` matches this attempt both before
and after checking the public routes.
Run the same checks without credentials using the identifier from the job log:

```bash
node --input-type=module -e "import { verifyRelease } from './tools/ci/deploy-production.mjs'; await verifyRelease(process.argv[1])" '<commit>.<run-id>.<attempt>'
```

For an older deployment without a release identifier, check routing alone:

```bash
node --input-type=module -e "import { checkRoutes } from './tools/ci/deploy-production.mjs'; await checkRoutes()"
```

### Recovery

- **Interrupted or failed job.** Check the push run and Vercel's deployment log.
  A promotion may finish after a runner timeout. Wait for any pending promotion
  or rollback to settle and check the live release before retrying. For a transient
  failure, rerun failed jobs on the latest `main` push.
- **Bad release.** Use [Instant Rollback](https://vercel.com/docs/instant-rollback#undo-a-rollback)
  to restore a known good deployment. This disables automatic production-domain
  assignment. Merge a revert or fix through a pull request. The job builds it,
  logs its ID and intentionally fails before promotion while the hold is active.
  Verify the staged deployment's commit against current `main` and test its unique
  deployment URL. On this project's production tile in Vercel, choose **Manage**,
  select the verified fix (a different deployment from the one serving traffic)
  and click **Confirm** to promote it. Check that automatic assignment is enabled
  again and run `verifyRelease` above with the fix's identifier. Merging the
  revert alone leaves the rollback live.
- **Manual hold.** If someone disabled automatic assignment separately, confirm
  the hold can be lifted before enabling it and rerunning the latest push.

## Verification

Run the focused checks that match your change, then run the broader suite before
opening a pull request when practical.

### Focused checks

Start with the row that matches what you touched. These are the smallest checks
that still cover the change:

| Change type                                            | Run                                                                             |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Docs or content only (`content/docs`, `*.md`)          | `pnpm source:build`, `pnpm run test:int`                                        |
| Site UI (`src/app`, `src/components`, `src/lib`)       | `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm run test:int`, `pnpm run test:e2e` |
| Registry or component metadata (`payload-components/`) | `pnpm test:registry`, `pnpm run test:int`                                       |
| CLI or tooling (`tools/payload-components`, `bin/`)    | `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm run test:int`                      |

`pnpm run test:int` is in every one of those rows because the integration suite
reaches further than its name suggests: it renders site components directly, and
most of its specs import the CLI. `pnpm test:install` is a fast subset of four
specs — useful while iterating, but it is not enough on its own to clear a CLI
change.

Two rules apply to every row. CI runs `pnpm format:check`, so run `pnpm format`
before pushing whatever you changed. And any change that alters what a page
renders also needs new visual baselines — see [Visual baselines](#visual-baselines).

### Full suite

```sh
pnpm lint
pnpm source:build
pnpm exec tsc --noEmit
pnpm test:registry
pnpm run test:int
pnpm run test:e2e
pnpm build
```

For release-sensitive work, run:

```sh
pnpm test:release
```

CI requires `pnpm test:fresh` across four fresh-consumer shards; run an individual
shard locally with `pnpm test:fresh -- --shard-index 0`.

### Blog articles and artwork

Write the article in `content/blog/<slug>.mdx`. Open with a problem readers can
recognize and give them a way to check the result. The index uses the description
as its summary and features the newest article automatically. Edit shared blog
labels in `messages/en.json`.

Choose a cover motif and palette in `tools/blog/visual-system/catalog.ts`. The
drawings in `cover-template.ts` use paths and shapes so they work at thumbnail
size without fonts or a browser. Describe the drawing in the cover alt text.
Put commands and source excerpts in the article where readers can copy them.

- Run `pnpm blog:visuals:covers --slug upgrade-payload-3-to-4` to render one
  1200 × 630 WebP (250 KiB maximum). Omit the filter to render the set.
- Run `pnpm blog:visuals:figures` after editing a diagram or its source.
  Give each figure descriptive alt text and use its caption to explain what
  readers should look for. Check the enlarged view as well as the inline image.
- Render the covers and diagrams **before building the site**. Next embeds the
  current WebP artwork in the build. Stop any previous capture server, run
  `pnpm build:e2e`, then start the new build with `pnpm start -p 3100`.
- In another terminal run `BLOG_CAPTURE_BASE_URL=http://localhost:3100 pnpm blog:visuals:captures`
  for screenshots, or `BLOG_CAPTURE_BASE_URL=http://localhost:3100 pnpm blog:visuals`
  to regenerate and validate the whole set. If a visible cover differs from the
  generated file, capture stops before writing screenshots. Rebuild and restart
  the server with the new artwork, then rerun the command.
- Run `pnpm blog:visuals:review` to inspect the contact sheets in
  `output/blog-visual-review/`. Commit the artwork under `public/blog/` with
  its source. Next hashes WebP imports for the UI so replacing a cover also
  refreshes cached thumbnails while the RSS URL stays stable.
- Run `pnpm test:int tests/int/blog` and `pnpm test:e2e tests/e2e/blog.e2e.spec.ts`.
  Check the [visual baselines](#visual-baselines) when the index or article changes.

### Template photography and posters

- Keep each concept’s layout in its own shell and scoped theme. Preview photography,
  styling and navigation stay on the site. The ordered blocks and editable copy
  come from the same recipe as the Payload draft.
- Store original or licensed artwork in `public/templates/<slug>/` with a
  `PROVENANCE.md` entry for each source, creator and license. Register the local
  path, alt text and actual dimensions in the recipe’s `assets` array. For a logo
  strip, set `content.logos` to the fictional partners shown on that site. Those
  names also populate the editable fields.
- Bump the recipe’s `revision` for a visual change. This refreshes cached gallery
  and page posters for returning visitors. Run `pnpm templates:build`
  and `pnpm test:curated:all` after editing recipes. Check both desktop and phone
  layouts, including subpages and the mobile menu.
- Build and serve the latest previews with `pnpm build:e2e` and
  `pnpm start --hostname localhost --port 3100`. In another terminal run
  `pnpm templates:capture --base-url=http://localhost:3100 --only=agency-studio`
  with the changed slugs separated by commas. Capture checks the artwork as it
  loads, hides preview controls and encodes each frame once for both uses. Each
  JPEG must fit 250 KiB and retain at least 1280 × 800 pixels.
- Check the five posters and gallery thumbnail against the live pages. Run
  `pnpm test:int tests/int/template` and refresh the matching Linux
  [visual baselines](#visual-baselines). Check `src/components/site/demos/` for
  uses of the changed posters, too. The Image Gallery and Before/After demos
  reuse template artwork and have their own Linux snapshots. Include the
  manifests, posters, credits and snapshots with the source changes.

### Visual baselines

`components-visual`, `templates-visual`, `blog-visual`, and the landing screenshots
compare against committed `*-chromium-linux.png` files. Linux CI is the canonical
renderer. macOS and Windows run browser behavior and accessibility checks but skip
screenshot comparisons, avoiding duplicate platform images and paired updates.

For intended visual changes, run the `visual-baselines` workflow against your
branch. Set its `spec` input to the suite you changed (`components-visual`,
`templates-visual`, `blog-visual`, or `frontend` for the landing screenshots), or
to `all-visual` for the three `*-visual` suites at once. It opens a PR containing
the Linux PNGs. Review the images before merging; only keep changes the
implementation explains. Use its `update: all` option when an intended change is
smaller than the usual screenshot comparison tolerance.

The coverage guard fails Linux CI if any component or template lacks its baseline.
A local non-Linux release gate is therefore incomplete visual validation; the PR
must also pass the Linux gate.

### Template accessibility sweep

`templates-a11y` runs axe (WCAG 2.1 A/AA) over the `/templates` gallery and over
every concept's detail page and full preview at 1280 and 390. It is its own
Playwright batch and is data-driven from `src/lib/templates/registry.ts`, so
registering a concept is all it takes to cover it. Two things about it are easy
to get wrong when extending it:

- **It runs under reduced motion, on purpose.** Straight after `goto`, in-view
  sections are mid-fade and axe reads ~13%-opacity ink as a _serious_ contrast
  violation. `reducedMotion: 'reduce'` lets the CSS nets pin the final frame
  before hydration, and the suite then asserts that every
  `[data-template-section]` and every `data-*-reveal` element really is settled.
  A new per-concept reveal attribute needs its own
  `@media (prefers-reduced-motion: reduce)` net in that concept's `theme.css`,
  or the sweep fails naming the element.
- **A green axe run does not clear the gradient plates.** axe cannot resolve a
  gradient or image background, so it reports text over one as `incomplete`,
  never as a violation — 13-72 nodes per page here, including the hero plates.
  The preview sweeps hand that list to `tests/e2e/support/painted-contrast.ts`,
  which captures the page with and without ink, treats the differing pixels as
  the glyphs, and scores the authored colour against the worst background
  actually painted under them. Every run logs how many pairings it scored and
  what it could not, so "green" is never mistaken for "everything was checked".

### Packed CLI smoke

`pnpm test:pack` installs the built tarball and runs the CLI exactly as a
published consumer would, checking the shipped-files whitelist, runtime
dependencies, and plain Node execution. It is not part of the default
`pnpm test:int` path because packing is slow, so it runs on the
release-sensitive `package-publish` workflow rather than on every PR.

Run it locally before any release-sensitive change, specifically when you touch:

- packaging (`package.json` `files`/`bin`/`exports`, `tsup` config, published dependencies);
- the CLI entrypoint (`bin/payload-components.mjs`, `tools/payload-components/cli.ts`);
- anything that affects what ships in the npm tarball.

```sh
pnpm test:pack
```

## Pull Requests

Pull requests should include:

- A clear description of what changed and why.
- A closing keyword such as `Closes #123` for each issue the pull request
  resolves.
- Screenshots or short notes for visible UI changes.
- Linux `*-chromium-linux.png` updates for any
  change that alters rendering (see [Visual baselines](#visual-baselines)).
- The tests/checks you ran.
- Notes about registry output, target project wiring, or fresh Payload smoke
  coverage when relevant.

By contributing, you agree that your contributions are licensed under the MIT
license used by this repository.
