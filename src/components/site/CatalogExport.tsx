'use client'

import { Download, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useId, useRef } from 'react'

import { CommandCopyButton } from '@/components/site/CommandCopyButton'
import Link from '@/i18n/Link'
import { serializeRecipe } from '@/lib/install-recipe'
import { themeCSS } from '../../../tools/payload-components/theme-css'
import { swatchColor } from './CatalogThemeControl'

type ExportOptions = {
  components?: { slug: string; version: string }[]
  hue: number
  radiusRem: number
}

export function CatalogExport({ components, hue, radiusRem }: ExportOptions) {
  const t = useTranslations('CatalogBrowser.export')
  const title = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const filename = components ? 'payload-recipe.json' : 'payload-theme.css'
  const command = components
    ? `npx payload-components recipe apply ${filename} --dry-run`
    : `npx payload-components theme --hue ${hue} --radius ${radiusRem} --dry-run`

  function save() {
    const theme = { hue, radiusRem }
    const file = new Blob([components ? serializeRecipe({ components, theme }) : themeCSS(theme)], {
      type: components ? 'application/json' : 'text/css',
    })
    const anchor = document.createElement('a')
    anchor.href = URL.createObjectURL(file)
    anchor.download = filename
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(anchor.href), 1000)
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring max-sm:h-10"
      >
        <Download aria-hidden="true" className="size-3.5" />
        {t(components ? 'recipe' : 'theme')}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={title}
        className="m-auto max-h-[85dvh] w-[min(28rem,92vw)] overflow-auto rounded-xl border border-border bg-background p-5 text-foreground shadow-xl backdrop:bg-black/40 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id={title} className="text-xl font-semibold tracking-tight">
            {t(components ? 'recipeHeading' : 'themeHeading')}
          </h2>
          <button
            type="button"
            className="grid size-9 shrink-0 place-content-center rounded-md hover:bg-muted"
            aria-label={t('close')}
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
        <div className="my-4 rounded-lg border border-border px-3 py-2 text-xs">
          <p className="flex items-center gap-2 py-1 font-medium tabular-nums">
            <span
              aria-hidden="true"
              className="size-5"
              style={{ backgroundColor: swatchColor(hue), borderRadius: `${radiusRem}rem` }}
            />
            {t('palette', { hue, radius: radiusRem })}
          </p>
          {components && (
            <ul className="mt-2 max-h-36 overflow-auto border-t border-border pt-2 font-mono">
              {components.map(({ slug, version }) => (
                <li key={slug} className="flex justify-between py-1">
                  {slug}
                  <span className="text-muted-foreground">v{version}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t(components ? 'recipeNote' : 'themeNote')}
        </p>
        <div className="my-3 flex items-center gap-2 rounded-md bg-muted p-3">
          <code className="flex-1 font-mono text-xs leading-5 wrap-anywhere">{command}</code>
          <CommandCopyButton command={command} trackInstall={false} ariaLabel={t('review')} />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{t('scope')}</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Link href="/docs/recipes" className="text-sm underline underline-offset-4">
            {t('guide')}
          </Link>
          <button
            type="button"
            onClick={save}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-foreground px-4 text-sm font-medium text-background"
          >
            <Download aria-hidden="true" className="size-4" />
            {t('download', { format: components ? 'JSON' : 'CSS' })}
          </button>
        </div>
      </dialog>
    </>
  )
}
