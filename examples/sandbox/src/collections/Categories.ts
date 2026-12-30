import type { CollectionConfig } from 'payload'
import { access, ownerField, setOwner } from './content'

export const Categories: CollectionConfig = {
  slug: 'categories',
  lockDocuments: false,
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'updatedAt'] },
  access,
  hooks: { beforeChange: [setOwner] },
  fields: [{ name: 'title', type: 'text', required: true, maxLength: 60 }, ownerField],
}
