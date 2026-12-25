// 静态站点内容单一来源:AboutPage 与 SiteFooter 从这里取数据,
// 与 src/content/downloads.ts 的内容数据策略保持一致。
export interface SiteContentItem {
  icon: string
  title: string
  description: string
}

export interface SocialLink {
  label: string
  href: string
  icon: string
  tone: string
  description: string
}

export interface FriendLink {
  label: string
  href: string
}

// 非官方声明的单一来源:关于页列表与页脚必须展示逐字一致的同一份文本。
export const nonAffiliationNotice =
  '“蔚蓝咖啡厅”是由爱好者创立并维护的民间项目，与游戏“ブルーアーカイブ（中文名‘蔚蓝档案’）”及相关公司并无官方关联。'

export const aboutItems: SiteContentItem[] = [
  {
    icon: '$infoOutline',
    title: '非官方项目',
    description: nonAffiliationNotice
  },
  {
    icon: '$fileDocumentEditOutline',
    title: '内容维护',
    description: '整理安装文档、资源状态与公告，方便随时确认汉化可用情况。'
  },
  {
    icon: '$messageAlertOutline',
    title: '反馈渠道',
    description: '遇到客户端、翻译或网站问题，可通过邮件或 QQ 群反馈。'
  }
]

export const socialLinks: SocialLink[] = [
  {
    label: '哔哩哔哩',
    href: 'https://space.bilibili.com/3706947316484682',
    icon: '$videoOutline',
    tone: 'bilibili',
    description: '获取更新动态、公告同步与汉化预览。'
  },
  {
    label: 'QQ 群组',
    href: 'https://qm.qq.com/q/YPU4KjGVmA',
    icon: '$accountGroupOutline',
    tone: 'qq',
    description: '交流使用心得，反馈翻译错误或提交建议。'
  },
  {
    label: 'GitHub',
    href: 'https://github.com/bluearchive-cafe',
    icon: '$github',
    tone: 'github',
    description: '查看源码与开发进度，通过 Issue 提交问题或参与贡献。'
  }
]

export const friendLinks: FriendLink[] = [
  {
    label: 'ブルーアーカイブ',
    href: 'https://bluearchive.jp/'
  },
  {
    label: 'Yostar JP',
    href: 'https://www.yostar.co.jp/'
  },
  {
    label: 'Shittim Canvas',
    href: 'https://sc.japerz.com/'
  }
]

export interface BeianLink {
  label: string
  href: string
  title: string
}

// 页脚备案信息:label 为备案号原文,title 为指向平台的官方名称。
export const beianLinks: BeianLink[] = [
  {
    label: '皖 ICP 备 2026002949 号-1',
    href: 'https://beian.miit.gov.cn/',
    title: '工业和信息化部备案管理系统'
  },
  {
    label: '皖公网安备 34010402704707 号',
    href: 'https://beian.mps.gov.cn/#/query/webSearch?code=34010402704707',
    title: '全国互联网安全管理服务平台'
  }
]
