// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { applyRouteSeoMock, trackNotFoundMock } = vi.hoisted(() => ({
  applyRouteSeoMock: vi.fn(),
  trackNotFoundMock: vi.fn()
}))

vi.mock('./utils/seo', () => ({
  applyRouteSeo: applyRouteSeoMock
}))

vi.mock('./utils/analytics', () => ({
  trackNotFound: trackNotFoundMock
}))

window.scrollTo = vi.fn()

import router from './router'
import { staticRoutes } from './shared/site-routes.mjs'

type ScrollBehaviorArgs = Parameters<NonNullable<typeof router.options.scrollBehavior>>

beforeEach(() => {
  document.documentElement.style.setProperty('--anchor-offset', '72px')
})

afterEach(async () => {
  await router.push('/')
  applyRouteSeoMock.mockReset()
  trackNotFoundMock.mockReset()
  document.documentElement.style.removeProperty('--anchor-offset')
  document.documentElement.style.removeProperty('--announcement-banner-height')
  vi.unstubAllGlobals()
})

function resolved(path: string) {
  return router.resolve(path) as unknown as ScrollBehaviorArgs[0]
}

describe('router', () => {
  it('registers every shared static route with the exact path', () => {
    const routesByName = new Map(router.getRoutes().map((route) => [route.name, route]))

    staticRoutes.forEach((definition) => {
      expect(routesByName.get(definition.name)?.path).toBe(definition.path)
    })
  })

  describe('scrollBehavior', () => {
    it('returns to the top instantly for plain navigation despite global smooth scrolling', () => {
      const result = router.options.scrollBehavior?.(resolved('/news/hello-world'), resolved('/'), null)

      expect(result).toEqual({ top: 0, behavior: 'instant' })
    })

    it('offsets in-page anchors by the shared --anchor-offset token', () => {
      const result = router.options.scrollBehavior?.(resolved('/news/hello-world#news'), resolved('/'), null)

      expect(result).toEqual({ el: '#news', behavior: 'smooth', top: 72 })
    })

    it('scrolls to the same anchor without motion when reduced motion is requested', () => {
      vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))

      const result = router.options.scrollBehavior?.(resolved('/news/hello-world#news'), resolved('/'), null)

      expect(result).toEqual({ el: '#news', behavior: 'auto', top: 72 })
    })

    it('honors a --anchor-offset override', () => {
      document.documentElement.style.setProperty('--anchor-offset', '88px')

      const overridden = router.options.scrollBehavior?.(resolved('/news/hello-world#news'), resolved('/'), null)
      expect(overridden).toEqual({ el: '#news', behavior: 'smooth', top: 88 })
    })

    it('adds --announcement-banner-height when the banner is present', () => {
      document.documentElement.style.setProperty('--announcement-banner-height', '68px')

      const result = router.options.scrollBehavior?.(resolved('/news/hello-world#news'), resolved('/'), null)

      expect(result).toEqual({ el: '#news', behavior: 'smooth', top: 140 })
      expect(document.documentElement.style.getPropertyValue('--anchor-offset')).toBe('72px')
    })

    it('restores savedPosition ahead of hash and top fallback', () => {
      const savedPosition = { left: 0, top: 240 }

      expect(router.options.scrollBehavior?.(resolved('/news/hello-world'), resolved('/'), savedPosition)).toBe(savedPosition)
      expect(router.options.scrollBehavior?.(resolved('/news/hello-world#news'), resolved('/'), savedPosition)).toBe(savedPosition)
    })
  })

  describe('afterEach wiring', () => {
    it('applies route SEO without tracking known routes', async () => {
      await router.push('/download')

      expect(applyRouteSeoMock).toHaveBeenCalledOnce()
      const routed = applyRouteSeoMock.mock.calls[0][0] as { path: string }
      expect(routed.path).toBe('/download')
      expect(trackNotFoundMock).not.toHaveBeenCalled()
    })

    it('tracks not-found navigations after applying SEO', async () => {
      await router.push('/missing-download')

      expect(applyRouteSeoMock).toHaveBeenCalledOnce()
      expect(trackNotFoundMock).toHaveBeenCalledOnce()
      expect(trackNotFoundMock).toHaveBeenCalledWith('/missing-download')
    })

    it('tracks unmatched news slugs handled by NewsArticlePage as not found', async () => {
      await router.push('/news/definitely-missing-article')

      expect(applyRouteSeoMock).toHaveBeenCalledOnce()
      expect(trackNotFoundMock).toHaveBeenCalledOnce()
      expect(trackNotFoundMock).toHaveBeenCalledWith('/news/definitely-missing-article')
    })

    it('does not apply SEO or track 404 when navigation fails or is cancelled', async () => {
      const removeGuard = router.beforeEach((to) => (to.path === '/cancelled-target' ? false : undefined))

      try {
        await router.push('/cancelled-target')
      } finally {
        removeGuard()
      }

      expect(applyRouteSeoMock).not.toHaveBeenCalled()
      expect(trackNotFoundMock).not.toHaveBeenCalled()
    })
  })
})
