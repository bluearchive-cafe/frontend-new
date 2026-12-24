<template>
  <section class="download-page">
    <v-container max-width="var(--container-page)">
      <PageHeading
        title="下载"
        description="选择设备平台下载客户端。首次安装前，请阅读对应平台的安装文档。"
        max-width="760px"
      />

      <div class="platform-grid" aria-label="客户端下载入口">
        <v-card
          v-for="platform in visiblePlatformLinks"
          :key="platform.key"
          :class="['platform-card', { 'platform-card--disabled': platform.disabled }]"
          elevation="1"
        >
          <v-card-text class="platform-card-body">
            <div class="platform-head">
              <v-avatar
                class="platform-icon"
                :style="clientPlatformColorStyle(platform.colorTokens)"
                rounded="lg"
              >
                <v-icon :icon="platform.icon" size="24" aria-hidden="true" />
              </v-avatar>
              <div>
                <h2>{{ platform.name }}</h2>
              </div>
            </div>

            <p class="platform-description">{{ platform.description }}</p>

            <div class="platform-meta">
              <v-chip
                v-for="tag in platformTags(platform)"
                :key="tag"
                size="small"
                variant="outlined"
                color="primary"
              >
                {{ tag }}
              </v-chip>
            </div>

            <p v-if="platform.disabled" class="variant-unavailable">
              <v-icon icon="$infoOutline" size="16" aria-hidden="true" />
              {{ platform.disabledHint || '暂不可用' }}
            </p>

            <div class="platform-actions">
              <v-btn
                v-if="platform.disabled"
                color="primary"
                disabled
                prepend-icon="$download"
              >
                暂不可用
              </v-btn>
              <template v-else-if="primaryVariant(platform)">
                <v-btn-group class="download-group" divided>
                  <v-btn
                    class="download-primary"
                    color="primary"
                    :flat="false"
                    prepend-icon="$download"
                    @click="rememberDownloadTrigger($event); openDownloadGuide(platform, primaryVariant(platform)!)"
                  >
                    {{ primaryVariant(platform)!.name }}
                  </v-btn>

                  <v-menu
                    v-if="otherVariants(platform).length > 0"
                    location="bottom end"
                    :offset="8"
                  >
                    <template #activator="{ props }">
                      <v-btn
                        v-bind="props"
                        class="download-more"
                        color="primary"
                        :flat="false"
                        icon="$chevronDown"
                        density="comfortable"
                        :aria-label="`${platform.name}：其他下载方式`"
                        @click="rememberDownloadTrigger"
                        @focus="rememberDownloadTrigger"
                      />
                    </template>

                    <v-list class="content-list variant-menu" density="comfortable" lines="two" role="menu" :aria-label="`${platform.name}其他下载方式`">
                      <v-list-item
                        v-for="variant in otherVariants(platform)"
                        :key="variant.name"
                        tag="button"
                        type="button"
                        role="menuitem"
                        :title="variant.name"
                        :subtitle="variant.description"
                        @click="openDownloadGuide(platform, variant)"
                      >
                        <template v-if="variant.recommended" #append>
                          <v-chip
                            class="recommended-chip"
                            color="primary"
                            size="x-small"
                            variant="outlined"
                          >
                            推荐
                          </v-chip>
                        </template>
                      </v-list-item>
                    </v-list>
                  </v-menu>
                </v-btn-group>
              </template>
              <v-btn
                class="platform-doc-link"
                variant="text"
                color="primary"
                :href="platform.docUrl"
                :target="platform.docExternal ? '_blank' : undefined"
                :rel="platform.docExternal ? 'noopener noreferrer' : undefined"
                append-icon="$arrowRight"
              >
                安装文档
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </div>

      <section class="docs-section" aria-labelledby="docs-title">
        <div class="docs-copy">
          <h2 id="docs-title">文档与引导</h2>
          <span>安装、更新或使用遇到问题时，可以查看以下文档或提交反馈。</span>
        </div>

        <!-- §1.3: 文档说明完整换行,不受固定行数限制。 -->
        <v-list class="content-list docs-list" bg-color="transparent" lines="two">
          <v-list-item
            v-for="doc in documentLinks"
            :key="doc.title"
            :href="doc.href"
            :target="doc.external ? '_blank' : undefined"
            :rel="doc.external ? 'noopener noreferrer' : undefined"
            :title="doc.title"
            :subtitle="doc.description"
          >
            <template #prepend>
              <v-avatar class="doc-icon" rounded="lg">
                <v-icon :icon="doc.icon" size="24" aria-hidden="true" />
              </v-avatar>
            </template>

            <template #append>
              <v-icon :icon="doc.external ? '$openInNew' : '$arrowRight'" color="primary" size="20" aria-hidden="true" />
            </template>
          </v-list-item>
        </v-list>
      </section>
    </v-container>

    <v-dialog v-model="downloadDialog" max-width="520" scrollable scrim="#000" opacity="0.46" aria-labelledby="download-dialog-title" aria-describedby="download-dialog-variant-description" @after-leave="restoreDownloadFocus">
      <v-card class="download-dialog">
        <v-card-text class="download-dialog-body">
          <div class="dialog-head">
            <p>安装前确认</p>
            <h2 id="download-dialog-title">{{ selectedDownloadTitle }}</h2>
          </div>

          <p
            v-if="selectedVariant"
            id="download-dialog-variant-description"
            class="dialog-copy variant-description"
          >
            {{ selectedVariant?.description || '下载前建议先查看安装文档，确认系统版本、权限设置和常见问题处理方式。' }}
          </p>

          <div
            v-if="selectedVariant?.notice"
            class="variant-notice"
            role="note"
          >
            <v-icon icon="$infoOutline" size="20" aria-hidden="true" />
            <p>{{ selectedVariant.notice }}</p>
          </div>

          <v-alert
            v-if="selectedStatusNotice"
            class="client-status-notice"
            :color="selectedStatusNotice.color"
            density="comfortable"
            :icon="selectedStatusNotice.icon"
            :role="selectedStatusNotice.role"
            variant="outlined"
          >
            {{ selectedStatusNotice.message }}
          </v-alert>

          <v-alert
            v-if="downloadAttempted"
            class="download-feedback"
            color="primary"
            density="comfortable"
            role="status"
            variant="outlined"
          >
            如果下载没有开始，请重新点击继续下载，或先查看安装文档确认浏览器与系统权限设置。
          </v-alert>

        </v-card-text>

        <v-divider class="dialog-divider" />
        <v-card-actions class="dialog-actions">
          <div class="dialog-primary-actions">
            <v-btn @click="downloadDialog = false">
              稍后再说
            </v-btn>
            <v-btn
              v-if="selectedVariant"
              color="primary"
              :slim="false"
              :href="selectedVariant.downloadUrl"
              target="_blank"
              rel="noopener noreferrer"
              prepend-icon="$download"
              @click="markDownloadAttempted"
            >
              继续下载
            </v-btn>
          </div>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import { shallowRef } from 'vue'
