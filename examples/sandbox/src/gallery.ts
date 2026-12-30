import type { Payload } from 'payload'
import assets from './assets.json'

export async function installGallery(payload: Payload) {
  const { docs } = await payload.find({
    collection: 'media',
    where: { owner: { exists: false } },
    pagination: false,
    depth: 0,
  })
  for (const asset of assets) {
    const existing = docs.find((doc) => doc.filename === asset.filename)
    if (!existing) {
      await payload.create({ collection: 'media', data: { ...asset, mimeType: 'image/svg+xml' } })
    } else if (
      existing.alt !== asset.alt ||
      existing.width !== asset.width ||
      existing.height !== asset.height
    ) {
      await payload.update({ collection: 'media', id: existing.id, data: asset })
    }
  }
  return assets.length
}
