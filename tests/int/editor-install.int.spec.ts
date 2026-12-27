import { readFile, writeFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { format } from 'prettier'
import { describe, expect, it } from 'vitest'
import { addCommand } from '../../tools/payload-components/commands/add'
import { removeCommand } from '../../tools/payload-components/commands/remove'
import { updateCommand } from '../../tools/payload-components/commands/update'
import { seedCommand } from '../../tools/payload-components/commands/seed'
import { editorHosts } from '../../tools/payload-components/constants'
import { planEditorFragment } from '../../tools/payload-components/editor-fragments'
import { loadManifest } from '../../tools/payload-components/manifest'
import { loadState, recordInstalledState } from '../../tools/payload-components/state'
import { prepareComponentInstall } from '../../tools/payload-components/install-preflight'
import {
  applyPayloadFragments,
  removePayloadFragments,
  verifyInstalledPayloadFragments,
} from '../../tools/payload-components/payload-fragments'
import type { EditorFragment } from '../../tools/payload-components/types'
import { createInstallFixtureForComponents } from './payload-components-fixture'
import { createEditorFixture as fixture, sources } from './editor-fixture'

const fragments: EditorFragment[] = [
  {
    kind: 'postsContent',
    blockName: 'Poll',
    importName: 'Poll',
    importPath: '@/blocks/Poll/config',
  },
  {
    kind: 'richText',
    blockSlug: 'poll',
    importName: 'PollBlock',
    importPath: '@/blocks/Poll/Component',
  },
  {
    kind: 'collections',
    blockName: 'PollVotes',
    importName: 'PollVotes',
    importPath: '@/blocks/Poll/Votes',
  },
]

describe('Post editor wiring', () => {
  it('installs the complete set together and unwires one block without affecting its neighbors', async () => {
    const names = [
      'smart-embed',
      'link-preview',
      'image-gallery',
      'table-of-contents',
      'file-download',
      'before-after',
      'code-tabs',
      'steps',
      'toggle',
      'audio-player',
      'footnotes',
      'article-series',
      'data-table',
      'charts',
      'poll',
      'math',
    ]
    const { fixtureDir, manifests } = await createInstallFixtureForComponents(names, {
      preseedSource: true,
    })
    const renderer = sources.richText
      .replace('= DefaultNodeTypes | ', '=\n  | DefaultNodeTypes\n  | ')
      .replace('blocks: { banner:', 'blocks: {\n    banner:')
    try {
      const { cwd, read } = await fixture(renderer, fixtureDir)
      const paths = { cwd, componentName: 'poll' }
      await expect(addCommand({ ...paths, demo: true })).rejects.toThrow('Posts.content')
      await expect(seedCommand(paths)).rejects.toThrow('Posts.content')
      const entries = manifests.flatMap((m) => m.payloadFragments)
      for (const fragment of entries) {
        expect(Object.hasOwn(globalThis, fragment.importName), fragment.importName).toBe(false)
      }
      const others = manifests.filter((m) => m.name !== 'poll')
      const poll = manifests.find((m) => m.name === 'poll')!
      for (const manifest of manifests) {
        expect(manifest.installMode).toBe('editor-block')
        const { fileCheck, fragmentCheck } = await prepareComponentInstall({
          cwd,
          componentName: manifest.name,
        })
        expect(fileCheck.isValid).toBe(true)
        expect(fragmentCheck.isValid).toBe(false)
      }
      await applyPayloadFragments(cwd, entries)
      const wired = await read('richText')
      expect(wired).toContain(
        "\n  | SerializedBlockNode<import('@/payload-types').PollBlock>\n  | ",
      )
      expect(wired).toContain('\n    poll: ({ node }) => <PollBlock {...node.fields} />,\n    ')
      const formatted = await format(wired, { parser: 'typescript', printWidth: 60 })
      expect(formatted).toMatch(/=> \(\s*<TableOfContentsBlock/)
      let unwired = formatted
      for (const fragment of entries) {
        if (fragment.kind !== 'richText') continue
        expect(planEditorFragment(formatted, fragment)).toEqual({ missing: [], updated: formatted })
        unwired = planEditorFragment(unwired, fragment, true).updated
      }
      expect(await format(unwired, { parser: 'typescript' })).toBe(
        await format(renderer, { parser: 'typescript' }),
      )
      await applyPayloadFragments(cwd, entries)
      expect(await read('richText')).toBe(wired)
      expect((await prepareComponentInstall(paths)).fragmentCheck.isValid).toBe(true)
      await removePayloadFragments(cwd, poll.payloadFragments)
      expect(await read('collections')).toBe(sources.collections)
      expect(await read('richText')).not.toContain('PollBlock')
      for (const manifest of others) {
        expect((await verifyInstalledPayloadFragments({ cwd, manifest })).missingFragments).toEqual(
          [],
        )
      }
      await removePayloadFragments(
        cwd,
        others.flatMap((m) => m.payloadFragments),
      )
      expect(await read('richText')).toBe(renderer)
      expect(await read('postsContent')).toBe(sources.postsContent)
    } finally {
      await rm(fixtureDir, { recursive: true, force: true })
    }
  })

  it('keeps Math.ceil available for existing hooks, including on upgrade from Math 0.1.0', async () => {
    const manifest = await loadManifest('math')
    const fragment = manifest.payloadFragments.find((f) => f.kind === 'postsContent')
    if (fragment?.kind !== 'postsContent') throw new Error('Missing Math registration')
    const original =
      sources.postsContent + '\nconst minutes = (words: number) => Math.ceil(words / 200)'
    const { updated } = planEditorFragment(original, fragment)
    expect(updated).toContain("import { MathEquation } from '@/blocks/Math/config'")
    expect(updated).toContain('blocks: [MathEquation, Banner')
    expect(updated).toContain('Math.ceil(words / 200)')
    const legacy = updated.replaceAll('MathEquation', 'Math')
    expect(planEditorFragment(legacy, fragment).updated).toBe(updated)
    expect(planEditorFragment(legacy, fragment, true).updated).toBe(original)
    const reused = legacy.replace('blocks: []', 'blocks: [Math]')
    expect(() => planEditorFragment(reused, fragment)).toThrow('Math is still referenced')
    expect(() => planEditorFragment(reused, fragment, true, true)).toThrow(
      'Math is still referenced',
    )
    expect(planEditorFragment(updated, fragment, true).updated).toBe(original)
    const config = await readFile('payload-components/source/blocks/Math/config.ts', 'utf8')
    expect(config).toContain('export const MathEquation:')
    expect(config).toContain("slug: 'math'")
  })

  it('upgrades a recorded 0.1.0 Math install through the update command', async () => {
    const {
      fixtureDir,
      manifests: [manifest],
    } = await createInstallFixtureForComponents(['math'], {
      preseedSource: true,
    })
    try {
      const { cwd, read } = await fixture(sources.richText, fixtureDir)
      const pkgPath = path.join(cwd, 'package.json')
      const pkg = JSON.parse(await readFile(pkgPath, 'utf8'))
      pkg.dependencies.katex = manifest.dependencies.katex
      await writeFile(pkgPath, JSON.stringify(pkg))
      const configPath = path.join(cwd, 'src/blocks/Math/config.ts')
      const config = await readFile(configPath, 'utf8')
      await writeFile(configPath, config.replace('MathEquation:', 'Math:'))
      await applyPayloadFragments(cwd, manifest.payloadFragments)
      const current = (await read('postsContent')) + '\nconst n = Math.ceil(1.5)'
      await writeFile(
        path.join(cwd, editorHosts.postsContent),
        current.replaceAll('MathEquation', 'Math'),
      )
      await recordInstalledState({
        cwd,
        manifest: { ...manifest, version: '0.1.0' },
        patchedFiles: manifest.recovery.patchedFiles,
        targetId: 'payload-website-starter',
      })
      expect(await updateCommand({ cwd })).toBe(true)
      expect(await read('postsContent')).toBe(current)
      expect(await readFile(configPath, 'utf8')).toBe(config)
      expect((await loadState(cwd)).components.math.manifestVersion).toBe(manifest.version)
    } finally {
      await rm(fixtureDir, { recursive: true, force: true })
    }
  }, 30_000)

  it('preserves customized JSX through localized add and update, and protects it on removal', async () => {
    const { fixtureDir } = await createInstallFixtureForComponents(['poll'], {
      preseedSource: true,
    })
    try {
      const { cwd, read } = await fixture(sources.richText, fixtureDir)
      const target = { cwd, componentName: 'poll' }
      await addCommand({ ...target, localized: true })
      const configPath = path.join(cwd, 'src/blocks/Poll/config.ts')
      expect(await readFile(configPath, 'utf8')).toContain('fields: localizeFields(')
      const custom = await format(
        (await read('richText')).replace('<PollBlock ', '<PollBlock className="my-poll" '),
        { parser: 'typescript', printWidth: 60 },
      )
      await writeFile(path.join(cwd, editorHosts.richText), custom)
      expect((await prepareComponentInstall(target)).fragmentCheck.isValid).toBe(true)
      await addCommand(target)
      expect(await updateCommand({ cwd, componentNames: ['poll'] })).toBe(true)
      expect(await readFile(configPath, 'utf8')).toContain('fields: localizeFields(')
      expect((await loadState(cwd)).components.poll.localized).toBe(true)
      expect(await read('richText')).toBe(custom)
      const remove = { ...target, acceptStoredContent: true }
      await expect(removeCommand(remove)).rejects.toThrow(/custom props.*--force/)
      expect(await read('richText')).toBe(custom)
      expect((await loadState(cwd)).components.poll.status).toBe('installed')
      await removeCommand({ ...remove, force: true })
      expect(await read('richText')).not.toContain('PollBlock')
      expect(await read('richText')).toContain('BannerBlock')
      expect((await loadState(cwd)).components.poll).toBeUndefined()
      await removeCommand(remove)
    } finally {
      await rm(fixtureDir, { recursive: true, force: true })
    }
  }, 30_000)

  it('refuses to orphan a second field even on force or dry run, leaving source and state intact', async () => {
    const { fixtureDir } = await createInstallFixtureForComponents(['poll'], {
      preseedSource: true,
    })
    try {
      const { cwd, read } = await fixture(sources.richText, fixtureDir)
      const target = { cwd, componentName: 'poll' }
      await addCommand(target)
      const original = await read('postsContent')
      const reused = original.replace('blocks: []', 'blocks: [Poll]')
      await writeFile(path.join(cwd, editorHosts.postsContent), reused)
      const snapshot = () =>
        Promise.all([
          read('postsContent'),
          read('collections'),
          read('richText'),
          loadState(cwd),
          readFile(path.join(cwd, 'src/blocks/Poll/config.ts'), 'utf8'),
        ])
      const before = await snapshot()
      for (const options of [{ dryRun: true }, { force: true }, {}]) {
        await expect(
          removeCommand({ ...target, acceptStoredContent: true, ...options }),
        ).rejects.toThrow(/Poll is still referenced/)
        expect(await snapshot()).toEqual(before)
      }
      await writeFile(path.join(cwd, editorHosts.postsContent), original)
      await removeCommand({ ...target, acceptStoredContent: true })
      expect(await read('postsContent')).toBe(sources.postsContent)
    } finally {
      await rm(fixtureDir, { recursive: true, force: true })
    }
  }, 30_000)

  it.each([
    [0, '\nconst other = { blocks: [Poll] }'],
    [1, '\nconst other = () => <PollBlock />'],
    [2, '\nconst other = { PollVotes }'],
    [0, "\nimport { Poll as Survey } from '@/blocks/Poll/config'"],
  ] as const)('refuses lingering references in any managed host (%#)', (index, extra) => {
    const fragment = fragments[index]
    const { updated } = planEditorFragment(sources[fragment.kind], fragment)
    expect(() => planEditorFragment(updated + extra, fragment, true, true)).toThrow(
      'still referenced',
    )
  })

  it.each([
    [0, 'Poll', 'MediaBlock]'],
    [1, 'poll: ({ node }) => <PollBlock {...node.fields} />', '<BannerBlock {...node.fields} /> }'],
    [2, 'PollVotes', 'Media]'],
  ] as const)(
    'consumes the final comma before a trailing comment in host %i',
    (index, entry, end) => {
      const fragment = fragments[index]
      const installed = planEditorFragment(sources[fragment.kind], fragment).updated
      for (const suffix of [', // reader polls', ' /* one */ /* two */, // reader polls']) {
        const commented = installed
          .replace(entry + ', ', '')
          .replace(end, end.slice(0, -1) + ', ' + entry + suffix + '\n' + end.at(-1))
        const removed = planEditorFragment(commented, fragment, true).updated
        expect(removed).toContain('// reader polls')
        if (suffix.startsWith(' ')) expect(removed).toContain('/* one */ /* two */')
        expect(removed).not.toContain(entry)
        expect(() => planEditorFragment(removed, fragment)).not.toThrow()
      }
    },
  )

  it('preserves comments without leaving sparse block arrays or stray separators', () => {
    const [posts, renderer] = fragments
    const installed = planEditorFragment(sources.postsContent, posts).updated.replace(
      '[Poll,',
      '[Poll /* keep, this */,',
    )
    const removed = planEditorFragment(installed, posts, true).updated
    expect(removed).toContain('/* keep, this */')
    expect(() => planEditorFragment(removed, posts)).not.toThrow()
    const wired = planEditorFragment(sources.richText, renderer).updated.replace(
      '/>,',
      '/> /* keep */,',
    )
    expect(planEditorFragment(wired, renderer, true).updated).toContain('/* keep */')
  })

  it.each(['<Other {...node.fields} />', '<PollBlock />', '<PollBlock {...wrong.fields} />'])(
    'still refuses an incompatible converter: %s',
    (jsx) => {
      const fragment = fragments[1]
      const wired = planEditorFragment(sources.richText, fragment).updated.replace(
        '<PollBlock {...node.fields} />',
        jsx,
      )
      expect(() => planEditorFragment(wired, fragment)).toThrow('conflicting converter')
      expect(() => planEditorFragment(wired, fragment, true, true)).toThrow('conflicting converter')
    },
  )

  it.each([
    sources.richText,
    sources.richText.replace(
      'DefaultNodeTypes | SerializedBlockNode<BannerProps | CodeProps>',
      'WithDefaultNodes<SerializedBlockNode<BannerProps> | SerializedBlockNode<CodeProps>>',
    ),
  ])('installs, detects drift, and reverses only its own edits (%#)', async (renderer) => {
    const { cwd, read } = await fixture(renderer)
    try {
      const check = () =>
        verifyInstalledPayloadFragments({ cwd, manifest: { payloadFragments: fragments } })
      expect((await check()).missingFragments).toHaveLength(6)
      await applyPayloadFragments(cwd, fragments)
      expect((await check()).isValid).toBe(true)
      const wired = await read('richText')
      expect(wired).toContain('poll: ({ node }) => <PollBlock {...node.fields} />')
      expect(wired).toContain("SerializedBlockNode<import('@/payload-types').PollBlock>")
      expect(await read('postsContent')).toContain('blocks: [Poll, Banner, Code, MediaBlock]')
      expect(await read('collections')).toContain('[PollVotes, Pages, Posts, Media]')
      await applyPayloadFragments(cwd, fragments)
      expect(await read('richText')).toBe(wired)
      await writeFile(
        path.join(cwd, editorHosts.richText),
        wired.replace("SerializedBlockNode<import('@/payload-types').PollBlock> | ", ''),
      )
      expect((await check()).missingFragments).toContain('richText.block:poll')
      await applyPayloadFragments(cwd, fragments)
      expect(await read('richText')).toBe(wired)
      await removePayloadFragments(cwd, fragments)
      await removePayloadFragments(cwd, fragments)
      expect(await read('richText')).toBe(renderer)
      expect(await read('postsContent')).toBe(sources.postsContent)
      expect(await read('collections')).toBe(sources.collections)
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })

  it.each([
    '// const jsxConverters = () => ({ blocks: {} })',
    sources.richText.replace('banner:', 'poll:'),
    sources.richText.replace('blocks: {', 'blocks: { ...other,'),
  ])('refuses missing, conflicting or computed anchors before writing (%#)', async (renderer) => {
    const { cwd, read } = await fixture(renderer)
    try {
      await expect(applyPayloadFragments(cwd, fragments)).rejects.toThrow('RichText')
      expect(await read('postsContent')).toBe(sources.postsContent)
      expect(await read('richText')).toBe(renderer)
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })
})
