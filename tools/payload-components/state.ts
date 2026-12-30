import { assertInstallState } from './state-schema'
import { realpath } from 'node:fs/promises'
import path from 'node:path'

import type {
  InstallError,
  InstallState,
  InstallStateEntry,
  InstallStateV1,
  InstallStateV2,
  InstallStateV3,
  InstallStage,
  ComponentManifest,
} from './types'

import { CURRENT_ALPHA_TARGET_ID, SHARED_PATCHED_FILES } from './constants'
import { resolveRecordedFileHashes, snapshotInstalledFiles } from './component-files'
import { readSafeProjectFile, writeSafeProjectJsonFile } from './safe-path'
import { readJsonFile, repoRoot } from './utils'

// Return a fresh object every time: callers (recordInstall*) mutate the loaded
// state in place, so handing out a shared singleton would leak entries across
// loads within a single process.
const createDefaultState = (): InstallState => ({
  components: {},
  version: 4,
})

const normalizeFileList = (files: string[]) => [...new Set(files)].sort()
const normalizeFileHashes = (fileHashes: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(fileHashes).sort(([left], [right]) => left.localeCompare(right)),
  )

const getManifestPath = (componentName: string) =>
  path.join(repoRoot, 'payload-components', 'manifests', `${componentName}.json`)

const getEntryBase = ({
  manifest,
  targetId,
}: {
  manifest: Pick<ComponentManifest, 'name' | 'registryItemName' | 'version'>
  targetId: string
}) => ({
  manifestVersion: manifest.version,
  registryItemName: manifest.registryItemName,
  targetId,
})

const migrateLegacyEntry = async ({
  componentName,
  legacyEntry,
}: {
  componentName: string
  legacyEntry: InstallStateV1['components'][string]
}): Promise<InstallStateEntry> => {
  let registryItemName = componentName

  try {
    const manifest = await readJsonFile<ComponentManifest>(getManifestPath(componentName))
    registryItemName = manifest.registryItemName
  } catch {
    // Fall back to the legacy component name when the manifest is unavailable.
  }

  const patchedFiles = normalizeFileList(
    legacyEntry.touchedFiles.filter((filePath) => SHARED_PATCHED_FILES.includes(filePath as never)),
  )

  return {
    fileHashes: {},
    installedAt: legacyEntry.status === 'installed' ? legacyEntry.installedAt : null,
    lastAttemptAt: legacyEntry.installedAt,
    lastError: null,
    manifestVersion: legacyEntry.manifestVersion,
    patchedFiles,
    registryItemName,
    status: legacyEntry.status,
    targetId: CURRENT_ALPHA_TARGET_ID,
  }
}

const migrateLegacyState = async (state: InstallStateV1): Promise<InstallState> => {
  const migratedEntries = await Promise.all(
    Object.entries(state.components).map(async ([componentName, legacyEntry]) => {
      const migratedEntry = await migrateLegacyEntry({
        componentName,
        legacyEntry,
      })

      return [componentName, migratedEntry] as const
    }),
  )

  return {
    components: Object.fromEntries(migratedEntries),
    version: 4,
  }
}

const migrateV2State = (state: InstallStateV2): InstallState => ({
  components: Object.fromEntries(
    Object.entries(state.components).map(([componentName, entry]) => [
      componentName,
      { ...entry, fileHashes: {} },
    ]),
  ),
  version: 4,
})

const migrateV3State = (state: InstallStateV3): InstallState => ({
  components: state.components,
  version: 4,
})

const normalizeState = (state: InstallState): InstallState => ({
  ...(state.base
    ? {
        base: {
          ...state.base,
          fileHashes: normalizeFileHashes(state.base.fileHashes),
        },
      }
    : {}),
  version: 4,
  components: Object.fromEntries(
    Object.entries(state.components).map(([componentName, entry]) => [
      componentName,
      {
        ...entry,
        fileHashes: normalizeFileHashes(entry.fileHashes),
        lastError: entry.lastError ?? null,
        patchedFiles: normalizeFileList(entry.patchedFiles),
      },
    ]),
  ),
})

const upsertEntry = ({
  fileHashes,
  installedAt,
  lastAttemptAt,
  lastError,
  localized,
  manifest,
  patchedFiles,
  status,
  targetId,
}: {
  fileHashes: Record<string, string>
  installedAt: string | null
  lastAttemptAt: string
  lastError: InstallError | null
  localized?: boolean
  manifest: Pick<ComponentManifest, 'name' | 'registryItemName' | 'version'>
  patchedFiles: string[]
  status: InstallStateEntry['status']
  targetId: string
}): InstallStateEntry => ({
  ...getEntryBase({
    manifest,
    targetId,
  }),
  fileHashes: normalizeFileHashes(fileHashes),
  installedAt,
  lastAttemptAt,
  lastError,
  ...(localized ? { localized: true } : {}),
  localizationPolicy: 'semantic-v1' as const,
  patchedFiles: normalizeFileList(patchedFiles),
  status,
})

