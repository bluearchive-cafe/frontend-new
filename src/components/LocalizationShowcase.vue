<template>
  <section class="localization-showcase" aria-labelledby="localization-title">
    <v-container max-width="var(--container-page)">
      <div class="showcase-layout">
        <figure class="comparison">
          <div class="comparison-stage" :style="{ '--split': `${splitPosition}%` }">
            <img
              :src="`${assetBase}lobby-original.webp`"
              alt="日文原版游戏大厅"
              :aria-hidden="splitPosition === 0"
              width="1440"
              height="810"
              loading="lazy"
              decoding="async"
            />
            <img
              class="translated-image"
              :src="`${assetBase}lobby-localized.webp`"
              alt="汉化版游戏大厅"
              :aria-hidden="splitPosition === 100"
              width="1440"
              height="810"
              loading="lazy"
              decoding="async"
            />

            <span v-show="splitPosition > 0" class="version-label original-label" aria-hidden="true">日文原版</span>
            <span v-show="splitPosition < 100" class="version-label translated-label" aria-hidden="true">汉化版</span>
            <span v-show="splitPosition > 0 && splitPosition < 100" class="comparison-line" aria-hidden="true" />
            <span class="comparison-handle" aria-hidden="true">
              <v-icon :icon="mdiArrowLeftRight" size="20" />
            </span>
            <input
              v-model.number="splitPosition"
              class="comparison-slider"
              type="range"
              min="0"
              max="100"
              aria-label="日文原版与汉化版的分隔位置"
              :aria-valuetext="`日文原版 ${splitPosition}%，汉化版 ${100 - splitPosition}%`"
              data-easter-egg="off"
            />
          </div>
          <figcaption>左右拖动分隔线</figcaption>
        </figure>

        <div class="showcase-copy">
          <h2 id="localization-title">汉化特色</h2>
          <p>为日服《蔚蓝档案》提供文本、主线中文配音和图像视频汉化，可按需开启。</p>

          <dl class="resource-list">
            <div>
              <dt>文本汉化</dt>
              <dd>覆盖大部分游戏文本，约需重新下载 200 MB。</dd>
            </div>
            <div>
              <dt>主线中配</dt>
              <dd>为主线故事提供中文配音，约需额外下载 1.5 GB。</dd>
            </div>
            <div>
              <dt>图像视频</dt>
              <dd>覆盖剧情画面、界面图标等资源，约需重新下载 1–2 GB。</dd>
            </div>
          </dl>

          <div class="first-run-note" role="note">
            <v-icon icon="$infoOutline" size="20" aria-hidden="true" />
            <p><strong>首次登录默认关闭汉化。</strong>请在控制面板开启所需资源，再重启游戏。</p>
          </div>

          <v-btn class="activation-link" variant="text" color="primary" :href="`#${localizationTaskId}`" append-icon="$arrowDown">
            查看启用步骤
          </v-btn>
        </div>
      </div>
    </v-container>
  </section>
</template>

<script setup lang="ts">
import { mdiArrowLeftRight } from '@mdi/js'
import { ref } from 'vue'

import { localizationTaskId } from '../content/home-guides'

const assetBase = `${import.meta.env.BASE_URL}assets/img/localization/`
const splitPosition = ref(50)
</script>

<style scoped>
.localization-showcase {
  padding-top: var(--space-8);
}

.showcase-layout {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  align-items: center;
  gap: var(--space-8);
}

.comparison {
  margin: 0;
}

.comparison-stage {
  --handle-size: 36px;
  position: relative;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-hero);
  aspect-ratio: 16 / 9;
}

.comparison-stage img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.translated-image {
  clip-path: inset(0 0 0 var(--split));
}

.version-label {
  position: absolute;
  top: var(--inline-gap);
  padding: var(--space-1) var(--inline-gap);
  border-radius: var(--md2-radius-button);
  background: var(--color-hero-deep);
  color: #fff;
  font-size: var(--md2-type-caption);
  pointer-events: none;
}

.original-label {
  left: var(--inline-gap);
}

.translated-label {
  right: var(--inline-gap);
}

.comparison-line,
.comparison-handle {
  position: absolute;
  background: #fff;
  box-shadow: var(--md2-elevation-button);
  pointer-events: none;
}

.comparison-line {
  inset-block: 0;
  left: var(--split);
  width: 2px;
  translate: -50% 0;
}

.comparison-handle {
  display: grid;
  place-items: center;
  left: clamp(var(--handle-size) / 2, var(--split), 100% - var(--handle-size) / 2);
  top: 50%;
  width: var(--handle-size);
  height: var(--handle-size);
  border-radius: 50%;
  color: var(--color-hero-deep);
  translate: -50% -50%;
}

.comparison-slider {
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  height: var(--button-height);
  margin: 0;
  opacity: 0;
  cursor: ew-resize;
  touch-action: pan-y;
  translate: 0 -50%;
}

.comparison-stage:has(.comparison-slider:focus-visible) .comparison-handle {
  outline: 3px solid var(--color-primary);
  outline-offset: 2px;
}

.comparison figcaption {
  margin-top: var(--inline-gap);
  color: var(--color-text-muted);
  font-size: var(--md2-type-caption);
}

.showcase-copy h2 {
  margin: 0;
  color: var(--color-text);
  font-size: var(--font-size-section-title);
  font-weight: var(--font-weight-overline);
  line-height: 1.15;
}

.showcase-copy p {
  margin: var(--space-3) 0 0;
  color: var(--color-text-muted);
  font-size: var(--type-body);
}

.resource-list {
  display: grid;
  gap: var(--inline-gap);
  margin: var(--space-4) 0;
  font-size: var(--type-meta);
}

.resource-list > div {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: var(--control-gap);
}

.resource-list dt {
  font-weight: var(--font-weight-subheading);
}

.resource-list dd {
  margin: 0;
  color: var(--color-text-muted);
}

.first-run-note {
  display: flex;
  align-items: flex-start;
  gap: var(--inline-gap);
  padding: var(--inline-gap) var(--control-gap);
  border-radius: var(--md2-radius-button);
  background: var(--color-primary-soft);
}

.first-run-note .v-icon {
  color: var(--color-primary);
}

.first-run-note p {
  margin: 0;
  font-size: var(--type-meta);
}

.first-run-note strong {
  color: var(--color-text);
}

.activation-link {
  --button-padding-inline: 0px;
  margin-top: var(--space-1);
}

@media (max-width: 840px) {
  .localization-showcase {
    padding-top: var(--space-4);
  }

  .showcase-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-5);
  }
}
</style>
