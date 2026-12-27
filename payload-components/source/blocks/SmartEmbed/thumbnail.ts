/* Smart Embed's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="50.5" width="304" height="120" rx="8" fill="#3f3f46"/>',
  '<circle cx="180" cy="110.5" r="14.4" fill="#ffffff"/>',
  '<path d="M175.8 103.9L187.2 110.5L175.8 117.1Z" fill="#27272a"/>',
  '<rect x="134.4" y="184.5" width="91.2" height="5" rx="2.5" fill="#a1a1aa"/>',
  '</svg>',
].join('')

export const smartEmbedThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
