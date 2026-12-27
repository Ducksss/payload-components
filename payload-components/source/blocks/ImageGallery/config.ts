import type { Block } from 'payload'

import { imageGalleryThumbnail } from './thumbnail'

export const ImageGallery: Block = {
  slug: 'imageGallery',
  dbName: 'pc_img_gal',
  interfaceName: 'ImageGalleryBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: imageGalleryThumbnail,
    },
  },
  labels: { singular: 'Image Gallery', plural: 'Image Galleries' },
  fields: [
    {
      name: 'title',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
    },
    {
      name: 'images',
      type: 'array',
      required: true,
      minRows: 2,
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
          filterOptions: { mimeType: { contains: 'image/' } },
          admin: { description: 'Add descriptive alt text to the Media item.' },
        },
        {
          name: 'caption',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
        },
      ],
    },
  ],
}
