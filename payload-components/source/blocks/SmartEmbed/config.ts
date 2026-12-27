import type { Block } from 'payload'

import { smartEmbedThumbnail } from './thumbnail'

import { parseShareUrl } from './embed'

export const SmartEmbed: Block = {
  slug: 'smartEmbed',
  // Existing apps must migrate stored data before adopting this identifier:
  // https://www.payload-components.xyz/docs/registry#installed-source-and-migrations
  dbName: 'pc_smart_embed',
  interfaceName: 'SmartEmbedBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: smartEmbedThumbnail,
    },
  },
  fields: [
    {
      name: 'url',
      type: 'text',
      custom: { payloadComponents: { localization: 'global' } },
      required: true,
      maxLength: 2048,
      validate: (value: unknown) =>
        parseShareUrl(value) ? true : 'Use an HTTPS link without credentials or a custom port.',
      admin: {
        description:
          'Paste a YouTube, Spotify, Figma or Loom share link. Other HTTPS links open directly without a player.',
      },
    },
    {
      name: 'title',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      required: true,
      maxLength: 160,
      admin: { description: 'Name the content for the frame title and its direct link.' },
    },
    {
      name: 'caption',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      maxLength: 320,
    },
  ],
  labels: { singular: 'Smart Embed', plural: 'Smart Embeds' },
}
