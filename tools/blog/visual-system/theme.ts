export const journalTheme = {
  graphite: '#18181b',
  inkMuted: '#52525b',
  zinc: '#d4d4d8',
  zincSoft: '#e4e4e7',
  paper: '#f7f5ef',
  white: '#ffffff',
  emerald: '#059669',
  emeraldDark: '#047857',
} as const

export const journalThemeCss = `
  :root {
    --journal-graphite: ${journalTheme.graphite};
    --journal-ink-muted: ${journalTheme.inkMuted};
    --journal-zinc: ${journalTheme.zinc};
    --journal-zinc-soft: ${journalTheme.zincSoft};
    --journal-paper: ${journalTheme.paper};
    --journal-white: ${journalTheme.white};
    --journal-emerald: ${journalTheme.emerald};
    --journal-emerald-dark: ${journalTheme.emeraldDark};
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }
`
