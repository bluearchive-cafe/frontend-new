import { baseDocUrl } from './downloads'

export const localizationTaskId = 'enable-localization'

type HomeTaskLink = {
  title: string
  action: string
  href: string
  icon: string
  external: boolean
  id?: string
} & ({ description: string } | { steps: string[] })

export interface HomeHelpLink {
  title: string
  description: string
  href: string
  icon: string
}

export const homeTasks: HomeTaskLink[] = [
  {
    title: '下载客户端',
    description: '按设备平台下载客户端或启动器，并查看安装说明。',
    action: '前往下载',
    href: '/download',
    icon: '$download',
    external: false
  },
  {
    title: '开启汉化',
    id: localizationTaskId,
    steps: [
      '在游戏公告中打开控制面板。',
      '开启所需的汉化资源。',
      '重启游戏，等待资源下载完成。'
    ],
    action: '查看汉化设置',
    href: `${baseDocUrl}guide/`,
    icon: '$bookOpenOutline',
    external: true
  },
  {
    title: '管理游戏',
    description: '使用 Cafe Launcher 一键安装、更新、修复和启动游戏。',
    action: '查看启动器文档',
    href: `${baseDocUrl}cafe-launcher/`,
    icon: '$microsoftWindows',
    external: true
  }
]

// 帮助入口按文档站的“获取帮助”分流:客户端问题、启动器问题、反馈流程。
export const homeHelpLinks: HomeHelpLink[] = [
  {
    title: '汉化客户端常见问题',
    description: '解决卡加载、贴图异常或客户端版本提示。',
    href: `${baseDocUrl}guide/qa/`,
    icon: '$helpCircleOutline'
  },
  {
    title: 'Cafe Launcher 常见问题',
    description: '解决下载、文件校验或更新失败。',
    href: `${baseDocUrl}cafe-launcher/faq`,
    icon: '$microsoftWindows'
  },
  {
    title: '反馈指南',
    description: '反馈问题时，附上版本号、复现步骤和日志文件。',
    href: `${baseDocUrl}cafe-launcher/feedback`,
    icon: '$messageAlertOutline'
  }
]
