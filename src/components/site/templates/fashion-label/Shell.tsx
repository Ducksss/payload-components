import localFont from 'next/font/local'

import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'

import type { TemplateShellProps } from '../shells'
import { CollectionMenu } from './CollectionMenu'
import { GarmentViews } from './GarmentViews'
import './theme.css'

const bodoni = localFont({
  src: './bodoni-moda-latin.woff2',
  preload: false,
  variable: '--font-orsenne',
  display: 'swap',
  weight: '400',
})

export function FashionLabelShell({ activePath, children, template }: TemplateShellProps) {
  const { navigation, slug } = template
  return (
    <div
      className={bodoni.variable}
      data-template-theme="fashion-label"
      data-orsenne-page={activePath || 'home'}
    >
      <CollectionMenu
        activePath={activePath}
        key={activePath}
        navigation={navigation}
        slug={slug}
      />
      <main>
        {activePath === 'trench' && (
          <GarmentViews
            views={['trench', 'back', 'open'].map((name) => {
              const view = template.assets.find((asset) =>
                asset.path.endsWith('/' + name + '.webp'),
              )
              if (!view) throw new Error('Missing trench view ' + name)
              return view
            })}
          />
        )}
        {children}
      </main>
      <footer>
        <nav aria-label="Orsenne footer">
          {navigation.map(({ path, label }) => (
            <Link
              aria-current={path === activePath ? 'page' : undefined}
              href={templatePreviewHref(slug, path)}
              key={path}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="orsenne-signature" aria-hidden="true">
          Orsenne
        </div>
        <p>Orsenne is a fictional label. The garments and fitting service are illustrative.</p>
      </footer>
    </div>
  )
}
