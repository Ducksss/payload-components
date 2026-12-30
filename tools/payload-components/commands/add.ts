import { rm } from 'node:fs/promises'
import path from 'node:path'

import { assertSafePackageManagerTargets, installManifestDependencies } from '../dependencies'
import { prepareComponentInstall } from '../install-preflight'
import { loadManifest } from '../manifest'
import { editorHosts } from '../constants'
import {
  applyLocalizedFields,
  applyPreparedPayloadFragments,
  assertSeedLayout,
  formatPayloadFragmentDiff,
  detectProject,
  isBlockConfigFile,
  LOCALIZE_HELPER_FILE,
  localizeBlockConfigSource,
  readPayloadLocalization,
  verifyInstalledManifestFiles,
} from '../project'
import {
  compareInstalledFiles,
  resolveCanonicalFileHashes,
  resolveRecordedFileHashes,
} from '../component-files'
import { ensureLocalizationHelper, prepareLocalizationHelper } from '../localization-helper'
import {
  installNamespacedItem,
  isNamespacedItem,
  parseNamespacedItem,
  resolveNamespacedRegistry,
} from '../namespaced'
import { runPostInstallScript } from '../post-install'
import {
  buildRegistry,
  getShadcnWritablePaths,
  installRegistryDependencies,
  installRegistryItem,
} from '../registry'
import { readSafeProjectFile } from '../safe-path'
import {
  loadState,
  recordInstalledState,
  recordInstallAttempt,
  recordInstallFailure,
} from '../state'
import { getThemeWarning } from '../theme'
import { getRunScriptCommand, IncompleteCleanupError, printHeader } from '../utils'

import { getPayloadConfigFile } from './seed'

import type {
  DetectedProject,
  InstallError,
  InstallStage,
  PayloadFragment,
  ResolvedHostFiles,
  ResolvedInstallPlan,
} from '../types'

import { seedCommand } from './seed'

const formatStageError = (error: unknown) =>
  error instanceof Error ? error.message : 'Unknown error'

const formatFileSummary = (files: string[]) => {
  if (files.length === 0) {
    return 'none recorded'
  }

  const visibleFiles = files.slice(0, 4)
  const suffix =
    files.length > visibleFiles.length ? ` and ${files.length - visibleFiles.length} more` : ''

  return `${visibleFiles.join(', ')}${suffix}`
}

const formatRetryGuidance = ({
  componentName,
  cwd,
  demo,
  message,
  ownedFiles,
  patchedFiles,
  stage,
  stateFailure,
  wiredFiles,
}: {
  componentName: string
  cwd: string
  demo: boolean
  message: string
  ownedFiles: string[]
  patchedFiles: string[]
  stage: InstallStage
  stateFailure?: string
  wiredFiles: string[]
}) =>
  [
    `payload-components: "${componentName}" failed during ${stage}.`,
    `Last error: ${message}`,
    stateFailure
      ? `Could not record failure details in .payload-components/state.json: ${stateFailure}. Check the saved attempt before retrying.`
      : 'Partial state was saved to .payload-components/state.json.',
    `Safest retry: fix the error, then run "payload-components add ${componentName}${demo ? ' --demo' : ''}" from ${cwd}.`,
    `Component paths to inspect: ${formatFileSummary(ownedFiles)}.`,
    `Potentially affected project paths: ${formatFileSummary(patchedFiles)}.`,
    `Confirmed wiring edits this run: ${formatFileSummary(wiredFiles)}.`,
    'Check your working tree. Package-manager changes and generator output may remain.',
    'Run "payload-components doctor" to check the install before and after retrying.',
  ].join('\n')

const formatPartialRetryNotice = ({
  componentName,
  lastError,
}: {
  componentName: string
  lastError: InstallError | null
}) => {
  const lastFailure = lastError
    ? ` Last failed stage: ${lastError.stage}. Last error: ${lastError.message}.`
    : ''

  return `payload-components: retrying partial install for "${componentName}".${lastFailure}`
}

