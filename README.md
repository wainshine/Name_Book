# 名册图片生成器（Name Book）

> 版本：见 [package.json](package.json)（唯一源）

粘贴一批名字，自动分页排版，套用背景图，一键导出为图片压缩包 —— 专为小红书图文发布设计。

以前用 Keynote 做名单图，一页一页复制粘贴，11 页要折腾半天。现在粘贴一次全部搞定。

## 功能

**两种模式**（控制面板顶部切换）：

- **名单模式**：粘贴一批名字，自动分页成名单合集图
- **单名卡模式**：粘贴「名字 + 寓意」（每行一条），一个名字出一张意境大卡，或两个名字出对仗卡

**通用能力**：

- **粘贴名单，自动分页**：支持逗号、顿号、空格（含全角）、换行分隔，每页条数可调
- **自定义背景图**：可上传多张（超 2160px 自动压缩），自由指定哪张做封面、哪些做正文（正文逐页循环）
- **实时预览**：与导出共用同一套 Canvas 渲染，所见即所得，3 套主题（经典复刻 / 雅致留白 / 墨韵黑金）
- **两种比例**：3:4（1080×1440，小红书标准）和 9:16（1080×1920）
- **丰富设置**：封面主副标题、前 N 个名字高亮、页眉、署名、卡片透明度
- **一键导出**：Canvas 绘制生成 PNG，全部页面打包为 ZIP 下载
- **刷新不丢数据**：输入文本、模式、设置、背景图自动保存到浏览器本地

## 效果对比

左为以前用 Keynote 逐页手工排版导出的图，右为本工具自动生成：

**封面**

| Keynote 旧版 | 本工具生成 |
|:---:|:---:|
| ![Keynote 封面](image/thumb/keynote-cover.jpg) | ![工具生成封面](image/thumb/tool-cover.jpg) |

**正文**

| Keynote 旧版 | 本工具生成 |
|:---:|:---:|
| ![Keynote 正文](image/thumb/keynote-content.jpg) | ![工具生成正文](image/thumb/tool-content.jpg) |

> 缩略图仅用于文档展示，`image/` 目录下保留 1080×1920 原图。

**单名卡**（V1.2.0 新增）

| 单名大卡 |
|:---:|
| ![单名卡](image/thumb/tool-card.jpg) |

## 快速开始

```bash
npm install
npm run dev
```

浏览器访问 http://localhost:3000

> 如果 `npm install` 因镜像源失败，改用：
> ```bash
> npm install --registry=https://registry.npmmirror.com
> ```

**不想用命令行？** 执行一次 `npm run build`，之后直接双击 `dist/index.html` 即可在浏览器中使用（单文件构建，无需服务器）。

## 使用方法

**名单模式**：

1. 在文本框粘贴名单（如「浩然、子墨、宇航……」）
2. 上传背景图，勾选「封面」/「正文」用途
3. 在控制面板调整标题、主题、比例等设置，右侧实时预览
4. 点击「导出 ZIP」，得到包含封面 + 全部正文页的图片压缩包
5. 解压后上传小红书发布

**单名卡模式**：

1. 顶部切换到「单名卡模式」
2. 每行粘贴一条「名字 + 空格 + 寓意」，如 `李沐阳 如沐春阳，前程似锦`
3. 选择「单名大卡」或「双名对仗」，其余设置与名单模式共用
4. 导出 ZIP，文件名自动带 `_单名卡` 后缀

## 相关文档

- [AGENTS.md](AGENTS.md)：架构原则、开发命令、环境坑、测试策略
- [HANDOVER.md](HANDOVER.md)：当前状态、待办、验证命令、已知缺口
- [CONTRACTS.md](CONTRACTS.md)：对外契约（上下游、不变量、失败模式；本仓无机器契约，指针式）
- [CHANGELOG.md](CHANGELOG.md)：版本变更历史（版本号唯一源为 `package.json`）

## 技术栈

- React 19 + TypeScript + Vite 7
- Tailwind CSS 3 + shadcn/ui 组件库
- Canvas 直接绘制导出（绕开 Safari 截图丢背景图的问题）
- JSZip + file-saver 打包下载

## 目录结构

```
src/
  pages/Home.tsx             主页面：模式切换、分页、导出
  sections/ControlPanel.tsx  控制面板（输入、标题、版式、背景图）
  lib/names.ts               名单/单名卡解析与分页
  lib/canvasRender.ts        Canvas 渲染（预览与导出共用，唯一排版源）
  types/index.ts             类型定义与默认设置
  components/ui/             shadcn/ui 组件
```

## 常用命令

```bash
npm run dev       启动开发服务器（端口 3000）
npm run build     构建生产版本
npm run preview   预览构建结果
npm run lint      代码检查
npm run test      运行单元测试（vitest）
```

提交前门禁：`scripts/check.sh`（依次跑 test / tsc / lint，失败即非 0）。

## 已知限制

以下为设计取舍，不是 bug；完整原因与规避方式见 [AGENTS.md](AGENTS.md)「已知限制（非 bug）」：

- 寓意超长时整体等比缩小，不换行（Canvas 单排文字的设计取舍）
- 拼音不自动生成（多音字易错），需要时在寓意行手输
- 预览有 250ms 防抖，快速输入时预览略延迟属正常
- 楷体/宋体依赖系统字体（Kaiti SC / Songti SC），Windows 上 fallback 到 KaiTi / SimSun
- Canvas 渲染暂无自动化测试，需人工浏览器验证（填入示例 → 看预览 → 导出 ZIP → 解压抽查）

## 版本历史

见 [CHANGELOG.md](CHANGELOG.md)。

## 许可证

[Apache License 2.0](LICENSE)
