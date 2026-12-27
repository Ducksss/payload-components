import type { ChildProcess } from 'node:child_process'
import { chmod, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { runCommand, terminateProcessTree } from '../../tools/payload-components/utils'
import { createInstallFixture } from './payload-components-fixture'

/* Issue #655: `add` failed on Windows, twice over. These run on every platform
 * and hold the rules that keep it working there. */

const cliDir = path.join(process.cwd(), 'tools', 'payload-components')
const realPlatform = process.platform
const tempDirs: string[] = []

afterEach(async () => {
  vi.restoreAllMocks()
  Object.defineProperty(process, 'platform', { value: realPlatform })
  vi.unstubAllEnvs()
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { force: true, recursive: true })))
})

const sourceFiles = async (dir: string): Promise<string[]> => {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    entries.map((entry) => {
      const entryPath = path.join(dir, entry.name)
      if (entry.isDirectory()) return sourceFiles(entryPath)
      return entry.name.endsWith('.ts') ? [entryPath] : []
    }),
  )
  return files.flat()
}

describe('running commands on Windows', () => {
  it('starts every program through cross-spawn', async () => {
    /* npx, npm, pnpm and yarn are .cmd files on Windows, and Node's own spawn
       fails on them with ENOENT. spawnSync is allowed for taskkill.exe only. */
    const offenders: string[] = []

    for (const file of await sourceFiles(cliDir)) {
      const source = await readFile(file, 'utf8')
      const imported = /import (?!type )\{([^}]*)\} from '(?:node:)?child_process'/.exec(
        source,
      )?.[1]
      const values = (imported ?? '')
        .split(',')
        .map((name) => name.trim())
        .filter((name) => name && !name.startsWith('type '))
      const allowed = path.relative(cliDir, file) === 'utils.ts' ? ['spawnSync'] : []

      for (const name of values.filter((value) => !allowed.includes(value))) {
        offenders.push(`${path.relative(cliDir, file)} imports ${name}`)
      }
    }

    expect(offenders).toEqual([])
    const utils = await readFile(path.join(cliDir, 'utils.ts'), 'utf8')
    expect(utils).toContain("import spawn from 'cross-spawn'")
    expect(utils.match(/spawnSync\(/g)).toHaveLength(1)
    expect(utils).toContain('spawnSync(taskkill,')
  })

  it('passes awkward arguments through unchanged', async () => {
    const parent = await mkdtemp(path.join(os.tmpdir(), 'payload-components-windows-'))
    const dir = path.join(parent, 'Ann & Co (site)')
    const awkward = ['a b', 'x & y', '100%', '%PATH%', '^1.2.0', '(z)', 'say "hi"', 'end\\']
    const command = path.join(dir, realPlatform === 'win32' ? 'show.cmd' : 'show')

    tempDirs.push(parent)
    await mkdir(dir)
    await writeFile(
      path.join(dir, 'show.cjs'),
      "require('node:fs').writeFileSync('args.json', JSON.stringify(process.argv.slice(2)))\n",
    )
    /* On Windows this has the shape of npm's own npx.cmd: a batch file that
       forwards its arguments to node. */
    await writeFile(
      command,
      realPlatform === 'win32'
        ? '@echo off\r\nnode "%~dp0show.cjs" %*\r\n'
        : '#!/bin/sh\nexec node "$(dirname "$0")/show.cjs" "$@"\n',
    )
    await chmod(command, 0o755)

    await runCommand({ args: awkward, captureOutput: true, command, cwd: dir, timeoutMs: 30_000 })

    expect(JSON.parse(await readFile(path.join(dir, 'args.json'), 'utf8'))).toEqual(awkward)
  }, 40_000)

  it.skipIf(realPlatform === 'win32')(
    'ends the whole process tree, not just the cmd.exe wrapper',
    async () => {
      const systemRoot = await mkdtemp(path.join(os.tmpdir(), 'payload-components-windows-'))
      const taskkill = path.join(systemRoot, 'System32', 'taskkill.exe')
      const log = path.join(systemRoot, 'taskkill.log')
      const child = {
        exitCode: null as number | null,
        kill: vi.fn(),
        once: vi.fn(),
        pid: 4242,
        signalCode: null,
      }
      const stop = () => terminateProcessTree(child as unknown as ChildProcess, 0)

      tempDirs.push(systemRoot)
      await mkdir(path.dirname(taskkill))
      await writeFile(taskkill, `#!/bin/sh\necho "$@" >> "${log}"\n`)
      await chmod(taskkill, 0o755)
      vi.stubEnv('SystemRoot', systemRoot)
      Object.defineProperty(process, 'platform', { value: 'win32' })

      expect(await stop()).toBe(true)
      expect(new Set((await readFile(log, 'utf8')).trim().split('\n'))).toEqual(
        new Set(['/pid 4242 /T /F']),
      )
      expect(child.kill).not.toHaveBeenCalled()

      /* An exited child's pid may belong to another program by now. */
      await rm(log)
      child.exitCode = 1
      expect(await stop()).toBe(false)
      await expect(readFile(log, 'utf8')).rejects.toThrow('ENOENT')
      expect(child.kill).not.toHaveBeenCalled()

      /* Without taskkill, stopping the wrapper is still better than nothing,
         but the caller has to know that the rest may still be running. */
      child.exitCode = null
      await rm(taskkill)
      expect(await stop()).toBe(false)
      expect(child.kill).toHaveBeenCalledWith('SIGTERM')
    },
  )

  it('preserves the update backup until recovery if a timed-out generator may still write', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic', { preseedSource: true })
    tempDirs.push(fixtureDir)
    const { runCli } = await import('../../tools/payload-components/cli')
    const postInstall = await import('../../tools/payload-components/post-install')
    const generate = vi.spyOn(postInstall, 'runPostInstallScript').mockResolvedValue(undefined)
    const output: string[] = []
    const run = (...argv: string[]) =>
      runCli({ argv, defaultCwd: fixtureDir, write: (line) => output.push(line) })
    const types = path.join(fixtureDir, 'src/payload-types.ts')
    const state = path.join(fixtureDir, '.payload-components/state.json')
    const backup = path.join(fixtureDir, '.payload-components/update-backup.json')
    await run('add', 'hero-basic')
    const originalState = await readFile(state)
    await writeFile(types, 'original types')

    generate.mockImplementationOnce(async () => {
      await writeFile(types, 'generator started')
      /* Hide taskkill from the CLI, while keeping the real Windows folder
         available to the child. Only the wrapper can be stopped. */
      const env = { ...process.env }
      vi.stubEnv('SystemRoot', path.join(fixtureDir, 'no-windows'))
      Object.defineProperty(process, 'platform', { value: 'win32' })
      try {
        await runCommand({
          args: ['--eval', 'setInterval(() => {}, 1000)'],
          captureOutput: true,
          command: process.execPath,
          cwd: fixtureDir,
          env,
          timeoutMs: 250,
        })
      } finally {
        Object.defineProperty(process, 'platform', { value: realPlatform })
        vi.unstubAllEnvs()
      }
    })
    await expect(run('update', 'hero-basic')).rejects.toThrow(
      /timed out after 250ms[\s\S]*may still be running[\s\S]*update --recover/,
    )
    expect(output.join('')).not.toContain('Safest retry')
    expect(await readFile(types, 'utf8')).toBe('generator started')
    await expect(readFile(backup)).resolves.toBeDefined()
    await expect(run('add', 'hero-basic')).rejects.toThrow('update --recover')

    // A surviving generator writes again after the wrapper exits.
    await writeFile(types, 'late write')
    await expect(run('update', '--recover')).resolves.toBe(0)
    expect(await readFile(types, 'utf8')).toBe('original types')
    expect(await readFile(state)).toEqual(originalState)
    await expect(readFile(backup)).rejects.toMatchObject({ code: 'ENOENT' })

    // After recovery, an ordinary generator failure still rolls back automatically.
    generate.mockImplementationOnce(async () => {
      await writeFile(types, 'failed generation')
      throw new Error('generator failed')
    })
    await expect(run('update', 'hero-basic')).rejects.toThrow(/generator failed.*were restored/)
    expect(await readFile(types, 'utf8')).toBe('original types')
    expect(await readFile(state)).toEqual(originalState)
    await expect(readFile(backup)).rejects.toMatchObject({ code: 'ENOENT' })
  }, 10_000)
})

