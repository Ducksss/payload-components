import type { ReactNode } from 'react'

import {
  describeExperimentalSupport,
  editorPackages,
  formatPairedNext,
  formatPayloadMajor,
  getComponentManifest,
  getComponentRegistryDependencies,
  getPayloadCompatibility,
  getSupportTarget,
} from '@/lib/component-manifest'

/* Backs <ComponentRequirements slug="…" /> — honest, manifest-driven compatibility:
 * supported target, Payload/Next majors, and the shadcn UI it pulls in. Next.js
 * majors are listed per Payload major, because the pairing is not a cross
 * product: Payload v4 runs on Next.js 16 only. */

/* wrap-anywhere keeps a path whole when it fits a line and splits it only in a
 * phone column, where the alternative is page overflow. */
const code = 'wrap-anywhere font-mono text-[13px] text-foreground'
const paragraph = 'max-w-prose text-sm leading-6 text-muted-foreground'

export async function ComponentRequirements({ slug }: { slug: string }) {
  const manifest = await getComponentManifest(slug)

  if (!manifest) return null

  const [deps, target, compatibility] = await Promise.all([
    getComponentRegistryDependencies(slug),
    getSupportTarget(manifest.supportedTargets[0] ?? ''),
    getPayloadCompatibility(manifest),
  ])
  const experimental = compatibility.filter((entry) => entry.experimental)
  const stable = compatibility.filter((entry) => !entry.experimental)
  /* One line when every Payload major pairs the same way, as before Payload v4. */
  const nextValues = [...new Set(compatibility.map(formatPairedNext))]

  /* A target may accept a file at more than one path (src/ vs repo root); show
   * every accepted path rather than only the first. */
  const requiredFiles = (target?.requiredFiles ?? []).map((requirement) =>
    Array.isArray(requirement) ? requirement.join(' or ') : requirement,
  )

  const fileOnly = manifest.payloadFragments.length === 0
  const editor = manifest.installMode === 'editor-block'
  const packages = editorPackages(manifest)

  const cells: { label: string; value: ReactNode }[] = [
    { label: 'Target', value: manifest.supportedTargets.join(', ') },
    { label: 'Payload', value: compatibility.map(formatPayloadMajor).join(' / ') },
    {
      label: 'Next.js',
      value:
        nextValues.length === 1
          ? nextValues[0]
          : compatibility.map((entry) => (
              <span className="block" key={entry.payloadMajor}>
                {`${formatPairedNext(entry)} with v${entry.payloadMajor}`}
              </span>
            )),
    },
    {
      label: 'shadcn UI',
      value: deps.length
        ? deps.map((dep, index) => (
            <span key={dep}>
              {index > 0 ? ', ' : ''}
              <code className={code}>{dep}</code>
            </span>
          ))
        : 'None',
    },
  ]

  return (
    <div className="not-prose flex flex-col gap-4">
      <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {cells.map((cell) => (
          <div className="flex flex-col gap-1 bg-background p-5" key={cell.label}>
            <dt className="font-mono text-xs uppercase tracking-eyebrow text-muted-foreground">
              {cell.label}
            </dt>
            <dd className="text-sm leading-6 text-foreground">{cell.value}</dd>
          </div>
        ))}
      </dl>

      {experimental.length ? (
        <p className={paragraph}>
          {experimental.map(describeExperimentalSupport).join(' ')}
          {stable.length
            ? ` Payload ${stable.map(formatPayloadMajor).join(' and ')} stays fully supported.`
            : ''}
        </p>
      ) : null}

      {fileOnly ? (
        <p className={paragraph}>
          Direct shadcn installation needs React 19 and Tailwind with your theme tokens; this
          component has no Payload runtime imports. The targets above apply to CLI install tracking.
        </p>
      ) : null}

      {packages.length ? (
        <p className={paragraph}>
          Package dependencies: <code className={code}>{packages.join(', ')}</code>
        </p>
      ) : null}

      {requiredFiles.length ? (
        <p className={paragraph}>
          Your project must already expose{' '}
          {requiredFiles.map((file, index) => (
            <span key={file}>
              {index > 0 ? ', ' : ''}
              <code className={code}>{file}</code>
            </span>
          ))}
          , {fileOnly || editor ? 'the host shape checked by' : 'the surfaces patched by'}{' '}
          <code className={code}>payload-components add</code>. The CLI verifies this against the
          support matrix before touching anything.
        </p>
      ) : null}

      {manifest.requires?.projectFiles.map((requirement) => (
        <p className={paragraph} key={requirement.label}>
          <strong className="font-medium text-foreground">{requirement.label}:</strong>{' '}
          {requirement.paths.map((path, index) => (
            <span key={path}>
              {index > 0 ? ' or ' : ''}
              <code className={code}>{path}</code>
            </span>
          ))}{' '}
          must match the expected starter contract.{' '}
          {requirement.collectionIdentifiers?.length ? (
            <>
              The config must register {requirement.collectionIdentifiers.join(' and ')} directly in
              its collections array.{' '}
            </>
          ) : null}
          {requirement.help}
        </p>
      ))}
    </div>
  )
}
