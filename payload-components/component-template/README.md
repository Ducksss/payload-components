# Component Template

`pnpm payload-components new <slug>` scaffolds a new in-repo component from these files. They are the internal source of truth for naming, file layout, and the minimal block/component shape that future components should follow. This is repository-only contributor tooling: it is not part of the npm package.

## Naming Map

- Install slug: `example-basic`
- Block folder and config export: `ExampleBasic`
- Payload block slug: `exampleBasic`
- Interface and component export: `ExampleBasicBlock`

## Expected Files

- `manifest.json` → `payload-components/manifests/<slug>.json`
- `config.ts` → `payload-components/source/blocks/<Component>/config.ts`
- `thumbnail.ts` → `payload-components/source/blocks/<Component>/thumbnail.ts` (generated: `new`
  renders it from a layout recipe; see the authoring rule below)
- `Component.tsx` → `payload-components/source/blocks/<Component>/Component.tsx`
- `doc-page.mdx` → `content/docs/components/<slug>.mdx` (the fixed component doc-page format)

### File-only article components (`new <slug> --file-only`)

For a component composed in a post template rather than a Pages block, such as `post-hero` or
`related-posts`, the scaffold reads `file-only/` instead:

- `file-only/Component.tsx` → `payload-components/source/components/<Component>/Component.tsx`
  (public React props plus `id`, `className`, and `disableInnerContainer`; React only, so it
  compiles in any consumer)
- `file-only/Demo.tsx` → `src/components/site/demos/<Component>Demo.tsx` (mirrors every class
  group of the component; every surface renders it inside `.preview-scope`)
- `file-only/doc-page.mdx` → `content/docs/components/<slug>.mdx` (the file-only page: a React
  usage example instead of Pages-block steps)

The manifest is generated rather than copied. It has `installMode: 'file-only'`, no fragments,
post-install tasks, or recovery paths, and Payload and Next.js support derived from
`support-matrix.json`. The scaffold also adds the `Components.<slug>` label to `messages/en.json`,
and adds the Posts entry to `src/lib/component-catalog.ts` when a word of the slug names an
existing Posts category; otherwise it prints that entry for you to place.

## Authoring Rules

- Keep block configs explicit: `slug`, `interfaceName`, `labels.singular`, and `labels.plural`.
- Set `admin.group`, right after `interfaceName`, to the family's label in `FAMILIES`
  (`src/lib/component-page-tree.tsx`). It is the heading editors see in Payload's Blocks Drawer.
  `new` copies it from the nearest sibling variant; for a new family it writes the capitalized
  first slug word, so confirm it matches the label you add.
