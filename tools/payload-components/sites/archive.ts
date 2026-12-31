import { createHash } from 'node:crypto'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { unzipSync } from 'fflate'

import { readJsonFile, repoRoot } from '../utils'
import type { TemplateInstallManifest } from '../templates'
import type { SiteContext } from './types'

export const siteDir = path.join(repoRoot, 'dist', 'sites')
const maxBytes = 32 * 1024 * 1024
const digest = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex')

type SiteIndex = { revision: number; version: string; bytes: number; sha256: string }

export function siteIndex(zip: Uint8Array, revision: number, version: string): SiteIndex {
  if (!zip.length || zip.length > maxBytes) throw new Error('Unexpected template ZIP size.')
  return { revision, version, bytes: zip.length, sha256: digest(zip) }
}

class TransientDownloadError extends Error {}

// The only authority for size and digest is the installed CLI. Cap the stream
// even if an intermediary removes Content-Length or supplies a different value.
async function download(url: string, bytes: number): Promise<Uint8Array> {
  const response = await fetch(url, { signal: AbortSignal.timeout(180_000) })
  if (response.status !== 200 || !response.body) {
    await response.body?.cancel()
    const transient = response.status >= 500 || response.status === 408 || response.status === 429
    const Failure = transient ? TransientDownloadError : Error
    throw new Failure(`HTTP ${response.status} while downloading the template.`)
  }
  const reader = response.body.getReader()
  const zip = new Uint8Array(bytes)
  let offset = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (offset + value.length > bytes) throw new Error('Template ZIP exceeds its expected size.')
      zip.set(value, offset)
      offset += value.length
    }
  } finally {
    await reader.cancel().catch(() => {})
  }
  if (offset !== bytes) throw new Error('Incomplete template ZIP.')
  return zip
}

export async function fetchSite(
  { slug, revision }: Pick<TemplateInstallManifest, 'slug' | 'revision'>,
  index: SiteIndex,
  version: string,
  retry = false,
): Promise<SiteContext['files']> {
  if (
    index.revision !== revision ||
    index.version !== version ||
    !Number.isSafeInteger(index.bytes) ||
    index.bytes < 1 ||
    index.bytes > maxBytes ||
    !/^[a-f0-9]{64}$/.test(index.sha256)
  ) {
    throw new Error(`Invalid release metadata for "${slug}". Reinstall the CLI.`)
  }
  const url = `https://github.com/Ducksss/payload-components/releases/download/v${version}/${slug}.zip`
  let zip: Uint8Array
  try {
    zip = await download(url, index.bytes)
  } catch (error) {
    // Release verification checks the whole catalog. Retry a transient
    // response, transport failure or deadline once, never a bad archive.
    if (
      retry &&
      (error instanceof TransientDownloadError ||
        error instanceof TypeError ||
        (error instanceof Error && error.name === 'TimeoutError'))
    ) {
      await delay(2000)
      return fetchSite({ slug, revision }, index, version)
    }
    const reason = error instanceof Error ? error.message : String(error)
    const cause = error instanceof Error ? error.cause : undefined
    const code = cause instanceof Error && 'code' in cause ? ` (${cause.code})` : ''
    throw new Error(
      `Could not download ${url}. ${reason}${code}\n` +
        `For the current design, choose “Download project ZIP” at https://www.payload-components.xyz/templates/${slug}`,
      { cause: error },
    )
  }

  // Never give the ZIP decoder unverified input. The generator validated this
  // exact archive's project paths before the release index was written.
  if (digest(zip) !== index.sha256) {
    throw new Error(`SHA-256 mismatch for ${url}. No project files were written.`)
  }
  const files: SiteContext['files'] = new Map()
  const prefix = slug + '/'
  for (const [name, data] of Object.entries(unzipSync(zip))) {
    if (!name.startsWith(prefix)) throw new Error(`Unexpected ZIP entry "${name}".`)
    files.set(name.slice(prefix.length), data)
  }
  return files
}

export async function unpackSite(manifest: TemplateInstallManifest, { retry = false } = {}) {
  const [index, pkg] = await Promise.all([
    readJsonFile<SiteIndex>(path.join(siteDir, manifest.slug + '.json')),
    readJsonFile<{ version: string }>(path.join(repoRoot, 'package.json')),
  ])
  return fetchSite(manifest, index, pkg.version, retry)
}
