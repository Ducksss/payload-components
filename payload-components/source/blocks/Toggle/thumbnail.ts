/* Toggle's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="81.3" width="304" height="77.5" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="40" y="93.3" width="198.4" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="312" y="96.3" width="8" height="2" rx="1" fill="#a1a1aa"/>',
  '<rect x="315" y="93.3" width="2" height="8" rx="1" fill="#a1a1aa"/>',
  '<rect x="40" y="109.3" width="280" height="1.5" fill="#e4e4e7"/>',
  '<rect x="40" y="118.8" width="252" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="40" y="129.8" width="252" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="40" y="140.8" width="156.2" height="6" rx="3" fill="#d4d4d8"/>',
  '</svg>',
].join('')

export const toggleThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
