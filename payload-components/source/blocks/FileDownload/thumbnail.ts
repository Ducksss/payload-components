/* File Download's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="98" width="304" height="44" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="40" y="112" width="16" height="16" rx="4.5" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<circle cx="48" cy="120" r="2.9" fill="#a1a1aa"/>',
  '<rect x="78" y="110.5" width="93.2" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="78" y="123.5" width="152.6" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="263.5" y="110" width="62" height="20" rx="10" fill="#27272a"/>',
  '<rect x="279" y="118" width="31" height="4" rx="2" fill="#ffffff"/>',
  '</svg>',
].join('')

export const fileDownloadThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
