import { existsSync } from 'node:fs'
import { readdir, readFile, rm } from 'node:fs/promises'
import { isBuiltin } from 'node:module'
import path from 'node:path'

import semver from 'semver'
import { describe, expect, it } from 'vitest'

import { heroBasicDemoContent } from '../../src/lib/demo-content'
import { loadManifest } from '../../tools/payload-components/manifest'
import { shadcnCliPackage } from '../../tools/payload-components/utils'

const repoRoot = process.cwd()

type RegistryFile = {
  content?: string
  path: string
  target?: string
  type: string
}

type RegistryItem = {
  $schema?: string
  dependencies?: string[]
  description?: string
  docs?: string
  files?: RegistryFile[]
  meta?: {
    payloadComponent?: {
      installCommand?: string
      postInstall?: string[]
      requiresPayloadComponentWrapper?: boolean
      supportedTargets?: string[]
    }
  }
  name: string
  registryDependencies?: string[]
  title?: string
  type?: string
}

type RegistryDefinition = {
  $schema?: string
  homepage: string
  items: RegistryItem[]
  name: string
}

const readJson = async <T>(filePath: string): Promise<T> =>
  JSON.parse(await readFile(filePath, 'utf8')) as T

const manifestNames = async () =>
  (await readdir(path.join(repoRoot, 'payload-components', 'manifests')))
    .filter((entry) => entry.endsWith('.json'))
    .map((entry) => entry.replace(/\.json$/, ''))
    .sort()

const expectPortableRelativePath = (filePath: string) => {
  expect(filePath).not.toMatch(/^([a-zA-Z]:)?[\\/]/)
  expect(filePath).not.toMatch(/(^|\/)\.\.(\/|$)/)
}

const publicShadcnDependencies = new Set(['badge', 'button', 'card', 'input', 'textarea'])

const registryDependenciesFromImports = async (item: RegistryItem) => {
  const dependencies = new Set<string>()

  for (const file of item.files ?? []) {
    const source = await readFile(path.join(repoRoot, file.path), 'utf8')

    for (const match of source.matchAll(/@\/components\/ui\/([a-z0-9-]+)/g)) {
      if (publicShadcnDependencies.has(match[1])) {
        dependencies.add(match[1])
      }
    }
  }

  return [...dependencies].sort()
}

/* Packages every supported host already provides: the declared peers, React,
 * and Payload's generated config alias. Anything else a shipped file imports
 * must be declared, or a project without it (a bare `init --scaffold` app, a
 * direct shadcn install) receives code that cannot compile. */
const hostProvidedPackages = new Set(['@payload-config', 'next', 'payload', 'react'])

const npmDependenciesFromImports = async (item: RegistryItem) => {
  const dependencies = new Set<string>()

  for (const file of item.files ?? []) {
    const source = await readFile(path.join(repoRoot, file.path), 'utf8')

    for (const match of source.matchAll(/\bfrom\s+'([^'.][^']*)'/g)) {
      if (match[1].startsWith('@/') || isBuiltin(match[1])) continue
      const segments = match[1].split('/')
      const packageName = match[1].startsWith('@') ? segments.slice(0, 2).join('/') : segments[0]
      if (!hostProvidedPackages.has(packageName)) dependencies.add(packageName)
    }
  }

  return [...dependencies].sort()
}

