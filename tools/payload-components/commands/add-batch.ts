import { rm } from 'node:fs/promises'
import semver from 'semver'

import {
  assertSafePackageManagerTargets,
  checkDependencyRequirements,
  installManifestDependencies,
} from '../dependencies'
import { ensureLocalizationHelper } from '../localization-helper'
import {
  installNamespacedItem,
  isNamespacedItem,
  parseNamespacedItem,
  resolveNamespacedRegistry,
} from '../namespaced'
import {
  applyPreparedPayloadFragments,
  assertSeedLayout,
  formatPayloadFragmentDiff,
  preparePayloadFragments,
} from '../payload-fragments'
import { runPostInstallScript } from '../post-install'
import {
  applyLocalizedFields,
  detectProject,
  isBlockConfigFile,
  LOCALIZE_HELPER_FILE,
  verifyInstalledManifestFiles,
} from '../project'
import {
  buildRegistry,
  getShadcnWritablePaths,
  installRegistryBatch,
  installRegistryDependencies,
} from '../registry'
import { recordInstalledBatch, recordInstallProgress } from '../state'
import type { DependencyMap, DetectedProject, InstallStage } from '../types'
import { getRunScriptCommand, IncompleteCleanupError, printHeader } from '../utils'

import { assertAddFlags, preflightAdd, warnWhenNoLocalesDeclared } from './add'
import { seedCommand } from './seed'

type BatchOptions = {
  componentNames: string[]
  cwd: string
  verbose?: boolean
  deferLocaleNotice?: boolean
  deferThemeNotice?: boolean
  demo?: boolean
  dryRun?: boolean
  localized?: boolean
  localizedComponents?: string[]
  project?: DetectedProject
}

type Entry = Awaited<ReturnType<typeof preflightAdd>>
const unique = <T>(items: T[]) => [...new Set(items)]

// Never let argument order choose a weaker range for a shared package.
const missingDependencies = (pending: Entry[]) => {
  const dependencies: DependencyMap = {}
  for (const { dependencyCheck, plan } of pending) {
    for (const name of dependencyCheck.missing) {
      const required = plan.dependencies[name]
      const previous = dependencies[name]
      if (!previous || semver.subset(required, previous)) {
        dependencies[name] = required
      } else if (!semver.subset(previous, required)) {
        throw new Error(
          `Components require different ranges of "${name}" (${previous} and ${required}). Install a version satisfying both before retrying.`,
        )
      }
    }
  }
  return dependencies
}

const prepareBatch = async ({
  componentNames,
  cwd,
  demo = false,
  localized = false,
  localizedComponents = [],
  project: detected,
}: BatchOptions) => {
  const project = detected ?? (await detectProject(cwd))
  const entries: Entry[] = []
  const external: string[] = []
  for (const componentName of unique(componentNames)) {
    const wrap = localized || localizedComponents.includes(componentName)
    if (isNamespacedItem(componentName)) {
      if (demo || wrap) {
        throw new Error(
          `"${componentName}" is a third-party registry item. --demo and --localized require a first-party manifest.`,
        )
      }
      const { scope } = parseNamespacedItem(componentName)
      await resolveNamespacedRegistry({ cwd, scope })
      external.push(componentName)
      continue
    }
    await assertAddFlags({ componentName, demo, localized: wrap })
    entries.push(await preflightAdd({ componentName, cwd, localized: wrap, project }))
  }

  if (demo) await assertSeedLayout(project)
  const changed = entries.filter((entry) => !entry.alreadyInstalled)
  const pending = changed.filter((entry) => !entry.recordOnly)
  const files = unique(pending.flatMap(({ fileCheck }) => fileCheck.missingFiles))
  const registryDependencies = new Map(
    pending.flatMap(({ fileCheck }) =>
      fileCheck.missingRegistryDependencies.map(
        ({ name, targetFile }) => [name, targetFile] as const,
      ),
    ),
  )
  const dependencies = missingDependencies(pending)
  const scripts = unique(pending.flatMap(({ plan }) => plan.postInstall))
  if (external.length) {
    await getShadcnWritablePaths(cwd)
    await assertSafePackageManagerTargets({ cwd, packageManager: project.packageManager })
  }

  // Plan the final host files together: two individually valid additions can
  // conflict with each other. This exact plan is both displayed and committed.
  const fragments = await preparePayloadFragments(
    cwd,
    pending.flatMap(({ preparedFragments, plan }) =>
      preparedFragments.changes.length ? plan.payloadFragments : [],
    ),
    project.hostFiles,
  )
  const localizedFiles = unique(
    pending.flatMap(({ effectiveLocalized, plan }) =>
      effectiveLocalized ? plan.files.filter(isBlockConfigFile) : [],
    ),
  )
  const rewritten = new Set([...files, ...pending.flatMap((entry) => entry.canonicalRetryFiles)])
  return {
    changed,
    cwd,
    dependencies,
    entries,
    external,
    files,
    fragments,
    localizedFiles,
    pending,
    project,
    registryDependencies,
    rewritten,
    scripts,
  }
}

