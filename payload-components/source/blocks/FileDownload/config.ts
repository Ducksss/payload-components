import type { Block } from 'payload'

import { fileDownloadThumbnail } from './thumbnail'

export const FileDownload: Block = {
  slug: 'fileDownload',
  dbName: 'pc_file_dl',
  interfaceName: 'FileDownloadBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: fileDownloadThumbnail,
    },
  },
  labels: { singular: 'File Download', plural: 'File Downloads' },
  fields: [
    {
      name: 'file',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'title',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      admin: { description: 'Optional reader-facing title above the filename and size.' },
    },
  ],
}
