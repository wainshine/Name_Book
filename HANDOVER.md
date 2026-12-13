# 名册图片生成器（Name_Book）交接文档（HANDOVER）

> 文档ID：`NB-HO-001`｜状态：生效｜归属：主会话｜生效：`2026-12-01`｜更新：`2026-12-13 22:02`
> 更新者：review-1213 存量治理自服务会话（DSH）｜session_type：主会话（自审 → 自修 → 自验）
> session-id：`dsh-namebook-review-1213`｜goal：按 yiAgent 规范完成 review-1213 自审、整改缺 CONTRACTS/交接漂移并出自服务回执，治理只读门禁全绿
> audit_round：`review-1213`｜audit_baseline：`a0042a9 / audit/review-1213/AUDIT-RECEIPT.md`
> 关联：[README](./README.md)、[AGENTS](./AGENTS.md)、[CONTRACTS](./CONTRACTS.md)、[CHANGELOG](./CHANGELOG.md)、[本轮回执](./audit/review-1213/AUDIT-RECEIPT.md)
> known_gaps：见 §3.3。至少含：无 Gen3 代码审计报告；Canvas 渲染无自动化测试；无 CI 平台门禁（仅本地 `scripts/check.sh`）；未做干净 clone `npm ci` 与依赖漏洞审计；契约仅文档级无机器契约/消费方测试；C 档豁免项（无 docs 地图 / project.md / DECISIONS / RELEASE / requirements）。

## 1. 状态快照

| 项 | 值 |
|---|---|
| 当前版本 | `1.3.0`（唯一源：`package.json`；副本 `package-lock.json` 已同步；本轮治理整改不升版） |
| Git 分支 / HEAD | `main` / 整改提交 `fb53c6c`、回执提交 `142a4ba`（末次修正见 `git log`，详见 [回执](./audit/review-1213/AUDIT-RECEIPT.md)）；最终 HEAD 以 `git rev-parse HEAD` 为准 |
| 未提交改动 | 无（本轮交付提交后 `git status --porcelain` 为空） |
| 版本域 | 产品版本（纯前端工具，无部署链路） |
| 最近一次验证 | `scripts/check.sh`、`npm run build`、治理 `project_selfcheck`/audit/handover/drift/secrets/test-gate → 全通过（2026-12-13，见 §4） |
| 已知失败/报错 | 无 |
| 后台任务 | 无 |
| 环境状态 | Node/npm 依赖已装（`node_modules/`）；无需环境变量；`npm run dev` 端口 3000 |

**未提交改动明细**：

```text
无
```

**最近完成的事**（按时间倒序）：

1. review-1213 自审：`project_selfcheck.py --project Name_Book` 报 FAIL——`audit_projects` 1 项 P2、`check_drift` 1 项，均为缺 `CONTRACTS.md`（registry 已于 2026-12-13 登记 `name_nlp` 上游）；人工核对另发现 HANDOVER 状态漂移（HEAD/验证日期/r02 已 PASS 仍列待办/known_gaps 宣称无 CONTRACTS）、README/AGENTS 未同步（2026-12-13）。
2. review-1213 自修：新增指针式 `CONTRACTS.md`（七项 + 无机器契约声明）；README/AGENTS 补指针与批次提交授权；CHANGELOG 补「未发布」条目；刷新本文件（2026-12-13）。
3. review-1213 自验：`project_selfcheck` PASS（P0/P1/P2=0、drift 0、handover ✅、secrets 0、test-gate ✅）；`scripts/check.sh` 12/12、`npm run build` exit 0（2026-12-13）。
4. review-1213 回执：`audit/review-1213/AUDIT-RECEIPT.md`（回执提交 `142a4ba`；自审不替代 L2；历史 `audit/r01` 不覆盖）。
5. 历史整改收口：W1 规范化整改 + 首轮回执 `audit/r01/AUDIT-RECEIPT.md`（2026-12-01），治理侧 W1 复验 **PASS**（2026-12-02，见 `registry/projects.yaml` 本仓 `note` 与 `docs/machines/workman.md`）。

## 2. 待办

| 优先级 | 事项 | 下一步动作（可直接执行） | 验收标准 | 阻塞/依赖 |
|---|---|---|---|---|
| P0 | 无 | — | — | — |
| P1 | 治理侧按需只读抽检 review-1213 回执 | 把本轮 HEAD 与 `audit/review-1213/AUDIT-RECEIPT.md` 路径回传治理主会话；治理侧复跑 `project_selfcheck`/`check_drift` | 回执命令可复现、门禁全绿 | 治理侧（被动，不阻断本仓） |
| P2 | 发版前版本口径复核 | 业主发版时确认 `package.json` 版本与 `CHANGELOG` 一致，再由业主打 annotated tag `vX.Y.Z`；既有 `v1.3.0` 指向 `740efda` 不移动 | tag 指向 main 上过门禁的提交 | 业主 |
| P3 | Canvas 渲染人工冒烟清单化 | 填入示例 → 看预览 → 导出 ZIP → `ditto -x -k` 解包抽查；把结果写回 §4 | §4 有可照做的验收项与结果 | 无（需浏览器） |

