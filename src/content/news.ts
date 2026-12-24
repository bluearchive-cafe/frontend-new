import { generatedNewsArticles } from './news.generated'
import { normalizeNewsSlug } from './news-meta'

export type { NewsArticle } from './news-types'
export { normalizeNewsSlug }

export const newsArticles = generatedNewsArticles.sort((left, right) => {
  if (left.pinned !== right.pinned) {
    return left.pinned ? -1 : 1
  }

  return right.publishedAtTimestamp - left.publishedAtTimestamp
})

export function findNewsArticle(param: string | string[] | undefined) {
  const slug = normalizeNewsSlug(param)

  return slug === undefined ? undefined : newsArticles.find((article) => article.slug === slug)
}

export const newsCategories = Array.from(new Set(newsArticles.map((article) => article.category)))
