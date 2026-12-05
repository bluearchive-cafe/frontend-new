import { describe, expect, it } from 'vitest'

import { baseDocUrl } from './downloads'
import { homeHelpLinks, homeTasks } from './home-guides'

describe('homeTasks', () => {
  it('keeps installation on the local download page', () => {
    expect(homeTasks[0]).toMatchObject({
      href: '/download',
      external: false
    })
  })

  it('points each documentation task at a distinct page', () => {
    const docTasks = homeTasks.filter((task) => task.external)

    expect(docTasks.map((task) => task.href)).toEqual([
      `${baseDocUrl}guide/`,
      `${baseDocUrl}cafe-launcher/`
    ])
  })

  it('puts the three activation steps in the middle task', () => {
    expect(homeTasks).toHaveLength(3)
    expect(homeTasks[1]).toMatchObject({
      action: '查看汉化设置',
      steps: [
        '在游戏公告中打开控制面板。',
        '开启所需的汉化资源。',
        '重启游戏，等待资源下载完成。'
      ]
    })
  })
})

describe('homeHelpLinks', () => {
  it('covers localization, launcher, and feedback documentation', () => {
    expect(homeHelpLinks.map((link) => link.href)).toEqual([
      `${baseDocUrl}guide/qa/`,
      `${baseDocUrl}cafe-launcher/faq`,
      `${baseDocUrl}cafe-launcher/feedback`
    ])
  })
})
