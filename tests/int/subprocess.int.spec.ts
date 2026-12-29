import type { ChildProcess } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { runCommand, terminateProcessTree } from '../../tools/payload-components/utils'

// Poll the real OS even while the command's deadline is paused.
const delay = promisify(setTimeout)
const spawnedPids = new Set<number>()

const isProcessAlive = (pid: number) => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

const waitForChildPid = async (filePath: string, timeoutMs: number) => {
  const deadline = Date.now() + timeoutMs

  while (Date.now() < deadline) {
    try {
      const pid = Number(await readFile(filePath, 'utf8'))
      // An empty file is visible between create and write. Never signal PID 0.
      if (Number.isSafeInteger(pid) && pid > 0) return pid
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
    await delay(20)
  }

  throw new Error(`Timed out waiting for ${filePath}`)
}

const waitForProcessExit = async (pid: number, timeoutMs: number) => {
  const deadline = Date.now() + timeoutMs

  while (Date.now() < deadline && isProcessAlive(pid)) {
    await delay(20)
  }

  return !isProcessAlive(pid)
}

describe('CLI subprocess cleanup', () => {
  afterEach(async () => {
    vi.restoreAllMocks()

    for (const pid of spawnedPids) {
      if (isProcessAlive(pid)) {
        try {
          process.kill(pid, 'SIGKILL')
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'ESRCH') throw error
        }
      }
    }
    spawnedPids.clear()
  })

  /* Windows has no process groups, and taskkill must not be aimed at a made-up pid. */
  it.skipIf(process.platform === 'win32')(
    'treats an EPERM process-group probe as completed cleanup',
    async () => {
      const child = {
        exitCode: null,
        once: vi.fn(),
        pid: 123,
        signalCode: null,
      } as unknown as ChildProcess
      const processKill = vi.spyOn(process, 'kill')

      processKill.mockReturnValueOnce(true).mockImplementationOnce(() => {
        throw Object.assign(new Error('operation not permitted'), { code: 'EPERM' })
      })

      await expect(terminateProcessTree(child, 0)).resolves.toBe(true)
    },
  )

  it.each(['timeout', 'abort'] as const)(
    'terminates the command process tree on %s',
    async (reason) => {
      const dir = await mkdtemp(path.join(os.tmpdir(), 'payload-components-child-'))
      const pidFile = path.join(dir, 'pid')
      // The grandchild reports its own PID and holds the parent open. Bound its
      // lifetime in case the test runner itself is interrupted.
      const childScript = [
        "require('node:fs').writeFileSync(process.argv[1], String(process.pid))",
        'setTimeout(() => {}, 30_000)',
      ].join(';')
      const parentScript = [
        "const { spawn } = require('node:child_process')",
        "spawn(process.execPath, ['--eval', process.argv[1], process.argv[2]], { stdio: 'ignore' })",
      ].join(';')
      const controller = new AbortController()
      // A cold Windows runner can take longer than 250ms just to start Node.
      // Pause the deadline until we have a live descendant to actually stop.
      if (reason === 'timeout') vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      const outcome = runCommand({
        args: ['--eval', parentScript, childScript, pidFile],
        command: process.execPath,
        cwd: process.cwd(),
        signal: controller.signal,
        timeoutMs: reason === 'timeout' ? 250 : 15_000,
      }).catch((error: unknown) => error)

      try {
        const childPid = await waitForChildPid(pidFile, 10_000)
        spawnedPids.add(childPid)
        expect(isProcessAlive(childPid)).toBe(true)

        if (reason === 'timeout') {
          // Let cleanup timers run while the OS reaps the real processes.
          vi.setTimerTickMode('interval')
          vi.advanceTimersByTime(250)
          expect(await outcome).toMatchObject({
            message: expect.stringContaining('timed out after 250ms'),
          })
        } else {
          controller.abort()
          expect(await outcome).toMatchObject({ name: 'AbortError' })
        }
        await expect(waitForProcessExit(childPid, 2_000)).resolves.toBe(true)
        spawnedPids.delete(childPid)
      } finally {
        vi.useRealTimers()
        controller.abort()
        await outcome
        await rm(dir, { force: true, recursive: true })
      }
    },
    20_000,
  )

  it('captures stdout and stderr for integration CLI assertions', async () => {
    const result = await runCommand({
      args: ['--eval', "process.stdout.write('out'); process.stderr.write('err')"],
      captureOutput: true,
      command: process.execPath,
      cwd: process.cwd(),
      timeoutMs: 1_000,
    })

    expect(result).toEqual({ stderr: 'err', stdout: 'out' })
  })

  it('tolerates EPIPE when a command closes stdin before consuming it', async () => {
    const result = await runCommand({
      args: ['--eval', 'process.stdin.destroy(); setTimeout(() => process.exit(0), 25)'],
      captureOutput: true,
      command: process.execPath,
      cwd: process.cwd(),
      stdin: 'x'.repeat(8 * 1024 * 1024),
      timeoutMs: 2_000,
    })

    expect(result).toEqual({ stderr: '', stdout: '' })
  })
})
