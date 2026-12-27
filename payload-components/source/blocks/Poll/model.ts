export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function validID(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value)
}

export function validQuestion(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 240
}

export function validOptionCount(count: number) {
  return Number.isInteger(count) && count >= 2 && count <= 6
}

export function validOptions(value: unknown): value is { id?: unknown; label: string }[] {
  if (!Array.isArray(value) || !validOptionCount(value.length)) return false
  const labels = new Set<string>()
  for (const row of value) {
    if (!isRecord(row) || typeof row.label !== 'string' || row.label.length > 120) return false
    const label = row.label.trim().normalize().toLowerCase()
    if (!label || labels.has(label)) return false
    labels.add(label)
  }
  return true
}

// Draft form rows can lack IDs. Only persisted rows have a stable voting identity.
export function savedOptions(value: unknown): value is { id: string; label: string }[] {
  return (
    validOptions(value) &&
    value.every((row) => validID(row.id)) &&
    new Set(value.map((row) => row.id)).size === value.length
  )
}

// A stale page must not cast a vote against different labels or display reordered counts.
export function snapshot(question: string, options: { id: string; label: string }[]) {
  return JSON.stringify([question, options.map(({ id, label }) => [id, label])])
}
