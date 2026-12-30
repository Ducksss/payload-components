import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

// Only skip known site/documentation changes. Unknown paths fail conservatively
// into consumer coverage, including tooling, manifests, workflows and lockfiles.
// Add a path only when neither the published CLI nor the fresh-Payload smoke reads it.
const siteOnlyPrefix = /^(src|content|messages|public|docs|rfcs|tests\/e2e)\//
// Bundled CLI/MCP inputs and the template data used to generate install manifests.
const sharedConsumerSource =
  /^src\/lib\/(?:templates\/|(?:install-recipe|demo-logo-names|demo-content)\.ts$)/
// create-site includes the selected shell, artwork, and shared styling.
const siteSource =
  /^(?:src\/(?:components\/(?:site\/(?:templates|demos)|ui)\/|app\/globals\.css$|utilities\/ui\.ts$)|public\/templates\/[^/]+\/(?!posters\/))/
const siteOnlyRootFile =
  /^((README|CONTRIBUTING|AGENTS|CLAUDE|ROADMAP|DESIGN|SECURITY|CODE_OF_CONDUCT)\.md|LICENSE)$/

export const needsConsumerChecks = (files) =>
  files.some(
    (file) =>
      sharedConsumerSource.test(file) ||
      siteSource.test(file) ||
      (!siteOnlyPrefix.test(file) && !siteOnlyRootFile.test(file)),
  )

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = execFileSync(
    'git',
    ['diff', '--name-only', '--no-renames', '-z', process.env.BASE_SHA, process.env.HEAD_SHA],
    { encoding: 'utf8' },
  )
    .split('\0')
    .filter(Boolean)
  appendFileSync(process.env.GITHUB_OUTPUT, `consumer=${needsConsumerChecks(files)}\n`)
}
