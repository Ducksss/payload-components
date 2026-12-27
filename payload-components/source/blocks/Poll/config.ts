import type { Block } from 'payload'

import { pollThumbnail } from './thumbnail'

import { validOptionCount, validOptions, validQuestion } from './model'

export const Poll: Block = {
  slug: 'poll',
  dbName: 'pc_poll',
  interfaceName: 'PollBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: pollThumbnail,
    },
  },
  labels: { singular: 'Poll', plural: 'Polls' },
  fields: [
    {
      name: 'question',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      required: true,
      maxLength: 240,
      validate: (value: unknown) =>
        validQuestion(value) || 'Enter a question up to 240 characters long.',
    },
    {
      name: 'options',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 6,
      labels: { singular: 'Option', plural: 'Options' },
      admin: {
        description: 'Votes follow each row. For a different question, insert a new Poll block.',
      },
      // The admin form can supply a row count before the nested fields are available.
      validate: (value: unknown) =>
        (typeof value === 'number' ? validOptionCount(value) : validOptions(value)) ||
        'Enter 2 to 6 distinct options, up to 120 characters each.',
      fields: [
        {
          name: 'label',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
          required: true,
          maxLength: 120,
        },
      ],
    },
  ],
}
