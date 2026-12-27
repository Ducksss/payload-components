import type { Block } from 'payload'

import { audioPlayerThumbnail } from './thumbnail'

import { articleMediaUrl } from '@/blocks/shared/articleMedia'

export const AudioPlayer: Block = {
  slug: 'audioPlayer',
  dbName: 'pc_audio',
  interfaceName: 'AudioPlayerBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: audioPlayerThumbnail,
    },
  },
  labels: { singular: 'Audio Player', plural: 'Audio Players' },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      custom: { payloadComponents: { localization: 'localized' } },
    },
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'upload',
      options: [
        { label: 'Media upload', value: 'upload' },
        { label: 'Audio URL', value: 'url' },
      ],
    },
    {
      name: 'audio',
      type: 'upload',
      relationTo: 'media',
      required: true,
      filterOptions: { mimeType: { contains: 'audio/' } },
      admin: { condition: (_, data) => data?.source === 'upload' },
    },
    {
      name: 'url',
      type: 'text',
      required: true,
      custom: { payloadComponents: { localization: 'global' } },
      admin: {
        condition: (_, data) => data?.source === 'url',
        description: 'Direct HTTPS audio URL or site path, e.g. /audio/episode.mp3.',
      },
      validate: (value: unknown) =>
        articleMediaUrl(value) ? true : 'Use an HTTPS audio URL or a path starting with /.',
    },
    {
      name: 'transcript',
      type: 'textarea',
      custom: { payloadComponents: { localization: 'localized' } },
      admin: { description: 'Include speaker names and relevant sounds for readers.' },
    },
  ],
}