const formatDryRunFragment = ({
  fragment,
  hostFiles,
  missingFragments,
}: {
  fragment: PayloadFragment
  hostFiles: ResolvedHostFiles
  missingFragments: string[]
}) => {
  if (fragment.kind === 'renderBlocks') {
    const needsImport = missingFragments.includes(`renderBlocks.import:${fragment.importName}`)
    const needsRegistration = missingFragments.includes(`renderBlocks.block:${fragment.blockSlug}`)

    return [
      `  ${hostFiles.renderBlocks}${needsImport || needsRegistration ? ' (would patch)' : ' (already wired)'}`,
      `    ${needsImport ? 'add' : 'keep'} import { ${fragment.importName} } from '${fragment.importPath}'`,
      `    ${needsRegistration ? 'add' : 'keep'} renderer mapping ${fragment.blockSlug}: ${fragment.importName}`,
    ]
  }

  if (fragment.kind !== 'pagesLayout') {
    const needsChange = missingFragments.some((key) => key.startsWith(fragment.kind + '.'))
    const detail =
      fragment.kind === 'richText'
        ? `JSX converter and NodeTypes for ${fragment.blockSlug}`
        : fragment.kind === 'postsContent'
          ? `${fragment.blockName} in Posts.content BlocksFeature`
          : `${fragment.blockName} in buildConfig.collections`
    return [
      `  ${editorHosts[fragment.kind]} (${needsChange ? 'would patch' : 'already wired'})`,
      `    import { ${fragment.importName} } from '${fragment.importPath}'`,
      `    ${detail}`,
    ]
  }
  const needsImport = missingFragments.includes(`pagesLayout.import:${fragment.importName}`)
  const needsRegistration = missingFragments.includes(`pagesLayout.block:${fragment.blockName}`)

  return [
    `  ${hostFiles.pagesLayout}${needsImport || needsRegistration ? ' (would patch)' : ' (already wired)'}`,
    `    ${needsImport ? 'add' : 'keep'} import { ${fragment.importName} } from '${fragment.importPath}'`,
    `    ${needsRegistration ? 'add' : 'keep'} ${fragment.blockName} in the Pages layout blocks`,
  ]
}

const formatDryRunPlan = ({
  alreadyInstalled,
  cwd,
  diff,
  recordOnly,
  dependencyCheck,
  fileCheck,
  fragmentCheck,
  localesDeclared,
  localized,
  plan,
  project,
}: {
  alreadyInstalled: boolean
  cwd: string
  diff: string
  recordOnly: boolean
  dependencyCheck: { missing: string[] }
  fileCheck: {
    missingFiles: string[]
    missingRegistryDependencies?: Array<{ name: string; targetFile: string }>
  }
  fragmentCheck: { missingFragments: string[] }
  localesDeclared: boolean
  localized: boolean
  plan: ResolvedInstallPlan
  project: DetectedProject
}) => {
  const missingFiles = new Set(fileCheck.missingFiles)
  const missingRegistryDependencies = new Set(
    (fileCheck.missingRegistryDependencies ?? []).map(({ targetFile }) => targetFile),
  )
  const lines = [
    `payload-components: dry run for "${plan.name}" in ${cwd}`,
    'No files will be changed, no dependencies will be installed, and no commands will run.',
    '',
    'Component files:',
    ...plan.files.map(
      (filePath) =>
        `  ${filePath} (${missingFiles.has(filePath) ? 'would create' : 'already present'})`,
    ),
    ...plan.registryDependencies.map(
      ({ name, targetFile }) =>
        `  ${targetFile} (${missingRegistryDependencies.has(targetFile) ? `would install registry dependency ${name}` : `registry dependency ${name} already present`})`,
    ),
    '',
    'Payload wiring:',
    ...plan.payloadFragments.flatMap((fragment) =>
      formatDryRunFragment({
        fragment,
        hostFiles: project.hostFiles,
        missingFragments: fragmentCheck.missingFragments,
      }),
    ),
    '',
    ...(diff ? ['Wiring diff:', diff, ''] : []),
    'Package dependencies:',
  ]

  if (dependencyCheck.missing.length === 0) {
    lines.push('  none')
  } else {
    for (const dependencyName of dependencyCheck.missing) {
      lines.push(
        `  ${dependencyName}@${plan.dependencies[dependencyName]} (would add to package.json and ${project.lockfilePath})`,
      )
    }
  }

  if (localized && !alreadyInstalled) {
    lines.push('', 'Localization:')
    lines.push(`  ${LOCALIZE_HELPER_FILE} (would create if absent)`)

    for (const filePath of plan.files.filter((candidate) => isBlockConfigFile(candidate))) {
      lines.push(`  ${filePath} (would wrap fields in localizeFields)`)
    }

    if (!localesDeclared) {
      lines.push(
        '  note: your Payload config declares no locales, so this alone changes nothing —',
        '        run "payload-components localize --locales en,zh" to declare them',
      )
    }
  }

  lines.push('', 'Post-install commands:')

  if (alreadyInstalled || recordOnly || plan.postInstall.length === 0) {
    lines.push('  none')
  } else {
    for (const script of plan.postInstall) {
      const command = getRunScriptCommand(project.packageManager, script)
      lines.push(`  ${command.command} ${command.args.join(' ')} (would run)`)
    }
  }

  lines.push(
    '',
    'Install state:',
    alreadyInstalled
      ? '  Already installed. No state changes.'
      : recordOnly
        ? '  Would record existing installation in .payload-components/state.json.'
        : '  .payload-components/state.json (would record a partial attempt, then mark installed on success)',
  )

  return lines.join('\n')
}

