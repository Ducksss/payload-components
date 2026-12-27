/* Article Series's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="71.3" width="304" height="97.5" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="40" y="83.3" width="60" height="14" rx="7" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="52" y="88.3" width="36" height="4" rx="2" fill="#a1a1aa"/>',
  '<rect x="40" y="105.3" width="229.6" height="15" rx="7.5" fill="#27272a"/>',
  '<rect x="40" y="128.3" width="280" height="1.5" fill="#e4e4e7"/>',
  '<rect x="40" y="137.8" width="72.6" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="40" y="150.8" width="118.8" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="188" y="137.8" width="72.6" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="188" y="150.8" width="118.8" height="6" rx="3" fill="#d4d4d8"/>',
  '</svg>',
].join('')

export const articleSeriesThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
