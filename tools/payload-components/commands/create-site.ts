import { randomBytes } from 'node:crypto'
import { lstatSync, statSync } from 'node:fs'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { writeCommandOutput } from '../command-output'
import { unpackSite } from '../sites/archive'
import { validateSite } from '../sites/validate'
import { loadTemplateManifest } from '../templates'

// tsup replaces this and eliminates the build-only module from the npm binary.
declare const __PACKED_SITES__: boolean | undefined

export async function createSiteCommand({
  cwd,
  templateSlug,
  directory = templateSlug,
  dryRun = false,
}: {
  cwd: string
  templateSlug: string
  directory?: string
  dryRun?: boolean
}) {
  const manifest = await loadTemplateManifest(templateSlug)
  const target = path.resolve(cwd, directory)
  const parent = path.dirname(target)
  if (!statSync(parent, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`Create the parent directory first: ${parent}`)
  }
  if (lstatSync(target, { throwIfNoEntry: false })) {
    throw new Error(`Destination already exists: ${target}. Choose a new directory.`)
  }
  if (!dryRun) {
    const files =
      typeof __PACKED_SITES__ !== 'undefined' && __PACKED_SITES__
        ? await unpackSite(manifest)
        : await (await import('../sites/generate')).generateSite(manifest)
    validateSite(files)

    // Non-recursive mkdir is the exclusive claim. Never clean up a destination
    // that another invocation created between the existence check and mkdir.
    await mkdir(target, { mode: 0o700 })
    try {
      for (const [name, data] of files) {
        const file = path.join(target, name)
        await mkdir(path.dirname(file), { recursive: true })
        await writeFile(file, data, { flag: 'wx' })
      }
      await writeFile(
        path.join(target, '.env'),
        `PAYLOAD_SECRET=${randomBytes(32).toString('hex')}\n`,
        {
          mode: 0o600,
          flag: 'wx',
        },
      )
    } catch (error) {
      await rm(target, { force: true, recursive: true })
      throw error
    }
  }

  writeCommandOutput(
    [
      `${dryRun ? 'Would create' : 'Created'} ${manifest.title} in ${target}`,
      `${manifest.pages.length} pages · ${manifest.components.length} blocks · Payload CMS, SQLite and Next.js`,
      `Routes: ${manifest.pages.map(({ path }) => '/' + path).join(', ')}`,
      'Includes local artwork, fonts, navigation, theme and a private .env.',
      ...(dryRun
        ? ['Dry run. No files written.']
        : [
            '',
            'From the new directory, install dependencies and publish the sample pages locally:',
            '  pnpm install',
            '  pnpm seed',
            '  pnpm dev',
            '',
            'Open /admin on the local server to create your first user before deployment.',
          ]),
      '',
    ].join('\n'),
  )
}
