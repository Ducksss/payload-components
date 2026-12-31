# Payload Components — Agent Guide

Read this first. It's the single source of truth for agents working in this repo. `CLAUDE.md` points here. Humans: see also `README.md` and `CONTRIBUTING.md` (this file links, it doesn't repeat setup).

## What this is

Payload Components is an **open-source, community-first** registry + CLI that installs Payload CMS blocks into consumer **Payload v3 + Next.js** projects (Payload v4 experimentally, on Next.js 16) — _wired, not pasted_. A plain `shadcn add` only copies files; `payload-components add` also does the Payload wiring (registers the block in the collection, maps the renderer, regenerates types + the admin import map) and lands it as a reviewable git diff.

This repository is **two things at once**:

1. The **Fumadocs-powered Next.js site** — the marketing landing, docs, and component catalog (this is what's deployed).
2. The **`payload-components` registry + CLI** — the tooling that distributes components into _other_ people's repos.

The docs site has no Payload admin, database, or `PAYLOAD_SECRET`. The standalone consumer under `examples/sandbox/` runs its own Next.js and Payload app. Use `pnpm sandbox` from the root. [Sandbox setup and verification](examples/sandbox/README.md) covers the separate dependency install and database. The sandbox generates its block sources, Pages registration, renderer and sample content from this checkout. Edit the inputs and run its own `pnpm verify` before shipping sandbox changes.

## Project positioning — community-first

The North Star is **open-source, MIT, community-first**. No pricing, no license keys, no gated tiers, no sales funnel. Success is adoption and contributions, not revenue — the catalog grows from real installs and PRs. Keep all copy, docs, and issue templates aligned to that. If you find commercial / "sellable" framing (pricing hedges, "design partner" or "early access" funnels, paid-tier roadmaps), treat it as stale residue and reframe it community-first.

## The mental model (internalize this one split)

|          | Site runtime              | Component distribution                                  |
| -------- | ------------------------- | ------------------------------------------------------- |
| Lives in | `src/`, `content/docs/`   | `payload-components/`, `tools/payload-components/`      |
| Runs     | here (Fumadocs / Next.js) | in the _consumer's_ repo, after install                 |
| Payload? | none (docs site only)     | the installed component code **is** Payload target code |

The Payload block code under `payload-components/source/` is **target code** — shipped into consumer repos, never executed by this site. Don't import it into the site, and don't run the site against a database.

## Repo map

| Path                                                       | Purpose                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/[locale]/`                                        | Page routes: `/`, `/docs/[[...slug]]`, `/components` + `/components/preview/<slug>`, `/templates` + `/templates/<slug>` (+ `/preview/<page>`), `/blog`, `/about` + `/about/case-study`, `/brand-guide`, `/privacy`, `/roadmap/editorial`, `llms.mdx`, `og/`                                                                                                             |
| `src/app/`                                                 | Locale-free routes: `api/search`, `llms.txt` · `llms-full.txt`, `feed.xml` · `blog/rss.xml`, `locale` (switch), `sitemap.ts`, `robots.ts`, `manifest.ts`, `opengraph-image`; `globals.css` + `fumadocs.css`; `_fonts/` (vendored OG fonts)                                                                                                                              |
| `src/components/site/`                                     | Site UI: `SiteHeader`/`SiteFooter`, `HeroProductFrame` + `HeroInstallReplay` (the install replay), `WiringLedger`, `ComponentSpecimen`/`ComponentCard`/`ComponentGrid`, `Faq`, `CommandCopyButton`, `section.tsx`                                                                                                                                                       |
| `src/components/site/landing/`                             | The landing, all of it: `LandingPage` (section order), `HowItWorks` (the three-step stage), `PickedBlock` (the picked block that both commands, the install output, the admin form and the diff follow), `BlockShelf`, `ThemeSample`, its own header/footer, and `landing.css` (`.lp` scope, `--lp-*` tokens). `src/app/[locale]/page.tsx` loads its font and wraps it. |
| `src/components/site/sections/`                            | `ClientShowcase` renders on `/about`. The rest are the previous landing's sections; no route renders them.                                                                                                                                                                                                                                                              |
| `src/lib/landing-blocks.ts`                                | Server-only facts behind the landing's worked example: file lists and names from the manifests, field values from the demo content, and the block shelves.                                                                                                                                                                                                              |
| `src/components/site/demos/`                               | **Demo twins** — backend-free specimens that mirror installable source styling without importing consumer-runtime code (see Core flows)                                                                                                                                                                                                                                 |
| `src/components/site/templates/`                           | Template showcase renderer plus one folder per concept (sections + its own `theme.css`)                                                                                                                                                                                                                                                                                 |
| `src/lib/site.ts`                                          | Site copy/data (hero text, FAQ, landing-section headings, terminal demo lines). Component catalog editorial context lives in `src/lib/component-catalog.ts`; `src/generated/component-catalog.json` projects manifest facts.                                                                                                                                            |
| `src/lib/templates/`                                       | Template concept recipes; `pnpm templates:build` projects them into `payload-components/templates/*.json`                                                                                                                                                                                                                                                               |
| `messages/` + `src/i18n/`                                  | Site translation catalogs (English canonical) and locale routing — see "Site translations" below and `messages/README.md`                                                                                                                                                                                                                                               |
| `content/docs/`                                            | Fumadocs MDX, grouped in `meta.json` into Get Started, Components (`components/*`), Guides, Reference, and Project                                                                                                                                                                                                                                                      |
| `content/blog/`                                            | Blog posts (MDX); covers and figures are generated by `tools/blog`                                                                                                                                                                                                                                                                                                      |
| `payload-components/`                                      | `registry.json` (source shadcn registry), `source/` (component target code), `manifests/*.json` (wiring contract), `schema/`, `support-matrix.json`, `templates/*.json` (**generated** template install contracts), `component-template/` (scaffold for `new`)                                                                                                          |
| `tools/payload-components/` + `bin/payload-components.mjs` | The published CLI plus repository-only contributor routing (`new`); project detection, fragment patching, install state, registry build/check                                                                                                                                                                                                                           |
| `tools/` (other)                                           | `blog/` (figures + covers), `templates/` (template contracts + captures), `i18n/` (catalog checks, Crowdin), `ci/` (PR change classifier), `showcase/`, `run-e2e.ts`                                                                                                                                                                                                    |
| `tests/`                                                   | `e2e/` (Playwright; helpers in `e2e/support/`) + `int/` (Vitest) — the contract (below)                                                                                                                                                                                                                                                                                 |
| `public/r/`                                                | Generated public registry — **gitignored build output**, never hand-edit                                                                                                                                                                                                                                                                                                |
| `rfcs/`, `docs/`                                           | Design proposals, and dated maintainer records (audits, historical plans) — context, not current guidance                                                                                                                                                                                                                                                               |

## Core flows

**`payload-components add <component>` pipeline** (`tools/payload-components/commands/add.ts`) — five idempotent stages; install state is recorded in the consumer's `.payload-components/state.json`:

`registry-build` → `registry-add` → `dependency-install` → `fragment-apply` → `post-install` (`generate:types`, `generate:importmap`)

**Optional demo seeding:** `add <component> --demo` writes a generated seed only
after installed state is recorded; `seed <component>` performs the same step for
an existing install. The CLI never opens a database. It rejects recorded partial
installs, verifies every manifest file and wiring fragment, derives the Payload
config path, and atomically writes only a version-marked script under
`payload-components/` plus a private high-entropy ownership record under
`.payload-components/demo-state/`. Generated scripts must require Pages drafts,
match the private record's exact Page and Media IDs plus tokenized markers,
journal a unique operation token before each create, reconcile only its exact
document after an interruption, update owned Pages with `overrideLock: false`,
and never delete media. Keep all Local API access in the explicit operator-run
script, with failures surfaced.

Fragment patching is **text-anchor based** — it finds anchors like `const blockComponents = {` and `name: 'layout'` in the consumer repo and inserts imports/registrations with dedup checks. Fragile by design for now; keep the anchors and dedup logic intact. The patcher lives in `tools/payload-components/payload-fragments.ts`, built on the masking scanner in `source-scanner.ts`; `project.ts` keeps target detection and re-exports the fragment and localization APIs, so existing imports from `./project` keep working.

**Install lifecycle:** `add` is not the only verb. `list` joins the catalog with `.payload-components/state.json`; `diff` compares recorded installs and the managed starter base against their shipped contracts (content-normalized, so line endings are not drift) and exits non-zero on drift. `update` stages canonical source replacements before the idempotent add stages, refusing local edits unless `--force`. `remove` commits owned-file deletion and inverse fragment patches together, requires `--accept-stored-content` for editor-managed blocks, and deletes only files no other recorded component ships (see `partitionOwnedFiles`). `remove` skips generators when nothing changed. `init --scaffold` content-addresses ownership of the starter base and safely updates pristine managed files. Shared logic lives in `inventory.ts`, `component-files.ts`, `base-bundle.ts`, and `utils.ts` (`commitFileChanges`).

Updates validate all selected components before writing and save a durable `.payload-components/update-backup.json`. Ordinary failures restore source, hosts, package files and ownership. If interrupted or unable to confirm subprocess cleanup, keep the backup and defer rollback to `update --recover` after stopping any remaining writers and preserving subsequent edits. Package installations and custom script side effects may need reconciliation.

**Install targets are path-resolved.** `support-matrix.json` declares, per target, candidate paths and required anchors for each host file role (`renderBlocks`, `pagesLayout`); `detectProject` resolves them into `DetectedProject.hostFiles`, and `applyPayloadFragments` / `removePayloadFragments` / `verifyInstalledPayloadFragments` patch **those** paths. Manifests still declare the canonical starter paths in `recovery.patchedFiles`; `resolveRecoveryPatchedFiles` maps them onto the resolved ones. `payload-website-starter` is matched first; `payload-blocks-app` covers the same shape at non-starter paths (flat `Pages.ts`, no `src/`). A bare `create-payload-app` becomes supported after `init --scaffold` installs and registers the lifecycle-managed starter base (`Pages`, `Media`, `RenderBlocks`, `CMSLink`, `linkGroup`, and `cn`). `add` does not scaffold this host shape implicitly; follow any registration guidance and run `doctor` before installing blocks.

**Majors pair per Payload major.** A target's `allowedPayloadMajors` and `allowedNextMajors` are unions, kept for readers of the original matrix shape. `payloadMajorSupport` narrows them: Payload 3 pairs with Next.js 15 and 16 and records `minimumVersions.payload` 3.79.0 (the `admin.images` floor; every manifest peer range starts there); experimental Payload 4 pairs with Next.js 16 only and records `minimumVersions` (Next.js 16.4.5, Node.js 24.22.3). `support-matrix.ts` (`pairedNextMajors`, `targetSupportsPair`) is the one reader: `detectProject` refuses an unpaired combination by name, `assertManifestSupport` checks it, `doctor` warns below the minimums (`runtime` scope), and the component docs' Requirements section and markdown twin list Next.js per Payload major via `src/lib/component-manifest.ts`. Manifests still declare the unions; `payload-components-support-matrix.int.spec.ts` guards both the unions and the pairing.

**Site translations** are separate from consumer Payload localization. Maintain
English site copy in `messages/en.json`, including `Components.<slug>` catalog
labels. `src/lib/site.ts` and `src/lib/component-catalog.ts` expose English
projections; keep technical identifiers in TypeScript. The public site is
English-only via `publishedSiteLocales` in `src/i18n/config.ts`. Saved locale
catalogs remain inactive drafts, not a manual translation maintenance commitment.
Do not generate manual batches to keep them in parity. Release checks validate
English and published locales; `pnpm i18n:check --drafts` is the optional draft
readiness check. Crowdin is manual-only until a no-cost automated workflow is
verified. See `messages/README.md` for activation and native-review requirements.

**Localization / i18n:** Payload internationalization has two halves that are each inert without the other, and the CLI owns both.

_Field level_ — `add <component> --localized` (and `add-template <slug> --localized`, which passes it to every block and emits the locale notice once via `deferLocaleNotice`) copies `payload-components/source/blocks/shared/localizeFields.ts` into the project and wraps the installed block config's top-level `fields` array in `localizeFields(...)`, which applies each persisted text leaf's authored policy (`semantic-v1`): a `text`, `textarea`, or `richText` field marked `custom: { payloadComponents: { localization: 'localized' } }` gets `localized: true`, one marked `'global'` (URLs, prices, identifiers, form actions) stays shared, and containers recurse without being localized themselves. Every shipped text leaf must declare one of the two — `tests/int/payload-components-localization.int.spec.ts` fails on a missing policy, checks the `new` scaffold template the same way, and pins the total leaf count. The wrap sits outside the shared-base spread, so one call covers shared and variant fields. The choice is recorded in install state so `update` re-applies it; installs recorded under the older type-inferred policy need `update --accept-localization-policy-change` after their stored data is migrated.

_Config level_ — `localize [component...] [--locales en,zh] [--default-locale <code>] [--no-fallback]` (`commands/localize.ts`) inserts `localization: { defaultLocale, fallback, locales }` into the consumer's `buildConfig({ ... })` call and applies the field-level wrap to every recorded install (or the named ones). The locale table lives in `tools/payload-components/locales.ts` — native labels (`zh` → `简体中文`) and `rtl` for the scripts that need it; codes are shape-validated because they are written into generated TypeScript. `setPayloadLocalization` / `readPayloadLocalization` in `payload-localization.ts` do the anchoring with the same masking scanner (`source-scanner.ts`) as the fragment patcher, and refuse rather than rewrite three shapes: no `buildConfig({` call, a `localization` value that is not an object literal, and an existing block declaring something else (`--force` replaces that one). "Something else" is judged by meaning, not bytes: an existing block with the same locale codes and `rtl`, default locale, and fallback (absent means `true`) is a no-op whatever its order, quotes, or labels, while a duplicated, computed, or mixed-form locale list never counts as equivalent. Re-running is a clean no-op.

Two bookkeeping rules make the after-the-fact wrap safe. `recordLocalizedInstall` (`state.ts`) re-snapshots only the files the run rewrote, so `diff` does not read the wrapper as consumer drift and `update` keeps it; and a block config with local edits is skipped unless `--force`, because re-baselining it would bless a consumer edit as pristine. `doctor` reports both halves and names whichever is missing; `add --localized` prints the `localize` command when the config declares no locales.

**Templates:** `payload-components/templates/*.json` is **generated** from `src/lib/templates` by `pnpm templates:build` and committed; `tests/int/template-install-manifests.int.spec.ts` is the drift gate. It carries the block plan and verified projections of curated copy. Use `--demo --curated` for all five authored drafts or include `--page home` for one draft. Every template page must map every section without truncation. Run `pnpm test:curated:all` to check the complete catalog in a temporary website. `add-template <slug>` installs the deduplicated union and prints the page plan, preserving repeated sections. With `--demo` it also writes a self-contained operator-run template script and individual page scripts. The template runner creates missing drafts from block samples and skips verified Pages on retry. An individual page script may reset its own verified draft. Keep one private record per page and never open Payload from the CLI.

`pnpm sites:build` generates the project ZIPs under `public/sites/` for dev and production. `pnpm build:cli` also records the version, revision, size and SHA-256 of each ZIP in `dist/sites/`. Only the indexes ship with the CLI. Attach every generated ZIP to the matching draft GitHub release before publishing. `pnpm sites:verify-release` checks the public downloads before npm publication. ZIPs never include credentials. Their first local seed creates the secret.

`create-site <slug> [directory]` builds an independent Payload project in a new
directory. The generator lives in `tools/payload-components/sites/`. Keep the
app routes, collections and database adapter in the starter. The generator
only writes files. The explicit `pnpm seed` in the generated project publishes
the sample pages. Verify both the generated app and the catalog when changing
shared template structure, artwork, block fields or theme selectors.

**MCP:** `payload-components mcp` is a hand-rolled JSON-RPC 2.0 stdio MCP server (`tools/payload-components/mcp/server.ts`) — no SDK, because the published CLI ships only `ajv` and `semver` at runtime. Every tool is read-only and stdout _is_ the transport. Command reporting goes through the request-scoped `command-output.ts` port, so MCP captures tool text without monkey-patching process globals; overlapping requests stay isolated.

Template draft ownership follows the page's ordered blocks. Visual revisions
and switching sample or curated copy keep that identity. The historical plans
in `tools/payload-components/seed/legacy-template-layouts.json` are frozen.
Do not refresh them when editing templates. A new layout gets its own version
automatically. Keep recovery without a recorded Page ID strict. Only explicit
resets of an exact recorded ID accept the other mode's generated title.

**Three install modes:**

- _payload-components-required_ page blocks (`hero-basic`, `feature-grid-basic`) — need the full wiring above.
- _Post editor blocks_ (`installMode: 'editor-block'`) use the website starter's
  `Posts.content` Lexical editor. The `postsContent` and `richText` fragments
  register the block, its generated type and the JSX converter; Poll also needs
  a `collections` fragment for PollVotes. Keep the parsed host edits in
  `tools/payload-components/editor-fragments.ts` reversible. Exercise install,
  re-install and removal in `tests/int/editor-install.int.spec.ts`. Fresh smoke
  seeds these as Lexical nodes, never as Page layout rows. The Pages-only
  `--demo` and `seed` commands reject them.
- _Posts-aware_ blocks and components — Collection Query is installed and wired
  as a Pages block. Post Hero (`post-hero`), Author Card (`author-card`), Newsletter Callout
  (`newsletter-callout`), and Related Posts (`related-posts`) are explicit file-only article template components under `source/components/`, composed with public
  React props. Related Posts takes an explicit `currentHref` and the posts the template selected; it never queries or recommends. Their manifests declare `installMode: 'file-only'`, empty fragments,
  empty post-install tasks, and empty recovery paths. They support direct shadcn delivery
  and tracked CLI installs in supported projects; they add no admin fields or Pages wiring.
  `--demo` and `--localized` are rejected for these components, and localization is owned
  by the template's data. File-only delivery, lifecycle, rendering, and real React
  compilation are checked in `tests/int/article-components.int.spec.tsx`.

**Versioned source:** changing a component or shared file requires a version/changelog bump for every affected manifest. Run `pnpm registry:snapshot` to append its immutable source baseline. Never overwrite a published baseline; the integration gate checks current source against the recorded version.

**Registry generation:** `payload-components/registry.json` → `public/r` via `shadcn build` (`pnpm registry:build`); `pnpm test:registry` checks the generated output is reproducible.

**Demo twins:** the landing renders backend-free, site-owned visual specimens—not the consumer component runtime. Each twin in `src/components/site/demos/` must preserve every source component class sequence on one corresponding preview element (enforced by `tests/int/demo-twins.int.spec.ts`), stay `aria-hidden`, and contain no interactive elements or headings. Edit a component's source → update its twin in the same change, and its drawer thumbnail recipe if the layout changed.

## Where to change things

| Task                                         | Touch                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add a component                              | Run `pnpm payload-components new <slug>` — repository-only tooling that writes the source, manifest, registry item, generated site-catalog projection, doc page, demo twin, demos registry entry, docs sidebar entry, and README inventory row, then prints the curated decisions it refuses to guess (`componentEditorialEntries`, `dbName`, each new text field's localization policy and the pinned leaf count, Content model prose, demo sample content). Add `--file-only` for a file-only article component like `post-hero` or `related-posts`: source under `source/components/<Pascal>/`, an `installMode: 'file-only'` manifest whose support comes from `support-matrix.json`, a `registry:component` item, the file-only doc page, the `Components.<slug>` label in `messages/en.json`, and the Posts catalog entry when a word of the slug names an existing Posts category. It prints the category, copy, zh translation, and test-list decisions instead. Templates live in `payload-components/component-template/file-only/`. The published CLI derives its help list from the registry. |
| Site copy / messaging                        | `src/lib/site.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Landing layout / visuals                     | `src/components/site/landing/` (styles in its own `landing.css`); copy in `src/lib/site.ts` (`landing*`, `hero*`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Docs content                                 | `content/docs/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| CLI behavior                                 | `tools/payload-components/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Blog post                                    | `content/blog/<slug>.mdx`; regenerate its figures and cover with the `pnpm blog:visuals*` scripts (`tools/blog/`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Share pictures (what a link shows in a feed) | One look for every page, in `src/lib/share-card.tsx`: page blocks show their Blocks Drawer picture, everything else a title and description. The site-wide picture is `src/app/opengraph-image.tsx`; a page without its own names `siteShareImage` in `openGraph.images`. Every character must exist in the vendored fonts (`src/app/_fonts/README.md`); `tests/int/share-card.int.spec.tsx` checks fonts, fit, and that no page is missed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Template concept                             | `src/lib/templates/` + `src/components/site/templates/<slug>/`, then `pnpm templates:build`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Site translations                            | `messages/en.json` (English is canonical; see `messages/README.md`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

## The contract you must not break

Any change must keep these green:

- **`tests/e2e/frontend.e2e.spec.ts`** — H1 === `heroHeadline`; every `landingSections` heading renders as an `<h2>`; on the landing the first `<code>` is the picked block's command (`pricing-split` to start) and the first **Copy** button copies it; picking another block changes both commands, the install output, the admin form and the diff; the shared navigation includes `/templates`; forced-light (no `.dark`, light background); **no horizontal overflow** on `/`, `/docs`, `/docs/architecture`, `/components`, `/about`, and component pages; under reduced motion the landing steps never play themselves.
- **`tests/int/landing.int.spec.ts`** — everything the landing quotes is real: the `add`/`doctor`/`update` lines match the CLI source, file lists and fields match the manifests and configs, versions match `support-matrix.json`, and `public/block-pictures/` matches the thumbnail recipes (`pnpm thumbnails:build` writes both).
- **`tests/e2e/geo.e2e.spec.ts`** — `llms.txt` / `llms-full.txt` / `/api/search` / per-page markdown / OG images.
- **`tests/e2e/components-visual.e2e.spec.ts`** — each demo twin matches its committed Linux baseline at `/components/preview/<slug>`. Mint intentional changes using the `visual-baselines` workflow and review its PNG PR. Linux CI fails if any baseline is missing. Other platforms skip screenshot comparisons while retaining browser behavior and accessibility checks.

- **`tests/int/`** — demo-twin class-mirror fidelity; **component visual standards** (`visual-standards.int.spec.ts`: token-only colours, named radius/letter-spacing tokens, no arbitrary colour/radius/tracking/spacing/font values — add a token in `globals.css` rather than an arbitrary value); registry reproducible; install idempotent and recoverable.

Adding a consumer CLI command also means updating `usage` in `tools/payload-components/cli.ts`, the `CliCommands` type, the `allowedFlags` map, and `tests/int/payload-components-cli.int.spec.ts` — the flag guard rejects any flag a command does not list. `Current components:` is derived from registry order by `getUsage`; do not hand-maintain it. Repository-only contributor commands belong in `contributor-cli.ts`. The blog figures in `tools/blog/visual-system/catalog.ts` excerpt live CLI source by anchor, so reshaping an excerpted function means `pnpm blog:visuals:figures`.

If you add a `landingSections` key, render its `<h2>` in the same change. Most copy strings that tests rely on live in `src/lib/site.ts`; `componentEntries` is defined in `src/lib/component-catalog.ts` and re-exported for compatibility. Don't rename or retext them casually.

## Architecture Boundary

- Keep the public site in `src/app`, `src/components`, `src/lib`, and `content/docs`.
- Keep installable Payload target code in `payload-components/source`.
- Keep wrapper metadata in `payload-components/manifests`, `payload-components/schema`, and `payload-components/support-matrix.json`.
- Keep CLI behavior in `tools/payload-components` and `bin/payload-components.mjs`.
- Do not reintroduce Payload admin routes, collections, globals, database adapters, seed endpoints, waitlist APIs, preview routes, or `PAYLOAD_SECRET` requirements for the docs site.

## Registry Contract

- `payload-components/registry.json` is the source shadcn registry.
- Generated registry output belongs in ignored `public/r`.
- Registry file entries may read from `payload-components/source`, but their `target` paths must install into consumer repos under `~/src/...`.
- New components must include source files, manifest metadata, docs, and installer tests together.
- Direct shadcn installs only deliver files and public shadcn dependencies. `payload-components add` owns Payload-specific wiring, post-install scripts, and install state.

## shadcn registry directory listing

The registry is listed under `@payload-components` in the official shadcn directory. That upstream
entry is a verbatim copy, not a feed: changing the homepage, description, or logomark means a PR to
`shadcn-ui/ui`. The entry, its known logo drift, and the pre-PR URL checks are in
`payload-components/README.md` → "shadcn directory listing".

## Variants and Shared Code

This is the canonical model for every component family. `content/docs/architecture.mdx` carries the narrative version.

- A structural variant is its own registry item and manifest — `hero-basic`, `hero-video`, `hero-dramatic`. Never an interactive variant prompt. Suffix every variant; do not ship a bare family name. Selection happens in the catalog, not the CLI.
- Content-level variation (optional or extra editor fields) belongs in the Payload block config, not a new component.
- Share code across a family with a real source file every variant ships: add it under `payload-components/source/blocks/shared`, list it in the variant's registry item `files[]` (with a `~/src/...` target) and the manifest `files[]`, and compose it in the config — e.g. `payload-components/source/blocks/shared/heroFields.ts` → `~/src/blocks/shared/heroFields.ts`, used as `fields: [...heroFields, /* variant-specific */]`.
- Do NOT use `registryDependencies` for internal shared modules. That path resolves only public shadcn UI components (it checks `components/ui/<name>.tsx` and runs `shadcn add <name>`); an internal name will 404.
- Blocks must work whichever library a project's shadcn setup uses: Radix, Base UI (the default for new projects) or React Aria. Only `badge`, `button`, `card`, `input` and `textarea` are close enough to share. Do not use shadcn's `accordion`, `asChild`, or `disabled` on its controls (wrap them in `<fieldset disabled>`); expandable rows come from `payload-components/source/blocks/shared/Accordion.tsx`, which is built on `<details>`. `public-registry.int.spec.ts` enforces this, and the bare smoke type-checks blocks in a Base UI project.
- When a component's installed file set changes, sync the hand-maintained landing ledgers in `src/lib/site.ts` (`terminalDemoLines`, `wiringLedger`; the landing's own example reads the manifests) and the component's `content/docs/components/<name>.mdx` page.

## Component doc page format

Every component doc page (`content/docs/components/<slug>.mdx`) follows one fixed shape — a shadcn-style
component page. Match it exactly when adding or editing a component; do not invent per-component layouts.

- **Header is automatic.** `src/app/[locale]/docs/[[...slug]]/page.tsx` detects `/docs/components/*` and renders
  `ComponentDocHeader` — title + one-sentence description + a quiet meta line (`v{version} · Page block ·
{target}`, from `componentEntries`) on the left; Copy Page + prev/next arrows (catalog order) on the right.
  Component pages keep the Fumadocs right-rail table of contents (they are not `full`), so every `##`/`###`
  heading in the MDX is a jump target. The component **must** be in `componentEntries`
  (`src/lib/component-catalog.ts`). Do **not** add an `<h1>` or repeat the description in the MDX body —
  frontmatter drives both.
- **Frontmatter:** `title` (must equal the component's `componentEntries` title — the e2e component-page loop asserts
  `H1 === component.title`), `description`, `icon` (any Lucide name).
- **The rich sections are data-driven from the manifest/registry** (via `src/lib/component-manifest.ts`),
  so the MDX stays thin and the sections can't drift from what installs. Body order, nothing above
  the preview:
  1. `<ComponentPreview slug="<slug>" />` — the live demo twin (from
     `src/components/site/demos/registry.ts`) in the responsive frame, with a **code peek** beneath it:
     the first lines of `config.ts` fade out under a "View code" button that expands every installed
     source file (`config.ts`, `Component.tsx`, shared `*Fields.ts`, read at build via
     `getComponentSources` in `src/lib/component-source.ts`). A new component **must** register a demo
     twin, or the preview is empty.
  2. `## Installation` — `<ComponentInstall slug="<slug>" command="npx payload-components add <slug>"
manual="pnpm dlx shadcn@latest add …/r/<slug>.json" />`: the package-manager switcher (npm is the
     default and what the primary copy button copies) plus the manual registry command. Both commands
     stay literal props so the markdown surfaces keep them.
  3. `## Usage` — `<ComponentUsage slug="<slug>" />`: what the editor sees — a static mock of the admin
     block form built from the manifest's `sampleContent` — and the add → fill → publish line, or the
     template-composition note for a file-only component (those also carry a minimal React usage
     example in the MDX).
  4. `## Examples` — **optional.** One `###` heading per content state registered for the slug in
     `src/components/site/demos/states.ts`, a one-sentence summary, then
     `<ComponentExample slug="<slug>" state="<id>" />` (a toolbar-less live preview of that state at
     `/components/preview/<slug>/<state>` plus a peek of the block data an editor would enter). Headings
     and summaries live in the MDX so the table of contents and `/llms*` see them. Omit the section
     when the slug has no states.
  5. `## Content model` — `<TypeTable>` of the block fields (+ a second table for array-item fields).
     The one hand-authored section; note which fields come from the shared family base vs the variant.
  6. `## What it installs` — `<ComponentWiring slug="<slug>" />`: the Payload composition tree, the
     installed file tree, and a factual ledger of the edits the install makes (register the block, map
     the renderer, regenerate types + import map) + shared-base note + idempotency note, all from the
     manifest. State facts — **not** a shadcn comparison; that pitch belongs on the landing, not the
     reference. Do **not** hand-write the file tree or fragment list.
  7. `## Requirements` — `<ComponentRequirements slug="<slug>" />`: target, Payload/Next majors, shadcn deps.
  8. `## In this family` — `<ComponentFamily slug="<slug>" />`: sibling variants with live thumbnails.
     Include this section **only when the family has 2+ variants** (it renders nothing for a lone
     variant — omit the heading too, e.g. `embed-basic` and `collection-query` have none).
- **Keep the install command and Content-model prose in MDX**, never in page chrome — the `/llms*`
  and per-page markdown surfaces serialize MDX (JSX tags with their props verbatim), and
  `tests/e2e/geo.e2e.spec.ts` pins exact install-command substrings. Data-driven sections must
  scroll/stack inside their cards (no page overflow; ledgers stack under `md`).
- **Rewriting the corpus:** the section order is enforced by shape, not by a generator — when the
  shape changes, rewrite every `content/docs/components/*.mdx`, both
  `payload-components/component-template/**/doc-page.mdx` scaffolds, and the pins in
  `tests/int/fumadocs-site.int.spec.ts` / `tests/int/payload-components-new-command.int.spec.ts` in
  the same change.

## Editorial docs pages

Long-form essays opt into an editorial layout from frontmatter. `/docs/design`, the design
philosophy and decision ledger, is the reference:

```yaml
full: true
editorial:
  eyebrow: Principles and decisions
  accent: philosophy # the one title word set in the serif accent
