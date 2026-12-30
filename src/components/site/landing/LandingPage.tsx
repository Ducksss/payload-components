import type { ReactNode } from 'react'

import { ContactFormBasicDemo } from '@/components/site/demos/ContactFormBasicDemo'
import { FaqSplitDemo } from '@/components/site/demos/FaqSplitDemo'
import { FeatureSplitDemo } from '@/components/site/demos/FeatureSplitDemo'
import { HeroBasicDemo } from '@/components/site/demos/HeroBasicDemo'
import { PricingSplitDemo } from '@/components/site/demos/PricingSplitDemo'
import Link from '@/i18n/Link'
import { pricingSplitDemoContent } from '@/lib/demo-content'
import { getLandingBlocks, getLandingShelves } from '@/lib/landing-blocks'
import {
  componentEntries,
  githubIssuesUrl,
  heroHeadlineAccent,
  heroHeadlinePrimary,
  heroSubheadline,
  landingCards,
  landingFaq,
  landingFits,
  landingSections,
  landingSteps,
} from '@/lib/site'

import { BlockPicture } from './BlockPicture'
import { BlockShelf } from './BlockShelf'
import { HowItWorks } from './HowItWorks'
import { InlineCode } from './InlineCode'
import { AddCommand, CodeLines, PickedBlockProvider, PickedDiff } from './PickedBlock'
import { ThemeSample } from './ThemeSample'

/* The five blocks the stage offers, as live demo twins. HowItWorks puts each
 * in a preview-scope, so it renders as it installs. */
const previews: Record<string, ReactNode> = {
  'contact-form-basic': <ContactFormBasicDemo />,
  'faq-split': <FaqSplitDemo />,
  'feature-split': <FeatureSplitDemo />,
  'hero-basic': <HeroBasicDemo />,
  'pricing-split': <PricingSplitDemo />,
}

const fanSlugs = [
  'feature-split',
  'hero-split',
  'pricing-split',
  'contact-form-basic',
  'faq-accordion',
  'content-feature-media',
  'team-grid',
]

function Card({
  body,
  children,
  heading,
  span,
}: {
  body: string
  children: ReactNode
  heading: string
  span?: 'wide'
}) {
  return (
    <article className="lp-card" data-span={span}>
      {children}
      <div className="lp-card-text">
        <h3 className="lp-h3">{heading}</h3>
        <p className="lp-card-body">
          <InlineCode text={body} />
        </p>
      </div>
    </article>
  )
}

/* Landing arc: what it is and the command, the three steps on one stage, what
 * the install takes care of, questions, and the command again. */
export async function LandingPage() {
  const [blocks, shelves] = await Promise.all([getLandingBlocks(), getLandingShelves()])
  const { faq, parts, start } = landingSections

  return (
    <PickedBlockProvider blocks={blocks}>
      <section className="lp-wrap lp-hero">
        {/* .hero-rise moves without fading: the headline is the page's largest
            paint, and a fade would delay it (globals.css). */}
        <h1 className="lp-h1 hero-rise">
          {heroHeadlinePrimary} <span className="lp-hero-line">{heroHeadlineAccent}</span>
        </h1>
        <p className="lp-lead hero-rise">{heroSubheadline}</p>
        <div className="lp-actions">
          <Link className="lp-button" href="/components">
            Browse all {componentEntries.length}
          </Link>
          <AddCommand />
        </div>
        <Link className="lp-link lp-draft" href="/templates/restaurant-bistro?draft=home#inspector">
          Try an editable restaurant page →
        </Link>
      </section>

      <section aria-label="How it works" className="lp-wrap">
        <HowItWorks previews={previews} steps={landingSteps} />
        <ul className="lp-fits">
          {landingFits.map(({ detail, name }) => (
            <li key={name}>
              <span className="lp-fits-name">{name}</span> {detail}
            </li>
          ))}
        </ul>
      </section>

      <section className="lp-wrap lp-section" id={parts.id}>
        <div className="lp-intro">
          <h2 className="lp-h2">{parts.heading}</h2>
          <p className="lp-intro-text">{parts.text}</p>
        </div>
        <div className="lp-cards">
          <BlockShelf {...landingCards.shelf} shelves={shelves} />
          <Card {...landingCards.theme} span="wide">
            <ThemeSample
              plans={pricingSplitDemoContent.plans}
              title={pricingSplitDemoContent.title}
            />
          </Card>
          <Card {...landingCards.diff}>
            <PickedDiff />
          </Card>
          <Card {...landingCards.update}>
            <div className="lp-code">
              <CodeLines
                file="payload-components update"
                lines={[
                  { text: 'pricing-cards: 0.2.0 → 0.3.0', tone: 'good' },
                  { text: '  src/blocks/PricingCards/config.ts' },
                  { text: '' },
                  { text: 'hero-basic: skipped — 1 locally modified file', tone: 'kept' },
                  { text: '  src/blocks/HeroBasic/Component.tsx (modified)' },
                ]}
              />
            </div>
          </Card>
          <Card {...landingCards.agent} span="wide">
            <div className="lp-chat">
              <p className="lp-chat-you">Add a pricing section with two plans.</p>
              <p className="lp-chat-tool">search_components</p>
              <p className="lp-chat-tool">plan_install</p>
              <p className="lp-chat-agent">
                Pricing Split fits. It adds four files and edits two. Shall I install it?
              </p>
            </div>
          </Card>
        </div>
      </section>

      <section className="lp-wrap lp-section lp-questions" id={faq.id}>
        <div>
          <h2 className="lp-h2">{faq.heading}</h2>
          <p className="lp-questions-more">
            Something else?{' '}
            <a className="lp-link" href={githubIssuesUrl} rel="noreferrer" target="_blank">
              Ask on GitHub
            </a>
          </p>
        </div>
        <div>
          {landingFaq.map((entry, index) => (
            <details className="lp-question" key={entry.question} open={index === 0}>
              <summary className="lp-question-title">
                {entry.question}
                <span aria-hidden="true" className="lp-question-mark" />
              </summary>
              <p className="lp-answer">
                <InlineCode text={entry.answer} />
                {'href' in entry ? (
                  <>
                    {' '}
                    <Link className="lp-link" href={entry.href}>
                      {entry.linkLabel}
                    </Link>
                  </>
                ) : null}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="lp-wrap" id={start.id}>
        <div className="lp-close">
          <h2 className="lp-h2">{start.heading}</h2>
          <p className="lp-close-text">{start.text}</p>
          <AddCommand />
          <div aria-hidden="true" className="lp-fan">
            {fanSlugs.map((slug) => (
              <BlockPicture key={slug} slug={slug} />
            ))}
          </div>
        </div>
      </section>
    </PickedBlockProvider>
  )
}