/* What the project's Payload config says about locales, or undefined when there
   is no config to read. */
const readDeclaredLocales = async ({ cwd, project }: { cwd: string; project: DetectedProject }) => {
  const configFileRelPath = await getPayloadConfigFile(project).catch(() => undefined)

  if (!configFileRelPath) {
    return undefined
  }

  const configSource = await readSafeProjectFile({
    cwd,
    filePath: path.join(cwd, configFileRelPath),
  }).catch(() => undefined)

  if (configSource === undefined) {
    return undefined
  }

  return { configFileRelPath, declared: readPayloadLocalization(configSource) }
}

/* An unreadable config file is not this command's business to second-guess. A
   readable config with no localization property plainly has no locales; a
   localization object that computes them at runtime does. */
const hasDeclaredLocales = async (options: { cwd: string; project: DetectedProject }) => {
  const read = await readDeclaredLocales(options)

  if (!read) {
    return true
  }

  return (
    read.declared !== undefined &&
    (read.declared.locales.length > 0 || !read.declared.localesEnumerable)
  )
}

/* `localized: true` is inert until the Payload config declares locales, and
   nothing about the install itself reveals that. Say so at the moment the wrap
   lands, and name the command that fixes it. Reporting only — a config we cannot
   read is not a reason to fail an otherwise clean install. */
export const warnWhenNoLocalesDeclared = async (options: {
  cwd: string
  project: DetectedProject
}) => {
  const read = await readDeclaredLocales(options)

  if (!read || (await hasDeclaredLocales(options))) {
    return
  }

  printHeader(
    [
      `payload-components: ${read.configFileRelPath} does not declare any locales, so localized: true has no effect yet.`,
      '  Declare them with:',
      '    payload-components localize --locales en,zh',
    ].join('\n'),
  )
}

/* The same read-only checks run for a single add, a batch, and each member
   of a template. A dry run must fail wherever the real preflight would. */
