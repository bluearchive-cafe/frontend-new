import { createRouter, createWebHistory } from 'vue-router'

import { findNewsArticle } from './content/news'
import { routeNames, staticRoutes } from './shared/site-routes.mjs'
import { trackNotFound } from './utils/analytics'
import { readCssPixelToken } from './utils/css-tokens'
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

// 锚点偏移与 global.css 的 --anchor-offset 单一来源:固定应用栏高度 +
// 16px 呼吸间距,由样式表 token 驱动;顶部横幅存在时由横幅组件把自身高度叠加进该 token。
function readAnchorOffset() {
  return readCssPixelToken('--anchor-offset')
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

  const isMissingNewsArticle = to.name === routeNames.newsArticle && !findNewsArticle(to.params.slug)

  if (to.name === routeNames.notFound || isMissingNewsArticle) {
    trackNotFound(to.path)
  }
})

export default router
