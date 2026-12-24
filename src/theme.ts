// Material Design 2 色板:primary 承担品牌主操作,secondary 与自定义 accent
// 收敛到强调与状态辅助,避免多色抢占下载主行动。
// 主题键名 dark/light 与 main.ts 的 defaultTheme: 'system' 配合,
// 由 Vuetify 根据系统 prefers-color-scheme 自动选用。
export const blueArchiveDarkTheme = {
  dark: true,
  colors: {
    background: '#121212',
    surface: '#1e1e1e',
    primary: '#6bb8ff',
    secondary: '#6dd5c5',
    accent: '#6dd5c5',
    error: '#ffb4ab',
    'on-primary': '#001d36',
    'on-secondary': '#00201b',
    'on-surface': '#f1f3f5',
    'on-background': '#f1f3f5',
    'on-error': '#690005',
    info: '#a8cbff',
    'on-info': '#001d36',
    success: '#7ee2a0',
    'on-success': '#00210b',
    warning: '#ffba6a',
    'on-warning': '#2b1700'
  }
}

// 亮色主题以品牌深蓝 primary 与青绿 secondary 保证白底按钮与状态文本对比。
export const blueArchiveLightTheme = {
  dark: false,
  colors: {
    background: '#f7f9fc',
    surface: '#ffffff',
    primary: '#0b57a4',
    secondary: '#006b5e',
    accent: '#006b5e',
    error: '#b3261e',
    'on-primary': '#ffffff',
    'on-secondary': '#ffffff',
    'on-surface': '#1a1c1e',
    'on-background': '#1a1c1e',
    'on-error': '#ffffff',
    info: '#0b57a4',
    'on-info': '#ffffff',
    success: '#146c2e',
    'on-success': '#ffffff',
    warning: '#7d3a00',
    'on-warning': '#ffffff'
  }
}
