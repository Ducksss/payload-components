/* Expanded disclosure: a noninteractive list item mirrors the native summary marker. */
export function ToggleDemo() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-3xl px-4 sm:px-6">
      <div className="not-prose my-6 break-words rounded-lg border border-border bg-card text-foreground">
        <div className="list-item list-inside list-[disclosure-open] cursor-pointer rounded-lg px-5 py-4 text-base font-semibold marker:text-brand hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <span className="ps-2">What happens to the published version?</span>
        </div>
        <p className="whitespace-pre-line px-5 pb-5 text-base leading-7 text-muted-foreground">
          Readers still see the last published version. Your changes stay in the draft until you
          publish it or the scheduled time arrives.
        </p>
      </div>
    </div>
  )
}
