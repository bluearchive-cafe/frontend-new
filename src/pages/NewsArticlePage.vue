<template>
  <section class="article-page">
    <v-container max-width="var(--container-reading)">
      <v-btn class="back-link" variant="text" color="primary" prepend-icon="$arrowLeft" to="/news">
        返回新闻
      </v-btn>

      <article v-if="article" class="article-shell">
        <header>
          <div class="article-badges">
            <PinnedBadge v-if="article.pinned" />
            <DraftBadge v-if="article.draft" />
            <CategoryBadge :category="article.category" />
          </div>
          <h1>{{ article.title }}</h1>
          <ArticleMeta
            class="article-meta"
            :author="article.author"
            :published-at="article.publishedAt"
            :published-at-date-time="article.publishedAtDateTime"
            :word-count="article.wordCount"
          />
        </header>

        <!-- articleHtml is sanitized by sanitizeRenderedHtml before rendering -->
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div ref="markdownBodyRef" class="markdown-body" v-html="articleHtml" />
      </article>

      <NotFoundState
        v-else
        title="新闻不存在"
        description="这篇新闻可能已移动、删除，或者暂时还没有发布。你可以返回新闻列表查找最新公告，也可以回到首页重新开始。"
        primary-label="返回新闻列表"
        primary-to="/news"
        primary-prepend-icon="$arrowLeft"
        secondary-label="回到首页"
        secondary-to="/"
        secondary-append-icon="$arrowRight"
      />
    </v-container>
  </section>
</template>

<script setup lang="ts">
import mediumZoom from 'medium-zoom'
import type { Zoom } from 'medium-zoom'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import ArticleMeta from '../components/ArticleMeta.vue'
import CategoryBadge from '../components/CategoryBadge.vue'
import DraftBadge from '../components/DraftBadge.vue'
import NotFoundState from '../components/NotFoundState.vue'
import PinnedBadge from '../components/PinnedBadge.vue'
import { findNewsArticle } from '../content/news'

const route = useRoute()
const markdownBodyRef = ref<HTMLElement | null>(null)
let imageZoom: Zoom | null = null

const article = computed(() => findNewsArticle(route.params.slug))
const articleSlug = computed(() => article.value?.slug)
// 页面标题已是唯一的 h1,正文渲染产物的标题整体下调一级(h6 封顶),
// 避免文章卡片 h1 与 Markdown 正文 h1 同级并存。
function shiftHeadingLevels(html: string) {
  return html.replace(/<(\/?)h([1-6])(\s[^>]*)?>/gi, (_match, closing: string, level: string, attrs = '') => {
    const shifted = Math.min(Number(level) + 1, 6)
    return `<${closing}h${shifted}${attrs}>`
  })
}

const articleHtml = computed(() => shiftHeadingLevels(article.value?.html ?? ''))

function setupImageZoom() {
  imageZoom?.detach()

  const images = markdownBodyRef.value?.querySelectorAll<HTMLImageElement>('img')

  if (!images?.length || !imageZoom) {
    return
  }

  imageZoom.attach(images)
}

async function refreshImageZoom() {
  await nextTick()
  setupImageZoom()
}

onMounted(() => {
  // 只创建一个实例:medium-zoom 每次工厂调用都会注册全局监听,且 detach 不会移除监听。
  imageZoom = mediumZoom({
    background: 'rgba(13, 17, 23, 0.92)',
    margin: 24,
    scrollOffset: 40
  })
  void refreshImageZoom()
})

watch(
  articleSlug,
  () => {
    void refreshImageZoom()
  },
  { flush: 'post' }
)

onBeforeUnmount(() => {
  imageZoom?.detach()
  imageZoom = null
})
</script>

<style scoped>
.article-page {
  min-height: var(--page-min-height);
  padding-block: 88px;
  background: var(--page-background-fill);
}

.back-link {
  animation: fade-slide-up var(--md2-duration-complex) var(--md2-easing-deceleration) both;
  margin-bottom: var(--space-6);
}

.article-shell {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: clamp(var(--space-7), 5vw, 50px);
  animation: fade-slide-up var(--md2-duration-complex) var(--md2-easing-deceleration) 80ms both;
  background: var(--color-card);
}

