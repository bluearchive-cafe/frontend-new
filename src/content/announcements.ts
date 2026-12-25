// 站内公告的单一来源:AnnouncementDialog 只负责展示,是否已读由
// src/utils/announcements.ts 决定。id 用于统计,revision 用于让
// 内容更新后的公告对已读用户重新出现;两者共同组成 storage key。
export interface AnnouncementAction {
  label: string
  href: string
}

export interface AnnouncementDate {
  date: string
  detail: string
}

export interface SiteAnnouncement {
  id: string
  revision: number
  eyebrow: string
  title: string
  /** 顶部横幅的一句话补充,与 title 同屏展示,应保持简短。 */
  bannerSummary: string
  lead: string
  dates: AnnouncementDate[]
  warning: string
  note: string
  primaryAction: AnnouncementAction
  newsAction: {
    label: string
    to: string
  }
  sourceAction: AnnouncementAction
  suppressPaths: string[]
}

export const activeAnnouncements: SiteAnnouncement[] = [
  {
    id: 'publisher-transfer-2027',
    revision: 2,
    eyebrow: '官方公告：发行商变更与账号继承',
    title: '日服《蔚蓝档案》发行商将变更为 NEXON',
    bannerSummary: '2027 年 1 月 20 日维护前完成「账号继承申请」，之后改用 NEXON 会员账号登录。',
    lead: '日服《蔚蓝档案》的发行商将由 Yostar 变更为 NEXON（开发公司仍为 NEXON Games），变更维护于 2027 年 1 月 20 日（周三）开始。要继续使用当前账号，请在维护开始前办完「账号继承申请」（账号迁移），并提前注册好 NEXON 会员账号。',
    dates: [
      {
        date: '2027-01-17 04:00',
        detail: '游戏内道具购买暂停，至变更维护结束后恢复'
      },
      {
        date: '2027-01-20',
        detail: '变更维护开始：账号继承申请、旧序列号、现 PC 版与 Yostar 充值中心截止'
      },
      {
        date: '维护结束后',
        detail: 'NEXON 开始运营并恢复游戏内购买；免费 100 连与周年★3自选券等特典陆续发放'
      }
    ],
    warning:
      '游客账号无法继承，请先在游戏内绑定 Yostar ID。继承共三步：用 Yostar ID 登录继承页并确认游戏数据后，还需跳转 NEXON 页面办完手续，仅登录 Yostar 页面不算完成。变更后 Yostar ID 停止登录《蔚蓝档案》，旧序列号失效；请用 Safari / Chrome / Edge / Firefox 最新版并在 Wi-Fi 下办理，避免从 X 等应用内浏览器进入。',
    note: '本站为非官方项目，内容整理自 NEXON 官方公告与 Yostar 继承手续页；具体安排与补偿以官方公告为准。',
    primaryAction: {
      label: '前往账号继承申请',
      href: 'https://ba-account-migration.yostar.co.jp/'
    },
    newsAction: {
      label: '查看继承指南',
      to: '/news/publisher-transfer-2027'
    },
    sourceAction: {
      label: '官方公告原文',
      href: 'https://cmn-jp.nexon.com/transfer/bluearchive'
    },
    suppressPaths: ['/news/publisher-transfer-2027']
  }
]