```

The docs page renders `EditorialDocHeader` and marks the article `data-editorial`. The scoped
rules in `src/app/[locale]/docs/docs.css` (after its `fumadocs.css` import) number each `##` and
set a `*single word*` in each heading in the serif accent. The essay's pieces live in `src/components/site/design/` and wrap
authored MDX, so headings stay real markdown for the TOC, search, and `/llms*`. Every
`DesignDecision` `receipt` must be a real file and every glyph must exist in `DesignGlyphs.tsx`
(`tests/int/fumadocs-site.int.spec.ts` checks both). When a change makes or reverses a decision
the page records, update its entry in the same change.

## Payload Target Safety

Payload code in this repo is target code for consumer projects. When editing it:

- Use TypeScript and real Payload types.
- Keep block configs explicit: `slug`, `interfaceName`, `labels.singular`, and `labels.plural`.
- Set `admin.group` to the family's `FAMILIES` label (the Blocks Drawer heading; `tests/int/blocks-drawer-group.int.spec.ts`) and `admin.images.thumbnail` to the block's generated `thumbnail.ts` export (its drawer picture). `admin.images` needs Payload 3.79, the Payload 3 floor in `support-matrix.json`. Never hand-edit `thumbnail.ts`: change the block's recipe in `tools/payload-components/block-thumbnail-recipes.ts` when its layout changes (same PR as the twin) and run `pnpm thumbnails:build`; `tests/int/blocks-drawer-thumbnails.int.spec.ts` is the drift gate (`payload-components/README.md` → "Admin Blocks Drawer").
- Preserve optional wrapper props such as `id`, `className`, and `disableInnerContainer` on frontend blocks.
- If adding Local API examples that pass `user`, set `overrideAccess: false`.
- If adding hooks with nested Payload operations, pass `req` to nested operations.
- Use context flags for hook-driven updates that could otherwise trigger loops.
- When inspecting or transforming Payload fields, use Payload's exported field type guards instead of unsafe casts.

