import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplatePage, TemplateAsset } from '@/lib/templates/types'
import type { TemplateShellProps } from '../shells'

import { anton } from '../shared/anton'
import { Masthead } from './Masthead'
import './theme.css'

/* The shared demo twins are decorative. Expose the same reading edition
 * outside the visual canvas, including quotations and archive entries. */
function ReadingEdition({
  page,
  assets,
}: {
  page: TemplatePage
  assets: readonly TemplateAsset[]
}) {
  return (
    <article className="sr-only">
      {page.sections.map(({ id, content }) => {
        if (!('paragraphs' in content)) return null
        // In the photo story, a plate is part of the narrative itself.
        const plate =
          page.path === 'photo-story'
            ? assets.find(({ path }) =>
                path.endsWith('/' + (id === 'crossing' ? 'passing' : id) + '.webp'),
              )
            : undefined
        return (
          <section key={id}>
            <h2>{content.title}</h2>
            {content.eyebrow && <p>{content.eyebrow}</p>}
            {plate && <span role="img" aria-label={plate.alt} />}
            {content.paragraphs.map(({ text }) => (
              <p key={text}>{text}</p>
            ))}
            {content.quote && (
              <blockquote>
                {content.quote} <cite>{content.citation}</cite>
              </blockquote>
            )}
            {content.rows?.map((row) => (
              <div key={row.title}>
                <h3>{row.title}</h3>
                <p>{row.description}</p>
              </div>
            ))}
          </section>
        )
      })}
    </article>
  )
}

export function EditorialMagazineShell({ activePath, children, template }: TemplateShellProps) {
  const { slug, pages, navigation } = template
  const current = pages.find((page) => page.path === activePath)
  const teasers = current?.sections.filter(({ id }) => pages.some(({ path }) => path === id))
  return (
    <div
      className={anton.variable}
      data-template-theme="editorial-magazine"
      data-edition={activePath || 'index'}
    >
      <Masthead key={activePath} activePath={activePath} slug={slug} navigation={navigation} />
      <main>
        {children}
        {current && <ReadingEdition page={current} assets={template.assets} />}
        {/* Real links share a grid area with their corresponding teasers.
            No interaction is nested inside the aria-hidden demo twins. */}
        {!activePath &&
          teasers?.map(({ id, content }) => (
            <Link
              key={id}
              className="ah-story"
              data-story={id}
              href={templatePreviewHref(slug, id)}
            >
              <span className="sr-only">Read {'title' in content ? content.title : id}</span>
            </Link>
          ))}
      </main>
      <footer className="ah-footer">
        <div className="ah-colophon">
          <span>Afterhours</span>
          <p>
            Independent print quarterly
            <br />
            Autumn 2026 · Volume 02
          </p>
        </div>
        <nav aria-label="Afterhours reading list">
          {pages.map(({ path, label, title }) => (
            <Link
              key={path}
              href={templatePreviewHref(slug, path)}
              aria-current={activePath === path ? 'page' : undefined}
            >
              <span>{label}</span>
              <strong>{title.replace('Afterhours — ', '')}</strong>
            </Link>
          ))}
        </nav>
        <small>
          Afterhours is a fictional publication. The stories and interviews in this preview are
          works of fiction.
        </small>
      </footer>
    </div>
  )
}
