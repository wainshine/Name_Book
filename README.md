# 名册图片生成器（Name Book）

> 当前版本：**V1.1.0**

粘贴一批名字，自动分页排版，套用背景图，一键导出为图片压缩包 —— 专为小红书图文发布设计。

以前用 Keynote 做名单图，一页一页复制粘贴，11 页要折腾半天。现在粘贴一次全部搞定。

## 功能

- **粘贴名单，自动分页**：支持逗号、顿号、空格、换行分隔，每页条数可调
- **自定义背景图**：可上传多张，自由指定哪张做封面、哪些做正文（正文逐页循环）
- **实时预览**：所见即所得，3 套主题（经典 / 极简 / 深色）
- **两种比例**：3:4（1080×1440，小红书标准）和 9:16（1080×1920）
- **丰富设置**：封面主副标题、前 N 个名字高亮、页眉、署名、卡片透明度
- **一键导出**：Canvas 绘制生成 PNG，全部页面打包为 ZIP 下载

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

## 使用方法

1. 在文本框粘贴名单（如「浩然、子墨、宇航……」）
2. 上传背景图，勾选「封面」/「正文」用途
3. 在控制面板调整标题、主题、比例等设置，右侧实时预览
4. 点击「导出 ZIP」，得到包含封面 + 全部正文页的图片压缩包
5. 解压后上传小红书发布

## 技术栈

- React 19 + TypeScript + Vite 7
- Tailwind CSS 3 + shadcn/ui 组件库
- Canvas 直接绘制导出（绕开 Safari 截图丢背景图的问题）
- JSZip + file-saver 打包下载

## 目录结构

```
src/
  pages/Home.tsx          主页面，核心逻辑
  sections/ControlPanel.tsx  控制面板（设置区）
  components/PageCard.tsx    页面预览卡片
  lib/names.ts               名单解析与分页
  lib/canvasRender.ts        Canvas 渲染与导出
  types/index.ts             类型定义与默认设置
  components/ui/             shadcn/ui 组件
```

## 常用命令

```bash
npm run dev       启动开发服务器（端口 3000）
npm run build     构建生产版本
npm run preview   预览构建结果
npm run lint      代码检查
```

## 版本历史

- **V1.1.0**（2026-08-07）：预览与导出统一为同一套 Canvas 渲染（所见即所得，彻底避免走样）；修复 React ref 违规；支持全角空格分隔；上传图片增加类型/大小校验与自动压缩；移除 Kimi 调试插件；lint 清零
- **V1.0.1**（2026-08-07）：README 增加效果对比图（Keynote 旧版 vs 本工具生成）
- **V1.0.0**（2026-08-07）：首个正式版本。名单自动分页、多背景图、3 套主题、3:4 / 9:16 比例、ZIP 一键导出

