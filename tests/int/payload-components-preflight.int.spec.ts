import { readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import {
  captureCommandOutput,
  withCommandOutput,
} from '../../tools/payload-components/command-output'
import { addCommand, preflightAdd } from '../../tools/payload-components/commands/add'
import { addBatchCommand } from '../../tools/payload-components/commands/add-batch'
import { addTemplateCommand } from '../../tools/payload-components/commands/add-template'
import { seedCommand } from '../../tools/payload-components/commands/seed'
import { updateCommand } from '../../tools/payload-components/commands/update'
import { hashSource } from '../../tools/payload-components/component-files'
import { PAGES_LAYOUT_FILE, RENDER_BLOCKS_FILE } from '../../tools/payload-components/constants'
import {
  applyPreparedPayloadFragments,
  formatPayloadFragmentDiff,
  preparePayloadFragments,
  removePayloadFragments,
  verifyInstalledPayloadFragments,
} from '../../tools/payload-components/project'
import { readFixtureFile, readInstallState } from './payload-components-assertions'
import { createInstallFixture } from './payload-components-fixture'

const componentName = 'hero-basic'
const projects: string[] = []
afterEach(async () => {
  await Promise.all(projects.splice(0).map((cwd) => rm(cwd, { force: true, recursive: true })))
})

const fixture = async (preseedSource = false) => {
  const { fixtureDir: cwd, manifest } = await createInstallFixture(componentName, { preseedSource })
  projects.push(cwd)
  return { cwd, manifest }
}

const replace = async (cwd: string, file: string, match: string, replacement: string) => {
  const original = await readFixtureFile(cwd, file)
  expect(original).toContain(match)
  await writeFile(path.join(cwd, file), original.replace(match, replacement))
}

const snapshot = async (cwd: string) => {
  const entries = await readdir(cwd, { recursive: true, withFileTypes: true })
  return Object.fromEntries(
    await Promise.all(
      entries.map(async (entry) => {
        const file = path.join(entry.parentPath, entry.name)
        return [path.relative(cwd, file), entry.isDirectory() ? null : await readFile(file, 'utf8')]
      }),
    ),
  )
}

const pageImport = "import { HeroBasic } from '../../blocks/HeroBasic/config'\n"
const layout = "{ name: 'layout', type: 'blocks', blocks: [Existing, HeroBasic] }"
const pages = (field: string) => `export const Pages: CollectionConfig = { fields: [${field}] }\n`
const legacyLayouts = [
  ['named tab', `{ type: 'tabs', tabs: [{ name: 'body', fields: [${layout}] }] }`],
  ['group', `{ name: 'body', type: 'group', fields: [${layout}] }`],
  ['leading options spread', layout.replace('{ name:', '{ ...common, name:')],
] as const

describe('existing Pages layout registrations', () => {
  it.each(legacyLayouts)(
    'verifies, updates and removes a block in a %s without extending or seeding it',
    async (_, field) => {
      const { cwd, manifest } = await fixture(true)
      await captureCommandOutput(() => addCommand({ componentName, cwd }))
      const host = path.join(cwd, PAGES_LAYOUT_FILE)
      const original = pageImport + pages(field)
      await writeFile(host, original)
      expect((await verifyInstalledPayloadFragments({ cwd, manifest })).isValid).toBe(true)
      expect((await preparePayloadFragments(cwd, manifest.payloadFragments)).changes).toEqual([])
      await captureCommandOutput(async () => {
        await updateCommand({ componentNames: [componentName], cwd })
      })
      expect(await readFile(host, 'utf8')).toBe(original)

      const before = await snapshot(cwd)
      await expect(seedCommand({ componentName, cwd })).rejects.toThrow(/Cannot seed/)
      for (const dryRun of [true, false]) {
        const options = { cwd, demo: true, dryRun }
        await expect(addCommand({ ...options, componentName })).rejects.toThrow(/Cannot seed/)
        await expect(
          addBatchCommand({ ...options, componentNames: [componentName] }),
        ).rejects.toThrow(/Cannot seed/)
        await expect(
          addTemplateCommand({ ...options, templateSlug: 'agency-studio' }),
        ).rejects.toThrow(/Cannot seed/)
      }
      expect(await snapshot(cwd)).toEqual(before)

      await removePayloadFragments(cwd, manifest.payloadFragments)
      expect(await readFile(host, 'utf8')).toBe(pages(field.replace(', HeroBasic', '')))
      expect(await removePayloadFragments(cwd, manifest.payloadFragments)).toEqual([])
      // Neither a matching import alone nor a bare identifier is proof of a prior install.
      for (const source of [original.replace(', HeroBasic', ''), pages(field)]) {
        await writeFile(host, source)
        await expect(preparePayloadFragments(cwd, manifest.payloadFragments)).rejects.toThrow(
          /Unable to wire/,
        )
        expect(await readFile(host, 'utf8')).toBe(source)
      }
    },
    60_000,
  )

  it('never removes an identically named block from a different module', async () => {
    const { cwd, manifest } = await fixture()
    const host = path.join(cwd, PAGES_LAYOUT_FILE)
    await writeFile(host, "import { HeroBasic } from './custom'\n" + pages(layout))
    const before = await snapshot(cwd)
    await expect(removePayloadFragments(cwd, manifest.payloadFragments)).rejects.toThrow(
      /matching import/,
    )
    expect(await snapshot(cwd)).toEqual(before)
  })

  it('keeps a legacy registration intact if another field uses its import', async () => {
    const { cwd, manifest } = await fixture()
    const other = "{ name: 'footer', type: 'blocks', blocks: [HeroBasic] }"
    await writeFile(
      path.join(cwd, PAGES_LAYOUT_FILE),
      pageImport + pages(`${legacyLayouts[0][1]}, ${other}`),
    )
    const before = await snapshot(cwd)
    await expect(removePayloadFragments(cwd, manifest.payloadFragments)).rejects.toThrow(
      /still referenced/,
    )
    expect(await snapshot(cwd)).toEqual(before)
  })

  it('accepts literal as const assertions for new installs, seed and removal', async () => {
    const { cwd, manifest } = await fixture(true)
    const original = pages(
      "{ name: 'layout' as const, type: 'blocks' as const, blocks: [Existing] }",
    )
    await writeFile(path.join(cwd, PAGES_LAYOUT_FILE), original)
    await captureCommandOutput(() => addCommand({ componentName, cwd, demo: true }))
    expect((await verifyInstalledPayloadFragments({ cwd, manifest })).isValid).toBe(true)
    expect((await preparePayloadFragments(cwd, manifest.payloadFragments)).changes).toEqual([])
    await removePayloadFragments(cwd, manifest.payloadFragments)
    expect(await readFixtureFile(cwd, PAGES_LAYOUT_FILE)).toBe(original)
  }, 60_000)

  it.each([
    layout.replace(' }', ', ...common }'),
    layout.replace(' }', ', [key]: other }'),
    layout.replace(' }', ', blockReferences: refs }'),
    layout.replace(' }', ', blocks: [] }'),
    layout.replace("'blocks'", 'getType() as const'),
    layout.replace('HeroBasic]', 'HeroBasic, HeroBasic]'),
    `${layout}, { type: 'group', name: 'body', fields: [${layout}] }`,
  ])('refuses ambiguous or overridden registrations even with an import in %s', async (field) => {
    const { cwd, manifest } = await fixture()
    await writeFile(path.join(cwd, PAGES_LAYOUT_FILE), pageImport + pages(field))
    const before = await snapshot(cwd)
    const check = await verifyInstalledPayloadFragments({ cwd, manifest })
    expect(check.missingFragments).toContain('pagesLayout.block:HeroBasic')
    await expect(preparePayloadFragments(cwd, manifest.payloadFragments)).rejects.toThrow(
      /Unable to wire/,
    )
    await expect(removePayloadFragments(cwd, manifest.payloadFragments)).rejects.toThrow(
      /Unable to remove/,
    )
    expect(await snapshot(cwd)).toEqual(before)
  })
})

describe('project-specific install preflight', () => {
  it.each([
    ['blocks: layoutBlocks,', /inline blocks/],
    ['blocks: makeBlocks(), admin: { blocks: [] },', /inline blocks/],
    ['blocks: [Existing].filter(Boolean),', /inline blocks/],
    ['blocks: layoutBlocks, // blocks: []', /inline blocks/],
    ["blocks: [], blockReferences: ['cta'],", /blockReferences/],
    ["'blockReferences': [], blocks: [],", /blockReferences/],
    ['blockReferences, blocks: [],', /blockReferences/],
    ["['blockReferences']: [], blocks: [],", /blockReferences/],
    ['...sharedField, blocks: [],', /blockReferences/],
  ] as const)(
    'rejects %s in preview and add before creating even the journal',
    async (value, reason) => {
      const { cwd } = await fixture()
      await replace(cwd, PAGES_LAYOUT_FILE, 'blocks: [],', value)
      const before = await snapshot(cwd)
      for (const dryRun of [true, false]) {
        await expect(addCommand({ componentName, cwd, dryRun })).rejects.toThrow(reason)
        expect(await snapshot(cwd)).toEqual(before)
      }
    },
  )

  it('does not cross into another field or bless an inline entry next to references', async () => {
    const { cwd, manifest } = await fixture()
    await replace(
      cwd,
      PAGES_LAYOUT_FILE,
      'blocks: [],',
      "blocks: layoutBlocks, }, { name: 'body', type: 'blocks', blocks: [],",
    )
    await expect(preparePayloadFragments(cwd, manifest.payloadFragments)).rejects.toThrow(
      /inline blocks/,
    )
    await replace(
      cwd,
      PAGES_LAYOUT_FILE,
      'blocks: layoutBlocks,',
      "blocks: [HeroBasic], blockReferences: ['cta'],",
    )
    const check = await verifyInstalledPayloadFragments({ cwd, manifest })
    expect(check.missingFragments).toContain('pagesLayout.block:HeroBasic')
  })

  it('uses the exact planned edits, preserves nested entries and handles compact maps without trailing commas', async () => {
    const { cwd } = await fixture(true)
    await replace(
      cwd,
      RENDER_BLOCKS_FILE,
      'const blockComponents = {\n}',
      'const blockComponents = { existing: Existing }',
    )
    await writeFile(
      path.join(cwd, PAGES_LAYOUT_FILE),
      [
        'export const Pages: CollectionConfig = {',
        "  fields: [{ type: 'tabs', tabs: [{ label: 'Content', fields: [{",
        "    name: 'layout', type: 'blocks',",
        '    admin: { blocks: [], blockReferences: [] },',
        '    blocks: [',
        "      ...layoutBlocks, makeBlock('a,b', true) // keep this comment",
        '    ],',
        '  }] }] }],',
        '}',
      ].join('\n'),
    )
    const before = await snapshot(cwd)
    const { preparedFragments } = await preflightAdd({ componentName, cwd, localized: false })
    const diff = formatPayloadFragmentDiff(preparedFragments.changes)
    expect(diff).toContain('--- a/src/blocks/RenderBlocks.tsx')
    expect(diff).toContain('+++ b/src/collections/Pages/index.ts')
    expect(diff).toContain('-const blockComponents = { existing: Existing }')
    expect(diff).toContain('+  heroBasic: HeroBasicBlock,')
    expect(diff).toContain("+      ...layoutBlocks, makeBlock('a,b', true), // keep this comment")
    expect(diff).toContain('+      HeroBasic,')
    const output = await captureCommandOutput(() =>
      addCommand({ componentName, cwd, dryRun: true }),
    )
    expect(output).toContain(diff)
    expect(await snapshot(cwd)).toEqual(before)
    await captureCommandOutput(() => addCommand({ componentName, cwd }))
    for (const change of preparedFragments.changes) {
      expect(await readFile(change.filePath, 'utf8')).toBe(change.content)
    }
    const repeat = await captureCommandOutput(() =>
      addCommand({ componentName, cwd, dryRun: true }),
    )
    expect(repeat).not.toContain('Wiring diff:')
    expect(repeat).not.toContain('would run')
    expect(repeat).toContain('Already installed')
  }, 60_000)

  it('keeps unrelated duplicate lines and configuration out of the diff', () => {
    const original = 'blocks: [],\nslug: "pages",\notherSetting: "unchanged",\nblocks: [],'
    const diff = formatPayloadFragmentDiff([
      {
        projectPath: 'Pages.ts',
        original,
        content: original.replace('blocks: [],', 'blocks: [HeroBasic],'),
      },
    ])
    expect(diff).toBe(
      [
        '--- a/Pages.ts',
        '+++ b/Pages.ts',
        '@@ -1,1 +1,1 @@',
        '-blocks: [],',
        '+blocks: [HeroBasic],',
      ].join('\n'),
    )
  })

  it('rechecks all hosts before applying a prepared transaction', async () => {
    const { cwd, manifest } = await fixture()
    const plan = await preparePayloadFragments(cwd, manifest.payloadFragments)
    await replace(cwd, PAGES_LAYOUT_FILE, 'blocks: [],', 'blocks: [ConcurrentEdit],')
    const before = await snapshot(cwd)
    await expect(applyPreparedPayloadFragments(cwd, plan)).rejects.toThrow(
      /changed after preflight/,
    )
    expect(await snapshot(cwd)).toEqual(before)
  })

  it('blocks missing generation scripts before starting a real or preview install', async () => {
    const { cwd } = await fixture()
    await replace(cwd, 'package.json', '"generate:types":', '"other":')
    const before = await snapshot(cwd)
    for (const dryRun of [true, false]) {
      await expect(addCommand({ componentName, cwd, dryRun })).rejects.toThrow(
        /package.json scripts: generate:types/,
      )
      expect(await snapshot(cwd)).toEqual(before)
    }
  })

  it('rejects a renamed import that cannot supply a runtime registration', async () => {
    const { cwd } = await fixture()
    await replace(
      cwd,
      RENDER_BLOCKS_FILE,
      'const blockComponents = {',
      "import { HeroBasicBlock as OtherName } from '@/blocks/HeroBasic/Component'\nconst blockComponents = {",
    )
    const before = await snapshot(cwd)
    await expect(addCommand({ componentName, cwd, dryRun: true })).rejects.toThrow(
      /unaliased value import/,
    )
    expect(await snapshot(cwd)).toEqual(before)
  })

  it('checks localizable field syntax on an existing config before writing a helper or host edits', async () => {
    const { cwd } = await fixture(true)
    await writeFile(
      path.join(cwd, 'src/blocks/HeroBasic/config.ts'),
      'export const HeroBasic: Block = { fields: getFields() }',
    )
    const before = await snapshot(cwd)
    for (const dryRun of [true, false]) {
      await expect(addCommand({ componentName, cwd, dryRun, localized: true })).rejects.toThrow(
        /Cannot localize src\/blocks\/HeroBasic\/config.ts/,
      )
      expect(await snapshot(cwd)).toEqual(before)
    }
  })

  it('rejects conflicting renderer bindings before writes', async () => {
    const { cwd } = await fixture()
    await replace(
      cwd,
      RENDER_BLOCKS_FILE,
      'const blockComponents = {',
      "const blockComponents = { 'heroBasic': OtherRenderer,",
    )
    const before = await snapshot(cwd)
    await expect(addCommand({ componentName, cwd })).rejects.toThrow(/another renderer/)
    expect(await snapshot(cwd)).toEqual(before)
  })

  it('preserves local source and state when an update would have to patch an unsupported field', async () => {
    const { cwd } = await fixture(true)
    await captureCommandOutput(() => addCommand({ componentName, cwd }))
    await replace(
      cwd,
      'src/blocks/HeroBasic/config.ts',
      'export const',
      '// user edit\nexport const',
    )
    await replace(cwd, PAGES_LAYOUT_FILE, 'blocks: [HeroBasic],', 'blocks: layoutBlocks,')
    const before = await snapshot(cwd)
    for (const dryRun of [true, false]) {
      await expect(
        updateCommand({ componentNames: [componentName], cwd, dryRun, force: true }),
      ).rejects.toThrow(/inline blocks/)
      expect(await snapshot(cwd)).toEqual(before)
    }
  }, 60_000)

  it('reports committed edits on generation failure and resumes without repeating them', async () => {
    const { cwd } = await fixture(true)
    const pkg = JSON.parse(await readFixtureFile(cwd, 'package.json'))
    const modified = {
      ...pkg,
      scripts: { ...pkg.scripts, 'generate:types': 'node -e "process.exit(1)"' },
    }
    await writeFile(path.join(cwd, 'package.json'), JSON.stringify(modified))
    const chunks: string[] = []
    await expect(
      withCommandOutput({
        run: () => addCommand({ componentName, cwd }),
        write: (chunk) => chunks.push(chunk),
      }),
    ).rejects.toThrow()
    expect(chunks.join('')).toContain(
      'Confirmed wiring edits this run: src/blocks/RenderBlocks.tsx, src/collections/Pages/index.ts.',
    )
    expect((await readInstallState(cwd)).components[componentName]).toMatchObject({
      status: 'partial',
      lastError: { stage: 'post-install' },
    })
    await writeFile(path.join(cwd, 'package.json'), JSON.stringify(pkg))
    const file = 'src/blocks/HeroBasic/Component.tsx'
    const original = await readFixtureFile(cwd, file)
    const edited = original + '\n// edited while repairing the failed install\n'
    await writeFile(path.join(cwd, file), edited)
    const retry = await captureCommandOutput(() => addCommand({ componentName, cwd }))
    expect(retry).toContain('Last failed stage: post-install.')
    expect(await readFixtureFile(cwd, file)).toBe(edited)
    expect((await readInstallState(cwd)).components[componentName].fileHashes[file]).toBe(
      hashSource(original),
    )
    expect(
      (await readFixtureFile(cwd, PAGES_LAYOUT_FILE)).match(/blocks: \[HeroBasic\]/g),
    ).toHaveLength(1)
    expect((await readInstallState(cwd)).components[componentName]).toMatchObject({
      status: 'installed',
      lastError: null,
    })
  }, 60_000)
})
