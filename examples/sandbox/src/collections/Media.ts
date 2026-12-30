import { randomUUID } from 'node:crypto'
import { APIError, type Access, type CollectionConfig, type PayloadRequest } from 'payload'
import sharp from 'sharp'
import { checkCreateSession } from './content'

const rasterTypes = ['image/jpeg', 'image/png', 'image/webp']
const ownUploads: Access = ({ req }) => (req.user ? { owner: { equals: req.user.id } } : false)

function imageURL(filename: unknown) {
  if (typeof filename !== 'string') return null
  return (
    (filename.endsWith('.svg') ? '/samples/' : '/api/media/file/') + encodeURIComponent(filename)
  )
}

// Only trusted seed data has a public SVG URL. Discard source metadata and
// filenames before Payload derives its upload fields for a visitor's image.
async function normalize(file: NonNullable<PayloadRequest['file']>) {
  if (
    !rasterTypes.includes(file.mimetype) ||
    !file.data.length ||
    file.data.length > 2 * 1024 * 1024
  )
    throw new APIError('Choose a JPEG, PNG or WebP image up to 2 MB.', 400)
  let data: Buffer
  try {
    // Only pass raster input to libvips, even if a mislabeled file would
    // otherwise be recognized as a vector document or another format.
    const bytes = file.data
    const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    const png = bytes.toString('hex', 0, 8) === '89504e470d0a1a0a'
    const webp =
      bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'
    if (!jpeg && !png && !webp) throw new Error('Unsupported image')
    const image = sharp(bytes, { limitInputPixels: 16_000_000 })
    const metadata = await image.metadata()
    if (!rasterTypes.includes('image/' + metadata.format) || (metadata.pages ?? 1) !== 1)
      throw new Error('Unsupported image')
    data = await image
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer()
  } catch {
    throw new APIError('Choose a still JPEG, PNG or WebP image up to 16 megapixels.', 400)
  }
  if (data.length > 768 * 1024) throw new APIError('Try a smaller image.', 400)
  return { data, mimetype: 'image/webp', name: randomUUID() + '.webp', size: data.length }
}

export const Media: CollectionConfig = {
  slug: 'media',
  lockDocuments: false,
  disableDuplicate: true,
  upload: {
    disableLocalStorage: true,
    filesRequiredOnCreate: false,
    pasteURL: false,
    requiresClientUploadReceipt: true,
    crop: false,
    focalPoint: false,
    mimeTypes: rasterTypes,
    adminThumbnail: ({ doc }) => imageURL(doc.filename),
    // Payload calls file handlers after applying the same read filter as the
    // document API. The bytes never appear in a page or media JSON response.
    handlers: [
      (req, { doc }) => {
        if (
          !req.user ||
          !doc ||
          !('owner' in doc) ||
          doc.owner !== req.user.id ||
          !('imageData' in doc) ||
          typeof doc.imageData !== 'string'
        )
          return new Response(null, { status: 404 })
        return new Response(new Uint8Array(Buffer.from(doc.imageData, 'base64')), {
          headers: {
            'Content-Type': 'image/webp',
            'Cache-Control': 'private, no-store',
            'X-Content-Type-Options': 'nosniff',
          },
        })
      },
    ],
  },
  admin: {
    useAsTitle: 'alt',
    description:
      'Choose a sample or upload up to 10 private images per session. Use still JPEG, PNG or WebP files up to 2 MB and 16 megapixels.',
  },
  access: {
    create: ({ req }) => Boolean(req.user),
    delete: ownUploads,
    update: ownUploads,
    read: ({ req }) =>
      req.user ? { or: [{ owner: { exists: false } }, { owner: { equals: req.user.id } }] } : false,
  },
  fields: [
    { name: 'alt', type: 'text', required: true, maxLength: 300 },
    { name: 'owner', type: 'number', index: true, hidden: true },
    { name: 'imageData', type: 'text', hidden: true, access: { read: () => false } },
    // The picker accepts raster files only. The local gallery installer
    // also registers the app's existing SVGs without uploading files.
    {
      name: 'mimeType',
      type: 'text',
      validate: (value: unknown, { req }: { req: PayloadRequest }) =>
        !value ||
        value === 'image/webp' ||
        (!req.user && value === 'image/svg+xml') ||
        'Invalid image type.',
    },
  ],
  hooks: {
    beforeOperation: [
      checkCreateSession,
      async ({ args, operation, overrideAccess, req }) => {
        if (overrideAccess || (operation !== 'create' && operation !== 'update')) return
        if (!req.user) throw new APIError('Start a sandbox session first.', 403)
        // All metadata, including ownership and file identity, is server-owned.
        args.data = { alt: args.data?.alt }
        delete req.query.uploadEdits
        if (operation === 'create') {
          if (!req.file) throw new APIError('Choose a file to upload.', 400)
          const { totalDocs } = await req.payload.count({
            collection: 'media',
            where: { owner: { equals: req.user.id } },
            req,
          })
          if (totalDocs >= 10) throw new APIError('Remove an upload before adding another.', 400)
        }
        if (req.file) req.file = await normalize(req.file)
      },
    ],
    beforeChange: [
      ({ data, req, overrideAccess }) => {
        if (overrideAccess || !req.user) return data
        data.owner = req.user.id
        if (req.file) data.imageData = req.file.data.toString('base64')
        return data
      },
    ],
    afterRead: [({ doc }) => ({ ...doc, url: imageURL(doc.filename) })],
  },
}
