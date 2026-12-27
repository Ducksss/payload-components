'use client'

import type { ComponentProps } from 'react'

import { useDocsLayout } from 'fumadocs-ui/layouts/docs'
import { Container } from 'fumadocs-ui/layouts/docs/slots/container'
import { BookOpen } from 'lucide-react'

import { SiteHeader } from '@/components/site/SiteHeader'
import { TranslationNotice } from '@/components/site/TranslationNotice'

/* This slot sits inside Fumadocs' sidebar provider, but outside its grid.
   Keep one sticky site bar, using the same triggers and focus handling as
   the docs drawer. The table of contents still owns the row below it. */
export function DocsContainer(props: ComponentProps<'div'>) {
  const { slots } = useDocsLayout()

  return (
    <>
      <SiteHeader
        activePath="/docs"
        mobileActions={
          <div className="flex items-center md:hidden">
            {slots.searchTrigger && <slots.searchTrigger.sm hideIfDisabled className="size-11" />}
            <slots.sidebar.trigger className="inline-flex size-11 items-center justify-center rounded-md transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">
              <BookOpen className="size-5" aria-hidden="true" />
            </slots.sidebar.trigger>
          </div>
        }
      />
      <TranslationNotice pathname="/docs" />
      <Container {...props} />
    </>
  )
}
