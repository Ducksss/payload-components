import type { Block } from 'payload'

import { beforeAfterThumbnail } from './thumbnail'

export const BeforeAfter: Block = {
  slug: 'beforeAfter',
  dbName: 'pc_bef_aft',
  interfaceName: 'BeforeAfterBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: beforeAfterThumbnail,
    },
  },
  labels: { singular: 'Before After', plural: 'Before After Comparisons' },
  fields: [
    {
      name: 'before',
      type: 'upload',
      relationTo: 'media',
      required: true,
      filterOptions: { mimeType: { contains: 'image/' } },
      admin: { description: 'Choose two images with matching framing and descriptive alt text.' },
    },
    {
      name: 'beforeLabel',
      type: 'text',
      required: true,
      defaultValue: 'Before',
      custom: { payloadComponents: { localization: 'localized' } },
    },
    {
      name: 'after',
      type: 'upload',
      relationTo: 'media',
      required: true,
      filterOptions: { mimeType: { contains: 'image/' } },
    },
    {
      name: 'afterLabel',
      type: 'text',
      required: true,
      defaultValue: 'After',
      custom: { payloadComponents: { localization: 'localized' } },
    },
    {
      name: 'caption',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
    },
  ],
}
