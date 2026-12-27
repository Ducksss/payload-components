import type { Block } from 'payload'

import { footnotesThumbnail } from './thumbnail'

import { isNoteKey, sourceURL } from './notes'

export const Footnotes: Block = {
  slug: 'footnotes',
  dbName: 'pc_fn',
  interfaceName: 'FootnotesBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: footnotesThumbnail,
    },
  },
  labels: { singular: 'Footnotes', plural: 'Footnotes Blocks' },
  fields: [
    {
      name: 'title',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      required: true,
      defaultValue: 'Footnotes',
    },
    {
      name: 'notes',
      type: 'array',
      required: true,
      minRows: 1,
      admin: { description: 'Order notes by reference number. Use each key only once per page.' },
      validate: (rows) => {
        // The editor may validate just a row count before submitting the full array.
        if (typeof rows === 'number') return rows > 0 || 'Add at least one note.'
        if (!rows?.length) return 'Add at least one note.'
        const keys = rows.map((row) =>
          row && typeof row === 'object' && 'key' in row ? row.key : undefined,
        )
        return new Set(keys).size === keys.length || 'Each note needs a different key.'
      },
      fields: [
        {
          name: 'key',
          type: 'text',
          custom: { payloadComponents: { localization: 'global' } },
          required: true,
          admin: {
            description: 'For the key "study", link [1] in the post to the custom URL #fn-study.',
          },
          validate: (value: unknown) =>
            isNoteKey(value) || 'Use letters A-Z, numbers, hyphens or underscores.',
        },
        {
          name: 'citation',
          type: 'textarea',
          custom: { payloadComponents: { localization: 'localized' } },
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          label: 'Source URL',
          custom: { payloadComponents: { localization: 'global' } },
          validate: (value: unknown) =>
            !value || Boolean(sourceURL(value)) || 'Use an absolute HTTPS URL.',
        },
      ],
    },
  ],
}
