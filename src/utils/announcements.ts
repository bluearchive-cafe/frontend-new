import { nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { activeAnnouncements, type SiteAnnouncement } from '../content/announcements'
import { trackAnnouncementClick, type AnnouncementActionTarget } from './analytics'

export type AnnouncementStorage = Pick<Storage, 'getItem' | 'setItem'>
export type BannerStorage = AnnouncementStorage

type DismissalScope = 'notice' | 'banner'

function storageKey(scope: DismissalScope, announcement: Pick<SiteAnnouncement, 'id' | 'revision'>) {
  return `ba-cafe:${scope}:dismissed:${announcement.id}:r${announcement.revision}`
}

function isDismissed(
  scope: DismissalScope,
  announcement: Pick<SiteAnnouncement, 'id' | 'revision'>,
  storage: AnnouncementStorage | null
) {
  if (!storage) {
    return false
  }

  try {
    return storage.getItem(storageKey(scope, announcement)) !== null
  } catch {
    // 隐私模式或 storage 被禁用时无法读取,按未关闭/未读处理。
    return false
  }
}

function recordDismissal(
  scope: DismissalScope,
  announcement: Pick<SiteAnnouncement, 'id' | 'revision'>,
  storage: AnnouncementStorage | null
) {
  if (!storage) {
    return
  }

  try {
    storage.setItem(storageKey(scope, announcement), new Date().toISOString())
  } catch {
    // 写不进去就退化为本次会话内状态,不影响页面功能。
  }
}

function browserStorage(): AnnouncementStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function normalizePath(path: string) {
  return path.replace(/\/+$/, '') || '/'
}

/** 公告的已读 key 同时包含 id 与 revision:改文案时递增 revision 即可重新提示。 */
export function announcementStorageKey(announcement: Pick<SiteAnnouncement, 'id' | 'revision'>) {
  return storageKey('notice', announcement)
}

export function isAnnouncementDismissed(
  announcement: Pick<SiteAnnouncement, 'id' | 'revision'>,
  storage: AnnouncementStorage | null
) {
  return isDismissed('notice', announcement, storage)
}

export function dismissAnnouncement(
  announcement: Pick<SiteAnnouncement, 'id' | 'revision'>,
  storage: AnnouncementStorage | null
) {
  recordDismissal('notice', announcement, storage)
}

/** 取第一条既未被抑制路径排除、也未读过的公告。 */
export function findPendingAnnouncement(
  announcements: readonly SiteAnnouncement[],
  path: string,
  storage: AnnouncementStorage | null = browserStorage()
): SiteAnnouncement | null {
  const normalizedPath = normalizePath(path)

  return (
    announcements.find(
      (announcement) =>
        !announcement.suppressPaths.some(
          (suppressed) => normalizePath(suppressed) === normalizedPath
        ) && !isAnnouncementDismissed(announcement, storage)
    ) ?? null
  )
}

/** 页面级接线:首屏解析待读公告,明确关闭才持久化,遮罩/ESC 只关闭本次浏览。 */
export function useAnnouncementNotice(
  announcements: readonly SiteAnnouncement[] = activeAnnouncements,
  storage: AnnouncementStorage | null = browserStorage()
) {
  const route = useRoute()
  const router = useRouter()
  const announcement = ref<SiteAnnouncement | null>(null)
  const isOpen = ref(false)

  onMounted(async () => {
    // 深链首次加载时 setup 读到的仍是 START_LOCATION,
    // 必须等初始导航完成,否则 suppressPaths 会失效。
    await router.isReady()
    announcement.value = findPendingAnnouncement(announcements, route.path, storage)

    if (!announcement.value) {
      return
    }

    await nextTick()
    isOpen.value = true
  })

  function acknowledge() {
    if (!announcement.value) {
      return
    }

    dismissAnnouncement(announcement.value, storage)
    isOpen.value = false
  }

  function snooze() {
    isOpen.value = false
  }

  function handleAction(target: AnnouncementActionTarget) {
    if (!announcement.value) {
      return
    }

    trackAnnouncementClick({ id: announcement.value.id, target })

    if (target === 'news') {
      void router.push(announcement.value.newsAction.to)
    }
  }

  return { announcement, isOpen, acknowledge, snooze, handleAction }
}

/** 横幅的关闭状态独立于公告弹窗:递增 revision 可让横幅重新出现。 */
export function bannerStorageKey(banner: Pick<SiteAnnouncement, 'id' | 'revision'>) {
  return storageKey('banner', banner)
}

export function isBannerDismissed(
  banner: Pick<SiteAnnouncement, 'id' | 'revision'>,
  storage: BannerStorage | null
) {
  return isDismissed('banner', banner, storage)
}

export function dismissBanner(
  banner: Pick<SiteAnnouncement, 'id' | 'revision'>,
  storage: BannerStorage | null
) {
  recordDismissal('banner', banner, storage)
}

/** 取第一条尚未被关闭的公告作为顶部横幅。 */
export function findBanner(
  announcements: readonly SiteAnnouncement[],
  storage: BannerStorage | null = browserStorage()
): SiteAnnouncement | null {
  return announcements.find((announcement) => !isBannerDismissed(announcement, storage)) ?? null
}

/** 页面级接线:首屏按已读状态决定是否展示,关闭后立即从 DOM 移除。 */
export function useAnnouncementBanner(
  announcements: readonly SiteAnnouncement[] = activeAnnouncements,
  storage: BannerStorage | null = browserStorage()
) {
  const banner = ref<SiteAnnouncement | null>(findBanner(announcements, storage))

  function dismiss() {
    if (!banner.value) {
      return
    }

    dismissBanner(banner.value, storage)
    banner.value = null
  }

  // 站内跳转由 v-btn 的 :to 完成,这里只上报点击目标。
  function trackAction(target: AnnouncementActionTarget) {
    if (!banner.value) {
      return
    }

    trackAnnouncementClick({ id: banner.value.id, target })
  }

  return { banner, dismiss, trackAction }
}
