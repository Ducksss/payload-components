import type { Block } from 'payload'

import { codeTabsThumbnail } from './thumbnail'

export const CodeTabs: Block = {
  slug: 'codeTabs',
  dbName: 'pc_code_tabs',
  interfaceName: 'CodeTabsBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: codeTabsThumbnail,
    },
  },
  labels: { singular: 'Code Tabs', plural: 'Code Tabs Blocks' },
  fields: [
    {
      name: 'title',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      required: true,
      admin: { description: 'Name the task that all the examples perform.' },
    },
    {
      name: 'tabs',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 12,
      fields: [
        {
          name: 'language',
          type: 'text',
          custom: { payloadComponents: { localization: 'global' } },
          required: true,
          maxLength: 40,
          admin: { description: 'Use a distinct tab label, such as JavaScript or Python.' },
        },
        {
          name: 'code',
          type: 'textarea',
          custom: { payloadComponents: { localization: 'global' } },
          required: true,
          admin: {
            description: 'Paste plain code without Markdown fences. Whitespace is preserved.',
          },
        },
      ],
    },
  ],
}
