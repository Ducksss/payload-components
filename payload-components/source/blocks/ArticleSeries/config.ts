import type { Block, NumberFieldSingleValidation } from 'payload'

import { articleSeriesThumbnail } from './thumbnail'

const validatePart: NumberFieldSingleValidation = (value, { siblingData }) => {
  const posts =
    siblingData && typeof siblingData === 'object' && 'posts' in siblingData
      ? siblingData.posts
      : undefined
  return (
    (typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= 1 &&
      (!Array.isArray(posts) || value <= posts.length)) ||
    'Choose a whole part number within the series.'
  )
}

export const ArticleSeries: Block = {
  slug: 'articleSeries',
  dbName: 'pc_series',
  interfaceName: 'ArticleSeriesBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: articleSeriesThumbnail,
    },
  },
  labels: { singular: 'Article Series', plural: 'Article Series Blocks' },
  fields: [
    {
      name: 'title',
      label: 'Series title',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      required: true,
    },
    {
      name: 'posts',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      required: true,
      minRows: 2,
      admin: { description: 'Choose the posts in reading order, including this post.' },
    },
    {
      name: 'currentPart',
      type: 'number',
      min: 1,
      required: true,
      admin: {
        step: 1,
        description: 'Position of this post in the series, starting at 1. Check after reordering.',
      },
      validate: validatePart,
    },
    {
      name: 'positionLabel',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      defaultValue: 'Part {current} of {total}',
      admin: { description: 'Keep {current} and {total} as placeholders for the part numbers.' },
    },
    {
      name: 'previousLabel',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      defaultValue: 'Previous',
    },
    {
      name: 'nextLabel',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      defaultValue: 'Next',
    },
  ],
}
