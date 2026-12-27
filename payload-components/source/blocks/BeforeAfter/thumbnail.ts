/* Before After's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="57.5" width="151" height="110" rx="8" fill="#f1f1f3"/>',
  '<rect x="40.1" y="72.9" width="126.8" height="94.6" rx="6" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="181" y="57.5" width="151" height="110" rx="8" fill="#f1f1f3"/>',
  '<circle cx="274.1" cy="99.3" r="7.7" fill="#d4d4d8"/>',
  '<path d="M223.5 134.5L247.7 105.9L263.1 123.5L271.9 114.7L289.5 134.5Z" fill="#d4d4d8"/>',
  '<rect x="28" y="177.5" width="43.2" height="5" rx="2.5" fill="#a1a1aa"/>',
  '<rect x="288.8" y="177.5" width="43.2" height="5" rx="2.5" fill="#a1a1aa"/>',
  '</svg>',
].join('')

export const beforeAfterThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
