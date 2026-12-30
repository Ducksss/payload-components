import type { PayloadRequest } from 'payload'
import assets from './assets.json'
import type { PostCardData } from './blocks/shared/PostCard'
import type { Post } from './payload-types'

export type ArticleData = PostCardData & Pick<Post, 'content'>

const articles = [
  {
    slug: 'editable-hero',
    title: 'Ship a new headline without a deploy',
    category: 'Page blocks',
    image: 'guide-hero.svg',
    description:
      'Change the headline on Relay’s homepage and watch Hero Aurora reflow in Live Preview.',
    guide: {
      name: 'Hero Aurora',
      block: 'hero-aurora',
      target: 'home',
      action: 'Edit the homepage',
      href: '/',
      link: 'View the homepage',
    },
    sections: [
      {
        heading: 'Try a shorter promise',
        paragraphs: [
          'Relay’s homepage opens with “Answer every product question with numbers you can trust.” Imagine your team wants to focus on a single use case before a launch. Can you change the message without asking a developer to touch the layout?',
          'Choose Edit the homepage, expand the first block under Layout and replace Title with “Find out why customers come back.” Watch the preview as the draft saves. Switch to mobile to check where the line breaks land.',
        ],
      },
      {
        heading: 'Follow the change to the live page',
        paragraphs: [
          'Open the homepage before publishing. The original headline is still there. Choose Publish changes in Payload and reload the page. Only your private copy now carries the new headline.',
          'The editor also controls the buttons, proof points and metrics. The animation and responsive layout live in the React component, so a writer can try a dozen headlines without maintaining a dozen versions of the design.',
        ],
      },
      {
        heading: 'What lands in your repo',
        paragraphs: [
          'Install Hero Aurora in a supported Payload project and inspect the Git diff. The CLI adds the block to the Pages layout, connects its React renderer and regenerates the Payload types and admin import map.',
          'Open the block’s config alongside its component. Add a field when the editorial brief changes, or adjust the animation in the renderer. Both files live in your project.',
        ],
      },
    ],
  },
  {
    slug: 'pricing-plans',
    title: 'Let editors update pricing',
    category: 'Page blocks',
    image: 'guide-pricing.svg',
    description:
      'Move the Popular badge, change a price and reorder features with the Pricing Cards block.',
    guide: {
      name: 'Pricing Cards',
      block: 'pricing-cards',
      target: 'pricing',
      action: 'Edit the pricing page',
      href: '/pricing',
      link: 'View the pricing page',
    },
    sections: [
      {
        heading: 'Run a launch offer',
        paragraphs: [
          'Relay lists Growth at $49 per month. Suppose the team wants to test $39 for the first month. The price, billing period and explanation all need to change together.',
          'Choose Edit the pricing page and expand Pricing Cards, the second block under Layout. Open Growth under Plans. Set Price to “$39”, Period to “first month” and Description to “Then $49 per month”. Check all three lines together in Live Preview.',
        ],
      },
      {
        heading: 'Give another plan the spotlight',
        paragraphs: [
          'Clear Featured on Growth and select it on Starter. The Popular badge and outline move to the new plan. Drag “Two live dashboards” to the top of Starter’s feature list and check the order on a phone.',
          'Publish the page to see the offer in your private copy. The homepage has its own pricing block, so its prices stay put. In a project where both tables must always agree, use a shared Plans collection as the source of prices.',
        ],
      },
      {
        heading: 'Keep the design consistent',
        paragraphs: [
          'Pricing Cards gives editors a repeatable set of plan fields. The React renderer handles the column layout, badge and buttons. Change the renderer once to update every use of this block, while keeping each page’s content in Payload.',
        ],
      },
    ],
  },
  {
    slug: 'post-archive',
    title: 'Publish once, update two pages',
    category: 'Publishing',
    image: 'guide-posts.svg',
    description:
      'See how Collection Query turns a published post into a blog card and a homepage story.',
    guide: {
      name: 'Collection Query',
      block: 'collection-query',
      target: 'posts/post-archive',
      action: 'Edit this post',
      href: '/posts',
      link: 'View the blog',
    },
    sections: [
      {
        heading: 'Change the card that brought you here',
        paragraphs: [
          'Choose Edit this post and open Article card. Replace the description with “Our publishing workflow, from draft to homepage.” Choose a different image from Media, then publish your changes.',
          'Visit the blog and filter by Publishing. Your new description and image appear on the card. Look at the stories near the bottom of the homepage and you’ll find the same change there. Both views read your published post.',
        ],
      },
      {
        heading: 'Build another view without copying a post',
        paragraphs: [
          'In Pages, create a page called Reading list. Choose Add Layout, then Collection Query. Pick a list layout, limit the results to the Page blocks category and publish. You have a focused reading list that follows new posts in that category.',
          'For a handpicked reading order, switch to manual selection. The block preserves your chosen order and hides the category filters and pagination.',
        ],
      },
      {
        heading: 'Connect your own posts',
        paragraphs: [
          'Collection Query uses the Payload website starter’s Posts and Categories collections. The cards link to /posts/<slug>, so your app needs a route to render each article. The query respects your collection access rules.',
          'Enable filters and pagination to let readers share a filtered view. Pass the route’s search parameters into the block to render that view on the first server response.',
        ],
      },
    ],
  },
]