import { useRoute } from 'vue-router'

import PageHeading from '../components/PageHeading.vue'
import {
  documentLinks,
  type PlatformLink
} from '../content/downloads'
import { clientPlatformColorStyle } from '../content/status-resources'
import { useDownloadGuide } from '../utils/download-guide'

const route = useRoute()
const downloadTrigger = shallowRef<HTMLElement | null>(null)

function rememberDownloadTrigger(event?: Event) {
  if (event?.currentTarget instanceof HTMLElement) {
    downloadTrigger.value = event.currentTarget
  }
}

function restoreDownloadFocus() {
  if (downloadTrigger.value?.isConnected) {
    downloadTrigger.value.focus({ preventScroll: true })
  }

  downloadTrigger.value = null
}

const {
  visiblePlatformLinks,
  downloadDialog,
  downloadAttempted,
  selectedVariant,
  selectedDownloadTitle,
  selectedStatusNotice,
  openDownloadGuide,
  markDownloadAttempted
} = useDownloadGuide(() => route.query)

function platformTags(platform: PlatformLink) {
  return platform.tags ?? []
}

function primaryVariant(platform: PlatformLink) {
  return platform.variants.find((variant) => variant.recommended) ?? platform.variants[0]
}

function otherVariants(platform: PlatformLink) {
  const primary = primaryVariant(platform)
  return platform.variants.filter((variant) => variant !== primary)
}

</script>

<style scoped>
.download-page {
  min-height: var(--page-min-height);
  padding-block: var(--page-padding-block);
  background: var(--page-background-fill);
}

.docs-copy h2 {
  margin: 0;
  color: var(--color-text);
  font-size: var(--font-size-section-title);
  font-weight: var(--font-weight-heading);
  line-height: 1.08;
}

.docs-copy span {
  display: block;
  margin-top: 16px;
  color: var(--color-text-muted);
  font-size: var(--md2-type-body1);
  line-height: 1.8;
}

.platform-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--grid-gap);
}

.platform-card {
  animation: fade-slide-up var(--md2-duration-complex) var(--md2-easing-deceleration) both;
  background: var(--gradient-card);
}

.platform-card:nth-child(2) {
  animation-delay: 80ms;
}

.platform-card:nth-child(3) {
  animation-delay: 160ms;
}

.platform-card:nth-child(4) {
  animation-delay: 240ms;
}

.platform-card-body {
  display: flex;
  min-height: 100%;
  flex-direction: column;
  padding: var(--card-padding-large);
}

