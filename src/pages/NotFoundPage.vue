<template>
  <section class="not-found-page">
    <v-container max-width="var(--container-reading)">
      <NotFoundState
        title="页面不存在"
        description="链接可能已失效或地址有误。你可以返回首页，或前往新闻页查看最新公告。"
        primary-label="返回首页"
        primary-to="/"
        primary-prepend-icon="$arrowLeft"
        secondary-label="查看新闻"
        secondary-to="/news"
        secondary-append-icon="$arrowRight"
      />
    </v-container>
  </section>
</template>

<script setup lang="ts">
import NotFoundState from '../components/NotFoundState.vue'
</script>

<style scoped>
.not-found-page {
  display: flex;
  align-items: center;
  min-height: var(--page-min-height);
  padding-block: 88px;
  background: var(--page-background-fill);
}

.not-found-page :deep(.v-container) {
  width: 100%;
}
</style>
