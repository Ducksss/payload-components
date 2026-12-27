import type { Block } from 'payload'

import { toggleThumbnail } from './thumbnail'

export const Toggle: Block = {
  slug: 'toggle',
  dbName: 'pc_toggle',
  interfaceName: 'ToggleBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: toggleThumbnail,
    },
  },
  labels: { singular: 'Toggle', plural: 'Toggle Blocks' },
  fields: [
    {
      name: 'summary',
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
    {
      name: 'initiallyOpen',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
