<a id="readme-top"></a>

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stars][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![MIT License][license-shield]][license-url]
[![npm][npm-shield]][npm-url]

<div align="center">
  <h1>Payload Components</h1>
  <p><strong>Payload CMS blocks, wired - not pasted.</strong></p>
  <p>
    Payload Components is an MIT, community-first registry and CLI for
    installing typed Payload CMS blocks into Payload v3 + Next.js projects,
    with experimental Payload v4 support. It copies the files, wires Payload
    config, regenerates generated artifacts, and leaves the whole install as a
    reviewable git diff.
  </p>
  <p>
    <a href="https://www.payload-components.xyz/docs"><strong>Explore the docs</strong></a>
    &middot;
    <a href="https://www.payload-components.xyz/components">Browse the catalog</a>
    &middot;
    <a href="./CONTRIBUTING.md">Contribute</a>
    &middot;
    <a href="https://github.com/Ducksss/payload-components/issues/new?template=bug_report.yml">Report a bug</a>
    &middot;
    <a href="https://github.com/Ducksss/payload-components/issues/new?template=component_proposal.yml">Request a component</a>
    &middot;
    <a href="https://github.com/Ducksss/payload-components/issues/new?template=show-and-tell.yml">Share your install</a>
  </p>
  <p>
    <a href="https://www.payload-components.xyz">
      <img
        src="https://www.payload-components.xyz/opengraph-image"
        alt="Payload Components: Payload CMS blocks, ready to use"
        width="960"
      />
    </a>
  </p>
</div>

<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#why-it-exists">Why It Exists</a></li>
        <li><a href="#what-makes-this-different">What Makes This Different</a></li>
        <li><a href="#built-with">Built With</a></li>
        <li><a href="#what-lives-here">What Lives Here</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#create-a-site-from-a-template">Create A Site From A Template</a></li>
        <li><a href="#use-a-component">Use A Component</a></li>
        <li><a href="#run-this-repo-locally">Run This Repo Locally</a></li>
      </ul>
    </li>
    <li>
      <a href="#usage">Usage</a>
      <ul>
        <li><a href="#install-several-blocks-or-a-template">Install Several Blocks Or A Template</a></li>
        <li><a href="#localize-a-project">Localize A Project</a></li>
        <li><a href="#maintain-an-install">Maintain An Install</a></li>
        <li><a href="#start-from-a-bare-payload-app">Start From A Bare Payload App</a></li>
        <li><a href="#seed-demo-content">Seed Demo Content</a></li>
        <li><a href="#use-it-from-a-coding-agent">Use It From A Coding Agent</a></li>
        <li><a href="#how-an-install-works">How An Install Works</a></li>
      </ul>
    </li>
    <li><a href="#all-components">All Components</a></li>
    <li><a href="#package-releases">Package Releases</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#community-examples">Community Examples</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#join-the-community">Join The Community</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

## About The Project

