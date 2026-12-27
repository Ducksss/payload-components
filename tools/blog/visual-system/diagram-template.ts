import path from 'node:path'

import { journalTheme } from './theme'

import type { DiagramDefinition, DiagramEdge, DiagramNode, HydratedDiagram } from './diagram-data'

const VIEWBOX = '0 0 1200 675'
const MAX_BODY_LINE_LENGTH = 68
const MAX_SVG_BYTES = 153_600

type NodePosition = {
  height: number
  width: number
  x: number
  y: number
}

type RenderedDiagram = {
  diagram: HydratedDiagram
  svg: string
}

export const escapeXml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

const XML_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&apos;': "'",
  '&gt;': '>',
  '&lt;': '<',
  '&quot;': '"',
}

/* Exact inverse of escapeXml. This MUST decode in a single pass: a chain of
   .replaceAll() calls that expands '&amp;' before the others double-unescapes,
   so text that legitimately contains "&lt;" (escaped to "&amp;lt;") would come
   back as "<" instead of "&lt;". */
export const unescapeXml = (value: string) =>
  value.replaceAll(/&(?:amp|apos|gt|lt|quot);/g, (entity) => XML_ENTITIES[entity] ?? entity)

const canonicalDiagramPath = (figurePath: string) =>
  /^\/blog\/[a-z0-9-]+\/figure-\d{2}-[a-z0-9-]+\.svg$/.test(figurePath) &&
  path.posix.normalize(figurePath) === figurePath

const effectiveDiagramEdges = (
  definition: Pick<DiagramDefinition, 'edges' | 'rows'>,
): readonly DiagramEdge[] => {
  if (definition.edges) return definition.edges

  const nodes = definition.rows.flat()
  return nodes.slice(0, -1).map((node, index) => ({
    from: node.id,
    to: nodes[index + 1].id,
  }))
}

export const validateDiagramDefinitions = (definitions: readonly DiagramDefinition[]): void => {
  if (definitions.length === 0) {
    throw new Error('At least one diagram definition is required.')
  }

  const seenPaths = new Set<string>()

  for (const definition of definitions) {
    if (!canonicalDiagramPath(definition.path)) {
      throw new Error(
        `Diagram path must be a canonical blog path without traversal: ${definition.path}`,
      )
    }
    if (seenPaths.has(definition.path)) {
      throw new Error(`Duplicate diagram path: ${definition.path}`)
    }
    seenPaths.add(definition.path)

    for (const [field, value] of [
      ['description', definition.description],
      ['title', definition.title],
    ] as const) {
      if (value.trim() === '') {
        throw new Error(`${definition.path} has an empty ${field}.`)
      }
    }

    if (definition.evidenceLines !== undefined) {
      if (!Number.isInteger(definition.evidenceLines) || definition.evidenceLines < 1) {
        throw new Error(`${definition.path} has invalid evidenceLines.`)
      }
    }

    if (definition.rows.length === 0 || definition.rows.some((row) => row.length === 0)) {
      throw new Error(`${definition.path} must contain nonempty node rows.`)
    }

    const nodes = definition.rows.flat()
    const nodeIds = new Set<string>()

    for (const node of nodes) {
      if (!/^[a-z][a-z0-9-]*$/.test(node.id)) {
        throw new Error(`${definition.path} has invalid node id "${node.id}".`)
      }
      if (nodeIds.has(node.id)) {
        throw new Error(`${definition.path} has duplicate node id "${node.id}".`)
      }
      nodeIds.add(node.id)

      if (node.title.trim() === '' || node.body.trim() === '') {
        throw new Error(`${definition.path} has an empty node title or body.`)
      }
    }

    const seenEdges = new Set<string>()

    for (const edge of effectiveDiagramEdges(definition)) {
      if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to)) {
        throw new Error(`${definition.path} has unknown edge endpoint ${edge.from} → ${edge.to}.`)
      }

      const edgeKey = `${edge.from}\u0000${edge.to}`
      if (seenEdges.has(edgeKey)) {
        throw new Error(`${definition.path} has duplicate edge ${edge.from} → ${edge.to}.`)
      }
      seenEdges.add(edgeKey)
    }
  }
}

