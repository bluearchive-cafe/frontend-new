<template>
  <section class="home-help-section" aria-labelledby="home-help-title">
    <h3 id="home-help-title">遇到问题</h3>

    <ul class="help-list" role="list">
      <li v-for="link in homeHelpLinks" :key="link.title">
        <a class="help-link" :href="link.href" target="_blank" rel="noopener noreferrer">
          <span class="help-heading">
            <v-icon class="help-icon" :icon="link.icon" size="20" aria-hidden="true" />
            <span class="help-title">
              {{ link.title }}
              <v-icon icon="$openInNew" size="16" aria-hidden="true" />
            </span>
          </span>
          <span class="help-description">{{ link.description }}</span>
        </a>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { homeHelpLinks } from '../content/home-guides'
</script>

<style scoped>
.home-help-section {
  margin-top: var(--space-7);
}

.home-help-section h3 {
  margin: 0 0 var(--space-1);
  color: var(--color-text);
  font-size: var(--md2-type-h6);
  font-weight: var(--font-weight-subheading);
}

.help-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--grid-gap);
  margin: 0;
  padding: 0;
  list-style: none;
}

.help-link {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-height: var(--button-height);
  padding: var(--inline-gap);
  border-radius: var(--md2-radius-button);
}

.help-heading {
  display: flex;
  align-items: center;
  gap: var(--inline-gap);
}

.help-icon,
.help-title .v-icon {
  color: var(--color-primary);
}

.help-title {
  font-size: var(--type-body);
  font-weight: var(--font-weight-action);
}

.help-description {
  display: block;
  padding-inline-start: calc(20px + var(--inline-gap));
  color: var(--color-text-muted);
  font-size: var(--type-meta);
}

@media (hover: hover) and (pointer: fine) {
  .help-link:hover {
    background: var(--color-neutral-soft);
  }
}

@media (max-width: 840px) {
  .help-list {
    grid-template-columns: 1fr;
  }
}
</style>
