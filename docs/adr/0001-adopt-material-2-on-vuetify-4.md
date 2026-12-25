# 0001 在 Vuetify 4 上严格采用 Material Design 2

## 状态

已接受

## 背景

本项目使用 Vuetify 4，其组件库默认视觉与令牌体系偏向 Material Design 3（药丸形 chip、tonal surface container 与对应的字体刻度）。但网站的品牌基调与既有组件定制均以 Material Design 2（下称 M2）为基础：4dp 按钮与 chip 圆角、8dp 卡片圆角、阴影主导的 elevation 分级，以及深色模式下基于白色透明度的 elevation 叠层。

Vuetify 4 的全局默认样式与 M2 目标存在冲突，此前依赖 `global.css` 中带 `!important` 的全局覆盖强制压回 M2 外观，导致页面模板里的 `elevation` 与 `border-radius` 属性失效（审计项 AUD-ARCH-001）。

## 决策

1. 全站明确以 Material Design 2 为唯一目标规范，不混用 M3 的 tonal palette、`surfaceContainer` 色阶或药丸形默认外观。
2. 按钮采用 M2 的 14sp / 500 字重，但考虑中文界面可读性，保留非全大写文案，这是有意偏离 M2 拉丁大写惯例的本地化决策。
3. 主题配色使用 M2 角色（`primary`、`primaryVariant`、`secondary`、`secondaryVariant`、`background`、`surface` 及对应 `on-*` 色），浅色与深色均满足 WCAG AA 4.5:1 对比度；主题模式仅跟随系统，不提供手动切换入口。
4. 视觉参数通过 `settings.scss` 的 Sass 变量、`main.ts` 的 `defaults` 与 CSS 自定义 token 集中管理，避免用全局 `!important` 覆盖组件属性。阴影通过 `settings.scss` 的 `$shadow-key` 映射到 `--md2-elevation-*`（对应 Vuetify 4 原生 `.elevation-0`~`.elevation-5` 与 `elevated` 按钮），不再在 `global.css` 用 `.v-card` 一刀切阴影覆盖 `elevation` 属性；`VChip` 圆角只由 Sass 的 `$chip-border-radius: 4px` 控制，不再用 `rounded: 'sm'`（对应 2px）覆盖。
5. 可点击跳转的卡片仅做阴影或边框反馈、不做位移浮起；下载页平台卡片与关于页静态卡片保持无 hover 效果。
6. 动画遵循 M2 Motion 规范，不引入第三方动画库（Vuetify 内置 transition 与 CSS transition/keyframes 已足够覆盖，减少运行时体积与维护面）：标准曲线 `cubic-bezier(0.4, 0, 0.2, 1)` 用于起止点均在屏幕内的往返状态变化；减速曲线 `cubic-bezier(0, 0, 0.2, 1)` 用于元素进场；加速曲线 `cubic-bezier(0.4, 0, 1, 1)` 用于元素永久离场。时长 token 集中在 `global.css`（进场 `--md2-duration-enter: 250ms`、离场 `--md2-duration-exit: 150ms`、通用微交互 `--md2-duration-shorter: 200ms` / `--md2-duration-shortest: 150ms`），Vuetify 过渡组件与临时抽屉通过 `settings.scss` 和 `global.css` 同步使用同一曲线与时长；内页与卡片进场只做位移 12-24px 配合透明度渐显、不做缩放弹跳，错峰延迟控制在 40ms 步进、末批不超过 140ms（主页 Hero 品牌入场动画保留原有 `fade-slide-left` / `fade-slide-in-from-left`、375ms 时长与错峰参数）；`prefers-reduced-motion: reduce` 下关闭非必要动画与平滑滚动。

## 后果

- 后续升级 Vuetify 或新增组件时，需要先检查其 M3 默认样式（如 `VChip` 的 pill 圆角），并在 Sass 变量层钉回 M2 值。
- 卡片和按钮的 `elevation`、`variant` 属性重新生效，新增页面应优先通过 props 与 token 表达层级，不再叠加局部阴影覆盖。主行动按钮使用默认 `variant="elevated"`（M2 raised）获得 1dp 默认阴影与 hover/focus 阴影分级；遮罩统一传不透明底色（如 `scrim="#000" opacity="0.46"`），避免 `rgba`/`var()` 颜色与组件默认 `opacity` 双重相乘；对话框操作区使用官方 `v-card-actions` 结构。