describe('handing a block to shadcn on Windows', () => {
  it('names the built item so that shadcn cannot take it for a web address', async () => {
    const outputDir = await mkdtemp(path.join(os.tmpdir(), 'payload-components-windows-'))
    const targetDir = path.join(outputDir, 'target')
    const itemFilePath = path.join(outputDir, 'content-columns.json')
    const runCommand = vi.fn().mockResolvedValue(undefined)

    tempDirs.push(outputDir)
    await mkdir(targetDir)
    await writeFile(path.join(targetDir, 'package.json'), '{}\n')
    await writeFile(path.join(targetDir, 'package-lock.json'), '{}\n')
    await writeFile(path.join(targetDir, 'components.json'), '{}\n')
    await writeFile(itemFilePath, `${JSON.stringify({ files: [], name: 'content-columns' })}\n`)
    vi.resetModules()
    vi.doMock('../../tools/payload-components/utils', async (importOriginal) => ({
      ...(await importOriginal<typeof import('../../tools/payload-components/utils')>()),
      runCommand,
    }))

    try {
      const { installRegistryItem } = await import('../../tools/payload-components/registry')
      await installRegistryItem({ itemFilePath, packageManager: 'npm', targetDir })
    } finally {
      vi.doUnmock('../../tools/payload-components/utils')
      vi.resetModules()
    }

    const { args, cwd } = runCommand.mock.calls[0][0] as { args: string[]; cwd: string }
    const item = args[args.indexOf('add') + 1]

    /* The rule shadcn applies, on the path it used to be given. */
    expect(URL.canParse('C:\\Users\\a\\Temp\\content-columns.json')).toBe(true)
    expect(URL.canParse(item)).toBe(false)
    expect(path.win32.isAbsolute(item)).toBe(false)
    expect(path.resolve(cwd, item)).toBe(itemFilePath)
  })
})