.platform-head {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.platform-head h2 {
  margin: 0;
  color: var(--color-text);
  font-size: var(--font-size-card-title);
  font-weight: var(--font-weight-subheading);
  line-height: 1.28;
}

.platform-icon,
.doc-icon {
  border: var(--border-decorative) solid var(--color-primary-border);
  background: var(--color-primary-soft);
  color: var(--color-secondary);
}

.platform-description {
  flex: 1;
  margin: var(--space-5) 0 0;
  color: var(--color-text-muted);
  font-size: var(--md2-type-body2);
  line-height: 1.75;
}

.platform-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--inline-gap);
  margin-top: var(--space-5);
}

.variant-menu {
  min-width: min(320px, calc(100vw - 32px));
  border-radius: var(--radius-card);
  background-color: var(--color-surface);
}

.variant-menu :deep(.v-list-item) {
  width: 100%;
  min-height: 68px;
  text-align: start;
}

.variant-menu :deep(.v-list-item-title) {
  font-weight: var(--font-weight-subheading);
}

.platform-meta :deep(.v-chip) {
  border-width: var(--border-decorative);
}

.variant-unavailable {
  display: flex;
  align-items: center;
  gap: var(--compact-gap);
  margin: var(--space-5) 0 0;
  color: var(--color-text-muted);
  font-size: var(--md2-type-body2);
}

.platform-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--control-gap);
  margin-top: auto;
  padding-top: var(--space-3);
}

.download-group {
  overflow: visible;
}

.download-group :deep(.download-primary) {
  border-inline-end-color: rgba(var(--v-theme-on-primary), 0.32);
}



.docs-section {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(320px, 1fr);
  gap: var(--space-12);
  align-items: start;
  margin-top: var(--content-section-gap);
  padding-top: var(--content-divider-padding);
  border-top: var(--border-decorative) solid var(--color-border);
}

.docs-list {
  border-radius: var(--radius-card);
  background-color: var(--color-card-soft);
}

.docs-list :deep(.v-list-item) {
  min-height: 76px;
}

.download-dialog {
  background-color: var(--color-surface);
}

.download-dialog-body {
  padding: var(--card-padding-large);
}

.dialog-head p {
  margin: 0 0 4px;
  color: var(--color-primary);
  font-size: var(--md2-type-caption);
  font-weight: var(--font-weight-overline);
}

.dialog-head h2 {
  margin: 0;
  color: var(--color-text);
  font-size: var(--md2-type-h6);
  font-weight: var(--font-weight-subheading);
  line-height: 1.3;
}

.dialog-copy {
  margin: var(--space-5) 0 0;
  color: var(--color-text-muted);
  line-height: 1.75;
}

.variant-description {
  font-size: var(--md2-type-body1);
  color: var(--color-text);
}

.variant-notice {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  gap: var(--control-gap);
  align-items: start;
  margin-top: var(--space-5);
  padding: var(--space-4) var(--space-5);
  border-radius: var(--md2-radius-button);
  background: var(--color-neutral-soft);
}

.variant-notice :deep(.v-icon) {
  margin-top: 2px;
  color: var(--color-primary);
}

.variant-notice p {
  margin: 0;
  color: var(--color-text);
  line-height: 1.7;
}

.client-status-notice,
.download-feedback {
  margin-top: var(--space-5);
}

.dialog-divider {
  margin-inline: var(--card-padding-large);
  width: auto;
}

.dialog-actions {
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--control-gap);
  padding: var(--space-3) var(--card-padding-large);
}

.dialog-primary-actions {
  display: flex;
  align-items: center;
  gap: var(--control-gap);
}

@media (max-width: 840px) {
  .platform-grid,
  .docs-section {
    grid-template-columns: 1fr;
  }

  .docs-section {
    gap: var(--space-7);
    margin-top: var(--space-9);
    padding-top: var(--space-7);
  }
}

@media (max-width: 480px) {
  .platform-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .platform-actions > .v-btn,
  .download-group {
    width: 100%;
  }

  .download-group :deep(.download-primary) {
    flex: 1 1 auto;
  }

  .download-group :deep(.download-more) {
    flex: 0 0 var(--button-height);
    width: var(--button-height);
  }

  .dialog-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .dialog-primary-actions {
    display: flex;
    align-items: stretch;
    flex: 1 1 100%;
    flex-direction: column;
  }

  .dialog-actions :deep(.v-btn) {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .platform-card {
    animation: none;
  }
}

/* 不可用平台保持文字对比度与正常边框层级,仅通过原生 disabled 按钮与说明文字传达状态。 */
.platform-card--disabled {
  border: var(--border-decorative) dashed var(--color-neutral-border);
  background: var(--color-neutral-soft);
}
</style>