Payload Components can [create a new Payload site](#create-a-site-from-a-template)
from a five-page template or [install blocks](#use-a-component) in an existing
Next.js project.

| Payload | Next.js         | Support                                      |
| ------- | --------------- | -------------------------------------------- |
| v3      | 15 or 16        | Fully supported                              |
| v4      | 16.4.5 or newer | Experimental; needs Node.js 24.22.3 or newer |

Payload v4 support tracks Payload's prereleases. The CLI refuses a Payload v4
project on Next.js 15, and `doctor` warns below the Next.js and Node.js minimums.

A plain `shadcn add` copies files. `payload-components add` goes further:

- copies component source through the shadcn-compatible registry;
- registers the block in the Pages layout or the Posts rich text editor;
- maps the frontend renderer;
- regenerates Payload types and the admin import map;
- records install state so reruns converge instead of duplicating wiring.

This repository has two jobs:

- the Fumadocs-powered Next.js site for the landing page, docs, blog, component
  catalog, template showcases, search, Open Graph images, and AI-readable text
  surfaces;
- the `payload-components` registry and CLI that generate independent Payload
  sites and install blocks into existing projects.

The docs site runs without Payload, a database, or `PAYLOAD_SECRET`.

### Try the editor

[Explore the live sandbox](https://sandbox.payload-components.xyz/) or
[open Payload CMS](https://sandbox.payload-components.xyz/admin). Every visitor
gets a private 30-minute copy. Try publishing a page or a post without signing up.

To run locally, use `pnpm install` and `pnpm sandbox` from the repository root. Visit
[localhost:3200](http://localhost:3200) and choose **Open CMS** for the Payload
dashboard or **Edit in Payload** for the current page.
The [standalone sandbox](examples/sandbox/README.md) installs blocks from
this checkout and has its own dependencies, database, and deployment.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Why It Exists

[Payload blocks][payload-blocks-guide-url] are not live when their files land.
They have to be registered, rendered, typed, and added to the admin import map.
That wiring is repetitive, easy to drift, and usually rediscovered project by
project.

Payload Components packages the block source and the wiring contract together.
The goal is a catalog that grows from real installs and pull requests: MIT,
open source, no pricing tiers, no license keys, no gated component access.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### What Makes This Different

- MIT end to end: registry, CLI, components, and docs site.
- No license keys, gated components, or paid component tiers.
- Community-driven requests and pull requests decide what ships next.
- One command installs source files plus the Payload wiring that makes them live.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

- [Next.js][next-url]
- [React][react-url]
- [Fumadocs][fumadocs-url]
- [Payload CMS][payload-url]
- [shadcn Registry][shadcn-url]
- [TypeScript][typescript-url]
- [Tailwind CSS][tailwind-url]
- [Playwright][playwright-url]
- [Vitest][vitest-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### What Lives Here

| Path                               | Purpose                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------- |
| `src/app`                          | Next.js routes: landing, docs, catalog, blog, templates, search, and OG   |
| `src/components/site`              | Site UI, landing sections, install replay, demo twins, template showcases |
| `src/lib`                          | Site copy (`site.ts`), catalog context, template recipes, content sources |
| `content/docs`, `content/blog`     | Fumadocs MDX documentation and blog posts                                 |
| `messages`                         | Site translation catalogs; English is canonical                           |
| `payload-components/registry.json` | Source shadcn registry definition                                         |
| `payload-components/source`        | Payload target source files shipped into consumer repos                   |
| `payload-components/manifests`     | Install metadata, fragments, post-install tasks, recovery                 |
| `payload-components/templates`     | Generated install contracts for the full-site templates                   |
| `tools/payload-components`         | CLI commands and project wiring                                           |
| `tools/payload-components/sites`   | Standalone site generator and Payload starter                             |
| `bin/payload-components.mjs`       | CLI entrypoint for working in this repo                                   |
| `tests`                            | Playwright E2E and Vitest integration coverage                            |
| `rfcs`, `docs`                     | Design proposals and dated maintainer records                             |

[AGENTS.md](./AGENTS.md) has the full repository map and the contracts each area must keep.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Getting Started

### Create A Site From A Template

Choose any of the [35 templates](https://www.payload-components.xyz/templates).
Each generates a separate Next.js app with Payload v3, SQLite, an admin panel,
the template’s navigation, fonts, artwork and styles. Use Node.js 24.22.3 or
a newer 24.x and pnpm 10. Start in the directory where you keep your projects.

**Download project ZIP** on a template page, extract it and start at the `cd`
step below. The first local seed creates a private `.env`. To use the CLI instead,
check that `npx payload-components --help` lists `create-site` before running
the full sequence.

```sh
npx payload-components create-site restaurant-bistro --dry-run
npx payload-components create-site restaurant-bistro
cd restaurant-bistro
pnpm install
pnpm seed
pnpm dev
```

The published CLI downloads only your chosen template from the matching GitHub
release. It verifies the ZIP's size and SHA-256 checksum before creating the
directory. A dry run uses the local catalog and skips the download.

**`pnpm seed` publishes five sample pages** to the app’s local database.
Open [Admin](http://localhost:3000/admin)
on your machine and create the first user before sharing the server. In **Pages**,
edit a dish on the Menu page, publish, then refresh [the menu](http://localhost:3000/menu).

If your npm release lacks `create-site`, you can also use the [local checkout](#run-this-repo-locally)
with dependencies installed. From its root, run
`pnpm payload-components create-site restaurant-bistro ../restaurant-bistro`
and continue from `cd ../restaurant-bistro`.

Read the [site setup guide](content/docs/cli.mdx#create-a-site-from-a-template)
for custom directories, editable content and form handling. If you already run
Payload, [`add-template`](#install-several-blocks-or-a-template) installs blocks
and optional drafts while keeping your own frontend.

### Use A Component

Run the CLI from the root of a supported Payload v3.79+ (or experimental v4) +
Next.js project:

```sh
npx payload-components add hero-basic
```

[Watch the 30-second install][install-walkthrough-url] to see the Git diff,
Payload editor and finished page for Feature Grid Basic.

Preview the same validation and install plan without changing files, installing
dependencies, running generation commands, or updating install state:

```sh
npx payload-components add hero-basic --dry-run
```

The preview lists the component files, `RenderBlocks.tsx` renderer mapping,
`Pages/index.ts` block registration, package dependencies, and post-install
commands the real install would use.

Good first installs:

| Component            | Use it for                   |
| -------------------- | ---------------------------- |
| `hero-basic`         | A headline-led page hero     |
| `feature-grid-basic` | A repeatable feature grid    |
| `feature-split`      | A two-column feature section |
| `content-columns`    | Editorial content columns    |
| `logo-cloud-grid`    | A trust-logo wall            |
| `integration-grid`   | Integration cards            |

Browse the full, current set in the [component catalog][catalog-url], or jump to
[All Components](#all-components) for every install command.

Collection Query supplies grid, list, and featured Posts layouts with category
filters and pagination. Contact Form Basic submits to an endpoint you own.
Post Hero, Author Card, Newsletter Callout, and Related Posts are file-only article
components: compose them in your post template; their installs do not edit Pages
or run Payload generators.

### Add blocks to the Post editor

In the Payload website starter, try a guide with a generated table of contents, a video,
and code samples readers can switch between and copy:

```sh
npx payload-components add table-of-contents smart-embed code-tabs --dry-run
npx payload-components add table-of-contents smart-embed code-tabs
```

Open **Posts → Content** and insert the blocks between paragraphs. The CLI registers
them in Lexical's `BlocksFeature`, adds typed JSX converters, and regenerates Payload
types and the admin import map. It leaves the Pages layout alone. The bare Pages
scaffold does not include a Posts editor. See the [editor installation guide](https://www.payload-components.xyz/docs/cli#install-post-editor-blocks)
for the complete set, optional link metadata, and poll storage.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Run This Repo Locally

Use these steps to run the docs site and registry tooling.

Prerequisites:

- Node.js `^20.19.0 || >=22.12.0`
- pnpm `^9 || ^10` (`packageManager` pins the exact version CI uses)

Install and start:

```sh
git clone https://github.com/Ducksss/payload-components.git
cd payload-components
pnpm install --frozen-lockfile --ignore-workspace
pnpm source:build
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful local routes:

| Route                         | Purpose                       |
| ----------------------------- | ----------------------------- |
| `/`                           | Product and docs homepage     |
| `/docs`                       | Fumadocs documentation        |
| `/components`                 | Component catalog             |
| `/templates`                  | Full-site template showcases  |
| `/blog`                       | Project blog                  |
| `/api/search`                 | Fumadocs search endpoint      |
| `/llms.txt`, `/llms-full.txt` | AI-readable project summaries |
| `/r/registry.json`            | Generated public registry     |

Before opening a pull request, run the checks that match your change.
[CONTRIBUTING.md](./CONTRIBUTING.md#verification) maps each kind of change to
its focused checks; `pnpm test:release` runs the full local release gate.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Usage

Run these block commands from the root of the target Payload project. The
[CLI reference][cli-reference-url] documents each command and flag.

### Install Several Blocks Or A Template

Install several blocks in one command — `add` takes any number of names, and the
catalog's composer builds the command for you as you tick components:

```sh
npx payload-components add hero-basic faq-card pricing-cards
```

To reuse a template in your existing project, install its blocks and
assemble the pages in Admin.

```sh
npx payload-components templates
npx payload-components add-template saas-launch
```

`add-template` installs each block once and prints the layout of every page.
To start with editable drafts, add `--demo`. Review the generated script and
check your development database settings before running the second command.

```sh
npx payload-components add-template saas-launch --demo
npx payload run payload-components/seed-template-saas-launch.ts
```

The script creates five unpublished Pages in layout order, using each block's
sample content and your project's styling. Rerun the same script after an
interruption to resume without replacing verified Pages.
[Read how template demos work](content/docs/cli.mdx).

To install one page with the concept’s writing, check the plan first. This example
installs seven blocks. Review the generated script and the six placeholder links,
and verify the development database before running the last command.

```sh
npx payload-components add-template restaurant-bistro --page home --dry-run
npx payload-components add-template restaurant-bistro --page home --demo --curated
npx payload run payload-components/seed-template-restaurant-bistro--page-home--curated.ts
```

Edit the headline and FAQ in Payload. Repeat the same runner to keep verified edits.
All 175 pages across 35 templates support authored copy and generic samples.

Omit `--page home` to prepare all five drafts with the template’s writing.

```sh
npx payload-components add-template restaurant-bistro --demo --curated
# After reviewing the script and checking the development database
npx payload run payload-components/seed-template-restaurant-bistro--curated.ts
```

In **Find us**, the contact form has editable fields and no submission endpoint.
Connect a same-origin action before taking bookings. Video heroes start with a
poster and accept a real video later. Review link targets and uploads before publishing.
Maintainers can run `pnpm test:curated` for the edit-and-retry check or
`pnpm test:curated:all` for the complete catalog in a fresh SQLite website.

Explore the [template gallery](https://www.payload-components.xyz/templates)
or try one of these five-page recipes in your project.

| Template             | Preview                                                                                         | Inspect the block plan                                              |
| -------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Coastal hotel        | [Visit the hotel](https://www.payload-components.xyz/templates/hotel-retreat/preview)           | `npx payload-components add-template hotel-retreat --dry-run`       |
| Architecture office  | [Browse the projects](https://www.payload-components.xyz/templates/architecture-office/preview) | `npx payload-components add-template architecture-office --dry-run` |
| Running club         | [Explore the club](https://www.payload-components.xyz/templates/running-club/preview)           | `npx payload-components add-template running-club --dry-run`        |
| Fashion label        | [View the collection](https://www.payload-components.xyz/templates/fashion-label/preview)       | `npx payload-components add-template fashion-label --dry-run`       |
| Independent magazine | [Read the magazine](https://www.payload-components.xyz/templates/editorial-magazine/preview)    | `npx payload-components add-template editorial-magazine --dry-run`  |
| Adventure travel     | [Explore the trips](https://www.payload-components.xyz/templates/outdoor-adventure/preview)     | `npx payload-components add-template outdoor-adventure --dry-run`   |
| Ceramics shop        | [Browse the ceramics](https://www.payload-components.xyz/templates/ceramics-shop/preview)       | `npx payload-components add-template ceramics-shop --dry-run`       |
| Cinema               | [See the programme](https://www.payload-components.xyz/templates/cinema-program/preview)        | `npx payload-components add-template cinema-program --dry-run`      |
| Pet care             | [Explore the services](https://www.payload-components.xyz/templates/pet-care/preview)           | `npx payload-components add-template pet-care --dry-run`            |
| Developer tools      | [Inspect a trace](https://www.payload-components.xyz/templates/developer-tools/preview)         | `npx payload-components add-template developer-tools --dry-run`     |
| Classic cars         | [Explore the garage](https://www.payload-components.xyz/templates/classic-garage/preview)       | `npx payload-components add-template classic-garage --dry-run`      |
| Flower studio        | [Browse the flowers](https://www.payload-components.xyz/templates/floral-studio/preview)        | `npx payload-components add-template floral-studio --dry-run`       |
| Type foundry         | [Try the type tester](https://www.payload-components.xyz/templates/type-foundry/preview)        | `npx payload-components add-template type-foundry --dry-run`        |
| Recipe journal       | [Cook a recipe](https://www.payload-components.xyz/templates/recipe-journal/preview)            | `npx payload-components add-template recipe-journal --dry-run`      |
| Surf school          | [Find a lesson](https://www.payload-components.xyz/templates/surf-school/preview)               | `npx payload-components add-template surf-school --dry-run`         |
| Planetarium          | [Choose a world](https://www.payload-components.xyz/templates/planetarium-show/preview)         | `npx payload-components add-template planetarium-show --dry-run`    |
| Gelato shop          | [Build a cone](https://www.payload-components.xyz/templates/gelato-shop/preview)                | `npx payload-components add-template gelato-shop --dry-run`         |
| Watch atelier        | [Pair a dial and strap](https://www.payload-components.xyz/templates/watch-atelier/preview)     | `npx payload-components add-template watch-atelier --dry-run`       |
| Dance studio         | [Find a class](https://www.payload-components.xyz/templates/dance-studio/preview)               | `npx payload-components add-template dance-studio --dry-run`        |
| Scenic railway       | [Explore the stations](https://www.payload-components.xyz/templates/rail-journey/preview)       | `npx payload-components add-template rail-journey --dry-run`        |

- [Export themes and reuse recipes](content/docs/recipes.mdx). Download CSS or a versioned JSON selection from the catalog.
- [Review a React section conversion](content/docs/convert.mdx). Generate a local block config and renderer from supported TSX props.
- [Check Tailwind v4 styles](content/docs/installation.mdx#portable-styles). Preview default tokens and scoped theme changes with `npx payload-components theme --dry-run`.

### Localize A Project

Make the project multilingual — English, Chinese, or any language tag Payload
accepts:

```sh
npx payload-components localize --locales en,zh
```

`localize` sets both halves of Payload internationalization, which have to agree
before an editor sees a locale switcher. It declares the locales in your
`buildConfig({ ... })` call (labelled in each language, `rtl` where the script
needs it), installs `src/blocks/shared/localizeFields.ts` and wraps every
installed block config's field list in it so the shared family base is covered
too, and records the choice in install state so `update` keeps the wrapper. Every
step is idempotent — re-run it after installing more blocks, and drop `--locales`
to keep the ones already declared.

`--default-locale` picks the canonical locale, `--no-fallback` lets an
untranslated locale render empty, and `--dry-run` prints the whole plan without
touching a file. A config it cannot read, a `localization` block that already
declares something else, and a locally edited block config are all reported and
skipped rather than rewritten; `--force` overrides the last two. A single block, or
every block of a template, can also be installed localized in one step with
`npx payload-components add hero-basic --localized` or
`npx payload-components add-template saas-launch --localized` — the same
field-level transform without the config half.

Turning on localization changes how Payload stores the affected fields, so
migrate existing data before adopting it on a populated collection. The
[internationalization guide][localization-guide-url] covers locale choice,
right-to-left scripts, and front-end queries.

### Maintain An Install

Recorded installs have a full lifecycle, not just a first run:

```sh
npx payload-components list              # catalog vs what this project recorded
npx payload-components diff              # version, file, and wiring drift
npx payload-components update            # re-install anything behind this CLI
npx payload-components localize          # declare locales and localize installed blocks
npx payload-components doctor            # project shape, wiring, and recorded installs
npx payload-components remove hero-basic --accept-stored-content # after migrating/removing stored blocks
```

`diff` exits non-zero when anything has drifted, so CI can gate on it. `update`
compares against the source hashes captured at the last successful install and
never overwrites a file you have edited — it skips that component and exits
non-zero until you pass `--force`. `remove` protects edited or unrecorded source
unless you pass its own `--force`, and deletes only files no other recorded
install owns, so a shared family base survives while a sibling variant is still
installed. It also requires `--accept-stored-content`, because removing code does
not migrate Page documents. Package dependencies are always left in place.
`list` and `diff` accept `--json`, and `update` and `remove` accept `--dry-run`.

`add` repairs the recorded component version; it never upgrades one. To move to a
newer version, run `payload-components update <name>`: it validates the selected
components and saves source, host files, package files, and ownership to
`.payload-components/update-backup.json` before replacing anything, and a failed
update restores that snapshot. If the process was interrupted, preserve any edits
made afterward, then run `payload-components update --recover` before retrying.
Package installation and custom generator side effects outside the saved paths
may need reconciliation. Unreadable install state fails closed; restore it from a
known-good backup instead of deleting it and losing file ownership.

`doctor` changes no files. It validates the supported project shape, resolves
which files carry the wiring, and checks required post-install scripts and any
recorded `.payload-components/state.json` installs.

### Start From A Bare Payload App

Starting from a bare `create-payload-app` project? Lay down the base an install
needs — the Pages and Media collections, the blocks renderer, and the `cn` /
`CMSLink` / `Media` / `linkGroup` primitives every block imports:

```sh
npx payload-components init --scaffold
```

The base is recorded with content-addressed ownership in install state. Matching
starter files are adopted, existing custom implementations are left unowned, and
later runs update only pristine managed files. Locally edited managed files are
kept until you explicitly pass `--force`. The result is the official starter's
shape, so the project then detects as `payload-website-starter`.

Scaffolded Pages collections restrict anonymous reads to published Pages.
Managed, unedited scaffolds from older releases pick up that fix when
`init --scaffold` runs again; unmanaged or locally edited collections are
preserved. If yours still uses `read: () => true`, apply the updated callback from
`payload-components/source/base/collections/Pages/index.ts` to protect drafts.

### Seed Demo Content

Demo scripts are opt-in. `add <component> --demo` writes one after the install
succeeds, and `seed <component>` writes the same script for a component that is
already installed. Run the generated TypeScript through your project's Payload
CLI; the CLI prints the exact command for your package manager:

```sh
npx payload-components add hero-basic --demo
pnpm exec payload run payload-components/seed-hero-basic.ts
```

Neither command opens a database. `seed` rejects partial installs and verifies
the recorded install, dependencies, files, and Payload wiring before it writes
the reviewable script plus a private ownership record under
`.payload-components/demo-state/`. The script requires Pages drafts and creates a
**draft** Page at `/payload-components-demo-hero-basic`; it never publishes the
demo. Reruns update only the exact Page and Media IDs recorded locally, an
interrupted run adopts only the document carrying its private operation token,
and placeholder media is never deleted. The script deliberately uses
`overrideAccess: true`, with `overrideLock: false` for updates, so review it in
git and run it only against the intended database. [Seed Payload CMS
safely][seed-guide-url] covers the full ownership model.

### Use It From A Coding Agent

`payload-components mcp` runs a Model Context Protocol server over stdio so an
agent can browse the registry, read a component's install contract, and preview
what an install would change:

```jsonc
// .mcp.json / your client's MCP config
{
  "mcpServers": {
    "payload-components": {
      "command": "npx",
      "args": ["-y", "payload-components", "mcp"],
    },
  },
}
```

Every tool is read-only by design. The server answers _which block and what will
it change_; installing stays an explicit `payload-components add` run in your
shell, where the diff is visible and approvable.

### How An Install Works

The installer runs five idempotent stages:

1. Build or resolve the public registry item.
2. Add component files through the shadcn registry.
3. Install required dependencies.
4. Apply Payload fragments for collection registration and renderer mapping.
5. Run post-install scripts for generated types and the admin import map.

Install state is written to `.payload-components/state.json` inside the
consumer project, so partial installs are visible and retries can converge. A
successful install also records normalized hashes for its owned source files;
`diff`, `update`, and `remove` use that install-time baseline to distinguish an
upstream release from a consumer edit.

#### Recovering An Interrupted Install

If a stage fails, the component is recorded as `partial` and `payload-components add`
prints the failed stage, the last error, and the safest retry command. Fix the
reported cause, then rerun the same command from the project root:

```sh
npx payload-components add hero-basic
npx payload-components doctor
```

Review the git diff before editing anything by hand. The CLI distinguishes two
kinds of files: _owned component files_ (listed from the manifest, such as the
files under `src/blocks/HeroBasic/`) are safe to re-create by retrying, while
_patched host files_ are project files the installer edited and may hold your own
work — normally `src/blocks/RenderBlocks.tsx`, `src/collections/Pages/index.ts`,
`package.json`, and the package manager lockfile.

Prefer forward fixes over deletion. Do not delete patched host files to recover.
Use `payload-components doctor` to see the failed stage, missing files, missing
Payload fragments, and the owned/patched file breakdown before and after retrying.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## All Components

Every installable registry item, in catalog order. The CLI derives its
`Current components` help output directly from `payload-components/registry.json`;
this table is verified against the same source by a focused test.

<!-- COMPONENT-INVENTORY:START -->

| Component                 | Install command                                      |
| ------------------------- | ---------------------------------------------------- |
| `hero-basic`              | `npx payload-components add hero-basic`              |
| `hero-split`              | `npx payload-components add hero-split`              |
| `hero-video`              | `npx payload-components add hero-video`              |
| `hero-product-tilt`       | `npx payload-components add hero-product-tilt`       |
| `hero-aurora`             | `npx payload-components add hero-aurora`             |
| `hero-kinetic`            | `npx payload-components add hero-kinetic`            |
| `feature-grid-basic`      | `npx payload-components add feature-grid-basic`      |
| `feature-split`           | `npx payload-components add feature-split`           |
| `feature-bento`           | `npx payload-components add feature-bento`           |
| `feature-steps`           | `npx payload-components add feature-steps`           |
| `feature-accordion`       | `npx payload-components add feature-accordion`       |
| `feature-cards-media`     | `npx payload-components add feature-cards-media`     |
| `feature-icon-grid`       | `npx payload-components add feature-icon-grid`       |
| `embed-basic`             | `npx payload-components add embed-basic`             |
| `logo-cloud-grid`         | `npx payload-components add logo-cloud-grid`         |
| `logo-cloud-hover`        | `npx payload-components add logo-cloud-hover`        |
| `logo-cloud-marquee`      | `npx payload-components add logo-cloud-marquee`      |
| `logo-cloud-inline`       | `npx payload-components add logo-cloud-inline`       |
| `logo-cloud-inline-wrap`  | `npx payload-components add logo-cloud-inline-wrap`  |
| `content-columns`         | `npx payload-components add content-columns`         |
| `content-image-lead`      | `npx payload-components add content-image-lead`      |
| `content-feature-media`   | `npx payload-components add content-feature-media`   |
| `content-feature-split`   | `npx payload-components add content-feature-split`   |
| `content-showcase`        | `npx payload-components add content-showcase`        |
| `content-quote`           | `npx payload-components add content-quote`           |
| `content-community`       | `npx payload-components add content-community`       |
| `integration-grid`        | `npx payload-components add integration-grid`        |
| `integration-cluster`     | `npx payload-components add integration-cluster`     |
| `integration-split`       | `npx payload-components add integration-split`       |
| `integration-connect`     | `npx payload-components add integration-connect`     |
| `integration-orbit`       | `npx payload-components add integration-orbit`       |
| `integration-list`        | `npx payload-components add integration-list`        |
| `integration-marquee`     | `npx payload-components add integration-marquee`     |
| `integration-testimonial` | `npx payload-components add integration-testimonial` |
| `content-split-rows`      | `npx payload-components add content-split-rows`      |
| `content-rows`            | `npx payload-components add content-rows`            |
| `content-image-frame`     | `npx payload-components add content-image-frame`     |
| `content-stats`           | `npx payload-components add content-stats`           |
| `content-list`            | `npx payload-components add content-list`            |
| `content-list-columns`    | `npx payload-components add content-list-columns`    |
| `content-list-icons`      | `npx payload-components add content-list-icons`      |
| `call-to-action-centered` | `npx payload-components add call-to-action-centered` |
| `call-to-action-boxed`    | `npx payload-components add call-to-action-boxed`    |
| `call-to-action-split`    | `npx payload-components add call-to-action-split`    |
| `call-to-action-signup`   | `npx payload-components add call-to-action-signup`   |
| `contact-routing-form`    | `npx payload-components add contact-routing-form`    |
| `contact-channels`        | `npx payload-components add contact-channels`        |
| `team-roster`             | `npx payload-components add team-roster`             |
| `team-grid`               | `npx payload-components add team-grid`               |
| `team-bios`               | `npx payload-components add team-bios`               |
| `faq-accordion`           | `npx payload-components add faq-accordion`           |
| `faq-split`               | `npx payload-components add faq-split`               |
| `faq-card`                | `npx payload-components add faq-card`                |
| `faq-icons`               | `npx payload-components add faq-icons`               |
| `faq-grouped`             | `npx payload-components add faq-grouped`             |
| `faq-grid`                | `npx payload-components add faq-grid`                |
| `comparator-table`        | `npx payload-components add comparator-table`        |
| `comparator-grid`         | `npx payload-components add comparator-grid`         |
| `comparator-stack`        | `npx payload-components add comparator-stack`        |
| `testimonials-quote`      | `npx payload-components add testimonials-quote`      |
| `testimonials-spotlight`  | `npx payload-components add testimonials-spotlight`  |
| `testimonials-grid`       | `npx payload-components add testimonials-grid`       |
| `testimonials-rating`     | `npx payload-components add testimonials-rating`     |
| `testimonials-bento`      | `npx payload-components add testimonials-bento`      |
| `testimonials-wall`       | `npx payload-components add testimonials-wall`       |
| `stats-proof`             | `npx payload-components add stats-proof`             |
| `stats-grid`              | `npx payload-components add stats-grid`              |
| `stats-card`              | `npx payload-components add stats-card`              |
| `stats-inline`            | `npx payload-components add stats-inline`            |
| `pricing-cards`           | `npx payload-components add pricing-cards`           |
| `pricing-cards-muted`     | `npx payload-components add pricing-cards-muted`     |
| `pricing-cards-cta`       | `npx payload-components add pricing-cards-cta`       |
| `pricing-split`           | `npx payload-components add pricing-split`           |
| `pricing-enterprise`      | `npx payload-components add pricing-enterprise`      |
| `collection-query`        | `npx payload-components add collection-query`        |
| `footer-columns`          | `npx payload-components add footer-columns`          |
| `footer-simple`           | `npx payload-components add footer-simple`           |
| `footer-centered`         | `npx payload-components add footer-centered`         |
| `contact-form-basic`      | `npx payload-components add contact-form-basic`      |
| `post-hero`               | `npx payload-components add post-hero`               |
| `author-card`             | `npx payload-components add author-card`             |
| `newsletter-callout`      | `npx payload-components add newsletter-callout`      |
| `related-posts`           | `npx payload-components add related-posts`           |
| `smart-embed`             | `npx payload-components add smart-embed`             |
| `link-preview`            | `npx payload-components add link-preview`            |
| `image-gallery`           | `npx payload-components add image-gallery`           |
| `table-of-contents`       | `npx payload-components add table-of-contents`       |
| `file-download`           | `npx payload-components add file-download`           |
| `before-after`            | `npx payload-components add before-after`            |
| `code-tabs`               | `npx payload-components add code-tabs`               |
| `steps`                   | `npx payload-components add steps`                   |
| `toggle`                  | `npx payload-components add toggle`                  |
| `audio-player`            | `npx payload-components add audio-player`            |
| `footnotes`               | `npx payload-components add footnotes`               |
| `article-series`          | `npx payload-components add article-series`          |
| `data-table`              | `npx payload-components add data-table`              |
| `charts`                  | `npx payload-components add charts`                  |
| `poll`                    | `npx payload-components add poll`                    |
| `math`                    | `npx payload-components add math`                    |

<!-- COMPONENT-INVENTORY:END -->

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Package Releases

Public installs use the npm package:

```sh
npx payload-components add hero-basic
```

GitHub releases publish `payload-components` to npm and mirror
`@ducksss/payload-components` to GitHub Packages. Prerelease versions publish
under the `next` dist tag; stable versions publish under `latest`.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Roadmap

Payload Components stays open-source and community-first. The roadmap is about
improving the install contract, expanding useful blocks, and making real
contribution paths obvious.

Read [ROADMAP.md][roadmap-url] for the current direction, or use
[open issues][issues-url] for active work and component requests.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Community Examples

Used a block in a project? [Share your install][community-url] and tell us
what worked or needed a manual edit. This opens a public GitHub issue. You
can leave out the site URL and keep client details private.

To suggest a listing, include your public site URL and check the permission
box in the form. We'll review the link and credit your GitHub handle.
You can also [open a pull request][pull-requests-url] into `main` with one row.
Only submit a site you have permission to list.

<!-- COMMUNITY-EXAMPLES:START -->

| Site | Author | Tags | Source |
| ---- | ------ | ---- | ------ |

<!-- COMMUNITY-EXAMPLES:END -->

For a pull request, use this row as a starting point.

```md
| [example.com](https://example.com) | [@you](https://github.com/you) | agency, marketing | [↗](https://github.com/you/example) |
```

Row guidelines:

- Site: a public, working URL, linked from the bare domain.
- Author: your GitHub handle, linked to your profile.
- Tags: a few words on what the site is, or the component families it leans on.
- Source: `[↗](repository-url)` when the code is public, `-` when it is not.

There is no minimum size and one installed block counts. Real installs are the
clearest signal about what to build next, so say in the pull request which
components you used and what you had to change.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Contributing

Contributions are welcome. The useful shape is a complete change: source,
manifest, docs, demo twin, and installer coverage together when adding or
changing a component.

Looking for a first issue? Both searches list currently open work, so they stay
accurate as issues land:

- [Good first issues][good-first-issue-url] - small, self-contained tasks that do
  not assume prior context on the registry or CLI.
- [Help wanted][help-wanted-url] - open work of any size where a contributor
  would be welcome.

Community docs:

- [CONTRIBUTING.md][contributing-url] - setup, branches, tests, and PR shape.
- [CODE_OF_CONDUCT.md][code-of-conduct-url] - how we keep discussion useful.
- [SECURITY.md][security-url] - how to report vulnerabilities privately.
- [ROADMAP.md][roadmap-url] - what is planned, and what is not.

Basic flow:

1. Fork the project.
2. Create a feature branch from `main`.
3. Make the change with focused tests.
4. Run the relevant checks and note them in the pull request.
5. Open a pull request into `main`.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## License

Distributed under the MIT License. See [LICENSE](./LICENSE) for more
information.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Join The Community

- Maintainer: [Ducksss](https://github.com/Ducksss)
- Website: [payload-components.xyz][site-url]
- Issues: [github.com/Ducksss/payload-components/issues][issues-url]
- Security: [GitHub Security Advisories][security-advisories-url]
- Project Link: [github.com/Ducksss/payload-components][repo-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Acknowledgments

- [Best-README-Template][best-readme-template-url] for the README structure.
- [Payload CMS][payload-url] for the target CMS ecosystem.
- [shadcn][shadcn-url] for the registry model Payload Components builds on.
- [tailark/blocks][tailark-url] (MIT) for marketing block layouts adapted into several component families.
- [Fumadocs][fumadocs-url] for the documentation site foundation.
- Everyone opening issues, testing installs, and contributing blocks in public.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

[best-readme-template-url]: https://github.com/othneildrew/Best-README-Template
[catalog-url]: https://www.payload-components.xyz/components
[cli-reference-url]: https://www.payload-components.xyz/docs/cli
[code-of-conduct-url]: ./CODE_OF_CONDUCT.md
[community-url]: https://github.com/Ducksss/payload-components/issues/new?template=show-and-tell.yml
[contributing-url]: ./CONTRIBUTING.md
[contributors-shield]: https://img.shields.io/github/contributors/Ducksss/payload-components.svg?style=for-the-badge
[contributors-url]: https://github.com/Ducksss/payload-components/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/Ducksss/payload-components.svg?style=for-the-badge
[forks-url]: https://github.com/Ducksss/payload-components/network/members
[fumadocs-url]: https://fumadocs.dev
[good-first-issue-url]: https://github.com/Ducksss/payload-components/issues?q=is%3Aissue%20state%3Aopen%20label%3A%22good%20first%20issue%22
[help-wanted-url]: https://github.com/Ducksss/payload-components/issues?q=is%3Aissue%20state%3Aopen%20label%3A%22help%20wanted%22
[install-walkthrough-url]: https://www.payload-components.xyz/docs/install-walkthrough
[issues-shield]: https://img.shields.io/github/issues/Ducksss/payload-components.svg?style=for-the-badge
[issues-url]: https://github.com/Ducksss/payload-components/issues
[license-shield]: https://img.shields.io/github/license/Ducksss/payload-components.svg?style=for-the-badge
[license-url]: https://github.com/Ducksss/payload-components/blob/main/LICENSE
[localization-guide-url]: https://www.payload-components.xyz/docs/localization
[next-url]: https://nextjs.org
[npm-shield]: https://img.shields.io/npm/v/payload-components.svg?style=for-the-badge
[npm-url]: https://www.npmjs.com/package/payload-components
[payload-blocks-guide-url]: https://www.payload-components.xyz/docs/payload-blocks
[payload-url]: https://payloadcms.com
[playwright-url]: https://playwright.dev
[pull-requests-url]: https://github.com/Ducksss/payload-components/pulls
[react-url]: https://react.dev
[repo-url]: https://github.com/Ducksss/payload-components
[roadmap-url]: ./ROADMAP.md
[security-advisories-url]: https://github.com/Ducksss/payload-components/security/advisories
[security-url]: ./SECURITY.md
[seed-guide-url]: https://www.payload-components.xyz/docs/payload-cms-seed
[shadcn-url]: https://ui.shadcn.com/docs/registry
[site-url]: https://www.payload-components.xyz
[stars-shield]: https://img.shields.io/github/stars/Ducksss/payload-components.svg?style=for-the-badge
[stars-url]: https://github.com/Ducksss/payload-components/stargazers
[tailark-url]: https://github.com/tailark/blocks
[tailwind-url]: https://tailwindcss.com
[typescript-url]: https://www.typescriptlang.org
[vitest-url]: https://vitest.dev
