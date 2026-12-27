import type { CoverArt } from './cover-template'

export type BlogVisualSeries =
  | 'project-notes'
  | 'foundations'
  | 'installer-internals'
  | 'component-design'
  | 'production-guides'
  | 'open-source'

export type FigureMode = 'see' | 'trace' | 'inspect' | 'join'

export type Artifact =
  | { kind: 'source'; label: string; path: string; anchor: string; take: number }
  | { kind: 'registry-item'; label: string; name: string }
  | { kind: 'route'; label: string; route: string }
  | { kind: 'sequence'; label: string; items: readonly string[] }
  | { kind: 'command'; label: string; command: string; registryItems?: readonly string[] }
  | {
      kind: 'diff'
      label: string
      path: string
      anchor: string
      before: readonly string[]
      after: readonly string[]
    }

type BlogFigureVisual = {
  path: string
  mode: FigureMode
}

export type BlogVisualEntry = {
  slug: string
  order: number
  series: BlogVisualSeries
  cover: CoverArt
  prompt: string
  primary: Artifact
  secondary: Artifact
  figures: readonly BlogFigureVisual[]
}

export type ResolvedArtifact = Artifact & {
  evidence: string
  provenance: string
}
