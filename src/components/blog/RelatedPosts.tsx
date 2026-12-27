import { BlogCard } from '@/components/blog/BlogCard'
import { useLocale, useTranslations } from 'next-intl'
import { getRelatedPosts, type BlogPage } from '@/lib/blog'

export function RelatedPosts({ page }: { page: BlogPage }) {
  const locale = useLocale()
  const t = useTranslations('Blog')
  const related = getRelatedPosts(page, locale)
  if (related.length === 0) return null

  return (
    <section
      aria-labelledby="related-posts-title"
      className="mt-20 border-t border-border pt-10 sm:pt-12"
    >
      <h2
        id="related-posts-title"
        className="text-balance text-2xl font-semibold tracking-[-0.025em] text-foreground"
      >
        {t('related')}
      </h2>
      <div className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-3">
        {related.map((relatedPage) => (
          <BlogCard key={relatedPage.url} page={relatedPage} variant="related" />
        ))}
      </div>
    </section>
  )
}