export const preflightAdd = async ({
  acceptLocalizationPolicyChange = false,
  cwd,
  componentName,
  localized,
  prewrittenFiles = [],
  project: detected,
}: {
  acceptLocalizationPolicyChange?: boolean
  cwd: string
  componentName: string
  localized: boolean
  prewrittenFiles?: string[]
  project?: DetectedProject
}) => {
  const prepared = await prepareComponentInstall({ cwd, componentName, project: detected })
  const { manifest, project, plan, dependencyCheck, fileCheck, fragmentCheck } = prepared
  const existingState = await loadState(cwd)
  const installedEntry = existingState.components[manifest.name]
  if (
    installedEntry &&
    installedEntry.manifestVersion !== manifest.version &&
    prewrittenFiles.length === 0
  ) {
    throw new Error(
      `"${manifest.name}" is recorded at ${installedEntry.manifestVersion}, but this CLI ships ${manifest.version}. Run "payload-components update ${manifest.name}" to review and apply the upgrade. Existing source and state were preserved.`,
    )
  }

  const effectiveLocalized = localized || installedEntry?.localized === true

  if (
    installedEntry?.localized === true &&
    installedEntry.localizationPolicy !== 'semantic-v1' &&
    !acceptLocalizationPolicyChange
  ) {
    throw new Error(
      `Component "${manifest.name}" uses the legacy type-inferred localization policy. Repair it through "payload-components update ${manifest.name} --accept-localization-policy-change" after migrating stored operational values; plain add cannot silently change that schema.`,
    )
  }

  const onDiskInstallValid =
    fileCheck.isValid &&
    fragmentCheck.isValid &&
    prepared.preparedFragments.changes.length === 0 &&
    dependencyCheck.missing.length === 0

  /* Converting an existing install must not bless a consumer-edited config as
   * the new clean baseline. `localize --force` is the explicit path for that. */
  if (localized && installedEntry && installedEntry.localized !== true) {
    const baselineHashes = await resolveRecordedFileHashes({
      componentName: manifest.name,
      installed: installedEntry,
      manifest,
    })

    if (!baselineHashes) {
      throw new Error(
        `Refusing to localize "${manifest.name}" because its recorded source baseline is unavailable. Inspect the block config, then run "payload-components localize ${manifest.name} --force" only if those bytes should become the new baseline.`,
      )
    }

    const configFiles = plan.files.filter((filePath) => isBlockConfigFile(filePath))
    const fileReport = await compareInstalledFiles({
      baselineHashes,
      cwd,
      manifest: { files: configFiles, registryItemName: manifest.registryItemName },
    })

    if (fileReport.modified.length > 0) {
      throw new Error(
        `Refusing to localize "${manifest.name}" because its block config changed after installation: ${fileReport.modified.join(', ')}. Run "payload-components localize ${manifest.name} --force" to accept and wrap those edits, or restore them first.`,
      )
    }
  }

  // Migration consent here only finalizes update's handoff. Update has already
  // committed canonical field metadata and the shared helper together. Never
  // forward that consent to this helper-only check: add may retain existing
  // config files, so migrating just the helper could change their storage shape.
  const helperChanges = effectiveLocalized ? await prepareLocalizationHelper({ cwd }) : []

  const alreadyInstalled =
    prewrittenFiles.length === 0 &&
    helperChanges.length === 0 &&
    !acceptLocalizationPolicyChange &&
    installedEntry?.manifestVersion === manifest.version &&
    installedEntry.registryItemName === manifest.registryItemName &&
    installedEntry.status === 'installed' &&
    installedEntry.targetId === project.target.id &&
    onDiskInstallValid &&
    (!localized || installedEntry.localized === true)
  if (effectiveLocalized && !alreadyInstalled) {
    for (const config of plan.files.filter(isBlockConfigFile)) {
      if (fileCheck.missingFiles.includes(config)) continue
      const source = await readSafeProjectFile({ cwd, filePath: path.join(cwd, config) })
      try {
        localizeBlockConfigSource(source)
      } catch (error) {
        throw new Error(`Cannot localize ${config}: ${formatStageError(error)}`)
      }
    }
  }
  const canonicalRetryFiles: string[] = []
  let retryBaseline: Record<string, string> | undefined
  if (installedEntry?.status === 'partial') {
    /* An update may have committed canonical source before a later dependency,
     * fragment, or generator stage failed. On a plain retry there is no in-memory
     * prewrittenFiles hand-off, so recover it from exact canonical bytes instead
     * of retaining the old release's hashes under the new manifest version. */
    const canonicalReport = await compareInstalledFiles({
      cwd,
      localized: effectiveLocalized,
      manifest: plan,
    })

    // Preserve consumer changes made between a failed first install and retry.
    // Earlier owners' recorded hashes still win for shared files.
    if (canonicalReport.modified.length && !installedEntry.installedAt) {
      retryBaseline = await resolveCanonicalFileHashes({
        localized: effectiveLocalized,
        manifest: plan,
      })
    }

    for (const comparison of canonicalReport.comparisons) {
      if (comparison.status === 'unchanged') {
        canonicalRetryFiles.push(comparison.projectPath)
      }
    }
  }
  return {
    ...prepared,
    canonicalRetryFiles,
    retryBaseline,
    alreadyInstalled,
    effectiveLocalized,
    installedEntry,
    onDiskInstallValid,
    recordOnly: !installedEntry && onDiskInstallValid && !effectiveLocalized,
    styleWarning: await getThemeWarning(cwd),
  }
}

