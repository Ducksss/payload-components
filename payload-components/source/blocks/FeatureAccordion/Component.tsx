'use client'

import React, { useCallback, useId, useState } from 'react'

import type { FeatureAccordionBlock as FeatureAccordionBlockData } from '@/payload-types'
import type { FeatureIconName } from '@/blocks/shared/featureIcons'

import { AccordionContent, AccordionItem, AccordionTrigger } from '@/blocks/shared/Accordion'
import { featureIcons } from '@/blocks/shared/featureIcons'
import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/utilities/ui'

// Layout adapted from tailark/blocks (MIT) — re-implemented as a Payload block.

type Props = FeatureAccordionBlockData & {
  id?: string
  className?: string
  disableInnerContainer?: boolean
}

export const FeatureAccordionBlock: React.FC<Props> = ({
  className,
  description,
  disableInnerContainer,
  eyebrow,
  id,
  items,
  links,
  title,
}) => {
  const accordionName = useId()
  const [selectedIndex, setSelectedIndex] = useState(0)
  // Native disclosures work before hydration. Without name grouping, the
  // first row can still be open alongside ones the visitor expanded. Keep
  // the last open row in document order, or the first if all were closed.
  const syncOpenRow = useCallback((group: HTMLDivElement | null) => {
    if (!group) return

    const rows = Array.from(group.querySelectorAll<HTMLDetailsElement>(':scope > details'))
    const openIndex = Math.max(0, rows.map((row) => row.open).lastIndexOf(true))
    rows.forEach((row, index) => {
      row.open = index === openIndex
    })
    setSelectedIndex(openIndex)
  }, [])

  const activeIndex = items && selectedIndex < items.length ? selectedIndex : 0
  const activeItem = items?.[activeIndex]
  const ActiveIcon =
    activeItem?.icon && activeItem.icon in featureIcons
      ? featureIcons[activeItem.icon as FeatureIconName]
      : undefined

  return (
    <section className={cn('container', className)} id={id ? `block-${id}` : undefined}>
      <div className="overflow-hidden rounded-frame border border-border/70 bg-card/35 px-6 py-10 sm:px-8 lg:px-12 lg:py-14">
        <div
          className={cn('flex flex-col gap-10', {
            'mx-auto max-w-6xl': !disableInnerContainer,
          })}
        >
          <div className="flex max-w-3xl flex-col gap-4">
            {eyebrow ? (
              <Badge variant="outline" className="w-fit rounded-full px-3 py-1 uppercase tracking-eyebrow">
                {eyebrow}
              </Badge>
            ) : null}

            <h2 className="text-4xl font-medium tracking-display text-balance sm:text-5xl">{title}</h2>

            {description ? (
              <p className="text-base leading-7 text-muted-foreground sm:text-lg">{description}</p>
            ) : null}
          </div>

          {items && items.length > 0 ? (
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
              <div className="w-full" ref={syncOpenRow}>
                {items.map((item, index) => (
                  <AccordionItem
                    key={item.id ?? `${item.title}-${index}`}
                    name={accordionName}
                    className="border-border/70"
                    open={index === activeIndex}
                    suppressHydrationWarning
                    onToggle={(event) => {
                      if (event.currentTarget.open) setSelectedIndex(index)
                    }}
                  >
                    <AccordionTrigger
                      className="text-start text-lg tracking-title"
                      onClick={(event) => {
                        // One row always stays open, so the panel beside it is never empty.
                        if (event.currentTarget.closest('details')?.open) event.preventDefault()
                      }}
                    >
                      {item.title}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-7 text-muted-foreground">
                      {item.description}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </div>

              <div className="relative aspect-[4/3] overflow-hidden rounded-panel border border-border/70 bg-muted">
                {activeItem?.image ? (
                  <Media
                    resource={activeItem.image}
                    imgClassName="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-background/60">
                    {ActiveIcon ? (
                      <ActiveIcon className="size-16 text-muted-foreground" strokeWidth={1.5} />
                    ) : (
                      <div className="size-16 rounded-full border border-border/70 bg-muted" />
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {links && links.length > 0 ? (
            <div className="flex flex-col gap-3 sm:flex-row">
              {links.map(({ link }, index) => (
                <CMSLink
                  key={index}
                  appearance={link.appearance === 'outline' ? 'outline' : 'default'}
                  {...link}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
