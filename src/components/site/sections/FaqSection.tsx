import { Faq } from '@/components/site/Faq'
import { useTranslations } from 'next-intl'
import { Reveal } from '@/components/site/motion/Reveal'
import { Section, SectionHeading } from '@/components/site/section'
import { previousLandingSections } from '@/lib/site'

export function FaqSection() {
  const t = useTranslations('Landing.faq')

  return (
    <Section id={previousLandingSections.faq.id}>
      <SectionHeading
        accentWord="straight"
        eyebrow="FAQ"
        heading={t('heading')}
        intro={t('intro')}
      />

      <Reveal className="mt-10">
        <Faq />
      </Reveal>

      {/* Quiet dogfood note: this FAQ is itself one of the catalog blocks. */}
      <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-mono text-[11px] text-muted-foreground">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
        {t('dogfood')}
        <code className="rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-foreground/80">
          npx payload-components add faq-accordion
        </code>
      </p>
    </Section>
  )
}
