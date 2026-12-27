import React from 'react'

import { cn } from '@/utilities/ui'

/**
 * Expandable rows for the FAQ blocks and Feature Accordion.
 *
 * Built on the browser's own `<details>`, not on shadcn's Accordion. shadcn ships
 * that component for three libraries (Radix, Base UI, React Aria) whose props do
 * not match, so a block written for one fails to type-check in a project on
 * another. `<details>` works in all of them, before any JavaScript loads, and the
 * browser handles focus, Enter, Space, and the open state screen readers announce.
 *
 * Rows that share a `name` close each other. A browser too old for that (before
 * 2024) lets several stay open; one that cannot animate the height opens at once.
 *
 * Installed once per repo at `src/blocks/shared/Accordion.tsx`; edit it to restyle
 * every accordion block together.
 */
export const AccordionItem: React.FC<React.ComponentProps<'details'> & { name: string }> = ({
  className,
  ...props
}) => (
  <details
    className={cn(
      'group/accordion border-b [interpolate-size:allow-keywords]',
      '[&::details-content]:h-0 [&::details-content]:overflow-y-clip open:[&::details-content]:h-auto',
      '[&::details-content]:[transition:height_200ms_ease-out,content-visibility_200ms_allow-discrete] motion-reduce:[&::details-content]:[transition:none]',
      className,
    )}
    {...props}
  />
)

export const AccordionTrigger: React.FC<
  React.ComponentProps<'summary'> & {
    /** The heading level that fits the page outline around this row. */
    as?: 'h3' | 'h4'
  }
> = ({ as: Heading = 'h3', children, className, ...props }) => (
  <summary
    className={cn(
      'flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-4 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden',
      className,
    )}
    {...props}
  >
    <Heading>{children}</Heading>
    <svg
      aria-hidden="true"
      className="size-4 shrink-0 transition-transform duration-200 group-open/accordion:rotate-180 motion-reduce:transition-none"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  </summary>
)

export const AccordionContent: React.FC<React.ComponentProps<'div'>> = ({
  className,
  ...props
}) => <div className={cn('pb-4', className)} {...props} />
