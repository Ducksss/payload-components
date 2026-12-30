// Routes and original artwork filenames are stable identifiers, even when every label and photo changes.
export const navigationKey = (path: string) => (path ? 'page_' + path.replaceAll('-', '_') : 'home')
export const artworkKey = (path: string) => 'image_' + path.split('/').pop()!.replace(/[-.]/g, '_')
