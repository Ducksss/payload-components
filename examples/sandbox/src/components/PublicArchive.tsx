'use client'

import { useMemo } from 'react'
import { CollectionBrowser } from '@/blocks/CollectionQuery/Browser'
import { readCollectionRequest, type CollectionRequest } from '@/blocks/CollectionQuery/navigation'
import type { CollectionResult } from '@/blocks/CollectionQuery/query'

const key = 'collection-posts'

// Visitors browse the same cards and filters without creating an editor or
// granting anonymous access to any guest's Payload collections.
export function PublicArchive({
  posts,
  initialSearch,
}: {
  posts: CollectionResult['docs']
  initialSearch: string
}) {
  const browser = useMemo(() => {
    const categories = new Map<string, string>()
    for (const post of posts) {
      for (const category of post.categories ?? []) {
        if (typeof category === 'object') categories.set(String(category.id), category.title)
      }
    }
    function filter({ category }: CollectionRequest): CollectionResult {
      const docs = category
        ? posts.filter((post) =>
            post.categories?.some(
              (item) => typeof item === 'object' && String(item.id) === category,
            ),
          )
        : posts
      return { docs, category, page: 1, totalPages: 1, totalDocs: docs.length }
    }
    return {
      categories: Array.from(categories, ([id, title]) => ({ id, title })),
      initial: filter(readCollectionRequest(new URLSearchParams(initialSearch), key)),
      load: async (request: CollectionRequest) => filter(request),
    }
  }, [posts, initialSearch])

  return (
    <section className="container">
      <CollectionBrowser
        {...browser}
        initialSearch={initialSearch}
        emptyMessage="No posts found. Try another category or check back soon."
        layout="grid"
        pagination={false}
        queryKey={key}
      />
    </section>
  )
}