## 3. 决策与坑

> 本节只写"现在仍成立"的取舍与可复现的坑；每个会话结束前补新坑，不写过程叙事。

### 3.1 最近决策

| ID | 决策 | 原因 | 记录位置 |
|---|---|---|---|
| W1-D01 | 版本唯一源定为 `package.json`，`package-lock.json` 作副本同步，README 只写指针 | 治理 VER-01/VER-02；避免多处手写版本号漂移 | `CHANGELOG.md` `[1.3.0]`、r01 回执 §2 |
| W1-D02 | W1 批次只改文档/配置/门禁，不改 `src/**` 与测试断言 | 治理提示词红线；业务代码无缺陷证据 | `audit/r01/AUDIT-RECEIPT.md` §5 |
| W1-D03 | C 档不建 `docs/` 地图、`project.md`、`DECISIONS.md`、`RELEASE.md`，也不新增 CI | T3/C 档最低要求 README + HANDOVER；纯前端本地工具无部署链路 | 本文件 §3.3 known_gaps |
| W1-D04 | 不移动既有 tag `v1.3.0`（指向 `740efda`） | 已发布 tag 不可移动（VER-14）；版本源对齐后保持 tag 不动 | r01 回执 §5 |
| review-1213-D01 | registry 登记上下游后按 API-01 补**指针式** `CONTRACTS.md`；不升 B 档、不改 registry | `docs/01` §2.1：C 档有上下游登记必须补契约（可指针式）；`tier/docs_grade` 变更属结构性变更，须业主/REQ，本仓不自行改 | `CONTRACTS.md`、回执 §2 |
| review-1213-D02 | 契约只写"文档级人工粘贴名单"，不虚增机器契约/schema/消费方测试 | 本仓无程序化读取 `name_nlp`，无真实机器接口；虚写即文档宣称与产物不一致（GOV-L0-6） | `CONTRACTS.md` §0 |
| review-1213-D03 | L1 自服务回执为**单文件**，命令与输出内联；不建 `audit/{轮次}/evidence/` | 批次口径「完整证据在项目仓回执」（`reports/audits/INDEX.md`）+ 回执模板 §3 内联；`evidence/` 仅属 L2 审计报告轮次目录（docs/appendix 05 A4.3），自建会让回执变成几十个文件的资产库存 | 回执 §3「证据组织」 |

### 3.2 坑（隐性知识，最重要）

| 症状 | 触发条件 | 原因 | 规避/解决 | 状态 |
|---|---|---|---|---|
| 预览与导出排版走样 | 新增/修改排版逻辑 | 曾同时维护 DOM 预览与 Canvas 导出两套布局参数 | 只改 `src/lib/canvasRender.ts`；预览与导出共用 `renderPageToBlob()` | 已修（无回归测试） |
| Safari 导出丢背景图 | 用 DOM 截图方案导出 | Safari 截图不绘制背景图 | Canvas 直接绘制（见 `src/lib/canvasRender.ts`），禁止回退 DOM 截图 | 已修（无回归测试） |
| 单文件构建双击后路由失效 | `file://` 直接打开 `dist/index.html` | BrowserRouter 在 `file://` 下无服务端路由 | 必须用 HashRouter（见 `src/main.tsx`） | 已修（无自动化测试） |
| 刷新后输入丢失 | 浏览器 localStorage 配额不足 | 背景图 dataURL 体积大，写入抛异常 | `savePersisted` catch 后降级只存文本与设置（见 `src/pages/Home.tsx`） | 已修（无回归测试） |
| 自检 FAIL：缺 CONTRACTS/漂移 | registry 登记上游或下游之后 | 文档包未随依赖登记补齐，`check_drift`/`audit_projects` 判 P2 | 依赖登记变更后立即跑 `project_selfcheck.py --project Name_Book --json`，按 API-01 补契约 | 已修（2026-12-13） |
| 交接文档"说假话" | 跨轮后未刷新 HANDOVER | HEAD/验证日期/待办状态停留在上一轮 | 每轮收尾刷新 §1/§2/§4；`check_handover.py --projects Name_Book` 复核 | 已修（2026-12-13） |
| `npm install` 失败 | 使用旧镜像 `npm.mirrors.msh.team` | 该镜像已失效 | 改用 `--registry=https://registry.npmmirror.com` | 规避中 |
| 解压导出的中文文件名乱码 | 用系统 `unzip` 解 ZIP | macOS 自带 unzip 编码 bug | 用 `ditto -x -k` 或 Python `zipfile` 验证 | 规避中 |
| 快速输入时预览略慢 | 连续输入名字 | 预览 250ms 防抖（设计取舍，非 bug） | 属预期行为，停止输入后刷新 | 规避中 |

### 3.3 已知缺口（known_gaps）