const installComponent = async ({
  acceptLocalizationPolicyChange,
  cwd,
  componentName,
  deferLocaleNotice,
  demo,
  dryRun,
  localized,
  prewrittenFiles,
}: {
  acceptLocalizationPolicyChange: boolean
  cwd: string
  componentName: string
  deferLocaleNotice: boolean
  demo: boolean
  dryRun: boolean
  localized: boolean
  prewrittenFiles: string[]
}) => {
  const {
    alreadyInstalled,
    canonicalRetryFiles,
    retryBaseline,
    manifest,
    project,
    plan,
    dependencyCheck,
    fileCheck,
    fragmentCheck,
    patchedFiles,
    installedEntry,
    effectiveLocalized,
    preparedFragments,
    recordOnly,
    styleWarning,
  } = await preflightAdd({
    acceptLocalizationPolicyChange,
    cwd,
    componentName,
    localized,
    prewrittenFiles,
  })
  if (demo) await assertSeedLayout(project)
  const missingRegistryDependencies = fileCheck.missingRegistryDependencies ?? []
  if (styleWarning) printHeader(styleWarning)
  if (dryRun) {
    printHeader(
      formatDryRunPlan({
        alreadyInstalled,
        cwd,
        diff: formatPayloadFragmentDiff(preparedFragments.changes),
        recordOnly,
        dependencyCheck,
        fileCheck,
        fragmentCheck,
        localesDeclared: effectiveLocalized ? await hasDeclaredLocales({ cwd, project }) : true,
        localized: effectiveLocalized,
        plan,
        project,
      }),
    )
    return
  }

  if (alreadyInstalled) {
    printHeader(`payload-components: "${manifest.name}" is already installed.`)
    return
  }

  if (recordOnly) {
    await recordInstalledState({
      cwd,
      manifest,
      patchedFiles,
      rewrittenFiles: [],
      targetId: project.target.id,
    })

    printHeader(
      `payload-components: "${manifest.name}" is already present. Recorded install state.`,
    )
    return
  }

  printHeader(`payload-components: installing "${manifest.name}" into ${cwd}`)
  const rewrittenFiles = new Set([
    ...fileCheck.missingFiles,
    ...prewrittenFiles,
    ...canonicalRetryFiles,
  ])

  if (installedEntry?.status === 'partial') {
    printHeader(
      formatPartialRetryNotice({
        componentName: manifest.name,
        lastError: installedEntry.lastError,
      }),
    )
  }

  await recordInstallAttempt({
    cwd,
    localized: effectiveLocalized,
    manifest,
    patchedFiles,
    targetId: project.target.id,
  })

  const wiredFiles: string[] = []
  const executeStage = async <T>(stage: InstallStage, action: () => Promise<T>) => {
    try {
      return await action()
    } catch (error) {
      // A partial attempt is already on disk. Don't race a surviving writer
      // or hide the cleanup error from update behind a second write failure.
      if (error instanceof IncompleteCleanupError) throw error
      const message = formatStageError(error)
      const { stdout, stderr } = (error ?? {}) as { stdout?: string; stderr?: string }
      if (stdout || stderr) printHeader([stdout, stderr].filter(Boolean).join('\n').trim())

      // Update will restore its own backup and print the resulting recovery
      // instructions. A partial add retry would be wrong after a rollback.
      if (prewrittenFiles.length > 0 || acceptLocalizationPolicyChange) throw error
      let stateFailure: string | undefined
      try {
        await recordInstallFailure({
          cwd,
          localized: effectiveLocalized,
          manifest,
          patchedFiles,
          stage,
          targetId: project.target.id,
          message,
        })
      } catch (stateError) {
        stateFailure = formatStageError(stateError)
      }

      printHeader(
        formatRetryGuidance({
          componentName: manifest.name,
          cwd,
          demo,
          message,
          ownedFiles: plan.files,
          patchedFiles,
          stage,
          stateFailure,
          wiredFiles,
        }),
      )

      throw error
    }
  }

  if (fileCheck.missingFiles.length > 0) {
    const registryOutputDir = await executeStage('registry-build', () =>
      buildRegistry(project.packageManager),
    )
    const registryItemPath = path.join(registryOutputDir, `${manifest.registryItemName}.json`)

    let cleanup = true
    try {
      await executeStage('registry-add', () =>
        installRegistryItem({
          itemFilePath: registryItemPath,
          packageManager: project.packageManager,
          targetDir: cwd,
        }),
      )
    } catch (error) {
      // A subprocess that survived cancellation may still be reading this item.
      if (error instanceof IncompleteCleanupError) cleanup = false
      throw error
    } finally {
      if (cleanup) await rm(registryOutputDir, { force: true, recursive: true })
    }
  }

  if (fileCheck.missingFiles.length === 0 && missingRegistryDependencies.length > 0) {
    await executeStage('registry-add', () =>
      installRegistryDependencies({
        dependencies: missingRegistryDependencies.map(({ name }) => name),
        packageManager: project.packageManager,
        targetDir: cwd,
      }),
    )
  }

  if (!fileCheck.isValid) {
    await executeStage('registry-add', async () => {
      const repairedFileCheck = await verifyInstalledManifestFiles({ cwd, manifest: plan })

      if (!repairedFileCheck.isValid) {
        const missing = [
          ...repairedFileCheck.missingFiles,
          ...repairedFileCheck.missingRegistryDependencies.map(({ targetFile }) => targetFile),
        ]

        throw new Error(`Registry install did not create expected files: ${missing.join(', ')}`)
      }
    })
  }

  if (dependencyCheck.missing.length > 0) {
    const missingDependencies = Object.fromEntries(
      dependencyCheck.missing.map((dependencyName) => [
        dependencyName,
        plan.dependencies[dependencyName],
      ]),
    )

    await executeStage('dependency-install', () =>
      installManifestDependencies({
        cwd,
        dependencies: missingDependencies,
        packageManager: project.packageManager,
      }),
    )
  }

  if (preparedFragments.changes.length > 0) {
    await executeStage('fragment-apply', () =>
      applyPreparedPayloadFragments(cwd, preparedFragments),
    )
    wiredFiles.push(...preparedFragments.changes.map((change) => change.projectPath))
  }

  if (effectiveLocalized) {
    await executeStage('fragment-apply', async () => {
      await ensureLocalizationHelper(cwd)

      const localizedFiles = await applyLocalizedFields({
        configFiles: plan.files.filter((filePath) => isBlockConfigFile(filePath)),
        cwd,
      })

      for (const filePath of localizedFiles) {
        rewrittenFiles.add(filePath)
      }

      printHeader(
        localizedFiles.length > 0
          ? `payload-components: localized ${localizedFiles.join(', ')}`
          : 'payload-components: block config was already localized.',
      )

      if (!deferLocaleNotice) {
        await warnWhenNoLocalesDeclared({ cwd, project })
      }
    })
  }

  for (const script of plan.postInstall) {
    printHeader(`payload-components: running ${script}`)

    await executeStage('post-install', () =>
      runPostInstallScript({
        cwd,
        fragments: plan.payloadFragments,
        packageManager: project.packageManager,
        script,
      }),
    )
  }

  await executeStage('post-install', () =>
    recordInstalledState({
      cwd,
      installedAt: installedEntry?.installedAt ?? undefined,
      localized: effectiveLocalized,
      manifest,
      patchedFiles,
      rewrittenFiles: [...rewrittenFiles],
      retryBaseline,
      targetId: project.target.id,
    }),
  )

  printHeader(`payload-components: installed "${manifest.name}" successfully.`)

  if (manifest.installMode === 'file-only') {
    printHeader(`payload-components: next — import "${manifest.name}" in your article template.
  Usage: https://www.payload-components.xyz/docs/components/${manifest.name}`)
    return
  }

  if (manifest.installMode === 'editor-block') {
    printHeader(`payload-components: next — open a Post in /admin and insert "${manifest.title}" in Content.
  Usage: https://www.payload-components.xyz/docs/components/${manifest.name}`)
    return
  }
  const layoutFragment = plan.payloadFragments.find((fragment) => fragment.kind === 'pagesLayout')
  const blockName =
    layoutFragment && 'blockName' in layoutFragment ? layoutFragment.blockName : manifest.name

  printHeader(
    [
      `payload-components: next — use "${manifest.name}" in your Payload admin`,
      `  1. Start your project and open /admin, then edit (or create) a Page.`,
      `  2. Add the "${blockName}" block to its layout, fill the fields, and publish.`,
      ``,
      `  Walkthrough: https://www.payload-components.xyz/docs/first-block`,
    ].join('\n'),
  )
}