const splitLongToken = (token: string, maxCharacters: number) => {
  const parts: string[] = []
  let remaining = token

  while ([...remaining].length > maxCharacters) {
    const characters = [...remaining]
    const breakpointCandidates = characters
      .slice(0, maxCharacters)
      .map((character, index) => ({ character, index }))
      .filter(({ character }) => /[-/.:+]/.test(character))
    const breakpoint =
      breakpointCandidates.at(-1)?.index === undefined
        ? maxCharacters
        : breakpointCandidates.at(-1)!.index + 1

    parts.push(characters.slice(0, breakpoint).join(''))
    remaining = characters.slice(breakpoint).join('')
  }

  if (remaining) parts.push(remaining)
  return parts
}

export const wrapDiagramText = (
  value: string,
  maxCharacters = MAX_BODY_LINE_LENGTH,
): readonly string[] => {
  if (!Number.isInteger(maxCharacters) || maxCharacters < 8) {
    throw new Error('Diagram text must wrap to at least eight characters.')
  }

  const lines: string[] = []

  for (const paragraph of value.split('\n')) {
    if (paragraph === '') {
      lines.push('')
      continue
    }

    const words = paragraph
      .trim()
      .split(/\s+/)
      .flatMap((word) =>
        [...word].length > maxCharacters ? splitLongToken(word, maxCharacters) : [word],
      )
    let current = ''

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word

      if ([...candidate].length <= maxCharacters) {
        current = candidate
        continue
      }

      if (current) lines.push(current)
      current = word
    }

    if (current) lines.push(current)
  }

  return lines.length > 0 ? lines : ['']
}

const renderTextLines = ({
  className,
  lineHeight,
  lines,
  role,
  x,
  y,
}: {
  className: string
  lineHeight: number
  lines: readonly string[]
  role?: string
  x: number
  y: number
}) =>
  lines
    .map(
      (line, index) =>
        `<text class="${className}"${role ? ` data-role="${role}"` : ''} x="${x}" y="${
          y + index * lineHeight
        }">${escapeXml(line || ' ')}</text>`,
    )
    .join('\n')

// Use the same line breaks for measuring and painting. The densest diagrams have
// five columns, while the single-column terminal transcript needs a full line.
const nodeText = (node: DiagramNode, width: number) => {
  const narrow = width < 300
  const terminal = node.kind === 'terminal'
  const available = width - (narrow ? 24 : 40)
  const titleLines = wrapDiagramText(node.title, Math.floor(available / (narrow ? 10 : 14)))
  const bodyLines = wrapDiagramText(
    node.body,
    Math.min(MAX_BODY_LINE_LENGTH, Math.floor(available / (terminal ? 14 : narrow ? 10.5 : 11.8))),
  )
  const titleLineHeight = narrow ? 26 : 31
  const bodyLineHeight = narrow ? 25 : 28
  const height = titleLines.length * titleLineHeight + 9 + bodyLines.length * bodyLineHeight
  return { bodyLineHeight, bodyLines, height, titleLineHeight, titleLines }
}

const rowHorizontalGeometry = (row: readonly DiagramNode[]) => {
  const gap = row.length > 3 ? 34 : 52
  const maxWidth = row.length > 1 ? 1128 : row[0].kind === 'terminal' ? 1080 : 920
  const width = (maxWidth - gap * (row.length - 1)) / row.length
  const xStart = (1200 - maxWidth) / 2

  return { gap, width, xStart }
}

