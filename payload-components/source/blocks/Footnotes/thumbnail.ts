/* Footnotes's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="89.3" width="304" height="1.5" fill="#e4e4e7"/>',
  '<rect x="28" y="100.8" width="136.8" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="28" y="117.8" width="18" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="52" y="118.8" width="147" height="5" rx="2.5" fill="#d4d4d8"/>',
  '<rect x="28" y="130.8" width="18" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="52" y="131.8" width="117.6" height="5" rx="2.5" fill="#d4d4d8"/>',
  '<rect x="28" y="143.8" width="18" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="52" y="144.8" width="147" height="5" rx="2.5" fill="#d4d4d8"/>',
  '</svg>',
].join('')

export const footnotesThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
