# 名册图片生成器（Name_Book）交接文档（HANDOVER）

> 文档ID：`NB-HO-001`｜状态：生效｜归属：主会话｜生效：`2026-12-01`
> 更新：`2026-12-01 23:41`｜更新者：W1 规范化整改会话（DSH）｜session_type：主会话（W1 规范化整改）
> session-id：`dsh-namebook-w1-r01`｜goal：完成 W1 规范化整改（补 HANDOVER、统一版本口径 1.3.0、出审计回执）并使治理侧 audit/handover/drift 全绿
> audit_round：`1`｜audit_baseline：`740efda / reports/audits/Name_Book-2026-12-01.md`
> 关联：[README](./README.md)、[AGENTS](./AGENTS.md)、[CHANGELOG](./CHANGELOG.md)、[本轮回执](./audit/r01/AUDIT-RECEIPT.md)
> known_gaps：见 §3.3。至少含：无 2026-12-01 Gen3 代码审计报告；Canvas 渲染无自动化测试；无 CI 平台门禁（仅本地 `scripts/check.sh`）；C 档豁免项（无 docs 地图 / project.md / CONTRACTS / DECISIONS / RELEASE / docs requirements / audit 历史）。

## 1. 状态快照

| 项 | 值 |
|---|---|
| 当前版本 | `v1.3.0`（唯一源：`package.json`；副本 `package-lock.json` 已同步） |
| Git 分支 / HEAD | `main` / `fa3785c`（首版回执提交；本轮整改提交 `7f3210e`，最后一条回执收口提交见 [回执](./audit/r01/AUDIT-RECEIPT.md)） |
| 未提交改动 | 无（本轮交付提交后 `git status --porcelain` 为空） |
| 版本域 | 产品版本（纯前端工具，无部署链路） |
| 最近一次验证 | `scripts/check.sh`、`npm run build`、治理侧 audit/handover/drift/testgate/secrets → 全通过（2026-12-01，见 §4） |
| 已知失败/报错 | 无 |
| 后台任务 | 无 |
| 环境状态 | Node/npm 依赖已装（`node_modules/`）；无需环境变量；`npm run dev` 端口 3000 |

**未提交改动明细**：

```text
无
```

**最近完成的事**（按时间倒序）：

1. W1 规范化整改：新建 `HANDOVER.md`、`scripts/check.sh`，版本对齐 `1.3.0`（`package.json` + 锁文件），README 版本改指针并补文档地图/已知限制，CHANGELOG 补 `[1.3.0]`，`.gitignore` 补 `.env` 规则（2026-12-01）。
2. 首轮审计 3 条 P2 整改完成并出回执 `audit/r01/AUDIT-RECEIPT.md`（2026-12-01）。
3. 本地门禁与构建实跑全绿：`npm run test` 12/12、`npx tsc -b`、`npm run lint`、`npm run build`（2026-12-01）。
4. 回执收口：首版回执 `fa3785c` 后刷新本文件状态，与回执一起作为本轮最后一条提交（2026-12-01）。

## 2. 待办

| 优先级 | 事项 | 下一步动作（可直接执行） | 验收标准 | 阻塞/依赖 |
|---|---|---|---|---|
| P0 | 无 | — | — | — |
| P1 | 治理侧 r02 复核 | 把本轮 HEAD 与 `audit/r01/AUDIT-RECEIPT.md` 回传治理主会话，按治理仓提示词 §6-B 复跑 | audit_projects P0=0/P1=0/P2=0、check_handover 无 ❌、check_drift 0 漂移 | 治理主会话 |
| P2 | 发版前版本口径复核 | 业主发版时确认 `package.json` 版本与 CHANGELOG 一致，再由业主打 annotated tag `vX.Y.Z` | tag 指向 main 上过门禁的提交 | 业主 |
| P3 | Canvas 渲染人工冒烟清单化 | 把「填入示例 → 看预览 → 导出 ZIP → 解压抽查」写成固定验收项 | README 测试与验证段可照做 | 无 |