export function guideFor(slug: string) {
  return articles.find((article) => article.slug === slug)?.guide
}

export function isStarterPost(slug: string) {
  return Boolean(guideFor(slug))
}

function richText(sections: (typeof articles)[number]['sections']): Post['content'] {
  const node = (text: string, heading = false) => ({
    type: heading ? 'heading' : 'paragraph',
    ...(heading ? { tag: 'h2' } : {}),
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: [{ type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' }],
  })
  return {
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children: sections.flatMap(({ heading, paragraphs }) => [
        node(heading, true),
        ...paragraphs.map((text) => node(text)),
      ]),
    },
  }
}

const categoryTitles = [...new Set(articles.map((article) => article.category))]
const starters = articles.map(({ title, slug, image, description, category, sections }, index) => ({
  data: {
    title,
    slug,
    publishedAt: new Date(Date.UTC(2026, 8, 24 - index * 7)).toISOString(),
    content: richText(sections),
  },
  image,
  description,
  category,
}))

// Read-only examples use local IDs. A session always resolves its own Payload IDs.
export function publicPosts(): (ArticleData & Pick<Post, 'id'>)[] {
  return starters.map(({ data, image, description, category }, index) => {
    const asset = assets.find((asset) => asset.filename === image)
    if (!asset) throw new Error('Missing guide illustration: ' + image)
    const timestamps = { createdAt: data.publishedAt, updatedAt: data.publishedAt }
    return {
      ...data,
      id: index + 1,
      categories: [
        { id: categoryTitles.indexOf(category) + 1, title: category, owner: 0, ...timestamps },
      ],
      meta: {
        description,
        image: { ...asset, id: index + 1, url: '/samples/' + image, ...timestamps },
      },
    }
  })
}

export async function seedArticles(
  req: PayloadRequest,
  owner: number,
  gallery: Map<string, number>,
) {
  const categories = new Map<string, number>()
  for (const title of categoryTitles) {
    const category = await req.payload.create({
      collection: 'categories',
      data: { owner, title },
      req,
    })
    categories.set(title, category.id)
  }
  const posts = new Map<string, number>()
  for (const { data, image, description, category } of starters) {
    const imageID = gallery.get(image)
    if (!imageID) throw new Error('Missing guide illustration: ' + image)
    const post = await req.payload.create({
      collection: 'posts',
      req,
      depth: 0,
      data: {
        ...data,
        generateSlug: false,
        owner,
        _status: 'published',
        categories: [categories.get(category)!],
        meta: { image: imageID, description },
      },
    })
    posts.set(post.slug, post.id)
  }
  return posts
}
