/* Code Tabs's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<rect x="28" y="60.3" width="304" height="119.5" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="40" y="72.3" width="46" height="14" rx="7" fill="#27272a"/>',
  '<rect x="50.1" y="77.3" width="25.8" height="4" rx="2" fill="#ffffff"/>',
  '<rect x="92" y="72.3" width="46" height="14" rx="7" fill="#f1f1f3" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="102.1" y="77.3" width="25.8" height="4" rx="2" fill="#a1a1aa"/>',
  '<rect x="144" y="72.3" width="46" height="14" rx="7" fill="#f1f1f3" stroke="#e4e4e7" stroke-width="1.5"/>',
  '<rect x="154.1" y="77.3" width="25.8" height="4" rx="2" fill="#a1a1aa"/>',
  '<rect x="40" y="94.3" width="280" height="1.5" fill="#e4e4e7"/>',
  '<rect x="40" y="103.8" width="252" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="40" y="114.8" width="252" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="40" y="125.8" width="252" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="40" y="136.8" width="156.2" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="40" y="150.8" width="154" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="40" y="161.8" width="95.5" height="6" rx="3" fill="#d4d4d8"/>',
  '</svg>',
].join('')

export const codeTabsThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