## Validation

Run the smallest useful check while iterating, then run the release gate before shipping:

```bash
pnpm lint
pnpm format:check
pnpm i18n:check
pnpm source:build
pnpm exec tsc --noEmit
pnpm templates:build   # only after editing src/lib/templates
pnpm test:registry
pnpm run test:int
pnpm run test:e2e
pnpm build
```

`pnpm test:release` runs the full local gate. `pnpm test:fresh` is the external Payload smoke test for consumer-affecting PRs, production pushes and nightly confidence (one bare job, four website shards; site-only PRs skip consumer jobs); it runs two scenarios and `--scenario bare|website|all` selects between them. The **bare** scenario compiles the starter base inside a real Payload app — this repo excludes `payload-components/source` from tsc and has no `payload` dependency — so run it after touching `source/base` or the fragment patcher. It caught three shipped bugs the moment it first ran.

**Shipped target code must be compile-checked, not just reviewed.** v1.3.0 shipped a starter base that could not compile: `source/` is excluded from tsc, so no gate ever looked at the bytes being installed. `tests/int/payload-components-source-compiles.int.spec.ts` closes the fast half of that — it walks `source/base` (enumerated, so new files are covered on sight), parses every file, applies real manifest fragments to the shipped `RenderBlocks.tsx` and `Pages/index.ts` and re-parses the result, and typechecks the renderer with a populated block map. It runs in the normal gate and reproduces two of those three bugs in milliseconds. When you add target code that a real project would compile, extend it rather than relying on review or on the network-and-database smoke alone.

