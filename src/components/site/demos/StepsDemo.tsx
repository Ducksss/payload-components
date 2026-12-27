const steps = [
  {
    title: 'Save a draft',
    body: 'Give the post a working title and save the first draft without changing the live page.',
  },
  {
    title: 'Check the preview',
    body: 'Read the post at phone width. Check the line breaks in the title and the crop of the cover image.',
  },
  {
    title: 'Schedule publication',
    body: 'Choose a date and time, then confirm the time zone with your editor.',
  },
]

export function StepsDemo() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-3xl px-4 sm:px-6">
      <ol className="not-prose my-8 list-none break-words text-foreground">
        {steps.map((step, index) => (
          <li className="flex gap-4 sm:gap-5" key={step.title}>
            <div className="flex shrink-0 flex-col items-center">
              <span className="grid size-9 place-items-center rounded-full bg-foreground font-mono text-sm font-medium text-background">
                {index + 1}
              </span>
              {index < steps.length - 1 && <span className="my-2 w-px flex-1 bg-border" />}
            </div>
            <div className="min-w-0 pt-1 pb-7">
              <p className="text-lg font-semibold leading-7">{step.title}</p>
              <p className="mt-1.5 whitespace-pre-line text-base leading-7 text-muted-foreground">
                {step.body}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
