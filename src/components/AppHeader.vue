<template>
  <v-app-bar class="app-header" color="surface" elevation="3" :height="appBarHeight">
    <v-app-bar-nav-icon
      ref="menuTrigger"
      class="mobile-menu"
      density="comfortable"
      aria-label="打开菜单"
      :aria-expanded="drawer ? 'true' : 'false'"
      aria-controls="app-drawer"
      @click="drawer = true"
    />

    <v-toolbar-title class="mobile-brand">
      <RouterLink to="/" :aria-label="`${siteName} 首页`">{{ siteTitle }}</RouterLink>
    </v-toolbar-title>

    <v-container class="header-inner" max-width="var(--container-page)">
      <v-toolbar-title class="brand">
        <RouterLink to="/" :aria-label="`${siteName} 首页`">{{ siteTitle }}</RouterLink>
      </v-toolbar-title>

      <v-tabs
        :model-value="activeNavItem"
        mandatory
        class="desktop-tabs"
        color="primary"
        slider-color="primary"
        bg-color="transparent"
        density="comfortable"
        :height="appBarHeight"
        :show-arrows="false"
        aria-label="主导航"
      >
        <v-tab
          v-for="item in navItems"
          :key="item.label"
          :value="item.value"
          :to="item.to"
          class="nav-tab"
          :height="appBarHeight"
        >
          {{ item.label }}
        </v-tab>
      </v-tabs>

    </v-container>

    <v-progress-linear
      :active="isToolbarLoading"
      absolute
      color="primary"
      height="3"
      indeterminate
      location="bottom"
      rounded
    />
  </v-app-bar>

  <v-navigation-drawer
    id="app-drawer"
    v-model="drawer"
    temporary
    :mobile-breakpoint="drawerMobileBreakpoint"
    color="surface"
    scrim
    retain-focus
  >
    <v-list ref="drawerListRef">
      <v-list-item
        v-for="item in navItems"
        :key="item.label"
        :to="item.to"
        :title="item.label"
        :active="item.isActive()"
        color="primary"
        min-height="48"
        @click="() => closeDrawerFromDestination(item.to)"
      >
        <template #prepend>
          <v-icon :icon="item.icon" size="22" aria-hidden="true" />
        </template>
      </v-list-item>
    </v-list>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { siteName, siteTitle, staticRoutes } from '../shared/site-routes.mjs'
import { readCssPixelToken } from '../utils/css-tokens'
import { useToolbarLoader } from '../utils/toolbar-loader'

const drawerMobileBreakpoint = 961
const drawerDesktopMinWidth = drawerMobileBreakpoint

const drawer = ref(false)
const menuTrigger = ref<{ $el?: HTMLElement } | null>(null)
const drawerListRef = ref<{ $el?: HTMLElement } | null>(null)
const route = useRoute()
const { isToolbarLoading } = useToolbarLoader()
const appBarHeight = readCssPixelToken('--app-bar-height')
let closeByRouteChange = false

// MD2 modal drawer: opening moves focus to the active destination, closing
// returns it to the hamburger button — unless the close came from choosing a
// destination, in which case focus follows the navigation to the new page.
watch(drawer, (open) => {
  if (open) {
    closeByRouteChange = false
    void nextTick(() => {
      const listElement = drawerListRef.value?.$el ?? drawerListRef.value
      if (listElement instanceof HTMLElement) {
        listElement.querySelector<HTMLElement>('.v-list-item--active')?.focus()
      }
    })
  } else if (!closeByRouteChange) {
    void nextTick(() => menuTrigger.value?.$el?.focus())
  }
})

// 导航项与展示顺序都从共享路由表派生:path/标签与 router 注册保持单一来源。
// 激活判定:首页仅精确匹配,其余路由同时匹配其子路径(如 /news/:slug)。
function matchesPath(path: string) {
  return route.path === path || route.path.startsWith(`${path}/`)
}

const navIcons: Record<string, string> = {
  home: '$homeOutline',
  news: '$newspaperVariantOutline',
  download: '$downloadOutline',
  status: '$pulse',
  about: '$infoOutline'
}

const navItems = staticRoutes.map((item) => ({
  label: item.label,
  value: item.name,
  to: item.path,
  icon: navIcons[item.name] ?? '$linkVariant',
  isActive: () => matchesPath(item.path)
}))

// 桌面 tab 与抽屉共用路径匹配,详情页归入所属栏目;未知路径不强制选首页。
const activeNavItem = computed(() => navItems.find((item) => item.isActive())?.value)

function closeDrawer() {
  drawer.value = false
}

// The drawer item is a router link: the click handler runs before the
// navigation, so only a destination pointing elsewhere really navigates and
// focus must stay on the new page. A same-route click merely closes the
// drawer, which restores focus to the hamburger.
function closeDrawerFromDestination(to: string) {
  closeByRouteChange = to !== route.path
  closeDrawer()
}

function handleGlobalKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && drawer.value) {
    closeDrawer()
  }
}

// 常量 temporary 下 Vuetify 的 isTemporary 不随 resize 变化,进入桌面宽度时需主动收起抽屉,
// 避免桌面端残留被隐藏的临时抽屉与遮罩。
function handleResize() {
  if (window.innerWidth >= drawerDesktopMinWidth && drawer.value) {
    closeDrawer()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.app-header.v-app-bar.v-toolbar {
  border-bottom: 0;
  background-color: rgba(var(--v-theme-surface), 0.82) !important;
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.header-inner {
  display: flex;
  align-items: center;
  gap: var(--space-6);
  height: 100%;
  padding-block: 0;
  padding-inline: var(--space-5);
}

.brand {
  flex: 0 0 auto;
  color: var(--color-text);
}

.desktop-tabs {
  align-self: stretch;
  flex: 0 0 auto;
  margin-left: auto;
  max-width: max-content;
}

/* v-slide-group 的 __container(overflow-x: auto)与 __content 高度由内部 flex 链决定,
   仅设根节点高度无法把 tab 撑满应用栏高度,因此保留对中间两层的拉伸穿透。 */
.desktop-tabs :deep(.v-slide-group),
.desktop-tabs :deep(.v-slide-group__container),
.desktop-tabs :deep(.v-slide-group__content) {
  height: 100%;
}

.desktop-tabs :deep(.v-slide-group__content) {
  align-items: stretch;
}

.nav-tab {
  min-width: 72px;
  height: 100%;
  border-radius: 0 !important;
  padding-inline: var(--space-4);
  color: var(--color-nav-muted);
  font-size: var(--md2-type-subtitle1);
  font-weight: var(--font-weight-action);
  letter-spacing: 0;
  text-transform: none;
}

.nav-tab :deep(.v-btn__underlay),
.nav-tab :deep(.v-btn__overlay) {
  border-radius: 0;
}

.nav-tab :deep(.v-btn__content) {
  height: 100%;
  align-items: center;
}

.nav-tab.v-tab--selected {
  color: var(--color-text);
}

.mobile-menu,
.mobile-brand {
  display: none;
}

@media (max-width: 960px) {
  .header-inner {
    display: none;
  }

  .desktop-tabs {
    display: none;
  }

  .mobile-menu,
  .mobile-brand {
    display: flex;
  }
}
</style>
