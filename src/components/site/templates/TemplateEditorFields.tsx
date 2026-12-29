import { useTranslations } from 'next-intl'
import { RotateCcw } from 'lucide-react'

import type { DraftContent } from '@/lib/templates/inspector'

const textFields = new Set([
  'answer',
  'assurance',
  'author',
  'badge',
  'bio',
  'body',
  'citation',
  'description',
  'email',
  'emailPlaceholder',
  'eyebrow',
  'feature',
  'formDescription',
  'formTitle',
  'groupLabel',
  'heading',
  'imageCaption',
  'label',
  'logoLabel',
  'message',
  'name',
  'organization',
  'period',
  'phone',
  'price',
  'question',
  'quote',
  'role',
  'submitLabel',
  'subtext',
  'text',
  'title',
  'value',
])

/** Preserve the stored shape (including array indices) and render only text
 * inputs. Identifiers, uploads, enums and destinations aren't free text. */
function TextFields({
  content,
  onChange,
  prefix = '',
}: {
  content: DraftContent
  onChange: (value: DraftContent) => void
  prefix?: string
}) {
  const t = useTranslations('TemplateInspector')
  return (
    <div className="grid min-w-0 gap-3">
      {Object.entries(content)
        .sort(([a], [b]) => Number(b === 'title') - Number(a === 'title'))
        .map(([key, value]) => {
          const path = prefix ? `${prefix}.${key}` : key
          const update = (next: unknown) => onChange({ ...content, [key]: next })
          if (Array.isArray(value)) {
            const staticLogos = key === 'logos' || key === 'integrations'
            if (!value.length) return null
            return (
              <details key={key} className="min-w-0 border-t border-border pt-1">
                <summary className="cursor-pointer rounded-md py-2 font-mono text-xs font-medium text-foreground focus-visible:outline-ring">
                  {key}{' '}
                  <span className="text-muted-foreground">
                    ({t('fieldCount', { count: value.length })})
                  </span>
                </summary>
                <div className="grid min-w-0 gap-4 border-l border-border pl-2">
                  {value.map((row, index) =>
                    staticLogos ? (
                      <span key={index} className="text-xs text-muted-foreground">
                        {row.name}
                      </span>
                    ) : (
                      <TextFields
                        key={index}
                        content={row}
                        prefix={`${path}[${index}]`}
                        onChange={(next) =>
                          update(value.map((item, i) => (index === i ? next : item)))
                        }
                      />
                    ),
                  )}
                </div>
              </details>
            )
          }
          if (value && typeof value === 'object') {
            return (
              <TextFields
                key={key}
                content={value as DraftContent}
                prefix={path}
                onChange={update}
              />
            )
          }
          if (typeof value !== 'string' || !textFields.has(key)) return null
          return (
            <label key={key} className="grid min-w-0 gap-1.5">
              <span className="font-mono text-xs text-muted-foreground [overflow-wrap:anywhere]">
                {path}
              </span>
              <textarea
                className="w-full min-w-0 resize-y rounded-md border border-border bg-background px-2.5 py-2 text-sm leading-5 text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                rows={Math.min(5, Math.max(1, Math.ceil(value.length / 30)))}
                value={value}
                onChange={(event) => update(event.target.value)}
              />
            </label>
          )
        })}
    </div>
  )
}

export function TemplateEditorFields({
  content,
  dirty,
  onChange,
  onReset,
}: {
  content: DraftContent
  dirty: boolean
  onChange: (content: DraftContent) => void
  onReset: () => void
}) {
  const t = useTranslations('TemplateInspector')
  return (
    <div className="grid min-w-0 gap-3">
      <div className="flex items-center justify-between gap-2">
        <code className="min-w-0 truncate font-mono text-xs text-brand-600">
          {String(content.blockType)}
        </code>
        <button
          type="button"
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-foreground enabled:hover:bg-secondary focus-visible:outline-ring disabled:text-muted-foreground"
          onClick={onReset}
          disabled={!dirty}
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          {t('reset')}
        </button>
      </div>
      <p className="text-xs leading-5 text-muted-foreground">{t('draftNote')}</p>
      <TextFields content={content} onChange={onChange} />
    </div>
  )
}
