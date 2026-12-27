import katex from 'katex'
import 'katex/dist/katex.min.css'

const equation = katex.renderToString(
  String.raw`\sigma = \sqrt{\frac{1}{N}\sum_{i=1}^{N}(x_i - \mu)^2}`,
  { displayMode: true, trust: false, strict: 'error' },
)

export function MathDemo() {
  return (
    <div aria-hidden="true" className="bg-background px-6 py-8" inert>
      <figure className="not-prose my-8 min-w-0 text-foreground mx-auto max-w-3xl">
        <div
          className="overflow-x-auto rounded-panel border border-border bg-card px-6 py-4 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          dir="ltr"
        >
          <div className="min-w-max" dangerouslySetInnerHTML={{ __html: equation }} />
        </div>
        <figcaption className="mt-3 break-words text-center text-sm leading-6 text-muted-foreground">
          Population standard deviation, where the mean is taken over all N observations.
        </figcaption>
      </figure>
    </div>
  )
}
