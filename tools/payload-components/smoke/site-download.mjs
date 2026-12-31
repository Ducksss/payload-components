// Only preloaded by packed-binary tests. Exercise the real URL, response stream,
// checksum and extraction before a tag or any GitHub release asset exists.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const [, cli, command, slug] = process.argv
assert.equal(command, 'create-site')
const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
const installed = JSON.parse(await readFile(path.resolve(cli, '../../package.json'), 'utf8'))
assert.equal(installed.version, version)
const expected =
  'https://github.com/Ducksss/payload-components/releases/download/v' +
  version +
  '/' +
  slug +
  '.zip'
const requests = []
process.on('exit', () => {
  assert.deepEqual(requests, process.argv.includes('--dry-run') ? [] : [expected])
})
globalThis.fetch = async (url) => {
  requests.push(String(url))
  assert.equal(String(url), expected)
  const zip = await readFile(path.join(root, 'public/sites', slug + '.zip'))
  if (process.env.SITE_SMOKE_CORRUPT === '1') zip[10] ^= 1
  return new Response(zip, { headers: { 'content-length': String(zip.length) } })
}
