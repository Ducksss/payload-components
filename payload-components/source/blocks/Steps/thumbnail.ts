/* Steps's picture in Payload's admin Blocks Drawer (admin.images.thumbnail,
 * Payload 3.79 or newer): a 3:2 layout schematic as an SVG data URI, so it needs
 * no file in public/ and no network request. The drawer names every block under
 * its picture, so the picture is decorative and its alt text is empty. */
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">',
  '<rect x="0" y="0" width="360" height="240" fill="#fafafa"/>',
  '<circle cx="37" cy="74" r="9" fill="#27272a"/>',
  '<rect x="35.5" y="70" width="3" height="8" rx="1.5" fill="#ffffff"/>',
  '<rect x="64" y="65" width="147.4" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="64" y="78" width="241.2" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="64" y="89" width="149.5" height="6" rx="3" fill="#d4d4d8"/>',
  '<circle cx="37" cy="114" r="9" fill="#27272a"/>',
  '<rect x="35.5" y="110" width="3" height="8" rx="1.5" fill="#ffffff"/>',
  '<rect x="64" y="105" width="147.4" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="64" y="118" width="241.2" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="64" y="129" width="149.5" height="6" rx="3" fill="#d4d4d8"/>',
  '<circle cx="37" cy="154" r="9" fill="#27272a"/>',
  '<rect x="35.5" y="150" width="3" height="8" rx="1.5" fill="#ffffff"/>',
  '<rect x="64" y="145" width="147.4" height="7" rx="3.5" fill="#27272a"/>',
  '<rect x="64" y="158" width="241.2" height="6" rx="3" fill="#d4d4d8"/>',
  '<rect x="64" y="169" width="149.5" height="6" rx="3" fill="#d4d4d8"/>',
  '</svg>',
].join('')

export const stepsThumbnail = {
  alt: '',
  url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
}
