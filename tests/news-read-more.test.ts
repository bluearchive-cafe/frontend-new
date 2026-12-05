import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const newsSectionPath = new URL('../src/components/NewsSection.vue', import.meta.url)
const newsPagePath = new URL('../src/pages/NewsPage.vue', import.meta.url)

describe('news read-more affordances', () => {
  it('renders a right arrow after the news page label without pill styling', () => {
    const newsPage = readFileSync(newsPagePath, 'utf8')

    expect(newsPage).toMatch(/<span class="read-more">\s*\{\{ articleCardCtaLabel \}\}\s*<v-icon icon="\$arrowRight" size="16" aria-hidden="true" \/>\s*<\/span>/)
    expect(newsPage).not.toMatch(/\.read-more \{[\s\S]*border-radius/)
  })

  it('links the full home news row and shows the title and publication date', () => {
    const newsSection = readFileSync(newsSectionPath, 'utf8')

    expect(newsSection).toContain('<RouterLink class="news-row" :to="`/news/${item.slug}`">')
    expect(newsSection).toMatch(/<RouterLink\b[^>]*>[\s\S]*\{\{ item\.title \}\}[\s\S]*<time\b[^>]*:datetime="item.publishedAtDateTime">\{\{ item\.publishedAt \}\}<\/time>\s*<\/RouterLink>/)
    expect(newsSection).not.toContain('item.summary')
    expect(newsSection).not.toContain('articleCardCtaLabel')
  })
})
