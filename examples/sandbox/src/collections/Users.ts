import { createHash } from 'node:crypto'
import type { CollectionConfig } from 'payload'
import { cookieName } from '../settings'

export const digest = (token: string) => createHash('sha256').update(token).digest('hex')

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { hidden: true, useAsTitle: 'name' },
  lockDocuments: false,
  auth: {
    disableLocalStrategy: true,
    useSessions: false,
    strategies: [
      {
        name: 'sandbox',
        authenticate: async ({ headers, payload, req, strategyName }) => {
          const token = headers
            .get('cookie')
            ?.split(';')
            .map((c) => c.trim())
            .find((c) => c.startsWith(cookieName + '='))
            ?.slice(cookieName.length + 1)
          if (!token || !/^[a-f0-9]{64}$/.test(token)) return { user: null }
          const {
            docs: [user],
          } = await payload.find({
            collection: 'users',
            req,
            depth: 0,
            limit: 1,
            pagination: false,
            where: {
              and: [
                { tokenHash: { equals: digest(token) } },
                { expiresAt: { greater_than: new Date().toISOString() } },
              ],
            },
          })
          return { user: user ? { ...user, collection: 'users', _strategy: strategyName } : null }
        },
      },
    ],
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    create: () => false,
    update: () => false,
    delete: () => false,
    read: ({ req }) => (req.user ? { id: { equals: req.user.id } } : false),
  },
  fields: [
    { name: 'name', type: 'text', required: true, defaultValue: 'Guest editor' },
    { name: 'tokenHash', type: 'text', required: true, unique: true, hidden: true },
    { name: 'expiresAt', type: 'date', required: true, index: true },
  ],
}
