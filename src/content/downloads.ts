import {
  clientPlatform,
  statusResourceKeys,
  type ClientPlatformColorTokens,
  type ClientPlatformKey,
  type StatusResourceKey
} from './status-resources'

export interface PlatformLink {
  key: ClientPlatformKey
  name: string
  statusKey?: StatusResourceKey
  icon: string
  colorTokens: ClientPlatformColorTokens
  docUrl: string
  docExternal: boolean
  description: string
  tags?: string[]
  variants: DownloadVariant[]
  hidden?: boolean
  disabled?: boolean
  disabledHint?: string
}

export interface DownloadVariant {
  name: string
  description: string
  downloadUrl: string
  recommended?: boolean
  /** 安装前注意事项，展示在下载确认对话框的下载源说明中。 */
  notice?: string
  hidden?: boolean
}

// icon 与颜色 token 由状态资源 registry 统一派生,入口只声明平台与文案。
function clientLink(
  key: ClientPlatformKey,
  link: Omit<PlatformLink, 'key' | 'statusKey' | 'icon' | 'colorTokens'>
): PlatformLink {
  const meta = clientPlatform(key)

  return {
    ...link,
    key,
    // 下载平台可独立于状态接口扩展，只查询接口已提供的同名资源。
    statusKey: statusResourceKeys.find((statusKey) => statusKey === key),
    icon: meta.icon,
    colorTokens: meta.colorTokens
  }
}

export const baseDocUrl = 'https://docs.bluearchive.cafe/'

