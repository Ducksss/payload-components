import type { Block } from 'payload'

import { stepsThumbnail } from './thumbnail'

export const Steps: Block = {
  slug: 'steps',
  dbName: 'pc_steps',
  interfaceName: 'StepsBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: stepsThumbnail,
    },
  },
  labels: { singular: 'Steps', plural: 'Steps Blocks' },
  fields: [
    {
      name: 'steps',
      type: 'array',
      minRows: 1,
      required: true,
      labels: { singular: 'Step', plural: 'Steps' },
      fields: [
        {
          name: 'title',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
          required: true,
        },
        {
          name: 'body',
          type: 'textarea',
          custom: { payloadComponents: { localization: 'localized' } },
          required: true,
        },
      ],
    },
  ],
}
