import type { TemplateShowcase } from './types'

/* Offspan is a fictional developer tool. The sample is deterministic and
 * entirely local. Its interactive inspector lives in the preview shell, while
 * the explanation and investigation below are editable block recipes. */
export const developerToolsTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'A compact signal with two tall latency spikes',
      height: 104,
      license: 'MIT',
      path: '/templates/developer-tools/signal.svg',
      provenance: 'Original signal drawing for Offspan',
      width: 480,
    },
    {
      alt: 'The checkout span splits into concurrent cart and rules calls before the charge.',
      height: 460,
      license: 'MIT',
      path: '/templates/developer-tools/fork.svg',
      provenance: 'Original diagram of the sample trace',
      width: 640,
    },
    {
      alt: 'The sample checkout drops from 842 milliseconds to 302 milliseconds when the pool wait shrinks.',
      height: 360,
      license: 'MIT',
      path: '/templates/developer-tools/comparison.svg',
      provenance: 'Original before and after timing diagram',
      width: 820,
    },
    {
      alt: 'A request waits for a free connection while four other connections are in use.',
      height: 460,
      license: 'MIT',
      path: '/templates/developer-tools/pool.svg',
      provenance: 'Original connection pool schematic',
      width: 640,
    },
    {
      alt: 'A parent cart span contains a connection wait and a query, separated from its own work.',
      height: 460,
      license: 'MIT',
      path: '/templates/developer-tools/spans.svg',
      provenance: 'Original span hierarchy drawing',
      width: 640,
    },
  ],
  category: 'developer',
  description:
    'Offspan is a fictional application tracing tool. Inspect two versions of a checkout request in a working local waterfall, follow a short tracing guide and read the investigation behind a slow database connection. The interactive trace lab belongs to the preview.',
  navigation: [
    { label: 'Overview', path: '' },
    { label: 'Guide', path: 'guide' },
    { label: 'Case study', path: 'case-study' },
    { label: 'Releases', path: 'releases' },
    { label: 'Trace lab', path: 'lab' },
  ],
  pages: [
    {
      title: 'Offspan — Application tracing',
      label: 'Overview',
      path: '',
      description:
        'Explore a sample checkout, inspect individual spans and compare the slow request with a faster version.',
      sections: [
        {
          id: 'intro',
          componentSlug: 'hero-basic',
          content: {
            title: 'Where did the time go?',
            description:
              'Offspan traces a single request across services. Pick a span in the waterfall to see what held up checkout.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'waiting',
          componentSlug: 'content-feature-split',
          content: {
            eyebrow: '01 / Connection pool',
            title: 'The query took 58 ms. Getting a connection took 548.',
            paragraphs: [
              {
                text: 'The cart service borrowed a connection from a shared pool. Every connection was busy, so the request waited more than half a second before it could send a query.',
              },
            ],
            features: [
              {
                title: 'pool.acquire',
                description: 'Time spent waiting for a database connection.',
              },
              {
                title: 'SELECT cart',
                description: 'Time spent running the query once a connection was available.',
              },
            ],
          },
        },
        {
          id: 'parallel',
          componentSlug: 'content-image-lead',
          tone: 'muted',
          content: {
            eyebrow: '02 / Parallel spans',
            title: 'Two calls, one clock',
            paragraphs: [
              {
                text: 'Checkout reads the cart and checks the promotion rules in parallel. The rules call finishes first. Improving it alone would leave the total time unchanged in this example.',
              },
            ],
          },
        },
        {
          id: 'change',
          componentSlug: 'content-columns',
          content: {
            eyebrow: '03 / Outcome',
            title: '540 ms back at checkout',
            paragraphs: [
              {
                text: 'The team moved a separate network call outside a database transaction. Other requests released their connections sooner. In a repeat of this checkout, the pool wait fell from 548 ms to 8 ms.',
              },
              {
                text: 'Switch between Before and After in the trace lab to see which operations moved and which stayed put.',
              },
            ],
          },
        },
      ],
    },
    {
      title: 'Offspan — A guide to reading traces',
      label: 'Guide',
      path: 'guide',
      description:
        'Learn how to read a trace, spot operations that overlap and distinguish time waiting for a connection from time running a query.',
      sections: [
        {
          id: 'guide',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'Field guide / 01',
            title: 'How to read a waterfall',
            description:
              'Start on the top row. It measures the full request. Every row underneath shows a timed operation, called a span, on the same clock.',
            proofItems: [],
            links: [],
          },
        },
        {
          id: 'children',
          componentSlug: 'content-feature-split',
          content: {
            eyebrow: '01 / Structure',
            title: 'Follow the parent span',
            paragraphs: [
              {
                text: 'A trace groups operations from a single request. Each span has its own identifier. A parent identifier connects a child operation to the span that started it.',
              },
              {
                text: 'In the sample, cart.load is a child of POST /checkout. The connection wait and query sit one level deeper.',
              },
            ],
            features: [
              { title: 'Start offset', description: 'Milliseconds since the root span began.' },
              {
                title: 'Duration',
                description: 'Elapsed time from the start to the end of this operation.',
              },
            ],
          },
        },
        {
          id: 'overlap',
          componentSlug: 'content-image-lead',
          content: {
            eyebrow: '02 / Time',
            title: 'Read across the rows',
            paragraphs: [
              {
                text: 'Each bar starts at its offset and extends for its duration. Two bars covering the same part of the axis represent overlapping work.',
              },
              {
                text: 'Adding every duration counts shared intervals twice. To find what delayed the response, look for the last operation that had to finish before the next one could start.',
              },
            ],
          },
        },
        {
          id: 'walkthrough',
          componentSlug: 'feature-steps',
          tone: 'muted',
          content: {
            eyebrow: '03 / Exercise',
            title: 'Try the checkout example',
            description:
              'Open the trace lab with Before selected. Both samples use the same 900 ms axis.',
            items: [
              {
                title: 'Find the longest child',
                description:
                  'Select cart.load. Its 638 ms includes both the connection wait and the query.',
              },
              {
                title: 'Inspect the leaves',
                description:
                  'Show only leaf spans. The 548 ms pool.acquire row accounts for most of the cart call.',
              },
              {
                title: 'Compare the two runs',
                description:
                  'Select After. The query still takes 58 ms, but it starts 540 ms earlier.',
              },
            ],
            links: [],
          },
        },
        {
          id: 'limits',
          componentSlug: 'content-columns',
          content: {
            eyebrow: '04 / Interpretation',
            title: 'What the trace leaves out',
            paragraphs: [
              {
                text: 'A blank stretch of timeline means no visible span covers that interval. It might contain application code, a queue or a call without instrumentation.',
              },
              {
                text: 'The example uses one clock and complete spans. In a distributed system, check for dropped spans and clock skew before interpreting small timing differences.',
              },
            ],
          },
        },
      ],
    },
    {
      title: 'Offspan — The checkout investigation',
      label: 'Case study',
      path: 'case-study',
      description:
        'An illustrated engineering postmortem follows a slow checkout through a full database pool, a transaction boundary and a repeat trace.',
      sections: [
        {
          id: 'story',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'Engineering journal / 12 May 2026',
            title: 'Why checkout waited half a second',
            description:
              'During a rehearsal for a sale, a small shop saw a checkout take 842 ms. The cart query itself finished in 58 ms. We followed the rest of the time through a pair of sample traces.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'evidence',
          componentSlug: 'content-columns',
          content: {
            eyebrow: '01 / Investigation',
            title: 'Start with the queue',
            paragraphs: [
              {
                text: 'At 46 ms, checkout asked the cart service to read the basket. Ten milliseconds later the service requested a database connection. It received one at 604 ms.',
              },
              {
                text: 'The team compared this window with pool measurements from the rehearsal. All four connections were in use. Query logs showed very little activity during the wait.',
              },
            ],
          },
        },
        {
          id: 'transaction',
          componentSlug: 'content-quote',
          tone: 'muted',
          content: {
            eyebrow: '02 / Root cause',
            title: 'A transaction held open',
            paragraphs: [
              {
                text: 'A background worker opened a transaction before asking another service to prepare a shipping label. The worker kept the connection while it waited for that reply. Four workers could occupy the entire pool.',
              },
            ],
            quote:
              'We had four connections checked out and four workers waiting on the same shipping service.',
            citation: 'Rehearsal log, 14:07',
          },
        },
        {
          id: 'comparison',
          componentSlug: 'content-image-frame',
          content: {
            eyebrow: '03 / Repeat run',
            title: 'Same query, shorter queue',
            paragraphs: [
              {
                text: 'The workers now prepare shipping labels before they borrow a connection. They check the order version again inside the transaction before saving the result.',
              },
              {
                text: 'In the repeat trace, the cart service waited 8 ms for a connection. The query still took 58 ms. The response reached checkout in 302 ms overall.',
              },
            ],
          },
        },
        {
          id: 'verification',
          componentSlug: 'content-columns',
          content: {
            eyebrow: '04 / Follow-up',
            title: 'Two samples tell one story',
            paragraphs: [
              {
                text: 'The waterfall explains the difference between these two requests. To judge the change across a sale, the team also needs a repeatable load test with the same traffic mix.',
              },
              {
                text: 'They now record time in the pool queue separately from query time and watch both alongside checkout latency and failed payments.',
              },
            ],
          },
        },
      ],
    },
    {
      title: 'Offspan — Release notes',
      label: 'Releases',
      path: 'releases',
      description:
        'Read the changes to comparison mode, leaf span filtering, keyboard controls and elapsed time labels in the trace viewer.',
      sections: [
        {
          id: 'releases',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'Product notes',
            title: 'Release log',
            description:
              'Changes to the Offspan trace viewer, with examples from the checkout sample.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'v13',
          componentSlug: 'content-image-frame',
          content: {
            eyebrow: '1.3 / 04 June 2026',
            title: 'Compare on one time scale',
            paragraphs: [
              {
                text: 'Before and After now keep the same horizontal scale. The 58 ms query has the same width in both traces, even as the full request shrinks from 842 ms to 302 ms.',
              },
              {
                text: 'Your selected operation stays in view when you change samples. The detail panel reports its offset, duration and share of total time.',
              },
            ],
          },
        },
        {
          id: 'v12',
          componentSlug: 'content-columns',
          content: {
            eyebrow: '1.2 / 18 May 2026',
            title: 'Leaf spans only',
            paragraphs: [
              {
                text: 'The lab can hide parent spans so you can look directly at individual calls. Select a parent before enabling the filter and the viewer moves to the longest visible leaf.',
              },
              {
                text: 'Switch the filter off to see the surrounding request again. Start times stay relative to the original root span.',
              },
            ],
          },
        },
        {
          id: 'v11',
          componentSlug: 'content-columns',
          content: {
            eyebrow: '1.1 / 20 April 2026',
            title: 'Keyboard inspection',
            paragraphs: [
              {
                text: 'Use Tab to reach the trace rows. Press the up and down arrows to inspect adjacent spans. Home and End jump to the first and last visible rows.',
              },
              {
                text: 'Each selection announces the operation and its timing. The duration also appears in text at the end of the row.',
              },
            ],
          },
        },
        {
          id: 'v10',
          componentSlug: 'content-columns',
          content: {
            eyebrow: '1.0 / 09 March 2026',
            title: 'The first waterfall',
            paragraphs: [
              {
                text: 'The initial viewer puts a request and its children on one clock. Each row shows a service colour, an operation name, a timing bar and the elapsed milliseconds.',
              },
            ],
          },
        },
      ],
    },
    {
      title: 'Offspan — Interactive trace lab',
      label: 'Trace lab',
      path: 'lab',
      description:
        'Inspect a local checkout trace, filter to leaf operations and compare span timings before and after a database pool change.',
      sections: [
        {
          id: 'lab',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'Sample 01 / Checkout',
            title: 'Trace lab',
            description:
              'Select any row to inspect it. Switch runs to compare the same span, or isolate the operations with no children.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'shortcuts',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'Controls',
            title: 'Navigate by keyboard',
            paragraphs: [
              {
                text: 'Tab into the timeline, then use the up and down arrows to move between rows. Home and End select the first and last visible spans.',
              },
              {
                text: 'The filter hides spans that have children. All offsets stay relative to the start of the request.',
              },
            ],
          },
        },
        {
          id: 'sample',
          componentSlug: 'content-image-lead',
          content: {
            eyebrow: 'Reading the trace',
            title: 'Why the rules call stays put',
            paragraphs: [
              {
                text: 'The cart and rules calls begin independently. Checkout waits for both before charging the order. Moving the cart query earlier leaves the 86 ms rules call in exactly the same position.',
              },
            ],
          },
        },
        {
          id: 'source',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'Sample data',
            title: 'A local simulation',
            paragraphs: [
              {
                text: 'The traces describe two fictional requests. No connection to a running service is needed. The same sample timings load every time you open this page.',
              },
            ],
          },
        },
      ],
    },
  ],
  revision: 1,
  schemaVersion: 1,
  slug: 'developer-tools',
  status: 'concept',
  summary:
    'Inspect a checkout waterfall, compare two runs and follow a latency investigation from the first symptom to the fix.',
  theme: {
    id: 'developer-tools',
    description:
      'An ink workspace with signal orange timing marks, a fixed millisecond axis and colour-coded spans. Original diagrams connect the product to the field guide and engineering journal.',
    swatches: ['#101214', '#ff845b', '#89dfc7'],
  },
  title: 'Developer Tools',
  visualTone: ['Technical', 'Interactive', 'Diagram-led'],
}