const layoutDiagramRows = ({
  contentTop,
  diagramPath,
  edges,
  rows,
}: {
  contentTop: number
  diagramPath: string
  edges: readonly DiagramEdge[]
  rows: readonly (readonly DiagramNode[])[]
}) => {
  const contentBottom = 638
  const baseRowGap = rows.length === 3 ? 52 : 74
  const tallestLabel = Math.max(
    0,
    ...edges
      .filter((edge) => edge.label)
      .map((edge) => (wrapDiagramText(edge.label ?? '', 25).length - 1) * 24 + 32),
  )
  const rowGap = Math.max(baseRowGap, tallestLabel > 0 ? tallestLabel + 6 : 0)
  const horizontal = rows.map(rowHorizontalGeometry)
  const requiredHeights = rows.map((row, rowIndex) =>
    Math.max(...row.map((node) => nodeText(node, horizontal[rowIndex].width).height + 24)),
  )
  const preferredHeights = rows.map((_, rowIndex) => {
    const preferred = rows.length === 1 ? 440 : rows.length === 2 ? 202 : 148

    return Math.max(preferred, requiredHeights[rowIndex])
  })
  const heightBudget = contentBottom - contentTop - rowGap * Math.max(0, rows.length - 1)
  const requiredTotal = requiredHeights.reduce((sum, height) => sum + height, 0)

  if (requiredTotal > heightBudget) {
    throw new Error(
      `${diagramPath} needs ${requiredTotal}px of card content but only ${heightBudget}px is available.`,
    )
  }

  const desiredExtra = preferredHeights.map(
    (height, rowIndex) => height - requiredHeights[rowIndex],
  )
  const desiredExtraTotal = desiredExtra.reduce((sum, height) => sum + height, 0)
  const extraBudget = heightBudget - requiredTotal
  const extraScale = desiredExtraTotal === 0 ? 0 : Math.min(1, extraBudget / desiredExtraTotal)
  const heights = requiredHeights.map(
    (height, rowIndex) => height + desiredExtra[rowIndex] * extraScale,
  )
  const usedHeight =
    heights.reduce((sum, height) => sum + height, 0) + rowGap * Math.max(0, rows.length - 1)
  let y = contentTop + Math.max(0, (contentBottom - contentTop - usedHeight) / 2)

  return horizontal.map((geometry, rowIndex) => {
    const rowGeometry = {
      gap: geometry.gap,
      height: heights[rowIndex],
      width: geometry.width,
      xStart: geometry.xStart,
      y,
    }
    y += heights[rowIndex] + rowGap
    return rowGeometry
  })
}

const renderNode = (node: DiagramNode, position: NodePosition, outcome: boolean) => {
  const { titleLines, bodyLines, titleLineHeight, bodyLineHeight, height } = nodeText(
    node,
    position.width,
  )
  const terminal = node.kind === 'terminal'
  const titleY = position.y + (position.height - height) / 2 + titleLineHeight * 0.8
  const bodyY = titleY + titleLines.length * titleLineHeight + 6
  const x = position.x + (terminal ? 32 : position.width / 2)
  const kind = node.kind ?? 'standard'
  const classes = [
    'node',
    'node--' + kind,
    position.width < 300 && 'node--narrow',
    outcome && 'node--outcome',
  ]
    .filter(Boolean)
    .join(' ')

  return `<g class="${classes}" data-node-id="${escapeXml(node.id)}" data-node-kind="${kind}" text-anchor="${terminal ? 'start' : 'middle'}">
  <rect class="node-card" x="${position.x}" y="${position.y}" width="${position.width}" height="${position.height}" rx="16" />
  ${renderTextLines({
    className: 'node-title',
    lineHeight: titleLineHeight,
    lines: titleLines,
    x,
    y: titleY,
  })}
  ${renderTextLines({
    className: 'node-body',
    lineHeight: bodyLineHeight,
    lines: bodyLines,
    role: 'body-line',
    x,
    y: bodyY,
  })}
</g>`
}

const edgePoints = (from: NodePosition, to: NodePosition) => {
  const fromCenter = {
    x: from.x + from.width / 2,
    y: from.y + from.height / 2,
  }
  const toCenter = {
    x: to.x + to.width / 2,
    y: to.y + to.height / 2,
  }
  const deltaX = toCenter.x - fromCenter.x
  const deltaY = toCenter.y - fromCenter.y
  const verticallySeparated = to.y >= from.y + from.height || from.y >= to.y + to.height

  if (verticallySeparated) {
    const direction = Math.sign(deltaY) || 1
    return {
      axis: 'vertical' as const,
      end: {
        x: toCenter.x,
        y: toCenter.y - direction * (to.height / 2 + 7),
      },
      start: {
        x: fromCenter.x,
        y: fromCenter.y + direction * (from.height / 2 + 2),
      },
    }
  }

  const direction = Math.sign(deltaX) || 1
  return {
    axis: 'horizontal' as const,
    end: {
      x: toCenter.x - direction * (to.width / 2 + 7),
      y: toCenter.y,
    },
    start: {
      x: fromCenter.x + direction * (from.width / 2 + 2),
      y: fromCenter.y,
    },
  }
}

