import type { Block } from 'payload'

import { heroFields } from '@/blocks/shared/heroFields'

import { heroVideoThumbnail } from './thumbnail'

export const HeroVideo: Block = {
  slug: 'heroVideo',
  // Existing apps must migrate stored data before adopting this identifier:
  // https://www.payload-components.xyz/docs/registry#installed-source-and-migrations
  dbName: 'pc_hero_vid',
  interfaceName: 'HeroVideoBlock',
  admin: {
    group: 'Hero',
    images: {
      thumbnail: heroVideoThumbnail,
    },
  },
  fields: [
    // A page introduction can stand alone without a call to action.
    ...heroFields.map((field) =>
      field.type === 'array' && field.name === 'links' ? { ...field, minRows: 0 } : field,
    ),
    {
      name: 'video',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Choose a video file or leave this empty to display the poster alone.',
      },
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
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
    plural: 'Hero Video Blocks',
    singular: 'Hero Video',
  },
}
