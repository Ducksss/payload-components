/* Zero-context unified hunks keep unrelated project code (especially the rest
   of payload.config.ts) out of the terminal. The transform adds lines and
   replaces a few expressions. Synchronize on surviving lines without building
   a quadratic edit matrix or shelling out to git. */
const lines = (source: string): string[] => source.match(/[^\n]*\n|[^\n]+$/g) ?? []

const range = (start: number, count: number) => `${count === 0 ? start : start + 1},${count}`

const prefix = (symbol: string, line: string) =>
  symbol + (line.endsWith('\n') ? line.slice(0, -1) : line + '\n\\ No newline at end of file')

export const formatPayloadFragmentDiff = (
  changes: { original: string; content: string; projectPath: string }[],
) =>
  changes
    .flatMap(({ original, content, projectPath }) => {
      if (original === content) return []
      const before = lines(original)
      const after = lines(content)
      const output = [`--- a/${projectPath}`, `+++ b/${projectPath}`]
      let left = 0
      let right = 0

      const hunk = (oldEnd: number, newEnd: number) => {
        if (oldEnd === left && newEnd === right) return
        output.push(
          `@@ -${range(left, oldEnd - left)} +${range(right, newEnd - right)} @@`,
          ...before.slice(left, oldEnd).map((line) => prefix('-', line)),
          ...after.slice(right, newEnd).map((line) => prefix('+', line)),
        )
      }

      for (let index = 0; index < before.length; index++) {
        const match = after.indexOf(before[index], right)
        if (match === -1) continue
        // A changed line such as "blocks: []," can have an identical sibling
        // later in Pages. Prefer the next surviving line over that distant copy.
        if (match > right && index + 1 < before.length) {
          const next = after.indexOf(before[index + 1], right)
          if (next !== -1 && next < match) continue
        }
        hunk(index, match)
        left = index + 1
        right = match + 1
      }
      hunk(before.length, after.length)
      return output
    })
    .join('\n')