**Gotchas:**

- Fresh worktree/clone: run `pnpm install` then **`pnpm source:build`** before `dev`/`tsc` (Fumadocs compiles `content/docs` → `.source/`; otherwise types fail on missing `.source/`).
- e2e uses `E2E_PORT` (default `3100`) to avoid common local `3000` contention.
- CLI code starts programs with `runCommand` (`tools/payload-components/utils.ts`), never `node:child_process`: on Windows `npx` and `pnpm` are `.cmd` files that Node's `spawn` cannot run. Don't hand shadcn an absolute file path either; it reads `C:\…` as a URL. The `windows-install` CI job runs a real `add` there.
- pnpm is pinned by `packageManager` (`pnpm@10.24.0`), the same version every workflow's `pnpm/action-setup` installs. Bump both together, because the action fails on a mismatch. Don't drop the pin: without it Dependabot runs its image default, pnpm 11, which ignores the `pnpm` field (`overrides`, `onlyBuiltDependencies`) and rejects `engines.pnpm`, so every npm update job fails.
- The site is **forced light** — the Fumadocs docs and blog layouts pass `theme={{ enabled: false }}`; there is no dark mode. The terminal/maintainer cards are intentionally dark surfaces via `--terminal-*` / `bg-foreground` tokens, not `dark:` variants.
- Fonts (Geist Sans/Mono + Instrument Serif accent for the blocks; Archivo + Azeret Mono for the Datasheet site chrome) load via `next/font` with their CSS variables on `<html>`. Keep them on `<html>` or the Tailwind v4 `@theme` font tokens silently break. The landing's Host Grotesk is the exception: only that route uses it, so `page.tsx` loads it onto the `.lp` wrapper and no `@theme` token reads it.
- **Brand layer vs preview scope** (`DESIGN.md`, globals.css section 4): `[data-brand='datasheet']` remaps fonts and the `--brand` ramp for site chrome; `.preview-scope` restores them around every demo twin. A new surface that renders a twin must sit in `.preview-scope` (or `DemoFitFrame` / `DemoScaleFrame` / `PreviewSurface`), never inside a template shell — `tests/int/brand-layer.int.spec.ts` enforces both.
- The site sends an enforced Content-Security-Policy from `next.config.mjs`. The browser blocks a new third-party script, frame, image, or analytics endpoint until its origin is added there and to the pinned directives in `tests/int/fumadocs-site.int.spec.ts`. `tests/e2e/content-security-policy.e2e.spec.ts` fails on any violation.

