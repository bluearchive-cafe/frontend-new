# BlueArchive.Cafe 官网

蔚蓝咖啡厅（BlueArchive.Cafe）官网前端，使用 Vue 3、TypeScript、Vuetify 4 与 Vite 构建，部署于 GitHub Pages / ESA。

界面严格遵循 Material Design 2 规范（见 `docs/adr/0001-adopt-material-2-on-vuetify-4.md`），业务与下载引导术语定义见根目录 `GLOSSARY.md`。

## 页面

| 路由 | 说明 |
| --- | --- |
| `/` | 首页：站点介绍、汉化对比展示、开始使用与最新新闻 |
| `/news` | 新闻列表；`/news/:slug` 为 Markdown 文章页 |
| `/download` | 各平台客户端下载入口与下载源说明 |
| `/status` | 汉化资源、客户端与资源包的同步状态 |
| `/about` | 项目介绍、维护团队与友情链接 |

## 环境与常用命令

需要 Node.js 24（最低 `24.11.0`，见 `.nvmrc`），安装锁定依赖请使用 `npm ci`。

```powershell
npm run dev            # 优化 hero 图并启动开发服务器（127.0.0.1），包含草稿新闻
npm test               # 运行全部测试（Vitest）
npm run lint           # ESLint 检查（npm run lint:fix 自动修复）
npm run typecheck      # Vue / TypeScript 严格类型检查
npm run build          # 生产构建到 dist/，排除草稿并执行后处理与产物校验
npm run preview        # 本地预览生产构建
npm run audit          # 依赖安全审计
```

提交前运行 `npm run audit`、`npm run lint`、`npm test` 与 `npm run build`。

## 目录结构

```text
src/
  main.ts                  # 应用入口：www 重定向、Vuetify 主题与图标、彩蛋
  router.ts                # 路由表（静态路由来自 shared/site-routes.mjs）
  App.vue
  pages/                   # 路由级页面组件
  components/              # 可复用 UI 组件
  utils/                   # 状态、公告、SEO、分析、彩蛋等工具模块
  content/                 # 新闻 Markdown 与生成产物、下载与站点静态配置
  shared/                  # 浏览器与构建脚本共用的路由与 SEO 派生逻辑
  styles/                  # Vuetify 主题配置、字体与全局样式
public/                    # 静态资源：hero 原图、彩蛋素材、favicon
scripts/                   # 内容生成、图片优化与 postbuild 后处理脚本
tests/                     # 跨模块契约与焦点交互测试
.github/workflows/         # PR CI 与 GitHub Pages 部署
```

测试与被测模块就近存放（`src/**/*.test.ts`、`scripts/*.test.mjs`），跨模块契约与无障碍交互测试放在 `tests/`。运行单个测试文件可用 `npx vitest run <路径>`。

## 新闻内容

新闻 Markdown 放在 `src/content/news/`（文件名或 `目录/index.md` 路径即为 slug）。Frontmatter 使用以下精确字段：

```yaml
---
title: 标题
author: 作者
publishedAt: 2026-01-02 03:04
category: 分类
summary: 摘要
pinned: false
draft: true
---
```

- `publishedAt` 必填且需可解析为日期时间；键名区分大小写，非法键或无法识别的布尔值会使构建失败。
- `draft: true` 仅在 `npm run dev` 展示，不进入生产产物。
- 相对图片必须位于 `src/content/news/` 内；`src/content/news.generated.ts` 为生成产物，请勿手动编辑。
- HTML 输出会按 `scripts/news-sanitize.mjs` 白名单清洗，支持标准 Markdown、`[!NOTE]`/`[!TIP]`/`[!IMPORTANT]`/`[!WARNING]`/`[!CAUTION]` 提示块、任务列表、`<mark>`、`<del>` 与 `<kbd>`；不支持 `style` 属性、代码高亮类名、`<details>` 及 `<iframe>`/`<video>`，被丢弃的结构会在生成时输出告警。

## 路由与部署

- 新增静态页面只需在 `src/shared/site-routes.mjs` 的 `staticRoutes` 添加配置并在 `src/router.ts` 注册组件，导航、页脚、SEO、静态回退页与 sitemap 会自动派生。
- 推送到 `main`/`master` 会触发自动测试并部署 `dist/`；PR 会执行依赖审计、Lint、测试、类型检查与构建。
- 提交信息遵循 Conventional Commits（如 `feat: 添加新闻内容`、`fix(seo): 修复文章规范链接`）。

## 许可

[MIT](LICENSE)。