describe('public shadcn registry publication', () => {
  it('has deterministic scripts for building, checking, and publishing registry artifacts', async () => {
    const packageJson = await readJson<{
      devDependencies?: Record<string, string>
      scripts?: Record<string, string>
    }>(path.join(repoRoot, 'package.json'))

    // The shadcn pin is single-sourced from this devDependency: tsup inlines it
    // into the published CLI, so `payload-components add` and `registry:build`
    // cannot drift apart. Assert it stays an exact version — a range would make
    // the generated registry artifacts non-deterministic — and that the CLI
    // package spec still tracks it. Bumping shadcn is a one-line change here.
    const shadcnPin = packageJson.devDependencies?.shadcn

    expect(shadcnPin).toMatch(/^\d+\.\d+\.\d+$/)
    expect(shadcnCliPackage).toBe(`shadcn@${shadcnPin}`)
    expect(packageJson.scripts?.['registry:build']).toBe(
      'cross-env NODE_OPTIONS=--no-deprecation pnpm exec shadcn build payload-components/registry.json --output public/r --cwd .',
    )
    expect(packageJson.scripts?.['registry:check']).toBe(
      'cross-env NODE_OPTIONS=--no-deprecation tsx tools/payload-components/check-public-registry.ts',
    )
    expect(packageJson.scripts?.prebuild).toBe(
      'pnpm source:build && pnpm registry:build && pnpm sites:build',
    )
    expect(packageJson.scripts?.predev).toBe('pnpm sites:build')
    expect(packageJson.scripts?.['sites:build']).toContain('sites/build-downloads.ts')
  })

  /* shadcn ships each component for Radix, Base UI (its default since July 2026)
   * and React Aria. These five take the same props in all three. Others do not:
   * the accordion's `type` and `collapsible` exist only in Radix, so six blocks
   * failed to type-check in new projects. Check a component against all three
   * before adding it to the set. React Aria's button also has no `disabled`; put
   * the control in a `<fieldset disabled>` instead. */
  it('uses only shadcn components and props that work in every shadcn library', async () => {
    const registry = await readJson<RegistryDefinition>(
      path.join(repoRoot, 'payload-components', 'registry.json'),
    )
    const problems: string[] = []

    for (const item of registry.items) {
      for (const file of item.files ?? []) {
        const source = await readFile(path.join(repoRoot, file.path), 'utf8')

        for (const [, component] of source.matchAll(/@\/components\/ui\/([a-z0-9-]+)/g)) {
          // Some blocks bring their own helper into components/ui; that one is ours.
          const shipped = item.files?.some(
            ({ target }) => target === `~/src/components/ui/${component}.tsx`,
          )

          if (!shipped && !publicShadcnDependencies.has(component)) {
            problems.push(`${item.name}: ${component} (${file.path})`)
          }
        }
        for (const [use] of source.matchAll(
          /\basChild\b|<(?:Button|Input|Textarea)\b[^>]*\sdisabled\b|from '(?:@radix-ui|radix-ui|@base-ui)[^']*'/g,
        )) {
          problems.push(`${item.name}: ${use} (${file.path})`)
        }
      }
      for (const dependency of item.registryDependencies ?? []) {
        if (!publicShadcnDependencies.has(dependency)) {
          problems.push(`${item.name}: registryDependencies ${dependency}`)
        }
      }
    }

    expect(problems).toEqual([])
  })

  it('delivers the same editable Hero Basic copy and labels as the catalog', async () => {
    const manifest = await loadManifest('hero-basic')
    expect(manifest.sampleContent).toMatchObject(heroBasicDemoContent)
  })

  it('defines directory-ready registry item metadata without embedded file content', async () => {
    const registry = await readJson<RegistryDefinition>(
      path.join(repoRoot, 'payload-components', 'registry.json'),
    )

    expect(registry).toMatchObject({
      $schema: 'https://ui.shadcn.com/schema/registry.json',
      homepage: 'https://www.payload-components.xyz',
      name: 'payload-components',
    })
    await expect(manifestNames()).resolves.toEqual(registry.items.map((item) => item.name).sort())
    const { devDependencies } = await readJson<{ devDependencies: Record<string, string> }>(
      path.join(repoRoot, 'package.json'),
    )

    for (const item of registry.items) {
      const manifest = await loadManifest(item.name)
      expect(item.type).toBe(
        manifest.installMode === 'file-only' ? 'registry:component' : 'registry:block',
      )
      expect(item.title).toBeTruthy()
      expect(item.description).toBeTruthy()
      expect(item.docs).toContain(`payload-components add ${item.name}`)
      expect(item.docs).toContain(`${registry.homepage}/r/${item.name}.json`)
      expect(item.docs).not.toContain('<your-domain>')
      expect(item.description).not.toMatch(/proof.of.concept/i)
      await expect(registryDependenciesFromImports(item)).resolves.toEqual(
        [...(item.registryDependencies ?? [])].sort(),
      )
      const importedPackages = await npmDependenciesFromImports(item)
      expect([...(item.dependencies ?? [])].sort(), item.name).toEqual(importedPackages)
      expect(Object.keys(manifest.dependencies).sort(), item.name).toEqual(importedPackages)
      /* Floors follow the icons or APIs each item uses (lucide-react: 0.378.0, the oldest
         website-template pin; 0.418.0 where IdCard is imported). The ceiling must still admit
         the version this repo builds against, so a range cannot strand current releases. */
      for (const [packageName, range] of Object.entries(manifest.dependencies)) {
        const repoVersion = semver.minVersion(devDependencies[packageName] ?? '')
        expect(repoVersion, `${item.name}: ${packageName} is not a devDependency`).toBeTruthy()
        expect(semver.satisfies(repoVersion!, range), `${item.name}: ${packageName}@${range}`).toBe(
          true,
        )
      }
      expect(item.meta?.payloadComponent).toMatchObject({
        installCommand: `payload-components add ${item.name}`,
        postInstall: manifest.postInstall,
        requiresPayloadComponentWrapper: manifest.installMode !== 'file-only',
        supportedTargets: manifest.supportedTargets,
      })

      expect(item.files?.length).toBeGreaterThan(0)

      for (const file of item.files ?? []) {
        expect(file.content).toBeUndefined()
        expect(file.target).toBeTruthy()
        const target = file.target ?? ''
        expectPortableRelativePath(file.path)
        expectPortableRelativePath(target)
        // Block source lives under source/blocks/; a variant may also ship shared UI
        // primitives under source/components/ (e.g. the marquee's InfiniteSlider).
        expect(file.path).toMatch(/^payload-components\/source\/(blocks|components)\//)
        expect(target).toBe(file.path.replace(/^payload-components\/source/, '~/src'))
        expect(file.type).toBe('registry:file')
      }
    }
  })

  it('generates a flat public registry that matches the source registry', async () => {
    const { buildRegistryForCheck } =
      await import('../../tools/payload-components/check-public-registry')
    const sourceRegistry = await readJson<RegistryDefinition>(
      path.join(repoRoot, 'payload-components', 'registry.json'),
    )
    const publicRegistryDir = await buildRegistryForCheck()
    const publicRegistryPath = path.join(publicRegistryDir, 'registry.json')

    try {
      expect(existsSync(publicRegistryPath)).toBe(true)

      const publicRegistry = await readJson<RegistryDefinition>(publicRegistryPath)
      expect(publicRegistry).toEqual(sourceRegistry)

      for (const registryItem of sourceRegistry.items) {
        const publicItemPath = path.join(publicRegistryDir, `${registryItem.name}.json`)

        expect(existsSync(publicItemPath)).toBe(true)

        const publicItem = await readJson<RegistryItem>(publicItemPath)

        expect(publicItem).toMatchObject({
          $schema: 'https://ui.shadcn.com/schema/registry-item.json',
          description: registryItem.description,
          docs: registryItem.docs,
          meta: registryItem.meta,
          name: registryItem.name,
          registryDependencies: registryItem.registryDependencies,
          title: registryItem.title,
          type: registryItem.type,
        })
        expect(publicItem.files?.length).toBe(registryItem.files?.length)

        for (const generatedFile of publicItem.files ?? []) {
          const sourceFile = registryItem.files?.find((file) => file.path === generatedFile.path)

          expect(sourceFile).toBeTruthy()
          expect(generatedFile.type).toBe(sourceFile?.type)
          expect(generatedFile.target).toBe(sourceFile?.target)
          expect(generatedFile.content).toBe(
            await readFile(path.join(repoRoot, generatedFile.path), 'utf8'),
          )
        }
      }
    } finally {
      await rm(publicRegistryDir, {
        force: true,
        recursive: true,
      })
    }
  }, 30000)
})
