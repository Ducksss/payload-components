import { DemoFitFrame } from '@/components/site/demos/DemoFitFrame'
import { demosBySlug } from '@/components/site/demos/registry'

/* Live preview strip for the catalog masonry cards: the same demo twins the
 * landing renders, dropped into DemoFitFrame so each shows at its *natural*
 * height (the wall's variable-size rhythm comes from here). A generous max
 * height + a whisper-thin bottom fade tames the few tall twins (hero, the
 * 3x2 feature grid) without making the short ones look clipped. Twins default
 * their own sample content and are already aria-hidden + pointer-events-none.
 * Slugs without a twin render nothing — ComponentCard falls back to a plain
 * body. */

export function ComponentPreviewThumb({ slug }: { slug: string }) {
  const Demo = demosBySlug[slug]

  if (!Demo) return null

  return (
    /* preview-themed rebuilds the brand ramp from --preview-hue (set by the
       catalog's brand control), and preview-scope applies it, with the
       component tokens everywhere else (globals.css section 4). Inert when the
       variable is unset, so these twins render in emerald by default. */
    <div className="preview-scope preview-themed relative overflow-hidden border-b border-border bg-muted/25">
      {/* zoom-based frame self-sizes to the twin; the hover lift rides on the
          frame's transform and is reduced-motion safe. */}
      {/* The split layout switches on viewport width. Leave its media slot
          and calls to action intact in the narrower three-column wall. */}
      <DemoFitFrame
        className={`transition-transform duration-500 ease-out group-hover:scale-[1.01] motion-reduce:transform-none motion-reduce:transition-none ${slug === 'hero-split' ? 'lg:[&>div]:[zoom:0.36]' : 'max-h-[26rem] [mask-image:linear-gradient(to_bottom,black_88%,transparent)]'}`}
      >
        <div className="px-5 py-5">
          <Demo />
        </div>
      </DemoFitFrame>
    </div>
  )
}
