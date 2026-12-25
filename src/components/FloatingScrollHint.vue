<template>
  <Transition name="scroll-hint">
    <v-btn
      v-if="visible"
      class="scroll-hint"
      href="#news"
      rounded="pill"
      variant="flat"
      prepend-icon="$arrowDown"
      data-easter-egg="off"
    >
      查看更新动态
    </v-btn>
  </Transition>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// 仅移动端首页展示的提示条：提示用户可向下滚动查看更新动态，
// 离开页面顶部（scrollTop > 8）时淡出，返回顶部时恢复。
const visible = ref(true)

function handleScroll() {
  visible.value = window.scrollY <= 8
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.scroll-hint {
  position: fixed;
  left: 50%;
  bottom: max(20px, env(safe-area-inset-bottom));
  z-index: 1200;
  max-width: calc(100vw - 2 * var(--space-5));
  height: auto;
  min-height: 48px;
  border: 1px solid var(--color-primary-border-strong);
  background: color-mix(in srgb, var(--md2-surface) 86%, var(--color-primary));
  color: var(--color-text);
  box-shadow: var(--md2-elevation-menu);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  white-space: nowrap;
  translate: -50% 0;
}

.scroll-hint:hover {
  border-color: var(--color-border-hover);
  box-shadow: var(--shadow-hover);
}

.scroll-hint-enter-active {
  transition: opacity var(--md2-duration-enter) var(--md2-easing-deceleration),
    translate var(--md2-duration-enter) var(--md2-easing-deceleration);
}

.scroll-hint-leave-active {
  transition: opacity var(--md2-duration-exit) var(--md2-easing-acceleration),
    translate var(--md2-duration-exit) var(--md2-easing-acceleration);
}

.scroll-hint-enter-from,
.scroll-hint-leave-to {
  opacity: 0;
  translate: -50% 16px;
}

@media (min-width: 721px), (max-height: 640px) {
  .scroll-hint {
    display: none;
  }
}
</style>
