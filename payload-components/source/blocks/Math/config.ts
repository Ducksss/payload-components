import type { Block } from 'payload'

import { mathThumbnail } from './thumbnail'

export const MathEquation: Block = {
  slug: 'math',
  dbName: 'pc_math',
  interfaceName: 'MathBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: mathThumbnail,
    },
  },
  labels: { singular: 'Math', plural: 'Math Blocks' },
  fields: [
    {
      name: 'latex',
      type: 'textarea',
      label: 'LaTeX',
      custom: { payloadComponents: { localization: 'global' } },
      required: true,
      maxLength: 4096,
      admin: { description: 'Enter a single KaTeX equation without $ or $$ delimiters.' },
    },
    {
      name: 'caption',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      admin: { description: 'Describe the equation or define its symbols.' },
    },
  ],
}