## Branch & release flow

- **`main`** is the only long-lived branch: production, protected, and gated by the required `pr-gate` check. Branch from `origin/main` → open a PR into `main` → it is squash-merged once `pr-gate` passes and a maintainer approves. Direct pushes to `main` are blocked. There is no `dev` branch: the `dev → main` promote flow was retired in September 2026, so older notes about promoting from `dev` are out of date.
- **Put closing keywords in the PR that resolves the issue** (`Closes #123` in its description). Every PR merges straight into the default branch, so GitHub closes the issue on merge.
- **Releases:** bump `package.json` above the version `npm view payload-components version` reports, in a PR into `main`. Once it merges, build the CLI at the merged commit and attach `public/sites/*.zip` to a draft GitHub release tagged exactly `v<version>` on that commit. Publish the draft after verifying its files. Package Publish checks the tag, release, packed CLI and hosted template downloads before publishing to npm. The full checklist is in `content/docs/operations.mdx`.

## Deeper docs

- `README.md` — quickstart, CLI usage, and the component inventory (also the npm package page).
- `CONTRIBUTING.md` — local setup, focused checks, visual baselines, PR checklist.
- `payload-components/README.md` — the registry/manifest contract, verification layers, and the shadcn directory listing.
- `payload-components/component-template/README.md` — the add-a-component workflow and accessibility bar.
- `payload-components/PROVENANCE.md` — upstream layout provenance and the tailark/blocks drift ledger.
- `messages/README.md` — site translation and publication policy.
- `DESIGN.md` — design-system tokens and visual rules; `src/app/globals.css` is canonical for values.
- `ROADMAP.md` — current priorities and what is not planned.
- `content/docs/{architecture,installation,registry,cli,operations}.mdx` — the user-facing system docs and the release runbook.
- `rfcs/` and `docs/` — design proposals and dated maintainer records; read them for history, not for current rules.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
