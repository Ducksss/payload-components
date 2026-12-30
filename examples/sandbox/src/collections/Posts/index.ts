import type { CollectionConfig } from 'payload'
import { publishing } from '../content'

const base = publishing('posts')

export const Posts: CollectionConfig = {
  ...base,
  slug: 'posts',
  defaultPopulate: { title: true, slug: true, meta: true, categories: true, publishedAt: true },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    ...base.fields,
    { name: 'content', type: 'richText', required: true },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar' },
    },
    {
      name: 'meta',
      label: 'Article card',
      type: 'group',
      fields: [
        { name: 'description', type: 'textarea', maxLength: 300 },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
  ],
}