export const assertAddFlags = async ({
  componentName,
  demo,
  localized,
}: {
  componentName: string
  demo: boolean
  localized: boolean
}) => {
  if (demo || localized) {
    const manifest = await loadManifest(componentName)
    if (demo && manifest.installMode === 'editor-block') {
      throw new Error(
        `"${componentName}" is a Post editor block. --demo only seeds Pages; insert it in Posts.content instead.`,
      )
    }
    if (manifest.installMode === 'file-only') {
      throw new Error(
        `"${componentName}" is a file-only article component. Pass localized content in your template; --demo and --localized apply only to editor-managed blocks.`,
      )
    }
  }
}

export const addCommand = async ({
  acceptLocalizationPolicyChange = false,
  cwd,
  componentName,
  deferLocaleNotice = false,
  demo = false,
  dryRun = false,
  localized = false,
  prewrittenFiles = [],
}: {
  /* Internal update hand-off after the operator accepted semantic-v1. */
  // Internal update handoff after source + helper reconciliation; not an add CLI flag.
  acceptLocalizationPolicyChange?: boolean
  cwd: string
  componentName: string
  /* For callers installing a whole set — see installComponent. */
  deferLocaleNotice?: boolean
  demo?: boolean
  dryRun?: boolean
  localized?: boolean
  /* Internal update hand-off: bytes already replaced transactionally before
   * the idempotent dependency/wiring/post-install stages run. */
  prewrittenFiles?: string[]
}) => {
  /* `@scope/item` addresses someone else's registry. It has no manifest here, so
     none of the wrapper pipeline applies — hand it to shadcn and say plainly
     what did and did not happen. */
  if (isNamespacedItem(componentName)) {
    if (demo || localized) {
      throw new Error(
        `"${componentName}" is a third-party registry item. --demo and --localized need a payload-components manifest, which only first-party components have.`,
      )
    }

    const project = await detectProject(cwd)
    const { scope } = parseNamespacedItem(componentName)
    await resolveNamespacedRegistry({ cwd, scope })
    await assertSafePackageManagerTargets({ cwd, packageManager: project.packageManager })
    await getShadcnWritablePaths(cwd)

    if (dryRun) {
      printHeader(
        [
          `payload-components: dry run for "${componentName}" in ${cwd}`,
          '  Would install files only, through shadcn, from the configured registry.',
          '  No Payload wiring, no install state.',
        ].join('\n'),
      )
      return
    }

    await installNamespacedItem({
      cwd,
      name: componentName,
      packageManager: project.packageManager,
    })
    return
  }

  await assertAddFlags({ componentName, demo, localized })

  await installComponent({
    acceptLocalizationPolicyChange,
    cwd,
    componentName,
    deferLocaleNotice,
    demo,
    dryRun,
    localized,
    prewrittenFiles,
  })

  if (demo && !dryRun) {
    await seedCommand({ cwd, componentName })
  }
}