type Batch = Awaited<ReturnType<typeof prepareBatch>>

const printPlan = (batch: Batch, demo: boolean) => {
  const {
    changed,
    cwd,
    dependencies,
    entries,
    external,
    files,
    fragments,
    localizedFiles,
    project,
    registryDependencies,
    scripts,
  } = batch
  const created = new Set(files)
  printHeader(
    [
      `payload-components: dry run for ${entries.length + external.length} components in ${cwd}`,
      'No files will be changed, no dependencies will be installed, and no commands will run.',
      ...entries.map(
        ({ manifest, alreadyInstalled, recordOnly, installedEntry }) =>
          `  ${manifest.name} (${alreadyInstalled ? 'already installed' : recordOnly ? 'record existing install' : installedEntry?.status === 'partial' ? 'retry partial install' : 'install'})`,
      ),
      ...external.map((name) => `  ${name} (third-party files only, installed separately)`),
      'Component files:',
      ...unique(entries.flatMap(({ plan }) => plan.files)).map(
        (file) => `  ${file} (${created.has(file) ? 'would create' : 'already present'})`,
      ),
      ...[...registryDependencies].map(
        ([name, file]) => `  ${file} (would install registry dependency ${name})`,
      ),
      'Package dependencies:',
      ...(Object.keys(dependencies).length
        ? Object.entries(dependencies).map(
            ([name, range]) => `  ${name}@${range} (package.json and ${project.lockfilePath})`,
          )
        : ['  none']),
      'Payload wiring:',
      formatPayloadFragmentDiff(fragments.changes) || '  no changes',
      ...(localizedFiles.length
        ? [
            `Localization: ${LOCALIZE_HELPER_FILE} (create if absent)`,
            ...localizedFiles.map((file) => `  ${file} (ensure localizeFields)`),
          ]
        : []),
      'Post-install commands:',
      ...(scripts.length
        ? scripts.map((script) => {
            const command = getRunScriptCommand(project.packageManager, script)
            return `  ${command.command} ${command.args.join(' ')} (once after all wiring)`
          })
        : ['  none']),
      ...(changed.length
        ? [`Install state: .payload-components/state.json (${changed.length} entries)`]
        : []),
      ...(demo
        ? entries.map(
            ({ manifest }) =>
              `  would write payload-components/seed-${manifest.name}.ts for review`,
          )
        : []),
    ].join('\n'),
  )
}

