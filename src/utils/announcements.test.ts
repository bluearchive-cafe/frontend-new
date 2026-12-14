// @vitest-environment jsdom

import { createApp, defineComponent, nextTick, watchEffect, type App } from 'vue'
import { createRouter, createWebHistory, type Router } from 'vue-router'
import { afterEach, describe, expect, it } from 'vitest'

import type { SiteAnnouncement } from '../content/announcements'
import {
  announcementStorageKey,
  bannerStorageKey,
  dismissAnnouncement,
  dismissBanner,
  findBanner,
  findPendingAnnouncement,
  isAnnouncementDismissed,
  isBannerDismissed,
  useAnnouncementNotice,
  type AnnouncementStorage
} from './announcements'

let app: App | undefined
let router: Router | undefined

afterEach(() => {
  app?.unmount()
  app = undefined
  router = undefined
  window.history.replaceState({}, '', '/')
  document.body.innerHTML = ''
})

function createAnnouncement(overrides: Partial<SiteAnnouncement> = {}): SiteAnnouncement {
  return {
    id: 'sample-notice',
    revision: 1,
    eyebrow: '公告',
    title: '示例公告',
    bannerSummary: '示例横幅',
    lead: '示例正文',
    dates: [],
    warning: '示例提醒',
    note: '示例说明',
    primaryAction: {
      label: '前往',
      href: 'https://example.com/apply'
    },
    newsAction: {
      label: '阅读公告',
      to: '/news/sample-notice'
    },
    sourceAction: {
      label: '官方原文',
      href: 'https://example.com/source'
    },
    suppressPaths: ['/news/sample-notice'],
    ...overrides
  }
}

function memoryStorage(): AnnouncementStorage & { values: Map<string, string> } {
  const values = new Map<string, string>()

  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value)
    }
  }
}

describe('announcement storage keys', () => {
  it('separates dialog notice and banner keys while encoding id and revision', () => {
    expect(announcementStorageKey({ id: 'publisher-transfer-2027', revision: 2 }))
      .toBe('ba-cafe:notice:dismissed:publisher-transfer-2027:r2')
    expect(bannerStorageKey({ id: 'publisher-transfer-2027', revision: 2 }))
      .toBe('ba-cafe:banner:dismissed:publisher-transfer-2027:r2')
  })
})

describe('findPendingAnnouncement', () => {
  it('returns the first announcement that is not dismissed', () => {
    const storage = memoryStorage()
    const first = createAnnouncement({ id: 'first' })
    const second = createAnnouncement({ id: 'second' })

    expect(findPendingAnnouncement([first, second], '/', storage)).toBe(first)

    dismissAnnouncement(first, storage)

    expect(findPendingAnnouncement([first, second], '/', storage)).toBe(second)
  })

  it('skips announcements suppressed on the current path', () => {
    const storage = memoryStorage()
    const announcement = createAnnouncement()

    expect(findPendingAnnouncement([announcement], '/news/sample-notice/', storage)).toBeNull()
    expect(isAnnouncementDismissed(announcement, storage)).toBe(false)
  })

  it('shows a revised announcement again without touching the previous key', () => {
    const storage = memoryStorage()
    const original = createAnnouncement({ revision: 1 })
    const revised = createAnnouncement({ revision: 2 })

    dismissAnnouncement(original, storage)

    expect(findPendingAnnouncement([revised], '/', storage)).toBe(revised)
    expect(storage.values.size).toBe(1)
  })

  it('handles blocked storage reads and writes gracefully', () => {
    const blocked: AnnouncementStorage = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      }
    }
    const announcement = createAnnouncement()

    expect(findPendingAnnouncement([announcement], '/', blocked)).toBe(announcement)
    expect(() => dismissAnnouncement(announcement, blocked)).not.toThrow()
    expect(isAnnouncementDismissed(announcement, blocked)).toBe(false)
  })
})

describe('findBanner', () => {
  it('returns the first announcement that has not been dismissed and respects revisions', () => {
    const storage = memoryStorage()
    const first = createAnnouncement({ id: 'first', revision: 1 })
    const second = createAnnouncement({ id: 'second', revision: 1 })
    const revised = createAnnouncement({ id: 'first', revision: 2 })

    expect(findBanner([first, second], storage)).toBe(first)

    dismissBanner(first, storage)

    expect(findBanner([first, second], storage)).toBe(second)
    expect(findBanner([revised], storage)).toBe(revised)
    expect(isBannerDismissed(first, storage)).toBe(true)
  })

  it('keeps banner dismissal best-effort when storage is blocked', () => {
    const blocked: AnnouncementStorage = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      }
    }
    const banner = createAnnouncement()

    expect(findBanner([banner], blocked)).toBe(banner)
    expect(() => dismissBanner(banner, blocked)).not.toThrow()
    expect(isBannerDismissed(banner, blocked)).toBe(false)
  })
})

describe('useAnnouncementNotice', () => {
  it('waits for the initial deep link before applying suppressed paths', async () => {
    const state = await mountNotice('/news/sample-notice')

    expect(state.announcement).toBeNull()
    expect(state.isOpen).toBe(false)
  })

  it('opens the notice once the initial route is ready', async () => {
    const state = await mountNotice('/')

    expect(state.announcement?.id).toBe('sample-notice')
    expect(state.isOpen).toBe(true)
  })
})

async function mountNotice(initialPath: string) {
  window.history.replaceState({}, '', initialPath)

  const state: { announcement: SiteAnnouncement | null; isOpen: boolean } = {
    announcement: null,
    isOpen: false
  }
  const announcement = createAnnouncement()
  const storage = memoryStorage()
  const harness = defineComponent({
    setup() {
      const notice = useAnnouncementNotice([announcement], storage)

      watchEffect(() => {
        state.announcement = notice.announcement.value
        state.isOpen = notice.isOpen.value
      })

      return () => null
    }
  })

  router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: '/', component: { render: () => null } },
      { path: '/news/:slug(.+)', component: { render: () => null } }
    ]
  })
  app = createApp(harness)
  app.use(router)
  app.mount(document.createElement('div'))

  await router.isReady()
  await nextTick()
  await nextTick()

  return state
}
