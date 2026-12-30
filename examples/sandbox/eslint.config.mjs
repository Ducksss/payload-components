// Use the repository's lint presets for authored files. Generated consumer
// files are checked with Payload's generated types in the production build.
import config from '../../eslint.config.mjs'
import { readFileSync } from 'node:fs'

const paths = readFileSync(new URL('.gitignore', import.meta.url), 'utf8')
  .split('\n')
  .filter((line) => line.startsWith('/'))
  .map((line) => line.slice(1))
const lintConfig = [{ ignores: [...paths, 'src/migrations/'] }, ...config]

export default lintConfig
