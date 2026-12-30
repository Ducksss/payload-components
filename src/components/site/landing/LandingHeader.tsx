import { useTranslations } from 'next-intl'

import { Logomark } from '@/components/site/Logomark'
import { SandboxLink } from '@/components/site/SandboxLink'
import Link from '@/i18n/Link'
import { githubRepoUrl } from '@/lib/site'

/* The landing's own bar. It is short enough to show its links on a phone, so
 * it needs no menu; every other route keeps SiteHeader. */
export function LandingHeader() {
  const t = useTranslations('Header')

  return (
    <header className="lp-wrap lp-top">
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
        href="#main"
      >
        {t('skip')}
      </a>
      <Link aria-label={t('home')} className="lp-logo" href="/">
        <Logomark className="size-[26px]" />
        Payload Components
      </Link>
      <nav aria-label="Main" className="lp-nav">
        <Link href="/components">Blocks</Link>
        <Link href="/docs">{t('nav.docs')}</Link>
        <Link href="/blog">{t('nav.blog')}</Link>
        <a href={githubRepoUrl} rel="noreferrer" target="_blank">
          GitHub
        </a>
      </nav>
      <SandboxLink className="lp-button lp-button-small gap-1" />
    </header>
  )
}