const installBatch = async (batch: Batch, verbose = false) => {
  const {
    changed,
    cwd,
    dependencies,
    files,
    fragments,
    localizedFiles,
    pending,
    project,
    registryDependencies,
    rewritten,
    scripts,
  } = batch
  if (!changed.length) return
  const { packageManager } = project
  const record = ({ effectiveLocalized, manifest, patchedFiles }: Entry) => ({
    localized: effectiveLocalized,
    manifest,
    patchedFiles,
    targetId: project.target.id,
  })
  const attempts = pending.map(record)
  await recordInstallProgress({ cwd, entries: attempts })
  let stage: InstallStage = 'registry-build'
  let outputDir: string | undefined
  const wired: string[] = []
  try {
    if (files.length) {
      printHeader(`payload-components: building one registry for ${files.length} missing files.`)
      outputDir = await buildRegistry(packageManager, { quiet: !verbose })
      stage = 'registry-add'
      await installRegistryBatch({
        items: pending.map(({ plan, fileCheck }) => ({
          registryItemName: plan.registryItemName,
          missingFiles: fileCheck.missingFiles,
        })),
        outputDir,
        packageManager,
        registryDependencies: [...registryDependencies.keys()],
        quiet: !verbose,
        targetDir: cwd,
      })
    } else if (registryDependencies.size) {
      stage = 'registry-add'
      await installRegistryDependencies({
        dependencies: [...registryDependencies.keys()],
        packageManager,
        quiet: !verbose,
        targetDir: cwd,
      })
    }

    if (files.length || registryDependencies.size) {
      const check = await verifyInstalledManifestFiles({
        cwd,
        manifest: {
          files: unique(pending.flatMap(({ plan }) => plan.files)),
          registryDependencies: [...registryDependencies].map(([name, targetFile]) => ({
            name,
            targetFile,
          })),
        },
      })
      if (!check.isValid) {
        const missing = [
          ...check.missingFiles,
          ...check.missingRegistryDependencies.map(({ targetFile }) => targetFile),
        ]
        throw new Error(`Registry install did not create expected files: ${missing.join(', ')}`)
      }
    }
    stage = 'dependency-install'
    if (Object.keys(dependencies).length) {
      // A shadcn UI dependency may itself have installed a requested package.
      // Do not reinstall it or silently replace a newly conflicting range.
      const check = { cwd, dependencies, label: 'dependencies' as const }
      const { missing } = await checkDependencyRequirements({ ...check, allowMissing: true })
      if (missing.length) {
        await installManifestDependencies({
          cwd,
          dependencies: Object.fromEntries(missing.map((name) => [name, dependencies[name]])),
          packageManager,
        })
        await checkDependencyRequirements({ ...check, allowMissing: false })
      }
    }
    stage = 'fragment-apply'
    if (fragments.changes.length) {
      await applyPreparedPayloadFragments(cwd, fragments)
      wired.push(...fragments.changes.map(({ projectPath }) => projectPath))
    }
    if (localizedFiles.length) {
      await ensureLocalizationHelper(cwd)
      const wrapped = await applyLocalizedFields({ configFiles: localizedFiles, cwd })
      for (const file of wrapped) rewritten.add(file)
    }

    stage = 'post-install'
    for (const script of scripts) {
      printHeader(`payload-components: running ${script}`)
      await runPostInstallScript({
        cwd,
        fragments: pending.flatMap(({ plan }) => plan.payloadFragments),
        packageManager,
        script,
      })
    }
    await recordInstalledBatch({
      cwd,
      entries: changed.map((entry) => ({
        ...record(entry),
        retryBaseline: entry.retryBaseline,
        rewrittenFiles: entry.plan.files.filter((file) => rewritten.has(file)),
      })),
    })
  } catch (error) {
    if (error instanceof IncompleteCleanupError) {
      // Don't race a child which might still be using the temporary registry.
      outputDir = undefined
      throw error
    }
    const message = error instanceof Error ? error.message : String(error)
    const { stdout, stderr } = (error ?? {}) as { stdout?: string; stderr?: string }
    if (stdout || stderr) printHeader([stdout, stderr].filter(Boolean).join('\n').trim())
    let stateFailure: string | undefined
    try {
      await recordInstallProgress({ cwd, entries: attempts, lastError: { message, stage } })
    } catch (stateError) {
      stateFailure = stateError instanceof Error ? stateError.message : String(stateError)
    }
    printHeader(
      [
        `payload-components: batch failed during ${stage}. ${message}`,
        ...(attempts.length
          ? [`Partial installs: ${pending.map(({ manifest }) => manifest.name).join(', ')}.`]
          : []),
        ...(stateFailure ? [`Could not record failure details: ${stateFailure}.`] : []),
        `Confirmed wiring edits this run: ${wired.join(', ') || 'none'}.`,
        'Check your working tree. Package-manager changes and generator output may remain.',
        'Inspect .payload-components/state.json and run "payload-components doctor".',
        'Fix the error, then retry the same command. Existing files are preserved.',
      ].join('\n'),
    )
    throw error
  } finally {
    if (outputDir) await rm(outputDir, { force: true, recursive: true })
  }
}

export const addBatchCommand = async (options: BatchOptions) => {
  const batch = await prepareBatch(options)
  const { changed, cwd, entries, external, localizedFiles, pending, project } = batch
  const warning = entries.find((entry) => entry.styleWarning)?.styleWarning
  if (warning && !options.deferThemeNotice) printHeader(warning)
  if (options.dryRun) {
    printPlan(batch, options.demo ?? false)
    return
  }
  if (options.verbose) {
    for (const { manifest, fileCheck, alreadyInstalled, recordOnly } of entries) {
      const status = alreadyInstalled
        ? 'already installed'
        : recordOnly
          ? 'record existing install'
          : `${fileCheck.missingFiles.length} missing files`
      printHeader(`${manifest.name}@${manifest.version} · ${status}`)
    }
  }
  await installBatch(batch, options.verbose)
  if (entries.length) {
    printHeader(
      `payload-components: ${pending.length} installed, ${changed.length - pending.length} recorded, ${entries.length - changed.length} already installed.`,
    )
  }
  if (localizedFiles.length && !options.deferLocaleNotice)
    await warnWhenNoLocalesDeclared({ cwd, project })
  if (options.demo) {
    for (const { manifest } of entries) await seedCommand({ cwd, componentName: manifest.name })
  }
  for (const name of external) {
    await installNamespacedItem({ cwd, name, packageManager: project.packageManager })
  }
}
