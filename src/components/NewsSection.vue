<template>
  <section id="news" class="news-section" aria-labelledby="news-title">
    <v-container max-width="var(--container-page)">
      <div class="news-overview">
        <h2 id="news-title" class="section-title">最新动态</h2>

        <ul v-if="latestNews.length" class="news-list" role="list">
          <li v-for="item in latestNews" :key="item.slug">
            <RouterLink class="news-row" :to="`/news/${item.slug}`">
              <span class="article-badges">
                <PinnedBadge v-if="item.pinned" />
                <CategoryBadge v-else :category="item.category" />
                <DraftBadge v-if="item.draft" />
              </span>
              <span class="news-title">{{ item.title }}</span>
              <time class="news-date" :datetime="item.publishedAtDateTime">{{ item.publishedAt }}</time>
            </RouterLink>
          </li>
        </ul>

        <div v-else class="news-empty">
          <h3>{{ newsEmptyState.title }}</h3>
          <p>{{ newsEmptyState.description }}</p>
        </div>

        <v-btn class="all-news-link" variant="text" color="primary" append-icon="$chevronRight" to="/news">
          全部新闻
        </v-btn>
      </div>
    </v-container>
  </section>
</template>

<script setup lang="ts">
import CategoryBadge from './CategoryBadge.vue'
import DraftBadge from './DraftBadge.vue'
import PinnedBadge from './PinnedBadge.vue'
import { newsArticles } from '../content/news'
import { newsEmptyState } from '../content/news-copy'

const latestNews = newsArticles.slice(0, 3)
</script>

<style scoped>
.news-section {
  padding-block: var(--space-4) var(--section-padding-block);
  background: var(--home-module-fill, var(--color-bg-deep));
}

.news-overview {
  display: grid;
  grid-template:
    'title all-news' auto
    'entries entries' auto
    / minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-3) var(--grid-gap);
}

.section-title {
  grid-area: title;
  margin: 0;
  color: var(--color-text);
  font-size: var(--font-size-section-title);
  font-weight: var(--font-weight-overline);
  line-height: 1.15;
}

.all-news-link {
  grid-area: all-news;
  justify-self: end;
}

.news-list,
.news-empty {
  grid-area: entries;
}

.news-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.news-list li + li {
  border-top: 1px solid var(--color-border);
}

.news-row {
  display: grid;
  grid-template-columns: minmax(var(--space-12), max-content) minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--inline-gap) var(--grid-gap);
  min-height: var(--button-height);
  padding: var(--space-3) var(--inline-gap);
  border-radius: var(--md2-radius-button);
}

.article-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--compact-gap);
}

.news-title {
  color: var(--color-text);
  font-size: var(--type-body);
  font-weight: var(--font-weight-subheading);
  overflow-wrap: anywhere;
}

.news-date,
.news-empty p {
  color: var(--color-text-muted);
  font-size: var(--type-meta);
}

.news-date {
  justify-self: end;
}

.news-empty h3 {
  margin: 0;
  font-size: var(--md2-type-h6);
  font-weight: var(--font-weight-subheading);
}

.news-empty p {
  margin: var(--inline-gap) 0 0;
}

@media (hover: hover) and (pointer: fine) {
  .news-row:hover {
    background: var(--color-neutral-soft);
  }
}

@media (max-width: 840px) {
  .news-section {
    padding-block-end: var(--space-8);
  }

  .news-overview {
    grid-template:
      'title'
      'entries'
      'all-news'
      / minmax(0, 1fr);
  }

  .news-row {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .news-title {
    grid-column: 1 / -1;
    grid-row: 2;
  }
}
</style>
