import { createRouter, createWebHistory } from 'vue-router'

import { findNewsMetaArticle } from './content/news-meta'
import { routeNames, staticRoutes } from './shared/site-routes.mjs'
import { trackNotFound } from './utils/analytics'
import { readCssPixelToken, readCssPixelTokenOr } from './utils/css-tokens'
import { applyRouteSeo } from './utils/seo'

const routeComponents = {
  home: () => import('./pages/HomePage.vue'),
  news: () => import('./pages/NewsPage.vue'),
  download: () => import('./pages/DownloadPage.vue'),
  status: () => import('./pages/StatusPage.vue'),
  about: () => import('./pages/AboutPage.vue')
}

type RouteComponentName = keyof typeof routeComponents

function hasRouteComponent(name: string): name is RouteComponentName {
  return Object.hasOwn(routeComponents, name)
}

const publicRoutes = staticRoutes.map((route) => {
  if (!hasRouteComponent(route.name)) {
    throw new Error(`Missing page component for static route: ${route.name}`)
  }

  return {
    path: route.path,
    alias: [...route.alias],
    name: route.name,
    component: routeComponents[route.name]
  }
})

// 锚点偏移 = global.css 的 --anchor-offset(固定应用栏高度 + 16px 呼吸间距)
// + --announcement-banner-height(顶部横幅实测高度,缺省回退 0)。
// --anchor-offset 始终保持纯 px 值,不被横幅组件改写。
function readAnchorOffset() {
  return readCssPixelToken('--anchor-offset') + readCssPixelTokenOr('--announcement-banner-height', 0)
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  // Public routes are lazy-loaded to keep the initial app bundle focused on shell code.
  routes: [
    ...publicRoutes,
    { path: '/news/:slug(.+)', name: routeNames.newsArticle, component: () => import('./pages/NewsArticlePage.vue') },
    { path: '/:pathMatch(.*)*', name: routeNames.notFound, component: () => import('./pages/NotFoundPage.vue') }
  ],
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }

    if (to.hash) {
      // Offset in-page anchors below the fixed app bar.
      return {
        el: to.hash,
        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        top: readAnchorOffset()
      }
    }

    // Override the global smooth anchor scrolling during cross-page transitions.
    return { top: 0, behavior: 'instant' }
  }
})

router.afterEach((to, _from, failure) => {
  if (failure) {
    return
  }

  // SEO tags follow the resolved route after each successful navigation.
  applyRouteSeo(to)

  const isMissingNewsArticle = to.name === routeNames.newsArticle && !findNewsMetaArticle(to.params.slug)

  if (to.name === routeNames.notFound || isMissingNewsArticle) {
    trackNotFound(to.path)
  }
})

export default router
