# AGENTS.md

给开发者和 AI Agent 的项目接手文档。读这份 + README.md 即可上手。

## 项目概述

名册图片生成器：粘贴名字 → 自动分页排版 → 套用背景图 → 导出图片 ZIP，用于小红书图文发布。纯前端，无后端、无数据库、无构建部署（本地 `npm run dev` 即用）。

## 核心架构原则（最重要）

**`src/lib/canvasRender.ts` 是唯一的排版渲染源。**

- 历史教训：V1.0 用 DOM 排版预览 + DOM 截图导出，Safari 下截图丢背景图；修复后变成 DOM 预览 + Canvas 导出两套代码，布局参数各写一份，很快走样
- V1.1 起：预览（resolution 0.4）和导出（resolution 1）都调用同一个 `renderPageToBlob()`，只是分辨率不同
- **改排版只改 canvasRender.ts**；绝不要新增第二套渲染实现

## 其他关键设计

- **持久化**：模式 / 文本 / 设置 / 背景图写入 `localStorage`（key `namebook:v1`，300ms 防抖）；背景图超配额时降级为只存文本设置
- **预览懒渲染**：PageThumb 用 IntersectionObserver（rootMargin 600px），只渲染进入视口的页
- **单文件构建**：`vite-plugin-singlefile` 把 dist 内联为单个 HTML，`file://` 双击即用；因此路由必须用 `HashRouter`（BrowserRouter 在 file:// 下不工作）
- **对外契约**：`CONTRACTS.md`（指针式）——上游 `name_nlp` 是文档级人工粘贴名单，无机器契约；改程序化读取须走跨仓工单

## 目录结构

```
src/
  pages/Home.tsx             主页面：模式切换（list/card）、分页、预览网格、ZIP 导出
  sections/ControlPanel.tsx  控制面板：输入、标题署名、版式、背景图上传
  lib/names.ts               纯函数：parseNames / paginate / splitColumns / parseCards / paginateCards
  lib/canvasRender.ts        Canvas 渲染：封面 / 名单页 / 单名卡 / 对仗卡，3 套主题
  types/index.ts             类型、默认设置 DEFAULT_SETTINGS、示例文本
  components/ui/             shadcn/ui 模板组件（基本未改动，别在此写业务）
```

## 数据流

用户输入（rawText）→ `parseNames/parseCards` → `paginate/paginateCards` → `PageData[]`（cover + 内容页）→ 每页 `renderPageToBlob()` → 预览 `<img>`（objectURL，250ms 防抖）或 ZIP（JSZip + file-saver）。

背景图：FileReader → dataURL（>2160px 先 Canvas 压缩）→ `BgImage[]`，封面单选、正文多选逐页循环。

## 开发命令

```bash
npm run dev     # 开发服务器，端口 3000
npm run build   # tsc -b && vite build
npm run lint    # eslint
npm run test    # vitest（lib/names.ts 单测）
```

提交前必过：`npm run test && npx tsc -b && npm run lint`。

## 环境坑（macOS 本机）

- npm 镜像：`npm.mirrors.msh.team` 已失效，用 `npm install --registry=https://registry.npmmirror.com`；`package-lock.json` 里的 resolved 地址如失效可用 `sed` 批量替换
- 后台起服务用 `nohup npm run dev &`；终端会话结束会杀进程，重启即可
- 系统 `unzip` 解中文文件名会乱码报错（macOS 自带 unzip 的编码 bug），用 `ditto -x -k` 或 Python zipfile 验证导出产物

## 已知限制（非 bug）

- 寓意超长时整体等比缩小，不换行（ Canvas 单排文字的设计取舍）
- 拼音不自动生成（多音字易错），需要的话在寓意行手输
- 预览有 250ms 防抖，快速输入时预览略延迟是正常的
- 楷体/宋体依赖系统字体（Kaiti SC / Songti SC），Windows 上会 fallback 到 KaiTi / SimSun

## 测试策略

- 纯函数（names.ts）：vitest 单测，见 `src/lib/names.test.ts`
- Canvas 渲染：不自动化，人工浏览器验证 —— 填入示例 → 看预览 → 导出 ZIP → 解压抽查

## 版本与发布

- **版本唯一源**：`package.json` 的 `version`；副本 `package-lock.json` 同步，README 只写指针（不硬编码版本号）
- 发版时更新 `CHANGELOG.md`，由业主打 annotated tag `vX.Y.Z`；Agent 不代打 tag
- 提交授权：默认由业主提交；W1 规范化整改批次、review-1213 存量治理自服务批次按治理提示词授权 Agent 提交（作者 `yiAgent <yiAgent@local>`，body 末两行 `AI-Harness: DSH` / `AI-Model: deepseek-flash`），授权仅限对应批次；不 push
- 治理规范：治理仓 `yiAgent` 的 `docs/03-版本与发布.md`（本机只读），版本格式/唯一源/tag 规则以其为准