## 3. 决策与坑

> 本节只写"现在仍成立"的取舍与可复现的坑；每个会话结束前补新坑，不写过程叙事。

### 3.1 最近决策

| ID | 决策 | 原因 | 记录位置 |
|---|---|---|---|
| W1-D01 | 版本唯一源定为 `package.json`，`package-lock.json` 作副本同步，README 只写指针 | 治理 VER-01/VER-02；避免多处手写版本号漂移 | `CHANGELOG.md` `[1.3.0]`、回执 §2 |
| W1-D02 | 本轮只改文档/配置/门禁，不改 `src/**` 与测试断言 | 治理提示词红线；业务代码无缺陷证据 | `audit/r01/AUDIT-RECEIPT.md` §5 |
| W1-D03 | C 档不建 `docs/` 地图、`project.md`、`CONTRACTS.md`、`DECISIONS.md`、`RELEASE.md`，也不新增 CI | T3/C 档最低要求 README + HANDOVER；纯前端本地工具无部署链路 | 本文件 §3.3 known_gaps |
| W1-D04 | 不移动既有 tag `v1.3.0`（指向 740efda） | 已发布 tag 不可移动（VER-14）；版本源对齐后保持 tag 不动 | 审计报告放行条件 2 |

### 3.2 坑（隐性知识，最重要）

| 症状 | 触发条件 | 原因 | 规避/解决 | 状态 |
|---|---|---|---|---|
| 预览与导出排版走样 | 新增/修改排版逻辑 | 曾同时维护 DOM 预览与 Canvas 导出两套布局参数 | 只改 `src/lib/canvasRender.ts`；预览与导出共用 `renderPageToBlob()` | 已修（无回归测试） |
| Safari 导出丢背景图 | 用 DOM 截图方案导出 | Safari 截图不绘制背景图 | Canvas 直接绘制（见 `src/lib/canvasRender.ts`），禁止回退 DOM 截图 | 已修（无回归测试） |
| 单文件构建双击后路由失效 | `file://` 直接打开 `dist/index.html` | BrowserRouter 在 `file://` 下无服务端路由 | 必须用 HashRouter（见 `src/main.tsx`） | 已修（无自动化测试） |
| 刷新后输入丢失 | 浏览器 localStorage 配额不足 | 背景图 dataURL 体积大，写入抛异常 | `savePersisted` catch 后降级只存文本与设置（见 `src/pages/Home.tsx`） | 已修（无回归测试） |
| `npm install` 失败 | 使用旧镜像 `npm.mirrors.msh.team` | 该镜像已失效 | 改用 `--registry=https://registry.npmmirror.com` | 规避中 |
| 解压导出的中文文件名乱码 | 用系统 `unzip` 解 ZIP | macOS 自带 unzip 编码 bug | 用 `ditto -x -k` 或 Python `zipfile` 验证 | 规避中 |
| 快速输入时预览略慢 | 连续输入名字 | 预览 250ms 防抖（设计取舍，非 bug） | 属预期行为，停止输入后刷新 | 规避中 |

### 3.3 已知缺口（known_gaps）

1. **无 2026-12-01 Gen3 代码审计报告**：本轮为规范化首轮 L2（治理侧报告 `Name_Book-2026-12-01.md`），D3 代码质量、D9 资源性能未覆盖（报告 §6 有未覆盖说明）。
2. **Canvas 渲染无自动化测试**：`src/lib/canvasRender.ts` 只能人工浏览器验证；纯函数单测仅覆盖 `src/lib/names.ts`（12 例）。
3. **无 CI 平台门禁**：仅本地 `scripts/check.sh`（test + tsc + lint）；构建 `npm run build` 需手动跑。
4. **首轮审计未覆盖项**：D5 构建可复现性未执行 `npm ci`；依赖供应链/漏洞（`npm audit`）未审计（需联网）。
5. **C 档豁免项**：无 `docs/` 文档地图、`project.md`、`CONTRACTS.md`、`DECISIONS.md`、`RELEASE.md`、`docs/requirements/`；`audit/` 仅有本轮 r01 回执，无历史审计目录。升 B 档时需补齐。
6. **二进制/图片内容未做隐私扫描**：`check_secrets.py` 跳过 11 个二进制/超大/非文本文件（`image/` 图片），内容级审查未做。