export const getStatePath = (cwd: string) => path.join(cwd, '.payload-components', 'state.json')

export const loadState = async (cwd: string): Promise<InstallState> => {
  const statePath = getStatePath(cwd)

  let rawState: InstallState | InstallStateV1 | InstallStateV2 | InstallStateV3

  try {
    rawState = JSON.parse(await readSafeProjectFile({ cwd, filePath: statePath })) as
      InstallState | InstallStateV1 | InstallStateV2 | InstallStateV3
  } catch (error) {
    if (error instanceof Error && (error as NodeJS.ErrnoException).code === 'ENOENT') {
      return createDefaultState()
    }

    if (/Refusing unsafe project path/.test(error instanceof Error ? error.message : '')) {
      throw error
    }

    throw new Error(
      `Cannot read install state at ${statePath}. Refusing to discard recorded file ownership; repair or restore this JSON before retrying.`,
      { cause: error },
    )
  }

  assertInstallState(rawState)

  if (rawState.version === 1) {
    return await migrateLegacyState(rawState)
  }

  if (rawState.version === 2) {
    return normalizeState(migrateV2State(rawState))
  }

  if (rawState.version === 3) {
    return normalizeState(migrateV3State(rawState))
  }

  if (rawState.version === 4) {
    return normalizeState(rawState)
  }

  throw new Error(
    `Unsupported payload-components state version "${String((rawState as { version?: unknown }).version)}".`,
  )
}

const saveStateUnlocked = async (cwd: string, state: InstallState) => {
  await writeSafeProjectJsonFile({ cwd, filePath: getStatePath(cwd), value: normalizeState(state) })
}

/* State writes are read-modify-write operations. Atomic rename protects a
 * single JSON write from truncation, but it does not stop two concurrent
 * callers from both reading the same state and then dropping each other's
 * entry. Queue mutations per project inside this process; the CLI-level project
 * lock handles separate processes and protects host-file patches as well. */
const stateMutationQueues = new Map<string, Promise<void>>()

const mutateState = async <T>(cwd: string, mutation: (state: InstallState) => Promise<T> | T) => {
  const key = await realpath(cwd).catch(() => path.resolve(cwd))
  const previous = stateMutationQueues.get(key) ?? Promise.resolve()
  let release = () => {}
  const turn = new Promise<void>((resolve) => {
    release = resolve
  })
  const tail = previous.then(() => turn)

  stateMutationQueues.set(key, tail)
  await previous

  try {
    const state = await loadState(cwd)
    const result = await mutation(state)

    await saveStateUnlocked(cwd, state)
    return result
  } finally {
    release()

    if (stateMutationQueues.get(key) === tail) {
      stateMutationQueues.delete(key)
    }
  }
}

export const saveState = async (cwd: string, state: InstallState) => {
  await mutateState(cwd, (latest) => {
    latest.base = state.base
    latest.components = state.components
  })
}

export const recordBaseBundleState = async ({
  cwd,
  fileHashes,
  installedAt,
  version,
}: {
  cwd: string
  fileHashes: Record<string, string>
  installedAt?: string
  version: string
}) => {
  await mutateState(cwd, (state) => {
    const now = new Date().toISOString()

    state.base = {
      fileHashes: normalizeFileHashes(fileHashes),
      installedAt: installedAt ?? state.base?.installedAt ?? now,
      lastAttemptAt: now,
      version,
    }
  })
}

type InstallRecord = {
  localized?: boolean
  manifest: Pick<ComponentManifest, 'name' | 'registryItemName' | 'version'>
  patchedFiles: string[]
  targetId: string
}

/* A single journal write covers every component waiting on a shared stage.
 * An interrupted generator must never leave the first N components reporting
 * success and the rest absent. Existing ownership survives every retry. */
export const recordInstallProgress = async ({
  cwd,
  entries,
  lastError = null,
}: {
  cwd: string
  entries: InstallRecord[]
  lastError?: InstallError | null
}) => {
  if (!entries.length) return
  await mutateState(cwd, (state) => {
    const now = new Date().toISOString()
    for (const { localized, manifest, patchedFiles, targetId } of entries) {
      const current = state.components[manifest.name]
      state.components[manifest.name] = upsertEntry({
        fileHashes: current?.fileHashes ?? {},
        installedAt: current?.installedAt ?? null,
        lastAttemptAt: now,
        lastError,
        localized: localized ?? current?.localized,
        manifest,
        patchedFiles,
        status: 'partial',
        targetId,
      })
    }
  })
}

export const recordInstallAttempt = async ({ cwd, ...entry }: InstallRecord & { cwd: string }) =>
  recordInstallProgress({ cwd, entries: [entry] })

export const recordInstallFailure = async ({
  cwd,
  message,
  stage,
  ...entry
}: InstallRecord & { cwd: string; message: string; stage: InstallStage }) =>
  recordInstallProgress({ cwd, entries: [entry], lastError: { message, stage } })

