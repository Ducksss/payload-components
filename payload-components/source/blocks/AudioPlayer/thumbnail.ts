/* Audio Player's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="74" width="304" height="92" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="40" y="86" width="126" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="40" y="101" width="280" height="40" rx="8" fill="#3f3f46"/>',
  '<circle cx="180" cy="121" r="4.8" fill="#ffffff"/>',
  '<path d="M178.6 118.8L182.4 121L178.6 123.2Z" fill="#27272a"/>',
  '<rect x="40" y="149" width="84" height="5" rx="2.5" fill="#a1a1aa"/>',
  '</svg>',
].join('')

export const audioPlayerThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
