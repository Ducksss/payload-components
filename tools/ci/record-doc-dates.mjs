import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

// The Vercel source archive omits .git. Match Fumadocs' Git author dates
// in the full checkout and send only the dates of the current docs.
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trimEnd()
if (git('rev-parse', '--is-shallow-repository') !== 'false') {
  throw new Error('Doc dates require a full checkout')
}
const files = git('ls-files', '-z', '--', 'content/docs/*.mdx').split('\0').filter(Boolean)
if (!files.length) throw new Error('No tracked docs found')
const dates = Object.fromEntries(
  files.map((file) => {
    const date = git('log', '-1', '--format=%aI', '--', file)
    return [file, new Date(date).toISOString()]
  }),
)
writeFileSync('src/generated/doc-dates.json', JSON.stringify(dates) + '\n')