/* Drop a component's record after its files and wiring are gone. Returns
   whether anything was recorded so callers can stay quiet on a no-op. */
export const removeRecordedState = async ({
  componentName,
  cwd,
}: {
  componentName: string
  cwd: string
}) => {
  return await mutateState(cwd, (state) => {
    if (!state.components[componentName]) {
      return false
    }

    delete state.components[componentName]
    return true
  })
}

type CompletedInstall = InstallRecord & {
  installedAt?: string
  manifest: Pick<ComponentManifest, 'files' | 'name' | 'registryItemName' | 'version'>
  /* Only files actually created or transformed may establish a new clean
   * baseline. An existing shared source may carry consumer edits. */
  rewrittenFiles?: string[]
  retryBaseline?: Record<string, string>
}

export const recordInstalledState = async ({ cwd, ...entry }: CompletedInstall & { cwd: string }) =>
  recordInstalledBatch({ cwd, entries: [entry] })

export const recordInstalledBatch = async ({
  cwd,
  entries,
}: {
  cwd: string
  entries: CompletedInstall[]
}) => {
  if (!entries.length) return
  const installedHashes = await snapshotInstalledFiles({
    cwd,
    files: entries.flatMap(({ manifest }) => manifest.files),
  })
  const rewritten = new Set(entries.flatMap(({ rewrittenFiles }) => rewrittenFiles ?? []))
  const completing = new Set(entries.map(({ manifest }) => manifest.name))

  await mutateState(cwd, async (state) => {
    const now = new Date().toISOString()
    const inheritedHashes = new Map<string, string>()

    // Resolve each existing owner once, in the same deterministic order used
    // for single installs. A new partial entry has no prior ownership to lend.
    for (const [name, owner] of Object.entries(state.components).sort(([a], [b]) =>
      a.localeCompare(b),
    )) {
      if (entries.length === 1 && entries[0].manifest.name === name) continue

      if (Object.keys(owner.fileHashes).length === 0) {
        if (!owner.installedAt && completing.has(name)) continue
        const manifest = await readJsonFile<ComponentManifest>(getManifestPath(name)).catch(
          () => undefined,
        )
        const hashes = await resolveRecordedFileHashes({
          componentName: name,
          installed: owner,
          manifest,
        })
        if (!hashes) continue
        // Materialize the full legacy baseline before synchronizing a rewrite.
        owner.fileHashes = normalizeFileHashes(hashes)
      }

      for (const [projectPath, hash] of Object.entries(owner.fileHashes)) {
        if (rewritten.has(projectPath) && installedHashes[projectPath]) {
          owner.fileHashes[projectPath] = installedHashes[projectPath]
        } else if (!inheritedHashes.has(projectPath)) {
          inheritedHashes.set(projectPath, hash)
        }
      }
    }

    for (const {
      installedAt,
      localized,
      manifest,
      patchedFiles,
      retryBaseline,
      targetId,
    } of entries) {
      const current = state.components[manifest.name]
      const fileHashes = Object.fromEntries(
        manifest.files.map((projectPath) => {
          const installedHash = installedHashes[projectPath]
          const baseline =
            current?.fileHashes[projectPath] ??
            inheritedHashes.get(projectPath) ??
            retryBaseline?.[projectPath]
          return [
            projectPath,
            rewritten.has(projectPath) ? installedHash : (baseline ?? installedHash),
          ]
        }),
      )
      state.components[manifest.name] = upsertEntry({
        fileHashes,
        installedAt: installedAt ?? current?.installedAt ?? now,
        lastAttemptAt: now,
        lastError: null,
        localized,
        manifest,
        patchedFiles,
        status: 'installed',
        targetId,
      })
    }
  })
}

/* Flip a recorded install to localized after the files were wrapped.
 *
 * `localize` runs against an already-installed component, so the block config on
 * disk no longer matches the baseline recorded at install time. Re-snapshot only
 * the files this run actually rewrote: `diff` then reads clean, and `update`
 * re-applies the wrapper instead of quietly reinstalling a config without it.
 * A file the component never recorded a baseline for is left alone — blessing
 * bytes that were never a known-clean install is how a consumer edit becomes
 * invisible. Returns false when nothing is recorded under that name. */
export const recordLocalizedInstall = async ({
  componentName,
  cwd,
  rewrittenFiles,
}: {
  componentName: string
  cwd: string
  rewrittenFiles: string[]
}) => {
  const hashes =
    rewrittenFiles.length > 0 ? await snapshotInstalledFiles({ cwd, files: rewrittenFiles }) : {}

  return await mutateState(cwd, (state) => {
    const entry = state.components[componentName]

    if (!entry) {
      return false
    }

    entry.localized = true
    entry.localizationPolicy = 'semantic-v1'
    entry.lastAttemptAt = new Date().toISOString()

    for (const [projectPath, hash] of Object.entries(hashes)) {
      if (entry.fileHashes[projectPath] !== undefined) {
        entry.fileHashes[projectPath] = hash
      }
    }

    return true
  })
}
