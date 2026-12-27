/* Link Preview's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="68" width="304" height="104" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="40" y="89.5" width="60" height="14" rx="7" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="52" y="94.5" width="36" height="4" rx="2" fill="#a1a1aa"/>',
  '<rect x="40" y="109.5" width="90.8" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="40" y="122.5" width="148.5" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="40" y="133.5" width="148.5" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="40" y="144.5" width="92.1" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="221" y="80" width="99" height="80" rx="8" fill="#f1f1f3"/>',
  '<circle cx="283.3" cy="110.4" r="5.6" fill="#d4d4d8"/>',
  '<path d="M246.5 136L264.1 115.2L275.3 128L281.7 121.6L294.5 136Z" fill="#d4d4d8"/>',
  '</svg>',
].join('')

export const linkPreviewThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
