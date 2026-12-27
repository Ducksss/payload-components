/* Math's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="67.3" width="304" height="105.5" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="157.5" y="79.3" width="45" height="15" rx="4" fill="#27272a"/>',
  '<rect x="160.9" y="100.3" width="38.3" height="5" rx="2.5" fill="#d4d4d8"/>',
  '<rect x="40" y="119.3" width="280" height="1.5" fill="#e4e4e7"/>',
  '<rect x="131" y="134.8" width="98" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="138" y="155.8" width="84" height="5" rx="2.5" fill="#a1a1aa"/>',
  '</svg>',
].join('')

export const mathThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
