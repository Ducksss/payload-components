import type { Block } from 'payload'

import { chartsThumbnail } from './thumbnail'

export const Charts: Block = {
  slug: 'charts',
  dbName: 'pc_charts',
  interfaceName: 'ChartsBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: chartsThumbnail,
    },
  },
  labels: { singular: 'Charts', plural: 'Charts Blocks' },
  fields: [
    {
      name: 'title',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      required: true,
    },
    {
      name: 'chartType',
      type: 'select',
      required: true,
      defaultValue: 'bar',
      options: [
        { label: 'Bar', value: 'bar' },
        { label: 'Line', value: 'line' },
      ],
    },
    {
      name: 'unit',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      admin: { description: 'Shared unit for the series, such as downloads or milliseconds.' },
    },
    {
      name: 'points',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 24,
      admin: { description: 'Enter points in the order they should appear on the chart.' },
      fields: [
        {
          name: 'label',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
          required: true,
        },
        { name: 'value', type: 'number', required: true },
      ],
    },
  ],
}
