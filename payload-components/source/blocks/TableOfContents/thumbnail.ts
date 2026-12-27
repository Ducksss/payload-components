/* Table of Contents's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="66.3" width="304" height="107.5" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="40" y="78.3" width="126" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="40" y="93.3" width="280" height="1.5" fill="#e4e4e7"/>',
  '<circle cx="43" cy="106.3" r="2.5" fill="#059669"/>',
  '<rect x="53" y="103.8" width="200.3" height="5" rx="2.5" fill="#d4d4d8"/>',
  '<circle cx="43" cy="119.3" r="2.5" fill="#059669"/>',
  '<rect x="53" y="116.8" width="160.2" height="5" rx="2.5" fill="#d4d4d8"/>',
  '<circle cx="43" cy="132.3" r="2.5" fill="#059669"/>',
  '<rect x="53" y="129.8" width="200.3" height="5" rx="2.5" fill="#d4d4d8"/>',
  '<circle cx="43" cy="145.3" r="2.5" fill="#059669"/>',
  '<rect x="53" y="142.8" width="160.2" height="5" rx="2.5" fill="#d4d4d8"/>',
  '<circle cx="43" cy="158.3" r="2.5" fill="#059669"/>',
  '<rect x="53" y="155.8" width="200.3" height="5" rx="2.5" fill="#d4d4d8"/>',
  '</svg>',
].join('')

export const tableOfContentsThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
