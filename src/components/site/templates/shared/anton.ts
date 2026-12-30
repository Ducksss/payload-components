import localFont from 'next/font/local'

// Every shell is in the registry. Only fetch the typeface on pages that use it.
export const anton = localFont({
  src: './anton-latin.woff2',
  variable: '--font-anton',
  preload: false,
  display: 'swap',
  weight: '400',
})
