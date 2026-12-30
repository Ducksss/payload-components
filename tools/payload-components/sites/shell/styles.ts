import { parse } from 'postcss'

/* Preserve selector specificity as the illustrative divs/spans become
 * headings, fields, controls and links. Only touch selectors, never artwork
 * URLs, CSS property values (e.g. "grid-column: span 2") or other attributes. */
export function siteTheme(source: string) {
  const sheet = parse(source)
  sheet.walkRules((rule) => {
    rule.selector = rule.selector
      .replaceAll(/>\s*\[aria-hidden(?:=['"]true['"])?\]/g, '> [data-site-block]')
      .replaceAll(
        /(?<![\w.#-])div(?![\w-])/g,
        ':is(div, :where([data-site-frame], [data-site-heading]))',
      )
      .replaceAll(/(?<![\w.#-])span(?![\w-])/g, ':is(span, :where([data-site-link]))')
  })
  return sheet.toString()
}

// Extract the tokens and shared block styles from the same source used in
// the gallery. Fumadocs, landing graphics and catalog controls stay behind.
export function siteStyles(source: string) {
  const sheet = parse(source)
  sheet.walkComments((comment) => {
    comment.remove()
  })
  sheet.each((node) => {
    if (node.type === 'rule' && node.selector === ':root') {
      node.append({
        prop: '--font-archivo',
        value: "'Archivo Variable'",
      })
      node.append({ prop: '--font-instrument-serif', value: "'Instrument Serif'" })
      return
    }
    if (node.type === 'atrule') {
      if (node.name === 'import' || node.name === 'custom-variant') return
      if (node.name === 'theme' && node.params !== 'static') {
        // Theme CSS lives in another stylesheet. Keep font tokens even when
        // they don't appear as utility classes in this particular template.
        if (!node.params) node.params = 'static'
        return
      }
      if (node.name === 'keyframes' && /^(?:logo-marquee|integration-orbit)/.test(node.params))
        return
      if (node.name === 'media' && node.params.includes('prefers-reduced-motion')) return
      if (node.name === 'layer' && node.params === 'base') return
      if (node.name === 'layer' && node.params === 'utilities') {
        node.walkRules((rule) => {
          if (!/^\.container$|logo-cloud-marquee|integration-(marquee|orbit)/.test(rule.selector))
            rule.remove()
        })
        node.walkAtRules((rule) => {
          if (!rule.nodes?.length) rule.remove()
        })
        return
      }
    }
    node.remove()
  })
  sheet.walkDecls((decl) => {
    if (
      /^--(?:color-)?(?:component-|fd-|terminal|preview-|trace|wire|mark|font-spec)/.test(decl.prop)
    )
      decl.remove()
  })
  sheet.walkRules((rule) => {
    if (/^\.(?:shiki|prose|wire-draw-scroll)\b/.test(rule.selector)) rule.remove()
  })
  return sheet.toString().trim() + '\n'
}
