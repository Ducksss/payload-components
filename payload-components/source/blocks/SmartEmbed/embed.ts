type Player = {
  provider: 'YouTube' | 'Spotify' | 'Figma' | 'Loom'
  src: string
}

export function parseShareUrl(value: unknown) {
  if (typeof value !== 'string' || value.length > 2048) return
  const text = value.trim()
  if (!/^https:\/\/[^/@\\\s]+(?:[/?#]|$)/i.test(text) || /[\s\\]/.test(text)) return
  try {
    const url = new URL(text)
    if (!url.username && !url.password && !url.port) return url
  } catch {
    return
  }
}

function startSeconds(value: string | null) {
  if (!value) return
  const time = /^(?:(\d{1,3})h)?(?:(\d{1,4})m)?(?:(\d{1,6})s?)?$/.exec(value)
  if (time) return Number(time[1] || 0) * 3600 + Number(time[2] || 0) * 60 + Number(time[3] || 0)
}

// Construct each src from a fixed origin and validated identifiers, never a pasted iframe or redirect.
export function playerFor({ hostname, pathname, searchParams }: URL): Player | undefined {
  const path = pathname.replace(/\/$/, '')
  if (
    [
      'youtu.be',
      'youtube.com',
      'www.youtube.com',
      'm.youtube.com',
      'music.youtube.com',
      'www.youtube-nocookie.com',
      'youtube-nocookie.com',
    ].includes(hostname)
  ) {
    const id =
      hostname === 'youtu.be'
        ? path.slice(1)
        : path === '/watch'
          ? searchParams.get('v')
          : /^\/(?:shorts|live|embed)\/([^/]+)$/.exec(path)?.[1]
    if (!id || !/^[\w-]{11}$/.test(id)) return
    const start = startSeconds(searchParams.get('t') ?? searchParams.get('start'))
    const src = 'https://www.youtube-nocookie.com/embed/' + id
    return { provider: 'YouTube', src: start ? src + '?start=' + start : src }
  }

  if (hostname === 'open.spotify.com') {
    const item =
      /^\/(?:intl-[a-z]{2}\/)?(?:embed\/)?(track|album|playlist|artist|episode|show)\/([a-zA-Z0-9]{22})$/.exec(
        path,
      )
    if (item)
      return {
        provider: 'Spotify',
        src: 'https://open.spotify.com/embed/' + item[1] + '/' + item[2],
      }
  }

  if (['figma.com', 'www.figma.com', 'embed.figma.com'].includes(hostname)) {
    const file = /^\/(design|file|board|proto|slides|deck)\/([a-zA-Z0-9]{6,64})(?:\/[^/]+)?$/.exec(
      path,
    )
    if (!file) return
    const kind = file[1] === 'file' ? 'design' : file[1]
    const src = new URL('https://embed.figma.com/' + kind + '/' + file[2])
    src.searchParams.set('embed-host', 'payload-components')
    const node = searchParams.get('node-id')
    if (node && /^\d+[:-]\d+$/.test(node)) src.searchParams.set('node-id', node)
    return { provider: 'Figma', src: src.href }
  }

  if (hostname === 'loom.com' || hostname === 'www.loom.com') {
    const video = /^\/(?:share|embed)\/([a-f0-9]{32})$/i.exec(path)
    if (video) return { provider: 'Loom', src: 'https://www.loom.com/embed/' + video[1] }
  }
}
