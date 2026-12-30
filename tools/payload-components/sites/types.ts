import type { TemplateShowcase } from '../../../src/lib/templates/types'
import type { TemplateInstallManifest } from '../templates'

export type SiteContext = {
  files: Map<string, string | Uint8Array>
  /** Build-time checkout containing the registry, block source and designs. */
  root: string
  template: TemplateShowcase
  manifest: TemplateInstallManifest
}
