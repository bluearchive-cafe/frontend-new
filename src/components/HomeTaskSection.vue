<template>
  <section class="home-task-section" aria-labelledby="home-task-title">
    <v-container max-width="var(--container-page)">
      <h2 id="home-task-title" class="section-title">开始使用</h2>

      <div class="task-grid">
        <v-card
          v-for="task in homeTasks"
          :key="task.title"
          :id="task.id"
          class="task-card"
          elevation="1"
          :to="task.external ? undefined : task.href"
          :href="task.external ? task.href : undefined"
          :target="task.external ? '_blank' : undefined"
          :rel="task.external ? 'noopener noreferrer' : undefined"
        >
          <v-card-text>
            <div class="task-heading">
              <v-avatar class="task-icon" rounded="lg">
                <v-icon :icon="task.icon" size="24" aria-hidden="true" />
              </v-avatar>
              <h3>{{ task.title }}</h3>
            </div>

            <ol v-if="'steps' in task" class="task-detail task-steps">
              <li v-for="step in task.steps" :key="step">{{ step }}</li>
            </ol>
            <p v-else class="task-detail">{{ task.description }}</p>

            <span class="task-action">
              {{ task.action }}
              <v-icon :icon="task.external ? '$openInNew' : '$arrowRight'" size="16" aria-hidden="true" />
            </span>
          </v-card-text>
        </v-card>
      </div>

      <HomeHelpSection />
    </v-container>
  </section>
</template>

<script setup lang="ts">
import HomeHelpSection from './HomeHelpSection.vue'
import { homeTasks } from '../content/home-guides'
</script>

<style scoped>
.home-task-section {
  padding-block: var(--space-12) var(--space-8);
}

.section-title {
  margin: 0 0 var(--space-5);
  color: var(--color-text);
  font-size: var(--font-size-section-title);
  font-weight: var(--font-weight-overline);
  line-height: 1.15;
}

.task-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1fr);
  gap: var(--grid-gap);
}

.task-card {
  background: var(--gradient-card-strong);
  transition: border-color var(--md2-duration-shorter) var(--md2-easing-standard), box-shadow var(--md2-duration-shorter) var(--md2-easing-standard), transform var(--md2-duration-shorter) var(--md2-easing-standard);
}

.task-card :deep(.v-card-text) {
  display: flex;
  min-height: 100%;
  flex-direction: column;
  padding: var(--card-padding) !important;
}

.task-heading {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.task-heading h3 {
  margin: 0;
  color: var(--color-text);
  font-size: var(--font-size-card-title);
  font-weight: var(--font-weight-subheading);
  line-height: 1.3;
}

.task-icon {
  border: var(--border-decorative) solid var(--color-primary-border);
  background: var(--color-primary-soft);
  color: var(--color-secondary);
}

.task-detail {
  margin: var(--space-3) 0 0;
  color: var(--color-text-muted);
  font-size: var(--md2-type-body2);
  line-height: 1.65;
}

.task-steps {
  padding-inline-start: 1.35em;
}

.task-action {
  display: inline-flex;
  align-items: center;
  gap: var(--inline-gap);
  margin-top: auto;
  padding-top: var(--space-4);
  color: var(--color-primary);
  font-size: var(--type-meta);
  font-weight: var(--font-weight-action);
}

@media (hover: hover) and (pointer: fine) {
  .task-card:hover {
    border-color: var(--color-border-hover);
    box-shadow: var(--shadow-hover);
    transform: translateY(-4px);
  }

  .task-card:hover h3 {
    color: var(--color-secondary);
  }
}

@media (max-width: 840px) {
  .home-task-section {
    padding-block: var(--space-8) var(--space-4);
  }

  .task-grid {
    grid-template-columns: 1fr;
  }
}
</style>