export const platformLinks: PlatformLink[] = [
  clientLink('android', {
    name: 'Android 平台',
    docUrl: baseDocUrl + 'platform/android/',
    docExternal: true,
    description: '支持手机、平板和模拟器，下载 APK 后按文档安装。',
    tags: ['APK', '移动端', '模拟器'],
    variants: [
      {
        name: 'Android 安装器（测试）',
        description: '集成游戏下载、安装与控制面板的 APKS 安装器。',
        downloadUrl: 'https://github.com/bluearchive-cafe/Cafe.Launcher.Android/releases',
        notice: '测试版功能尚不完善。请在 GitHub Releases 选择对应系统架构的安装包。',
        hidden: true
      },
      {
        name: '手动安装',
        description: '直接安装汉化 APK，需先卸载官方原版客户端。',
        downloadUrl: 'https://download.bluearchive.cafe/android/latest',
        notice: '安装前请先备份游戏资源并卸载官方原版客户端，否则可能无法覆盖安装。',
        recommended: true
      },
      {
        name: '备用方案',
        description: '手动替换资源包，仅含文本汉化且字体可能异常。',
        downloadUrl: 'https://github.com/bluearchive-cafe/bluearchive-cafe/releases',
        notice: '每次游戏更新后需重新替换资源。仅建议临时应急使用。'
      }
    ]
  }),
  clientLink('ios', {
    name: 'iOS 平台',
    docUrl: baseDocUrl + 'platform/ios/',
    docExternal: true,
    description: '支持 iPhone 与 iPad，可通过应用源或自签方式安装。',
    tags: ['iPhone', 'iPad'],
    variants: [
      {
        name: '通过 AltStore 安装',
        description: '添加 AltStore 应用源安装，支持自动更新。',
        downloadUrl: 'https://bluearchive.cafe/altstore',
        notice: '需先在设备上安装并配置 AltStore（参考 AltStore 官方文档），再添加本应用源。',
        recommended: true
      },
      {
        name: '通过 SideStore 安装',
        description: '添加 SideStore 应用源安装，支持自动更新。',
        downloadUrl: 'https://bluearchive.cafe/sidestore',
        notice: '需先在设备上安装并配置 SideStore（参考 SideStore 官方文档），再添加本应用源。',
        recommended: true
      },
      {
        name: '手动安装',
        description: '下载 IPA 后使用 Impactor 等工具自签安装。',
        downloadUrl: 'https://download.bluearchive.cafe/ios/latest',
        notice: '自签证书到期后需重新签名，建议在工具中开启自动续签。'
      }
    ]
  }),
  clientLink('windows', {
    name: 'Windows 平台',
    docUrl: baseDocUrl + 'platform/windows/',
    docExternal: true,
    description: '支持 Windows 10 / 11，推荐使用 Cafe Launcher 管理游戏。',
    tags: ['Windows 10 / 11', '桌面端'],
    variants: [
      {
        name: 'Cafe Launcher',
        description: '第三方启动器，支持一键安装、更新、修复和汉化管理。',
        downloadUrl: 'https://github.com/bluearchive-cafe/Cafe.Launcher.Avalonia/releases',
        notice: '如被杀毒软件拦截或运行异常，请先查阅安装文档；仍未解决可按“反馈指南”提交日志。',
        recommended: true
      },
      {
        name: '原版启动器',
        description: '官方启动器的汉化版，解压即用，适合自定义安装目录。',
        downloadUrl: 'https://download.bluearchive.cafe/launcher/latest',
        notice: '请先解压到本地文件夹再运行，不要直接在压缩包内启动；可覆盖原版或独立存放。'
      },
      {
        name: '备用方案',
        description: '手动替换资源包，仅含文本汉化且字体可能异常。',
        downloadUrl: 'https://github.com/bluearchive-cafe/bluearchive-cafe/releases',
        notice: '每次游戏更新后需重新替换资源。仅建议临时应急使用。'
      }
    ]
  }),
  clientLink('macos', {
    name: 'macOS 平台',
    docUrl: baseDocUrl + 'platform/macos/',
    docExternal: true,
    description: '支持搭载 Apple Silicon（M 系列芯片）的 Mac，通过 PlayCover 运行。',
    tags: ['Apple Silicon', '桌面端'],
    variants: [
      {
        name: '通过 PlayCover 安装',
        description: '专用修改版 PlayCover，集成汉化并支持自动更新。',
        downloadUrl: 'https://download.bluearchive.cafe/playcover/latest',
        notice: '与官方版 PlayCover 不兼容，请使用此处提供的专用版本。',
        recommended: true
      },
      {
        name: '手动安装',
        description: '下载应用包后使用 PlayCover 或 Impactor 安装。',
        downloadUrl: 'https://download.bluearchive.cafe/macos/latest',
        notice: '仅支持 Apple Silicon 芯片的 Mac，且需搭配本站的专用修改版 PlayCover。'
      },
      {
        name: '备用方案',
        description: '手动替换资源包，仅含文本汉化且字体可能异常。',
        downloadUrl: 'https://github.com/bluearchive-cafe/bluearchive-cafe/releases',
        notice: '每次游戏更新后需重新替换资源。仅建议临时应急使用。'
      }
    ]
  }),
  clientLink('linux', {
    name: 'Linux 平台',
    docUrl: baseDocUrl + 'cafe-launcher/installation',
    docExternal: true,
    description: '支持 Linux x64（实验性），通过 Wine、UMU 或 Proton 运行游戏。',
    tags: ['x64', '桌面端', '实验性'],
    variants: [
      {
        name: 'Cafe Launcher',
        description: '提供 deb、rpm、Arch 包、AppImage 与 tar.gz，按发行版选择。',
        downloadUrl: 'https://github.com/bluearchive-cafe/Cafe.Launcher.Avalonia/releases',
        notice: 'Linux 版为实验性支持，请在 Releases 选择 Linux x64 包。需自行配置 Wine、UMU 或 Proton，仅部分环境经过验证。',
        recommended: true
      }
    ]
  })
]

export const documentLinks = [
  {
    title: '安装与更新说明',
    description: '查看各平台安装、更新流程与控制面板配置方法。',
    href: baseDocUrl + 'guide/',
    external: true,
    icon: '$bookOpenOutline'
  },
  {
    title: '常见问题排查',
    description: '解决无法安装、无法启动或资源下载失败等问题。',
    href: baseDocUrl + 'guide/qa/',
    external: true,
    icon: '$helpCircleOutline'
  },
  {
    title: '问题反馈',
    description: '文档未覆盖的问题，可发送邮件并附上设备型号、系统版本和截图。',
    href: 'mailto:feedback@bluearchive.cafe',
    external: false,
    icon: '$linkVariant'
  }
]

export function filterVisiblePlatformLinks(links: PlatformLink[], showHidden: boolean) {
  return links
    .filter((platform) => showHidden || !platform.hidden)
    .map((platform) => ({
      ...platform,
      variants: showHidden
        ? platform.variants
        : platform.variants.filter((variant) => !variant.hidden)
    }))
    .filter((platform) => platform.variants.length > 0)
}
