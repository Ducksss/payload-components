import type { Block } from 'payload'

import { tableOfContentsThumbnail } from './thumbnail'

export const TableOfContents: Block = {
  slug: 'tableOfContents',
  dbName: 'pc_toc',
  interfaceName: 'TableOfContentsBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: tableOfContentsThumbnail,
    },
  },
  labels: { singular: 'Table of Contents', plural: 'Table of Contents Blocks' },
  fields: [
    {
      name: 'title',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      required: true,
      defaultValue: 'In this article',
    },
    {
      name: 'includeSubheadings',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Include H3 and H4 subheadings alongside H2 sections.' },
    },
  ],
}