- Set `admin.images.thumbnail` to the block's `thumbnail.ts` export: the picture on its Blocks
  Drawer tile (Payload 3.79 or newer). Never edit `thumbnail.ts` by hand. Its SVG is rendered from
  the block's recipe in `tools/payload-components/block-thumbnail-recipes.ts`, which `new` copies
  from the nearest sibling (or the template recipe for a new family). Redraw the recipe to match
  the demo twin, then run `pnpm thumbnails:build` (see `payload-components/README.md` → "Admin
  Blocks Drawer").
- Prefer shared field helpers like `linkGroup` before inventing component-specific primitives.
- Give every `text`, `textarea`, and `richText` field an explicit localization policy:
  `custom: { payloadComponents: { localization: 'localized' } }` for editorial copy, `'global'` for
  URLs, identifiers, and prices. `--localized` and `localize` localize only fields marked
  `'localized'`, and `tests/int/payload-components-localization.int.spec.ts` fails on a missing policy
  and pins the total leaf count, so raise that count by the fields you add.
- Keep the block component server-first.
- Replace the temporary scaffold prop type in `Component.tsx` with the generated `@/payload-types` block type after wiring the block and running `generate:types`.
- Preserve the optional wrapper props surface:
  - `id?: string`
  - `className?: string`
  - `disableInnerContainer?: boolean`
- Update the manifest file list, Payload fragments, and `recovery.patchedFiles` so install metadata stays aligned with the real block source.

## Accessibility

Every component ships into real sites, so bake these in — they are part of the bar, not a follow-up:

- **Images** render through `Media`, which resolves `alt` from the upload. When an image is a link's only
  child (e.g. a logo wall), put the human label on the link itself — `aria-label={item.name}` — instead of
  relying on the editor to fill `alt`. Keep an editable name/`alt` field on each image item.
- **Motion**: any auto-playing or looping animation (marquees, carousels) must honor
  `prefers-reduced-motion` via `useReducedMotion()` from `motion/react` (skip/freeze the motion when it's
  set). Never strip visible focus — keep `:focus-visible` styling on interactive elements.
- **Headings & landmarks**: blocks start at `<h2>` (the page owns the `<h1>`); don't skip levels. Wrap the
  block in a `<section>` and use real landmarks/`<figure>`/`<blockquote>` where they fit.
- **Forms / inputs** (required when the family is a form component):
  - A real `<label htmlFor>` paired with each control's `id`. Placeholders are **not** labels.
  - Email fields: `type="email"` + `inputMode="email"` + `autoComplete="email"`. Set the correct
    [`autocomplete` token](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete) on
    every field (`name`, `organization`, `tel`, …) so password managers and mobile autofill work.
  - Mark `required` fields, and surface validation with `aria-invalid` plus an error message linked by
    `aria-describedby` (the shadcn `Input` already styles the `aria-invalid` state).
  - Buttons inside a form that don't submit need `type="button"`; the submit control is `type="submit"`.
  - An optional spam honeypot stays `aria-hidden` + `tabIndex={-1}` + `autoComplete="off"`.

## Variants and Shared Fields

A structural variant is its own component, not a CLI flag. Name variants by family with a suffix — `logo-cloud-grid`, `logo-cloud-marquee`, `logo-cloud-inline` — and never ship a bare family name. Choosing a variant happens in the catalog, not an install prompt.

Share a family's common fields through a real source file every variant ships:

- Put the shared fields in `payload-components/source/blocks/shared/<family>Fields.ts`, exporting a `Field[]`.
- List that file in each variant's registry item `files[]` (target `~/src/blocks/shared/<family>Fields.ts`) and the manifest `files[]`.
- Compose it in the config: `fields: [...<family>Fields, /* variant-specific fields */]`.

Do not wire internal shared modules through `registryDependencies` — that resolves only public shadcn UI components. Editing the shared file updates every installed variant at once, and re-running `payload-components add` never overwrites a consumer's edited copy.

## Doc page

`doc-page.mdx` is the **fixed component doc-page format** (mirrors the shadcn component docs). Copy it to
`content/docs/components/<slug>.mdx`. The page header — title, description, at-a-glance chips, prev/next
arrows, Copy Page — is rendered automatically for `/docs/components/*` by `ComponentDocHeader`
(`src/app/[locale]/docs/[[...slug]]/page.tsx`), so the MDX has **no `<h1>` and no repeated description**.
Body order is fixed and nothing precedes the preview:

1. `<ComponentPreview slug="<slug>" />` — the live preview with a code peek beneath it (the first
   lines of `config.ts`, expanding to every installed file: `config.ts`, `Component.tsx`, shared
   `*Fields.ts`).
2. `## Installation` — `<ComponentInstall slug command manual />`: the package-manager switcher
   (npm default) plus the manual shadcn registry command. Both commands stay literal props so the
   markdown surfaces keep them.
3. `## Usage` — `<ComponentUsage slug="<slug>" />`: what the editor sees (the admin form, built from
   the manifest's sample content) and the add → fill → publish line; file-only components carry a
   minimal React usage example in the MDX.
4. `## Examples` — optional. One `###` per content state in `src/components/site/demos/states.ts`,
   a one-sentence summary, then `<ComponentExample slug="<slug>" state="<id>" />`. Omit the whole
   section when the slug has no states.
5. `## Content model` — `<TypeTable>` of the fields (+ a second table for array-item fields). The one
   hand-authored section; note shared-base vs variant fields.
6. `## What it installs` — `<ComponentWiring slug="<slug>" />`: the composition tree, the installed
   file tree, and the factual ledger of edits (register / map / regenerate) + the shared-base note +
   idempotency, all from the manifest. State facts, not a shadcn comparison (that lives on the landing).
7. `## Requirements` — `<ComponentRequirements slug="<slug>" />`: target, Payload/Next majors, shadcn deps.
8. `## In this family` — `<ComponentFamily slug="<slug>" />`: sibling variants with live thumbnails.
   Include **only when the family has 2+ variants** (renders nothing for a lone one; omit the heading too).

`<ComponentInstall>`/`<ComponentWiring>`/`<ComponentUsage>`/`<ComponentRequirements>`/`<ComponentFamily>` are **data-driven** from the
manifest/registry (`src/lib/component-manifest.ts`), so the MDX stays thin and the sections never drift.
Full spec: `AGENTS.md` → "Component doc page format".

## Add-a-component workflow

> **Start with the generator.** `pnpm payload-components new <slug>` writes every mechanical
> file and list below — source, manifest, registry item, generated site-catalog projection,
> doc page, demo twin, the demos registry, docs sidebar, and README inventory table — and then
> prints exactly the decisions it will not make for you. The steps below are what it
> generates and what it leaves to you.

Every component ships as one bundle — source, manifest, registry entry, demo twin, catalog/ledger sync,
doc page, and installer tests, together. Work in this order:

1. **Source** — copy `config.ts` and `Component.tsx` to `payload-components/source/blocks/<Component>/`.
   Rename `ExampleBasic`/`exampleBasic`/`ExampleBasicBlock`/`example-basic`, including the thumbnail import.
   Add the block's recipe to `tools/payload-components/block-thumbnail-recipes.ts`. Compose the shared family base
   (`fields: [...<family>Fields, /* variant-specific */]`); extract
   `payload-components/source/blocks/shared/<family>Fields.ts` if the family shares fields. Keep wrapper
   props (`id`/`className`/`disableInnerContainer`). Use only consumer-safe shadcn tokens (no
   site-only `brand`); write content classes as plain `className="…"` literals (so the demo twin can
   mirror them token-for-token) and reserve `cn()` for the root + `disableInnerContainer` conditionals.
2. **Manifest** — copy `manifest.json` to `payload-components/manifests/<slug>.json`. Update name, title,
   description, `registryItemName`, `files[]`, `payloadFragments`, `recovery.patchedFiles`,
   `preview.summary`, and `sampleContent`. List shared files first, followed by `config.ts`,
   `thumbnail.ts`, and `Component.tsx`. Once the manifest has a title, run `pnpm thumbnails:build`
   to generate `thumbnail.ts` beside the config and the matching site picture.
3. **Registry** — add an item to `payload-components/registry.json` with the same file order in
   `files[]`, `registryDependencies` (only the public shadcn UI it imports, e.g. `badge`, `card`),
   the `docs` string (must contain `payload-components add <slug>` and `/r/<slug>.json`), and
   `meta.payloadComponent`.
4. **Demo twin** — add `src/components/site/demos/<Component>Demo.tsx` mirroring the component's
   `className="…"` literals verbatim (aria-hidden root, no `<a>`/`<button>`/`<h1-6>`; `<h2>`→`<div>`,
   `CMSLink`→`<DemoLink>`, payload types → demo-content types). Add sample content to
   `src/lib/demo-content.ts` and register the slug in `src/components/site/demos/registry.ts`.
5. **Catalog & ledgers** — add the hand-curated title, description, fields, and target to
   `componentEditorialEntries` (`src/lib/component-catalog.ts`) beside its family. The generator
   already refreshes `src/generated/component-catalog.json`; rerun `pnpm catalog:build` after any
   later registry-order or manifest-version edit. Registry order drives the catalog and docs prev/next arrows; version,
   command, route, and family are derived. Site component counts and lists are derived from
   `componentEntries` — the `{count}` placeholders in `messages/en.json` and the 404 page's
   known-component list — so never hand-edit a number into them.
   CLI help derives `Current components:` from the registry; only the
   `<!-- COMPONENT-INVENTORY -->` table in `README.md` remains a documented projection and is
   asserted by `tests/int/inventory-sync.int.spec.ts`. Fresh smoke discovers
   every `registry:block` with a matching manifest and renderable `sampleContent.blockType`
   automatically, so there is no hand-maintained smoke list. Sync the hero ledgers
   (`terminalDemoLines`/`frameInstalledFiles`/`wiringLedger`) only if a hero component's file set changed.
6. **Doc page** — copy `doc-page.mdx` to `content/docs/components/<slug>.mdx` (see "Doc page" above); add
   the slug to `content/docs/components/meta.json`; optionally add a Card to `content/docs/index.mdx`.
   Sidebar grouping is automatic (`src/lib/component-page-tree.tsx`).
7. **Tests** — the demo-twin and public-registry specs are data-driven off the manifests directory, so
   they pick a new component up automatically; only `representativeInstallComponents` in
   `tests/int/payload-components.int.spec.ts` needs a manual entry, and only for a new family. Bump the
   literal component count pinned in `tests/int/fumadocs-site.int.spec.ts` (the e2e suite derives its
   count from `componentEntries`).
8. **Verify** — `pnpm registry:build`, then the gate: `pnpm lint && pnpm source:build && pnpm exec
   tsc --noEmit && pnpm test:registry && pnpm run test:int && pnpm build:e2e && cross-env
   PLAYWRIGHT_SERVER_MODE=production pnpm run test:e2e`
   (run e2e with a free `E2E_PORT`, e.g. `E2E_PORT=3142`).

   Then run all four required clean-room consumer shards:

   ```bash
   pnpm test:fresh -- --shard-index 0
   pnpm test:fresh -- --shard-index 1
   pnpm test:fresh -- --shard-index 2
   pnpm test:fresh -- --shard-index 3
   ```

   See the workspace [Verification Suite](../README.md#verification-suite) for what the
   deterministic release gate and fresh-consumer validation each prove.