header {
  max-width: 740px;
  padding-bottom: var(--space-8);
  border-bottom: 1px solid var(--color-border);
  margin: 0 auto var(--space-8);
}

.article-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--inline-gap);
}

h1 {
  margin: var(--space-4) 0 0;
  color: var(--color-text);
  font-size: var(--font-size-article-title);
  font-weight: var(--font-weight-heading);
  line-height: 1.18;
}

.article-meta {
  margin-top: var(--space-7);
  font-size: var(--md2-type-body2);
}

.markdown-body {
  --markdown-border: rgba(var(--v-theme-on-surface), 0.2);
  --markdown-border-muted: rgba(var(--v-theme-on-surface), 0.16);
  --markdown-code-bg: var(--color-neutral-soft);
  /* 暗色主题 background 与 surface 同为 #121212,取 surface+text 混合的
     neutral-softer 才能在两套主题下都比页面底色更亮一档。 */
  --markdown-pre-bg: var(--color-neutral-softer);
  --markdown-table-alt: var(--color-neutral-softer);
  /* 提示块颜色映射主题语义色:note→info、tip→success、warning→warning、caution→error;
     important 无主题对应角色,使用 --color-markdown-important。 */
  --markdown-alert-note: var(--color-info);
  --markdown-alert-tip: var(--color-success);
  --markdown-alert-important: var(--color-markdown-important);
  --markdown-alert-warning: var(--color-warning);
  --markdown-alert-caution: var(--color-error);
  max-width: 740px;
  margin: 0 auto;
  color: var(--color-text-soft);
  font-size: var(--md2-type-body1);
  line-height: 1.65;
}

.markdown-body :deep(p) {
  margin: 0 0 var(--space-4);
}

.markdown-body :deep(h5),
.markdown-body :deep(h6) {
  margin: var(--space-4) 0;
  color: var(--color-text);
  font-size: 0.875em;
  font-weight: var(--font-weight-subheading);
  line-height: 1.4;
}

.markdown-body :deep(h2) {
  padding-bottom: 0.3em;
  border-bottom: 1px solid var(--markdown-border-muted);
  margin: var(--space-8) 0 var(--space-4);
  color: var(--color-text);
  font-size: 1.5em;
  font-weight: var(--font-weight-heading);
  line-height: 1.25;
}

.markdown-body :deep(h3) {
  margin: var(--space-6) 0 var(--space-4);
  color: var(--color-text);
  font-size: 1.25em;
  font-weight: var(--font-weight-subheading);
  line-height: 1.35;
}

.markdown-body :deep(h4) {
  margin: var(--space-6) 0 var(--space-4);
  color: var(--color-text);
  font-size: 1em;
  font-weight: var(--font-weight-subheading);
  line-height: 1.4;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  margin: 0 0 var(--space-4);
  padding-left: 2em;
}

.markdown-body :deep(ul ul),
.markdown-body :deep(ol ol),
.markdown-body :deep(ul ol),
.markdown-body :deep(ol ul) {
  margin: var(--inline-gap) 0 0;
}

.markdown-body :deep(li) {
  margin: 0.25em 0;
}

.markdown-body :deep(li > p) {
  margin: var(--space-4) 0;
}

.markdown-body :deep(a) {
  color: var(--color-secondary);
  text-decoration: underline;
  text-underline-offset: 0.18em;
}

.markdown-body :deep(blockquote) {
  margin: 0 0 var(--space-4);
  padding: 0 1em;
  border-left: 0.25em solid var(--markdown-border);
  color: var(--color-text-muted);
}

.markdown-body :deep(blockquote > :last-child) {
  margin-bottom: 0;
}

.markdown-body :deep(.markdown-alert) {
  margin: var(--space-4) 0;
  padding: 0.5em 1em;
  border: 0;
  border-left: 0.25em solid var(--alert-color, var(--markdown-alert-note));
  border-radius: 0;
  background: transparent;
  color: var(--color-text-soft);
}

.markdown-body :deep(.markdown-alert-note) {
  --alert-color: var(--markdown-alert-note);
}