const connectorPath = ({ axis, start, end }: ReturnType<typeof edgePoints>) => {
  const origin = `M ${start.x} ${start.y}`
  if (axis === 'horizontal') return `${origin} H ${end.x}`
  if (Math.abs(start.x - end.x) < 0.01) return `${origin} V ${end.y}`

  // Route branches along a shared rail. Reserve a straight approach for the
  // arrowhead so it stays clear of the corner even on the longest return.
  const radius = Math.min(12, Math.abs(start.x - end.x) / 2)
  const dx = Math.sign(end.x - start.x) * radius
  const dy = Math.sign(end.y - start.y) * radius
  const railY = (start.y + end.y) / 2 - Math.sign(dy) * 6
  return [
    origin,
    `V ${railY - dy}`,
    `Q ${start.x} ${railY}, ${start.x + dx} ${railY}`,
    `H ${end.x - dx}`,
    `Q ${end.x} ${railY}, ${end.x} ${railY + dy}`,
    `V ${end.y}`,
  ].join(' ')
}

const renderEdge = (edge: DiagramEdge, positions: ReadonlyMap<string, NodePosition>) => {
  const from = positions.get(edge.from)
  const to = positions.get(edge.to)

  if (!from || !to) {
    throw new Error(`Unknown edge endpoint ${edge.from} → ${edge.to}.`)
  }

  const { axis, end, start } = edgePoints(from, to)
  const midX = (start.x + end.x) / 2
  const curve = connectorPath({ axis, start, end })
  const labelLines = edge.label ? wrapDiagramText(edge.label, 25) : []
  const labelLineHeight = 24
  const labelWidth = Math.min(
    340,
    Math.max(88, Math.max(0, ...labelLines.map((line) => [...line].length)) * 12.5 + 20),
  )
  const labelHeight = (labelLines.length - 1) * labelLineHeight + 32
  const pathCenterX =
    axis === 'horizontal'
      ? (from.x < to.x ? from.x + from.width + to.x : to.x + to.width + from.x) / 2
      : midX
  const labelCenterY =
    axis === 'vertical'
      ? (from.y < to.y ? from.y + from.height + to.y : to.y + to.height + from.y) / 2
      : Math.min(from.y, to.y) - labelHeight / 2 - 8
  const rightOfVerticalPath = Math.max(start.x, end.x) + 12
  const leftOfVerticalPath = Math.min(start.x, end.x) - 12 - labelWidth
  const labelPaperX =
    axis === 'vertical'
      ? rightOfVerticalPath + labelWidth <= 1152
        ? rightOfVerticalPath
        : leftOfVerticalPath
      : pathCenterX - labelWidth / 2
  const labelPaperY = labelCenterY - labelHeight / 2
  const labelTextX = labelPaperX + labelWidth / 2
  const firstLabelBaseline = labelPaperY + 23

  return `<g class="edge"${edge.label ? ` data-edge-label="${escapeXml(edge.label)}"` : ''}>
  <path class="edge-path" data-edge-from="${escapeXml(
    edge.from,
  )}" data-edge-to="${escapeXml(edge.to)}" data-edge-axis="${axis}" d="${curve}" marker-end="url(#arrow)" />
  ${
    edge.label
      ? `<rect class="edge-label-paper" x="${labelPaperX}" y="${labelPaperY}" width="${labelWidth}" height="${labelHeight}" rx="2" />
  <g text-anchor="middle">
    ${renderTextLines({
      className: 'edge-label',
      lineHeight: labelLineHeight,
      lines: labelLines,
      x: labelTextX,
      y: firstLabelBaseline,
    })}
  </g>`
      : ''
  }
</g>`
}

