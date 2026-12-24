import generatedEntries from './news-entries.generated.json'
import type { NewsArticleMeta } from './news-types'

// 轻量新闻元数据(不含 html 正文):首页新闻区块、新闻列表页与 SEO
// 共用这份清单,避免把正文 HTML 打进首屏入口 chunk。
export const newsMetaArticles: NewsArticleMeta[] = [...generatedEntries].sort((left, right) => {
  if (left.pinned !== right.pinned) {
    return left.pinned ? -1 : 1
  }

  return right.publishedAtTimestamp - left.publishedAtTimestamp
})

// slug 归一化的唯一实现:路由参数可能是 string、string[] 或缺失,
// 浏览器端查找与 SEO 派生都从这里走,尾部斜杠统一剥除。
export function normalizeNewsSlug(param: string | string[] | undefined): string | undefined {
  if (param === undefined) {
    return undefined
  }

  const raw = Array.isArray(param) ? param.join('/') : param

  return raw.replace(/\/+$/, '')
}

export function findNewsMetaArticle(param: string | string[] | undefined) {
  const slug = normalizeNewsSlug(param)

  return slug === undefined ? undefined : newsMetaArticles.find((article) => article.slug === slug)
}

export const newsMetaCategories = Array.from(new Set(newsMetaArticles.map((article) => article.category)))

export const articleCardCtaLabel = '阅读全文'

/** 站点尚无任何已发布新闻时的空状态文案。 */
export const newsEmptyState = {
  title: '暂无新闻',
  description: '当前还没有已发布的新闻内容，后续公告会在这里展示。'
} as const
