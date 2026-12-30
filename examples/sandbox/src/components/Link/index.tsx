import Link from 'next/link'

import { validSlug } from '@/paths'
import { cn } from '@/utilities/ui'

type Props = {
  appearance?: 'default' | 'outline' | null
  className?: string
  label?: string | null
  newTab?: boolean | null
  reference?: { value: number | string | { slug?: string | null } } | null
  type?: 'custom' | 'reference' | null
  url?: string | null
}

export function CMSLink({ appearance, className, label, newTab, reference, type, url }: Props) {
  const page = reference?.value
  const slug = typeof page === 'object' ? page?.slug : null
  const href = type === 'reference' ? slug && (slug === 'home' ? '/' : `/${slug}`) : url

  // Keep calls to action in the demo site, including inside Live Preview.
  if (!href || !href.startsWith('/')) return null
  const path = href.split(/[?#]/)[0].slice(1)
  if (
    path &&
    path !== 'posts' &&
    !validSlug(path) &&
    !(path.startsWith('posts/') && validSlug(path.slice(6)))
  )
    return null

  return (
    <Link
      className={cn(
        'inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-2 text-sm font-medium shadow-sm transition-colors',
        appearance === 'outline'
          ? 'border border-input bg-background text-foreground hover:bg-muted'
          : 'bg-primary text-primary-foreground hover:bg-primary/90',
        className,
      )}
      href={href}
      rel={newTab ? 'noopener noreferrer' : undefined}
      target={newTab ? '_blank' : undefined}
    >
      {label}
    </Link>
  )
}
