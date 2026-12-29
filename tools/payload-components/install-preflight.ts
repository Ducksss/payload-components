import {
  assertSafePackageManagerTargets,
  checkDependencyRequirements,
  getRuntimePatchedFiles,
} from './dependencies'
import { resolveInstallPlan } from './install-plan'
import { loadManifest } from './manifest'
import { getShadcnWritablePaths } from './registry'
import {
  assertManifestSupport,
  assertPostInstallScripts,
  assertManifestProjectRequirements,
  detectProject,
  preparePayloadFragments,
  resolveRecoveryPatchedFiles,
  verifyInstalledManifestFiles,
  verifyInstalledPayloadFragments,
} from './project'
import type { DetectedProject } from './types'

export const prepareComponentInstall = async ({
  cwd,
  componentName,
  project: detected,
}: {
  cwd: string
  componentName: string
  project?: DetectedProject
}) => {
  const manifest = await loadManifest(componentName)
  const project = detected ?? (await detectProject(cwd))
  const plan = await resolveInstallPlan({ cwd, manifest })

  assertManifestSupport(project, manifest)
  await assertManifestProjectRequirements({ cwd, manifest })

  await checkDependencyRequirements({
    allowMissing: false,
    cwd,
    dependencies: plan.peerDependencies,
    label: 'peerDependencies',
  })

  const dependencyCheck = await checkDependencyRequirements({
    allowMissing: true,
    cwd,
    dependencies: plan.dependencies,
    label: 'dependencies',
  })
  await assertPostInstallScripts(cwd, plan.postInstall)
  const fileCheck = await verifyInstalledManifestFiles({
    cwd,
    manifest: plan,
  })
  if (!fileCheck.isValid) await getShadcnWritablePaths(cwd)
  if (!fileCheck.isValid || dependencyCheck.missing.length) {
    await assertSafePackageManagerTargets({ cwd, packageManager: project.packageManager })
  }
  const fragmentCheck = await verifyInstalledPayloadFragments({
    cwd,
    hostFiles: project.hostFiles,
    manifest: plan,
  })
  const preparedFragments = await preparePayloadFragments(
    cwd,
    plan.payloadFragments,
    project.hostFiles,
  )
  const patchedFiles = getRuntimePatchedFiles({
    dependencies: plan.dependencies,
    lockfilePath: project.lockfilePath,
    recoveryPatchedFiles: resolveRecoveryPatchedFiles({
      hostFiles: project.hostFiles,
      recoveryPatchedFiles: plan.recovery.patchedFiles,
    }),
  })
  return {
    manifest,
    project,
    plan,
    dependencyCheck,
    fileCheck,
    fragmentCheck,
    patchedFiles,
    preparedFragments,
  }
}
