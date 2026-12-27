import type { Block } from 'payload'

import { linkPreviewThumbnail } from './thumbnail'

import { publicLink } from './preview'
import { resolveMetadata } from './resolveMetadata'

export const LinkPreview: Block = {
  slug: 'linkPreview',
  // Existing apps must migrate stored data before adopting this identifier:
  // https://www.payload-components.xyz/docs/registry#installed-source-and-migrations
  dbName: 'pc_link_preview',
  interfaceName: 'LinkPreviewBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: linkPreviewThumbnail,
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
        publicLink(value)
          ? true
          : 'Use a public HTTPS domain without credentials or a custom port.',
      admin: {
        description:
          'Public links only. When enabled, Microlink receives the URL including its query on save. Never paste a secret link.',
      },
    },
    {
      name: 'manualOnly',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Skip external lookup for this link and clear saved metadata.' },
    },
    {
      name: 'title',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      maxLength: 180,
      admin: { description: 'Override the page title.' },
    },
    {
      name: 'description',
      type: 'textarea',
      custom: { payloadComponents: { localization: 'localized' } },
      maxLength: 360,
      admin: { description: 'Override the page summary.' },
    },
    {
      name: 'publisher',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      maxLength: 80,
      admin: {
        description: 'Override the publisher name. The destination domain is always visible.',
      },
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image/' } },
      admin: { description: 'Optional decorative image from your Media library.' },
    },
    {
      name: 'metadata',
      type: 'json',
      admin: { hidden: true },
      hooks: { beforeChange: [resolveMetadata] },
    },
  ],
  labels: { singular: 'Link Preview', plural: 'Link Previews' },
}
