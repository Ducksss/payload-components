import { useTranslations } from 'next-intl'

import { Logomark } from '@/components/site/Logomark'
import Link from '@/i18n/Link'
import { landingFooter } from '@/lib/site'

export function LandingFooter() {
  const t = useTranslations('Footer')

  return (
    <footer className="lp-wrap lp-foot">
      <div>
        <Link aria-label={t('home')} className="lp-logo" href="/">
          <Logomark className="size-[26px]" />
          Payload Components
        </Link>
        <p className="lp-foot-text">{landingFooter.text}</p>
      </div>
      {landingFooter.columns.map(({ links, title }) => (
        <div key={title}>
          <h2 className="lp-foot-title">{title}</h2>
          <ul>
            {links.map(({ href, label }) => (
              <li key={href}>
                {href.startsWith('/') ? (
                  <Link className="lp-foot-link" href={href}>
                    {label}
                  </Link>
                ) : (
                  <a className="lp-foot-link" href={href} rel="noreferrer" target="_blank">
                    {label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </footer>
  )
}
