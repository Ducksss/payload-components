import type { Block } from 'payload'

import { heroFields } from '@/blocks/shared/heroFields'

import { heroBasicThumbnail } from './thumbnail'

export const HeroBasic: Block = {
  slug: 'heroBasic',
  // Existing apps must migrate stored data before adopting this identifier:
  // https://www.payload-components.xyz/docs/registry#installed-source-and-migrations
  dbName: 'pc_her_bas',
  interfaceName: 'HeroBasicBlock',
  admin: {
    group: 'Hero',
    images: {
      thumbnail: heroBasicThumbnail,
    },
  },
  fields: [
    // A page introduction can stand alone without a call to action.
    ...heroFields.map((field) =>
      field.type === 'array' && field.name === 'links' ? { ...field, minRows: 0 } : field,
    ),
    {
      name: 'proofItems',
      type: 'array',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
          required: true,
        },
      ],
      maxRows: 4,
    },
  ],
  labels: {
    plural: 'Hero Basic Blocks',
    singular: 'Hero Basic',
  },
}
