export function FootnotesDemo() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-3xl px-4 sm:px-6">
      <p className="mt-8 text-base leading-7 text-foreground">
        Headings give readers a way to navigate the page.<sup className="text-brand">[1]</sup> Start
        the outline at the first section of the article.<sup className="text-brand">[2]</sup>
      </p>
      <div className="not-prose my-8 break-words border-t border-border pt-5 text-foreground">
        <p className="text-lg font-semibold">Notes and sources</p>
        <ol className="mt-4 list-decimal space-y-3 ps-6 marker:font-mono marker:text-sm marker:text-brand">
          <li className="scroll-mt-24 rounded-sm ps-1 text-sm leading-6 text-muted-foreground target:bg-muted">
            <span className="rounded-sm text-foreground underline decoration-border underline-offset-4 hover:decoration-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              W3C Web Accessibility Initiative. Headings, Page Structure Tutorial.
            </span>
            <span className="ms-2 inline-block rounded-sm px-1 font-mono text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              &crarr;
            </span>
          </li>
          <li className="scroll-mt-24 rounded-sm ps-1 text-sm leading-6 text-muted-foreground target:bg-muted">
            The outline in this example omits the page title, which sits outside the article body.
            <span className="ms-2 inline-block rounded-sm px-1 font-mono text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              &crarr;
            </span>
          </li>
        </ol>
      </div>
    </div>
  )
}
