// www → apex 跳转放在模块体第一条语句。ES Module 会先求值下面的 import，
// 所以它的真实语义是"应用代码一行都还没跑"，而不是"依赖加载之前"。
const redirectingToApex = shouldRedirectToApex(window.location.hostname)

if (redirectingToApex) {
  window.location.replace(buildApexRedirectUrl(window.location))
}

import 'vuetify/styles'
import './styles/fonts.scss'
import './styles/global.css'

import { createApp } from 'vue'
import { createVuetify, type VuetifyOptions } from 'vuetify'
import {
  mdiAccountOutline,
  mdiAccountGroupOutline,
  mdiHomeOutline,
  mdiNewspaperVariantOutline,
  mdiDownloadOutline,
  mdiPulse,
  mdiAlertCircleOutline,
  mdiAndroid,
  mdiApple,
  mdiAppleIos,
  mdiArrowLeft,
  mdiArrowRight,
  mdiBookOpenOutline,
  mdiCalendarClockOutline,
  mdiChevronDown,
  mdiChevronRight,
  mdiClose,
  mdiArrowDown,
  mdiDownload,
  mdiFileDocumentEditOutline,
  mdiGithub,
  mdiHelpCircleOutline,
  mdiLinkVariant,
  mdiLinux,
  mdiMenu,
  mdiMicrosoftWindows,
  mdiOpenInNew,
  mdiRefresh,
  mdiTagOutline,
  mdiTextBoxOutline,
  mdiVolumeHigh,
  mdiImageOutline,
  mdiVideoOutline,
  mdiInformationOutline,
  mdiMessageAlertOutline
} from '@mdi/js'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'

import App from './App.vue'
import router from './router'
import { blueArchiveDarkTheme, blueArchiveLightTheme } from './theme'
import { buildApexRedirectUrl, shouldRedirectToApex } from './utils/apex-redirect'
import { enableClickSound } from './utils/easter-egg'
import { printConsoleBrand } from './utils/console-brand'

// 配置在此声明，实例只在真正渲染的分支里创建（见文件末尾）。
const vuetifyOptions: VuetifyOptions = {
  icons: {
    defaultSet: 'mdi',
    // Only icons referenced by the app are registered as aliases.
    aliases: {
      ...aliases,
      accountOutline: mdiAccountOutline,
      accountGroupOutline: mdiAccountGroupOutline,
      homeOutline: mdiHomeOutline,
      newspaperVariantOutline: mdiNewspaperVariantOutline,
      downloadOutline: mdiDownloadOutline,
      pulse: mdiPulse,
      alertCircleOutline: mdiAlertCircleOutline,
      android: mdiAndroid,
      apple: mdiApple,
      appleIos: mdiAppleIos,
      arrowLeft: mdiArrowLeft,
      arrowRight: mdiArrowRight,
      bookOpenOutline: mdiBookOpenOutline,
      calendarClockOutline: mdiCalendarClockOutline,
      chevronDown: mdiChevronDown,
      chevronRight: mdiChevronRight,
      close: mdiClose,
      arrowDown: mdiArrowDown,
      download: mdiDownload,
      fileDocumentEditOutline: mdiFileDocumentEditOutline,
      github: mdiGithub,
      helpCircleOutline: mdiHelpCircleOutline,
      linkVariant: mdiLinkVariant,
      linux: mdiLinux,
      menu: mdiMenu,
      microsoftWindows: mdiMicrosoftWindows,
      openInNew: mdiOpenInNew,
      refresh: mdiRefresh,
      tagOutline: mdiTagOutline,
      textBoxOutline: mdiTextBoxOutline,
      // MDI 无 volume-high 描边变体,语音包面板使用填充版。
      volumeHigh: mdiVolumeHigh,
      imageOutline: mdiImageOutline,
      videoOutline: mdiVideoOutline,
      infoOutline: mdiInformationOutline,
      messageAlertOutline: mdiMessageAlertOutline
    },
    sets: {
      mdi
    }
  },
  theme: {
    defaultTheme: 'system',
    themes: {
      dark: blueArchiveDarkTheme,
      light: blueArchiveLightTheme
    }
  },
  defaults: {
    // 圆角与按钮高度单一来源在 settings.scss 的 Sass 变量;这里集中默认变体与层级,
    // 让页面上的 elevation/border 属性真实生效,不再被全局 !important 覆盖。
    VCard: {
      elevation: 1
    },
    // 圆角由 settings.scss 的 $chip-border-radius(4px)单一控制;
    // 默认变体设为 outlined,避免 Vuetify 4 默认 tonal 带出 M3 surface-variant 色。
    VChip: {
      variant: 'outlined'
    },
    VAppBarNavIcon: {
      rounded: 'circle'
    }
  }
}

// 跳转已发起时到此为止：不创建 Vuetify、不挂载应用。www 流量仍会付出这一趟
// 已下载的模块图（ES Module 先求值 import），但不会再跑一遍应用初始化。
if (!redirectingToApex) {
  printConsoleBrand()

  // 1% 概率彩蛋音效，挂载前就位。
  enableClickSound()

  // Mount the Vue app after router and Vuetify are installed.
  createApp(App).use(router).use(createVuetify(vuetifyOptions)).mount('#app')
}