.markdown-body :deep(.markdown-alert-tip) {
  --alert-color: var(--markdown-alert-tip);
}

.markdown-body :deep(.markdown-alert-important) {
  --alert-color: var(--markdown-alert-important);
}

.markdown-body :deep(.markdown-alert-warning) {
  --alert-color: var(--markdown-alert-warning);
}

.markdown-body :deep(.markdown-alert-caution) {
  --alert-color: var(--markdown-alert-caution);
}

.markdown-body :deep(.markdown-alert-content) {
  margin: 0;
}

.markdown-body :deep(.markdown-alert-title) {
  display: flex;
  align-items: center;
  gap: var(--inline-gap);
  margin-bottom: var(--inline-gap);
  color: var(--alert-color, var(--markdown-alert-note));
  font-weight: var(--font-weight-subheading);
  line-height: 1.4;
}

.markdown-body :deep(.markdown-alert-icon) {
  width: 16px;
  height: 16px;
  flex: 0 0 auto;
  fill: currentColor;
}

.markdown-body :deep(.markdown-alert > :last-child),
.markdown-body :deep(.markdown-alert-content > :last-child) {
  margin-bottom: 0;
}

.markdown-body :deep(.task-list-item) {
  list-style: none;
}

.markdown-body :deep(.task-list-item-checkbox) {
  width: 16px;
  height: 16px;
  margin: 0 0.4em 0 -1.4em;
  vertical-align: -2px;
  accent-color: var(--color-primary);
}

.markdown-body :deep(code) {
  border: 0;
  border-radius: 6px;
  padding: 0.2em 0.4em;
  background: var(--markdown-code-bg);
  color: var(--color-text);
  font-family: ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace;
  font-size: 85%;
  overflow-wrap: anywhere;
  word-break: break-all;
}

.markdown-body :deep(pre) {
  overflow-x: auto;
  margin: 0 0 var(--space-4);
  padding: var(--space-4);
  border: 0;
  border-radius: 6px;
  background: var(--markdown-pre-bg);
  line-height: 1.45;
}

.markdown-body :deep(pre code) {
  border: 0;
  padding: 0;
  background: transparent;
}

.markdown-body :deep(table) {
  display: block;
  overflow-x: auto;
  width: 100%;
  border-collapse: collapse;
  margin: 0 0 var(--space-4);
}

.markdown-body :deep(th),
.markdown-body :deep(td) {
  border: 1px solid var(--markdown-border);
  padding: 6px 13px;
  text-align: left;
  vertical-align: top;
}

.markdown-body :deep(th) {
  background: transparent;
  color: var(--color-text);
  font-weight: var(--font-weight-subheading);
}

.markdown-body :deep(tr:nth-child(even) td) {
  background: var(--markdown-table-alt);
}

.markdown-body :deep(hr) {
  height: 0.25em;
  border: 0;
  margin: var(--space-6) 0;
  background: var(--markdown-border-muted);
}

.markdown-body :deep(img) {
  display: block;
  max-width: 100%;
  border-radius: 6px;
  cursor: zoom-in;
  margin: 0 0 var(--space-4);
}

.markdown-body :deep(img.medium-zoom-image--opened) {
  cursor: zoom-out;
}

.markdown-body :deep(kbd) {
  border: 1px solid var(--markdown-border);
  border-bottom-color: rgba(var(--v-theme-on-surface), 0.28);
  border-radius: 5px;
  padding: 3px 5px;
  background: var(--color-neutral-softer);
  color: var(--color-text);
  box-shadow: inset 0 -1px 0 rgba(var(--v-theme-on-surface), 0.2);
  font-family: ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace;
  font-size: 85%;
}

.markdown-body :deep(mark) {
  border-radius: 4px;
  padding: 1px 4px;
  background: var(--color-mark);
  color: var(--color-text);
}

/* §3.5: 阅读页在手机上与其余内页使用同一纵向留白。 */
@media (max-width: 640px) {
  .article-page {
    padding-block: var(--page-padding-block);
  }

  .article-shell {
    padding: var(--space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .back-link,
  .article-shell {
    animation: none;
  }
}

</style>