1. **无 Gen3 代码审计报告**：现有审计为 2026-12-01 规范化首轮（治理侧 `Name_Book-2026-12-01.md`）与 2026-12-13 自审回执；D3 代码质量、D9 资源性能未做独立审计。
2. **Canvas 渲染无自动化测试**：`src/lib/canvasRender.ts` 只能人工浏览器验证；纯函数单测仅覆盖 `src/lib/names.ts`（12 例）。
3. **无 CI 平台门禁**：仅本地 `scripts/check.sh`（test + tsc + lint）；构建 `npm run build` 需手动跑。
4. **可复现/供应链未覆盖**：未执行干净 clone 的 `npm ci`；`npm audit`/依赖漏洞未审计（需联网）。
5. **契约仅文档级**：`name_nlp → Name_Book` 是人工粘贴名单的文档级关系，无机器契约与消费方契约测试；若改为程序化读取上游产物，须走 API-05 工单流程。
6. **C 档豁免项**：无 `docs/` 文档地图、`project.md`、`DECISIONS.md`、`RELEASE.md`、`docs/requirements/`、`docs/requests/`（当前无跨仓变更）；`audit/` 仅有 r01 历史与 review-1213 回执。`CONTRACTS.md` 已按 API-01 补齐，不再属豁免项。
7. **二进制/图片内容未做隐私扫描**：`check_secrets.py` 为文本扫描，2026-12-13 定稿复核扫描 87 个文本文件、跳过 11 个二进制/超大/非文本文件（0 风险），`image/` 图片内容级审查未做。

## 4. 验证命令

> 在项目根执行；2026-12-13 实跑结果见下表，命令与输出可直接复核。

```bash
# 本地门禁（等价 AGENTS 提交前三件套，预计 60~120 秒）
scripts/check.sh

# 分步跑（排查失败时用）
npm run test && npx tsc -b && npm run lint
npm run build

# 治理侧只读自检（治理仓 yiAgent 与本仓同机：../yiAgent；机器根 /Users/wainshine/Workman）
cd ../yiAgent && export GOV_ROOT=/Users/wainshine/Workman
python3 scripts/project_selfcheck.py --project Name_Book --json
python3 scripts/audit_projects.py --projects Name_Book --no-write --skip-size --fail-on none
python3 scripts/check_handover.py --projects Name_Book
python3 scripts/check_drift.py --projects Name_Book
python3 scripts/check_test_gate.py --projects Name_Book
python3 scripts/check_secrets.py --path /Users/wainshine/Workman/Name_Book --fail-on none
```

| 验证项 | 命令 | 期望结果 | 上次结果 |
|---|---|---|---|
| 单测 | `npm run test` | exit 0；12/12 通过 | 2026-12-13 通过 |
| 类型检查 | `npx tsc -b` | exit 0，无输出 | 2026-12-13 通过 |
| Lint | `npm run lint` | exit 0 | 2026-12-13 通过 |
| 本地门禁 | `scripts/check.sh` | exit 0 | 2026-12-13 通过 |
| 构建 | `npm run build` | exit 0；`dist/index.html` 约 493 kB | 2026-12-13 通过 |
| 治理自检 | `project_selfcheck.py --project Name_Book --json` | `result: PASS`；P0/P1/P2=0；drift 0；handover ✅；secrets 0 | 2026-12-13 PASS（收口提交 `9d790b8` 上复跑；证据目录未跟踪时 `dirty=true`，回执提交后工作区 clean） |
| 仓体检 | `audit_projects.py --projects Name_Book --no-write --skip-size --fail-on none` | 问题 0 项，P0/P1/P2/P3=0；现有文档达 B-lite（registry 期望 C，`tier_ok=true`） | 2026-12-13 通过（收口提交 `9d790b8` 上复跑） |
| 交接检查 | `check_handover.py --projects Name_Book` | exit 0，不合格 0，无 ❌ | 2026-12-13 通过 |
| 文档漂移 | `check_drift.py --projects Name_Book` | exit 0，漂移 0 | 2026-12-13 通过 |
| 测试门禁 | `check_test_gate.py --projects Name_Book` | ✅（`--run` 可实跑） | 2026-12-13 通过 |
| 隐私扫描 | `check_secrets.py --path /Users/wainshine/Workman/Name_Book --fail-on none` | 0 风险 | 2026-12-13 通过（87 个文本文件，跳过 11 个二进制） |

## 5. 下一步第一个动作

**动作**：按 §2 P3 做一次 Canvas 人工冒烟——`npm run dev` 打开 http://localhost:3000，粘贴示例名单（如「浩然、子墨、宇航」）→ 上传背景图 → 看预览与导出是否一致 → 导出 ZIP → `ditto -x -k` 解包抽查中文文件名与页序，把结果补进 §4「上次结果」。

**为什么是它**：本轮自审/自修后工具链已全绿，唯一未自动验证的是 Canvas 渲染与导出产物（无自动化测试，只能人工）；不补这一步，交接里"渲染正常"就仍是无证据宣称。

**做完后的预期状态**：§4 新增一条人工冒烟结果（日期 + 导出页数 + 抽查结论）；`git status` 干净（结果写回 HANDOVER 后按 GIT-14 提交）；治理侧 `project_selfcheck` 仍为 PASS。

**如果做不下去**：先跑 `scripts/check.sh` 与 `npx vite --version` 确认依赖/环境；再按 README「环境坑」重启 dev 服务；仍不通则把失败画面/命令输出记入 HANDOVER §3.2 坑表并留待下一轮。
