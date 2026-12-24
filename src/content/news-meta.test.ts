import { describe, expect, it } from 'vitest'

import { findNewsArticle, newsArticles } from './news'
import {
  findNewsMetaArticle,
  newsMetaArticles,
  newsMetaCategories,
  normalizeNewsSlug
} from './news-meta'
import generatedEntries from './news-entries.generated.json'

describe('newsMetaArticles', () => {
  it('matches the full article list order and slugs', () => {
    expect(newsMetaArticles.map((article) => article.slug))
      .toEqual(newsArticles.map((article) => article.slug))
  })

  it('contains only metadata fields and no html body', () => {
    for (const entry of generatedEntries) {
      expect('html' in entry).toBe(false)
      expect(typeof entry.publishedAtTimestamp).toBe('number')
      expect(typeof entry.wordCount).toBe('number')
      expect(typeof entry.pinned).toBe('boolean')
      expect(typeof entry.draft).toBe('boolean')
    }
  })

  it('derives categories in the same order as newsArticles', () => {
    expect(newsMetaCategories).toEqual([...new Set(newsArticles.map((article) => article.category))])
  })
})

describe('findNewsMetaArticle', () => {
  it('resolves slugs consistently with findNewsArticle', () => {
    const [sample] = newsArticles
    expect(sample).toBeDefined()

    expect(findNewsMetaArticle(sample?.slug)?.slug).toBe(sample?.slug)
    expect(findNewsMetaArticle(`${sample?.slug}/`)?.slug).toBe(sample?.slug)
    expect(findNewsMetaArticle('definitely-missing-slug')).toBeUndefined()
    expect(findNewsMetaArticle(undefined)).toBeUndefined()
    expect(normalizeNewsSlug(['a', 'b/'])).toBe('a/b')
    expect(findNewsArticle(sample?.slug)?.html).toBeTruthy()
  })
})
