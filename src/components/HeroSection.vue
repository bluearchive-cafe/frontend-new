<template>
  <section id="home" class="hero">
    <img
      class="hero-image"
      :src="currentHeroImage.src"
      :srcset="currentHeroImage.srcset"
      sizes="(max-width: 720px) 118vw, 76vw"
      alt=""
      decoding="async"
      fetchpriority="high"
    />
    <div class="hero-shade" />

    <v-container class="hero-content" max-width="var(--container-page)">
      <div class="hero-copy">
        <h1>
          <span class="hero-line">{{ siteTagline.lead }} <span class="text-gradient">{{ siteTagline.emphasis }}</span></span>
          <span class="hero-line">{{ siteTagline.subject }}</span>
        </h1>
        <p>
          整理公告、教程和资源入口，让玩家更快找到需要的汉化内容与使用指引。
        </p>

        <div class="hero-actions">
          <v-btn color="primary" theme="dark" to="/download" prepend-icon="$download">
            下载客户端
          </v-btn>
          <v-btn class="tutorial-link" theme="dark" variant="text" :href="tutorialUrl" rel="noopener noreferrer" append-icon="$arrowRight">
            查看教程
          </v-btn>
        </div>
      </div>
    </v-container>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import heroImageNames from '../content/hero-images.json'
import { baseDocUrl } from '../content/downloads'
import { siteTagline } from '../shared/site-routes.mjs'

const publicAssetBase = import.meta.env.BASE_URL
const tutorialUrl = `${baseDocUrl}platform/`

const heroImages = heroImageNames.map((name) => {
  const basePath = `${publicAssetBase}assets/img/hero/optimized/${name}`

  return {
    src: `${basePath}-1440.webp`,
    srcset: `${basePath}-960.webp 960w, ${basePath}-1440.webp 1440w, ${basePath}-1920.webp 1920w`
  }
})

function getRandomHeroImage() {
  return heroImages[Math.floor(Math.random() * heroImages.length)]
}

const currentHeroImage = ref(getRandomHeroImage())
</script>

<style scoped>
.hero {
  --color-text: #fff;
  --color-text-muted: rgba(229, 241, 255, 0.82);
  --color-primary: #29aeea;
  --hero-background: var(--color-hero);
  --hero-background-deep: var(--color-hero-deep);
  --hero-min-height: 460px;
  position: relative;
  min-height: var(--hero-min-height);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  overflow: hidden;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--hero-background) 98%, transparent), color-mix(in srgb, var(--hero-background) 92%, transparent)),
    var(--hero-background);
}

.hero-image {
  position: absolute;
  top: 0;
  right: -2vw;
  width: 76vw;
  height: 100%;
  animation: fade-slide-left var(--md2-duration-complex) var(--md2-easing-deceleration) both;
  object-fit: cover;
  object-position: center 26%;
  filter: saturate(1.06);
}

.hero-shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, var(--hero-background) 0%, var(--hero-background) 32%, color-mix(in srgb, var(--hero-background) 98%, transparent) 42%, color-mix(in srgb, var(--hero-background) 62%, transparent) 58%, color-mix(in srgb, var(--hero-background) 24%, transparent) 100%),
    linear-gradient(180deg, transparent 74%, var(--hero-background-deep) 100%);
}

.hero-content {
  position: relative;
  display: flex;
  align-items: center;
  min-height: var(--hero-min-height);
  padding-block: var(--section-padding-block) 56px;
}

.hero-copy {
  width: min(560px, 100%);
}

.hero-copy > * {
  animation: fade-slide-in-from-left var(--md2-duration-complex) var(--md2-easing-deceleration) both;
}

.hero-copy > :nth-child(2) {
  animation-delay: 90ms;
}

.hero-copy > :nth-child(3) {
  animation-delay: 180ms;
}

.hero-copy h1 {
  margin: 0;
  color: var(--color-text);
  font-size: var(--font-size-display);
  font-weight: var(--font-weight-heading);
  line-height: 1.08;
  overflow-wrap: anywhere;
}

.hero-line {
  display: block;
  max-width: 100%;
}

.hero-copy p {
  max-width: 520px;
  margin: var(--space-6) 0 0;
  color: var(--color-text-muted);
  font-size: var(--type-body);
  line-height: 1.75;
}

.hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-4);
  margin-top: var(--space-8);
}

.tutorial-link {
  color: var(--color-text);
}

.hero-actions :deep(.v-btn) {
  transition: box-shadow var(--md2-duration-shorter) var(--md2-easing-standard), transform var(--md2-duration-shorter) var(--md2-easing-standard);
}

@media (max-width: 720px) {
  .hero {
    --hero-min-height: clamp(560px, 86svh, 680px);
  }

  .hero-image {
    top: 0;
    right: -9vw;
    width: 118vw;
    height: 100%;
    max-width: none;
    object-position: center top;
    opacity: 0.58;
  }

  .hero-shade {
    background:
      linear-gradient(180deg, color-mix(in srgb, var(--hero-background) 8%, transparent) 0%, color-mix(in srgb, var(--hero-background) 18%, transparent) 30%, color-mix(in srgb, var(--hero-background) 78%, transparent) 62%, var(--hero-background) 100%),
      linear-gradient(90deg, color-mix(in srgb, var(--hero-background) 40%, transparent) 0%, color-mix(in srgb, var(--hero-background) 10%, transparent) 58%, color-mix(in srgb, var(--hero-background) 22%, transparent) 100%);
  }

  .hero-content {
    align-items: flex-end;
    min-height: var(--hero-min-height);
    padding-block: 112px 48px;
  }

  .hero-copy {
    max-width: 100%;
  }

  .hero-copy h1 {
    max-width: 9em;
    font-size: var(--md2-type-h4);
    line-height: 1.12;
  }

  .hero-copy p {
    max-width: 22em;
    margin-top: var(--space-5);
    font-size: var(--md2-type-body2);
    line-height: 1.7;
  }

  .hero-actions {
    align-items: center;
    gap: var(--control-gap);
    margin-top: var(--space-7);
  }

  .hero-actions :deep(.v-btn) {
    min-width: 136px;
  }
}

@media (max-width: 360px) {
  .hero-content {
    padding-inline: var(--space-4);
    padding-block-end: var(--space-10);
  }

  .hero-copy h1 {
    font-size: var(--md2-type-h5);
  }

  .hero-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .hero-actions :deep(.v-btn) {
    width: 100%;
  }
}

@media (hover: hover) and (pointer: fine) {
  .hero-actions :deep(.v-btn:hover) {
    transform: translateY(-2px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-image,
  .hero-copy > * {
    animation: none;
  }
}
</style>