## 4. 验证命令

> 在项目根执行；2026-12-01 实跑结果见下表，命令与输出可直接复核。

```bash
# 本地门禁（等价 AGENTS 提交前三件套，预计 60~120 秒）
scripts/check.sh

# 分步跑（排查失败时用）
npm run test && npx tsc -b && npm run lint
npm run build

# 治理侧只读校验（治理仓 yiAgent 与本仓同机：../yiAgent）
cd ../yiAgent
export GOV_ROOT=/Users/wainshine/Workman
python3 scripts/audit_projects.py --projects Name_Book --no-write --fail-on none
python3 scripts/check_handover.py --projects Name_Book
python3 scripts/check_drift.py --projects Name_Book
python3 scripts/check_test_gate.py --projects Name_Book
python3 scripts/check_secrets.py --path /Users/wainshine/Workman/Name_Book --fail-on none
```

| 验证项 | 命令 | 期望结果 | 上次结果 |
|---|---|---|---|
| 单测 | `npm run test` | exit 0；12/12 通过 | 2026-12-01 通过 |
| 类型检查 | `npx tsc -b` | exit 0，无输出 | 2026-12-01 通过 |
| Lint | `npm run lint` | exit 0 | 2026-12-01 通过 |
| 本地门禁 | `scripts/check.sh` | exit 0 | 2026-12-01 通过 |
| 构建 | `npm run build` | exit 0；生成 `dist/index.html` | 2026-12-01 通过 |
| 治理体检 | `audit_projects.py --projects Name_Book --no-write --fail-on none` | P0=0 P1=0 P2=0，实达 C | 2026-12-01 通过 |
| 交接检查 | `check_handover.py --projects Name_Book` | exit 0，无 ❌ | 2026-12-01 通过 |
| 文档漂移 | `check_drift.py --projects Name_Book` | exit 0，漂移 0 | 2026-12-01 通过 |
| 测试门禁 | `check_test_gate.py --projects Name_Book` | ✅（加 --run 可实跑） | 2026-12-01 通过 |
| 隐私扫描 | `check_secrets.py --path /Users/wainshine/Workman/Name_Book --fail-on none` | 0 风险 | 2026-12-01 通过 |

## 5. 下一步第一个动作

**动作**：回传治理主会话触发 r02 复核——在治理仓执行 `cd ../yiAgent && export GOV_ROOT=/Users/wainshine/Workman && python3 scripts/audit_projects.py --projects Name_Book --no-write --fail-on none && python3 scripts/check_handover.py --projects Name_Book && python3 scripts/check_drift.py --projects Name_Book`，确认 P0=0 / P1=0 / P2=0 后，把本仓 HEAD 与 `audit/r01/AUDIT-RECEIPT.md` 一起回传。

**为什么是它**：首轮审计 3 条 P2 的闭环需治理侧 r02 复核才能升 PASS；不复跑无法确认 HANDOVER/版本口径/回执仍然有效。

**做完后的预期状态**：治理体检 0 问题且实达 C；`check_handover` exit 0 无 ❌；`check_drift` 0 漂移；本文件 §4 的「上次结果」无需改动。

**如果做不下去**：先跑 `python3 scripts/check_handover.py --projects Name_Book` 与 `python3 scripts/check_drift.py --projects Name_Book` 收集失败项，再对照 `audit/r01/AUDIT-RECEIPT.md` §2 整改表定位；仍不通则把命令与原始输出回传治理主会话。
