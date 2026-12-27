/* Image Gallery's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="64" width="136.8" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="28" y="81" width="90.7" height="80" rx="8" fill="#f1f1f3"/>',
  '<circle cx="86.1" cy="111.4" r="5.6" fill="#d4d4d8"/>',
  '<path d="M49.3 137L66.9 116.2L78.1 129L84.5 122.6L97.3 137Z" fill="#d4d4d8"/>',
  '<rect x="28" y="171" width="27.2" height="5" rx="2.5" fill="#a1a1aa"/>',
  '<rect x="134.7" y="81" width="90.7" height="80" rx="8" fill="#f1f1f3"/>',
  '<circle cx="192.8" cy="111.4" r="5.6" fill="#d4d4d8"/>',
  '<path d="M156 137L173.6 116.2L184.8 129L191.2 122.6L204 137Z" fill="#d4d4d8"/>',
  '<rect x="134.7" y="171" width="27.2" height="5" rx="2.5" fill="#a1a1aa"/>',
  '<rect x="241.3" y="81" width="90.7" height="80" rx="8" fill="#f1f1f3"/>',
  '<circle cx="299.5" cy="111.4" r="5.6" fill="#d4d4d8"/>',
  '<path d="M262.7 137L280.3 116.2L291.5 129L297.9 122.6L310.7 137Z" fill="#d4d4d8"/>',
  '<rect x="241.3" y="171" width="27.2" height="5" rx="2.5" fill="#a1a1aa"/>',
  '</svg>',
].join('')

export const imageGalleryThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
