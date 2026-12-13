# 更新日志（CHANGELOG）

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/) 惯例，版本号遵循[语义化版本](https://semver.org/lang/zh-CN/)。

## [未发布]

### 文档与治理

- 新增 `CONTRACTS.md`（指针式）：登记 `name_nlp` 上游（文档级人工粘贴名单，无机器契约）与不变量/失败模式，满足 API-01/API-02；对应 review-1213 自审整改（2026-12-13；影响：跨仓关系与失败语义有唯一书写处；验证：`check_drift.py --projects Name_Book` 漂移 0）
- README/AGENTS 补 `CONTRACTS.md` 指针与 review-1213 批次提交授权说明；HANDOVER 刷新状态/验证结果/审计轮次（2026-12-13；影响：接手者按当前事实开工；验证：`check_handover.py --projects Name_Book` ✅）
- 新增自服务审计回执 `audit/review-1213/AUDIT-RECEIPT.md`（2026-12-13；影响：本轮问题与证据可复核；验证：回执 §3 命令复跑）

## [1.3.0] - 2026-09-04

### 新增

- 新增 `AGENTS.md` 交接文档与 `CHANGELOG.md` 版本历史，并删除已并入其中的 `info.md`（82ddedb；影响：接手者与发布记录；验证：人工审阅）
- 新增 vitest 单测 `src/lib/names.test.ts`（12 例，覆盖 parseNames/paginate/splitColumns/parseCards/paginateCards）与 `npm run test` 脚本（82ddedb；影响：纯函数回归可自动验证；验证：`npm run test`）
- 新增「刷新不丢数据」：模式 / 文本 / 设置 / 背景图写入 `localStorage`（key `namebook:v1`，300ms 防抖；超配额时降级只存文本与设置）（740efda；影响：刷新后不丢输入；验证：浏览器刷新后回读）
- 新增预览懒渲染：PageThumb 用 IntersectionObserver（rootMargin 600px）只渲染进入视口的页（740efda；影响：大名单预览性能；验证：浏览器滚动抽看）
- 新增单文件构建：`vite-plugin-singlefile` 把产物内联为单个 HTML，配合 HashRouter 支持 `file://` 双击使用（740efda；影响：离线使用方式；验证：`npm run build` 后双击 `dist/index.html`）

### 变更

- README 主题名更新为「经典复刻 / 雅致留白 / 墨韵黑金」，版本历史改为指向 CHANGELOG，并补「不想用命令行」离线用法与单名卡截图（82ddedb、740efda；影响：文档读者）
- 前端路由由 BrowserRouter 改为 HashRouter，以适配 `file://` 单文件产物（740efda；影响：构建产物可直接双击打开；验证：`npm run build` 后双击 `dist/index.html`）

## [1.2.0] - 2026-08-29

### 新增
- 单名卡模式：粘贴「名字 + 寓意」（每行一条），与名单模式并列，顶部选项卡切换
- 单名大卡：姓氏缩小弱化、名字超大楷体、✦ 装饰符、寓意宋体
- 双名对仗卡：一页两个名字上下排列，虚线 + ✦ 中缝分隔
- 导出 ZIP 文件名在单名卡模式下自动带 `_单名卡` 后缀

### 修复
- 长寓意、四字名（复姓）超出卡片边缘：文字超宽时整体等比缩小
- 单字名被误判为姓氏导致缩小变灰

## [1.1.0] - 2026-08-07

### 变更
- 预览与导出统一为同一套 Canvas 渲染（删除 DOM 排版组件 PageCard），所见即所得，彻底避免两套布局代码走样
- 移除 Kimi 调试插件 `kimi-plugin-inspect-react`

### 新增
- 名单解析支持全角空格分隔
- 上传图片增加类型 / 大小（20MB）校验，超过 2160px 自动压缩

### 修复
- ControlPanel 渲染期间写 ref 的 React 违规，改为函数式 setState
- ESLint 报错清零（shadcn/ui 模板组件关闭无关规则）

## [1.0.1] - 2026-08-07

### 文档
- README 增加效果对比图（Keynote 旧版 vs 本工具生成）

## [1.0.0] - 2026-08-07

首个正式版本：

- 名单自动分页（每页条数可调）
- 多背景图上传，封面 / 正文自由分配（正文逐页循环）
- 3 套主题（经典复刻 / 雅致留白 / 墨韵黑金）
- 3:4（1080×1440）与 9:16（1080×1920）两种比例
- Canvas 直接绘制导出（绕开 Safari DOM 截图丢背景图的问题），ZIP 一键打包
