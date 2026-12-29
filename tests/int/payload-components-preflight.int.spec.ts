import { readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import {
  captureCommandOutput,
  withCommandOutput,
} from '../../tools/payload-components/command-output'
import { addCommand, preflightAdd } from '../../tools/payload-components/commands/add'
import { updateCommand } from '../../tools/payload-components/commands/update'
import { hashSource } from '../../tools/payload-components/component-files'
import { PAGES_LAYOUT_FILE, RENDER_BLOCKS_FILE } from '../../tools/payload-components/constants'
import {
  applyPreparedPayloadFragments,
  formatPayloadFragmentDiff,
  preparePayloadFragments,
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
