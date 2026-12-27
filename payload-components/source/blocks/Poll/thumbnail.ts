/* Poll's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="66" width="304" height="108" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="40" y="78" width="229.6" height="15" rx="7.5" fill="#27272a"/>',
  '<circle cx="43" cy="104.5" r="2.5" fill="#059669"/>',
  '<rect x="53" y="102" width="200.3" height="5" rx="2.5" fill="#d4d4d8"/>',
  '<circle cx="43" cy="117.5" r="2.5" fill="#059669"/>',
  '<rect x="53" y="115" width="160.2" height="5" rx="2.5" fill="#d4d4d8"/>',
  '<circle cx="43" cy="130.5" r="2.5" fill="#059669"/>',
  '<rect x="53" y="128" width="200.3" height="5" rx="2.5" fill="#d4d4d8"/>',
  '<rect x="40" y="142" width="62" height="20" rx="10" fill="#27272a"/>',
  '<rect x="55.5" y="150" width="31" height="4" rx="2" fill="#ffffff"/>',
  '</svg>',
].join('')

export const pollThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
