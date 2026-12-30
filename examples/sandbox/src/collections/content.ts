import {
  APIError,
  slugField,
  type Access,
  type CollectionBeforeChangeHook,
  type CollectionBeforeOperationHook,
  type CollectionConfig,
  type Field,
} from 'payload'
import { validSlug } from '../paths'
import { origin } from '../settings'

const owned: Access = ({ req }) => (req.user ? { owner: { equals: req.user.id } } : false)
const ownedVersions: Access = ({ req }) =>
  req.user ? { 'version.owner': { equals: req.user.id } } : false

export const access = {
  create: ({ req }) => Boolean(req.user),
  read: owned,
  update: owned,
  delete: owned,
  readVersions: ownedVersions,
} satisfies CollectionConfig['access']

// Authentication can precede a slow upload or a concurrent reset. Payload
// starts the write transaction before this hook. Using its req serializes the
// check and insert with session cleanup. Trusted Local API seeds have no user.
export const checkCreateSession: CollectionBeforeOperationHook = async ({ operation, req }) => {
  if (operation !== 'create' || !req.user) return
  if (!(await req.transactionID)) throw new APIError('Sandbox writes require a transaction.')
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    req,
    where: {
      id: { equals: req.user.id },
      expiresAt: { greater_than: new Date().toISOString() },
    },
  })
  if (!totalDocs) throw new APIError('This sandbox session has ended. Start a new session.', 403)
}

export const ownerField: Field = {
  name: 'owner',
  type: 'number',
  required: true,
  hidden: true,
  index: true,
  access: { update: () => false },
  hooks: { beforeValidate: [({ req, value }) => req.user?.id ?? value] },
}

// The provisioner uses the Local API without a user. Every guest write must
// derive ownership from the session, including duplicates and unvalidated drafts.
export const setOwner: CollectionBeforeChangeHook = async ({
  collection,
  data,
  operation,
  req,
}) => {
  if (!req.user) return data
  const owner = req.user.id
  if (operation === 'create') {
    const existing = await req.payload.count({
      collection: collection.slug,
      req,
      where: { owner: { equals: owner } },
    })
    if (existing.totalDocs >= 20)
      throw new APIError('This sandbox allows 20 entries per collection.', 400)
  }
  if (Array.isArray(data.layout) && data.layout.length > 20)
    throw new APIError('Use up to 20 blocks per page.', 400)
  return { ...data, owner }
}

export function publishing(collection: 'posts' | 'pages'): CollectionConfig {
  const preview = (id: unknown) => origin + '/preview/' + collection + '/' + (id || 'new')
  return {
    slug: collection,
    lockDocuments: false,
    admin: {
      useAsTitle: 'title',
      defaultColumns: ['title', '_status', 'updatedAt'],
      description:
        'Your drafts and published changes stay in this browser’s private 30-minute session.',
      livePreview: {
        url: ({ data }) => preview(data.id),
        openByDefault: true,
        breakpoints: [
          { label: 'Mobile', name: 'mobile', width: 375, height: 812 },
          { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
          { label: 'Desktop', name: 'desktop', width: 1280, height: 800 },
        ],
      },
      preview: (data) => preview(data.id) + '?standalone=1',
    },
    access,
    hooks: { beforeOperation: [checkCreateSession], beforeChange: [setOwner] },
    versions: { drafts: { autosave: { interval: 700 } }, maxPerDoc: 12 },
    indexes: [{ fields: ['owner', 'slug'], unique: true }],
    fields: [
      slugField({
        disableUnique: true,
        overrides: (row) => {
          const slug = row.fields[1]
          if (slug.type === 'text') {
            slug.validate = (value: unknown) =>
              validSlug(value) ||
              'Use lowercase letters, numbers and single hyphens. Choose a path outside the reserved app routes.'
          }
          return row
        },
      }),
      ownerField,
    ],
  }
}
