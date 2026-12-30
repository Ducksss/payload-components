import type { CollectionConfig } from 'payload'
import { access, checkCreateSession, ownerField, setOwner } from './content'

export const Categories: CollectionConfig = {
  slug: 'categories',
  lockDocuments: false,
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'updatedAt'] },
  access,
  hooks: { beforeOperation: [checkCreateSession], beforeChange: [setOwner] },
  fields: [{ name: 'title', type: 'text', required: true, maxLength: 60 }, ownerField],
}
