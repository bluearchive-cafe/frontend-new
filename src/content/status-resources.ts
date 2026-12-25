// 状态资源身份与展示元数据的单一来源:资源 key、客户端下载平台、
// 状态页面板、下载入口的 icon 与颜色 token 都从这里派生。新增平台或
// 资源只改这一处;utils/status.ts 只保留请求与视图映射的传输逻辑。
export const statusResourceKeys = [
  'android',
  'ios',
  'windows',
  'macos',
  'notice',
  'text',
  'voice',
  'media'
] as const

export type StatusResourceKey = typeof statusResourceKeys[number]

export const clientPlatformKeys = ['android', 'ios', 'windows', 'macos', 'linux'] as const

export type ClientPlatformKey = typeof clientPlatformKeys[number]

export interface ClientPlatformColorTokens {
  border: string
  background: string
  foreground: string
}

export interface ClientPlatformMeta {
  key: ClientPlatformKey
  icon: string
  colorTokens: ClientPlatformColorTokens
}

const clientPlatformPresentation: Record<ClientPlatformKey, Omit<ClientPlatformMeta, 'key'>> = {
  android: {
    icon: '$android',
    colorTokens: {
      border: '--color-success-border-strong',
      background: '--color-success-soft',
      foreground: '--color-success'
    }
  },
  ios: {
    icon: '$appleIos',
    colorTokens: {
      border: '--color-neutral-border',
      background: '--color-neutral-soft',
      foreground: '--color-text'
    }
  },
  windows: {
    icon: '$microsoftWindows',
    colorTokens: {
      border: '--color-primary-border-strong',
      background: '--color-primary-soft',
      foreground: '--color-info'
    }
  },
  macos: {
    icon: '$apple',
    colorTokens: {
      border: '--color-neutral-border',
      background: '--color-neutral-soft',
      foreground: '--color-text'
    }
  },
  linux: {
    icon: '$linux',
    colorTokens: {
      border: '--color-neutral-border',
      background: '--color-neutral-soft',
      foreground: '--color-text'
    }
  }
}

/** Record 以 ClientPlatformKey 为键,缺失平台的元数据会在编译期报错。 */
export function clientPlatform(key: ClientPlatformKey): ClientPlatformMeta {
  return { key, ...clientPlatformPresentation[key] }
}

export function clientPlatformColorStyle(tokens: ClientPlatformColorTokens) {
  return {
    borderColor: `var(${tokens.border})`,
    background: `var(${tokens.background})`,
    color: `var(${tokens.foreground})`
  }
}

// 状态页把面板分成两组阅读:客户端安装包按平台分发,游戏资源包随官方
// 版本更新。分组只影响状态页顺序,不影响 statusResourceKeys 的注册顺序。
export const statusResourceGroupKeys = ['client', 'game'] as const

export type StatusResourceGroupKey = typeof statusResourceGroupKeys[number]

export interface StatusResourceGroup {
  key: StatusResourceGroupKey
  title: string
  description: string
}

const statusResourceGroupMeta: Record<StatusResourceGroupKey, Omit<StatusResourceGroup, 'key'>> = {
  client: {
    title: '客户端安装包',
    description: '各平台的汉化客户端与启动器安装包。'
  },
  game: {
    title: '游戏资源包',
    description: '随官方版本同步更新的游戏内汉化资源。'
  }
}

// 顺序跟随 statusResourceGroupKeys;Record 以 StatusResourceGroupKey 为键,
// 新增分组缺少文案时会在编译期报错。
export const statusResourceGroups: StatusResourceGroup[] = statusResourceGroupKeys.map((key) => ({
  key,
  ...statusResourceGroupMeta[key]
}))

export interface StatusResourcePanel {
  key: StatusResourceKey
  group: StatusResourceGroupKey
  title: string
  description: string
  icon: string
  tone?: string
  colorTokens?: ClientPlatformColorTokens
}

const statusResourcePanelMeta: Record<StatusResourceKey, Omit<StatusResourcePanel, 'key'>> = {
  // §2.5.4: 平台是用户扫描客户端状态时的首要识别信息。
  android: {
    group: 'client',
    title: 'Android 安装包',
    description: 'Android 手机、平板与模拟器客户端',
    icon: clientPlatformPresentation.android.icon,
    colorTokens: clientPlatformPresentation.android.colorTokens
  },
  ios: {
    group: 'client',
    title: 'iOS 应用包',
    description: 'iPhone 与 iPad 客户端应用包',
    icon: clientPlatformPresentation.ios.icon,
    colorTokens: clientPlatformPresentation.ios.colorTokens
  },
  windows: {
    group: 'client',
    title: 'Windows 资源包',
    description: 'Windows 启动器与客户端资源包',
    icon: clientPlatformPresentation.windows.icon,
    colorTokens: clientPlatformPresentation.windows.colorTokens
  },
  macos: {
    group: 'client',
    title: 'macOS 资源包',
    description: 'macOS 客户端与 PlayCover 资源包',
    icon: clientPlatformPresentation.macos.icon,
    colorTokens: clientPlatformPresentation.macos.colorTokens
  },
  notice: {
    group: 'game',
    title: '公告包',
    description: '游戏内公告的汉化文本与版本',
    icon: '$calendarClockOutline',
    tone: 'notice'
  },
  text: {
    group: 'game',
    title: '文本包',
    description: '剧情、界面与系统文本汉化',
    icon: '$textBoxOutline',
    tone: 'text'
  },
  voice: {
    group: 'game',
    title: '语音包',
    description: '主线剧情中文配音资源',
    icon: '$volumeHigh',
    tone: 'voice'
  },
  media: {
    group: 'game',
    title: '图像包',
    description: '剧情画面、界面图标与视频汉化',
    icon: '$imageOutline',
    tone: 'media'
  }
}

// 面板顺序跟随 statusResourceKeys;Record 以 StatusResourceKey 为键,
// 新增资源缺少面板文案时会在编译期报错。
export const statusResourcePanels: StatusResourcePanel[] = statusResourceKeys.map((key) => ({
  key,
  ...statusResourcePanelMeta[key]
}))