// Preserve the exact source excerpt for inspection without crowding the figure
// with file paths, editorial prompts or truncated pieces of code.
const sourceMetadata = (diagram: HydratedDiagram) =>
  `<metadata data-provenance="${escapeXml(diagram.provenance)}" data-prompt="${escapeXml(diagram.prompt)}">${escapeXml(diagram.evidenceExcerpt ?? '')}</metadata>`

export const renderDiagramSvg = (diagram: HydratedDiagram): string => {
  validateDiagramDefinitions([diagram])

  const titleLines = wrapDiagramText(diagram.title, 53)
  const contentTop = 99 + (titleLines.length - 1) * 44
  const diagramEdges = effectiveDiagramEdges(diagram)
  const positions = new Map<string, NodePosition>()
  const nodes: string[] = []
  const rowGeometries = layoutDiagramRows({
    contentTop,
    diagramPath: diagram.path,
    edges: diagramEdges,
    rows: diagram.rows,
  })
  const sources = new Set(diagramEdges.map((edge) => edge.from))

  for (const [rowIndex, row] of diagram.rows.entries()) {
    const geometry = rowGeometries[rowIndex]

    row.forEach((node, columnIndex) => {
      const position = {
        height: geometry.height,
        width: geometry.width,
        x: geometry.xStart + columnIndex * (geometry.width + geometry.gap),
        y: geometry.y,
      }
      positions.set(node.id, position)
      nodes.push(renderNode(node, position, !sources.has(node.id)))
    })
  }

  const edges = diagramEdges.map((edge) => renderEdge(edge, positions))
  const issue = String(diagram.order).padStart(2, '0')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" role="img" aria-labelledby="diagram-title diagram-description" class="diagram diagram--${diagram.mode}" data-mode="${diagram.mode}" data-series="${diagram.series}" data-issue="${issue}">
  <title id="diagram-title">${escapeXml(diagram.title)}</title>
  <desc id="diagram-description">${escapeXml(diagram.description)}</desc>
  ${sourceMetadata(diagram)}
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="${journalTheme.emerald}" />
    </marker>
    <style>
      text {
        fill: ${journalTheme.graphite};
        font-family: Arial, Helvetica, sans-serif;
      }
      .headline { font-size: 36px; font-weight: 700; letter-spacing: -0.7px; }
      .edge-path {
        fill: none;
        stroke: ${journalTheme.emerald};
        stroke-linecap: round;
        stroke-width: 3;
      }
      .edge-label-paper { fill: ${journalTheme.white}; }
      .edge-label { fill: ${journalTheme.emeraldDark}; font-size: 20px; font-weight: 600; }
      .node-card { fill: ${journalTheme.white}; stroke: ${journalTheme.zinc}; stroke-width: 2; }
      .node-title { font-size: 26px; font-weight: 700; }
      .node-body { fill: ${journalTheme.inkMuted}; font-size: 22px; }
      .node--narrow .node-title { font-size: 22px; }
      .node--narrow .node-body { font-size: 20px; }
      .node--outcome .node-card {
        fill: ${journalTheme.emerald};
        fill-opacity: 0.06;
        stroke: ${journalTheme.emerald};
      }
      .node--outcome .node-title { fill: ${journalTheme.emeraldDark}; }
      .node--terminal .node-card {
        fill: ${journalTheme.graphite};
        fill-opacity: 1;
        stroke: ${journalTheme.graphite};
      }
      .node--terminal .node-title,
      .node--terminal .node-body { fill: ${journalTheme.white}; }
      .node--terminal .node-body { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    </style>
  </defs>
  <rect fill="${journalTheme.white}" width="1200" height="675" />
  <g text-anchor="middle">
    ${renderTextLines({
      className: 'headline',
      lineHeight: 44,
      lines: titleLines,
      x: 600,
      y: 64,
    })}
  </g>
  <g data-diagram-layer="edges">
    ${edges.join('\n')}
  </g>
  <g data-diagram-layer="nodes">
    ${nodes.join('\n')}
  </g>
</svg>
`

  return svg.replace(/[ \t]+$/gm, '')
}

const themeColors = new Set(Object.values(journalTheme).map((color) => color.toLowerCase()))

const validateRenderedDiagram = ({ diagram, svg }: RenderedDiagram): void => {
  const context = diagram.path
  const bytes = Buffer.byteLength(svg)

  if (bytes > MAX_SVG_BYTES) {
    throw new Error(`${context} is ${bytes} bytes; maximum is ${MAX_SVG_BYTES}.`)
  }
  if (!svg.startsWith('<svg ') || !svg.includes(`viewBox="${VIEWBOX}"`)) {
    throw new Error(`${context} does not use the required SVG root and viewBox.`)
  }
  if (!svg.includes(`data-mode="${diagram.mode}"`)) {
    throw new Error(`${context} does not declare its catalog teaching mode.`)
  }
  if (
    !svg.includes('aria-labelledby="diagram-title diagram-description"') ||
    !svg.includes('<title id="diagram-title">') ||
    !svg.includes('<desc id="diagram-description">')
  ) {
    throw new Error(`${context} does not expose an accessible title and description.`)
  }

  if (!svg.includes(sourceMetadata(diagram))) {
    throw new Error(`${context} must preserve catalog provenance and unabridged source excerpts.`)
  }

  if (/<script\b|<foreignObject\b|<image\b|@import\b|@font-face\b/i.test(svg)) {
    throw new Error(`${context} contains unsafe or external-capable SVG content.`)
  }
  if (/(?:href|src)=["'](?:https?:)?\/\/|url\(["']?https?:\/\//i.test(svg)) {
    throw new Error(`${context} contains an external URL.`)
  }
  if (/\b(?:rgb|hsl|lab|lch|hwb|color)a?\(/i.test(svg)) {
    throw new Error(`${context} uses an alternate color syntax.`)
  }

  for (const color of svg.match(/#[\da-f]{3,8}\b/gi) ?? []) {
    const normalized =
      color.length === 4
        ? `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`.toLowerCase()
        : color.toLowerCase()

    if (!themeColors.has(normalized)) {
      throw new Error(`${context} uses unapproved color ${color}.`)
    }
  }

  const fontSizes = [
    ...[...svg.matchAll(/\bfont-size=["']([\d.]+)(?:px)?["']/gi)].map((match) => Number(match[1])),
    ...[...svg.matchAll(/font-size\s*:\s*([\d.]+)px/gi)].map((match) => Number(match[1])),
  ]
  if (fontSizes.length === 0 || Math.min(...fontSizes) < 20) {
    throw new Error(`${context} renders text smaller than 20px.`)
  }
  if (/<text\b[^>]*\btransform=["'][^"']*\bscale\(\s*(?:0(?:\.\d+)?|\.\d+)/i.test(svg)) {
    throw new Error(`${context} scales text below its declared size.`)
  }

  const expectedEdges = effectiveDiagramEdges(diagram).map(({ from, to }) => ({
    from,
    to,
  }))
  const renderedEdges = [...svg.matchAll(/data-edge-from="([^"]+)"\s+data-edge-to="([^"]+)"/g)].map(
    (match) => ({ from: match[1], to: match[2] }),
  )

  if (JSON.stringify(renderedEdges) !== JSON.stringify(expectedEdges)) {
    throw new Error(`${context} rendered edge metadata does not match its definition.`)
  }

  const bodyLines = [...svg.matchAll(/<text[^>]+data-role="body-line"[^>]*>([^<]*)<\/text>/g)].map(
    (match) => unescapeXml(match[1]),
  )

  if (bodyLines.length === 0 || bodyLines.some((line) => [...line].length > MAX_BODY_LINE_LENGTH)) {
    throw new Error(`${context} has a body line longer than 68 characters.`)
  }
}

export const validateRenderedDiagrams = (outputs: readonly RenderedDiagram[]): void => {
  for (const output of outputs) {
    validateRenderedDiagram(output)
  }
}
