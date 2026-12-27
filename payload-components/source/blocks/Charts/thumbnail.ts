/* Charts's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="49" width="136.8" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="28" y="66" width="304" height="110" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="40" y="78" width="60.8" height="22" rx="5" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="46" y="86" width="30.4" height="6" rx="3" fill="#059669"/>',
  '<path d="M44 135.3L93 139.9L141.9 126.7L185.4 130.7L234.4 116.2L277.9 112.2L316 103" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  '<rect x="28" y="186" width="91.2" height="5" rx="2.5" fill="#a1a1aa"/>',
  '</svg>',
].join('')

export const chartsThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
