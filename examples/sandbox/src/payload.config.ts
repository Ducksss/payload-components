import { randomBytes } from 'node:crypto'
import path from 'node:path'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { Posts } from './collections/Posts'
import { Categories } from './collections/Categories'
import { buildConfig } from 'payload'
import { Pages } from './collections/Pages'
import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { origin } from './settings'

const directory = path.resolve(process.cwd(), 'src')
// The Vercel integration supplies a matching URL/token pair. Keep local
// development on its own SQLite file even if Turso variables exist globally.
const marketplace = process.env.VERCEL && !process.env.SANDBOX_DATABASE_URL
const url =
  (marketplace ? process.env.TURSO_DATABASE_URL : process.env.SANDBOX_DATABASE_URL) ||
  'file:./sandbox.db'
const authToken = marketplace ? process.env.TURSO_AUTH_TOKEN : process.env.SANDBOX_DATABASE_TOKEN
if (process.env.NODE_ENV === 'production' && !process.env.PAYLOAD_SECRET) {
  throw new Error('Set PAYLOAD_SECRET for the sandbox production build and runtime.')
}
if (
  process.env.VERCEL &&
  (!url.startsWith('libsql://') || !authToken || !origin.startsWith('https://'))
) {
  throw new Error('Set a dedicated libSQL URL, token and HTTPS SANDBOX_ORIGIN before deploying.')
}

export default buildConfig({
  serverURL: origin,
  csrf: [origin],
  cookiePrefix: 'pc-sandbox',
  secret: process.env.PAYLOAD_SECRET || randomBytes(32).toString('hex'),
  telemetry: false,
  graphQL: { disable: true },
  maxDepth: 2,
  editor: lexicalEditor(),
  upload: { limits: { fileSize: 2 * 1024 * 1024, files: 1 }, abortOnLimit: true },
  admin: {
    user: 'users',
    meta: { titleSuffix: ' · Payload Components Sandbox' },
    importMap: { baseDir: directory },
    components: {
      beforeDashboard: ['/components/Dashboard#Dashboard'],
      actions: ['/components/EditorLinks#EditorLinks'],
      logout: { Button: '/components/EditorLinks#EndSession' },
    },
  },
  collections: [Pages, Posts, Categories, Media, Users],
  db: sqliteAdapter({
    client: { url, authToken },
    autoIncrement: true,
    blocksAsJSON: true,
    busyTimeout: url.startsWith('file:') ? 5000 : 0,
    wal: url.startsWith('file:'),
    transactionOptions: { behavior: 'immediate' },
    push: false,
  }),
  typescript: { outputFile: path.join(directory, 'payload-types.ts') },
})
