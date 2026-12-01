# Name_Book 审计回执 — 2026-12-01

> 回执ID：`RCPT-Name_Book-20261201-01`｜对应报告：`reports/audits/Name_Book-2026-12-01.md`（报告ID `AUDIT-Name_Book-2026-12-01-r01`）
> 审计轮次：`r01`｜整改执行：W1 规范化整改会话（DSH，项目侧）｜回执提交：`2026-12-01`｜复验状态：待复验
> 整改基线：`740efda`（`reports/audits/Name_Book-2026-12-01.md`）｜整改提交 HEAD：`7f3210e`｜当前 HEAD：`fa3785c`（首版回执提交；本回执收口更新后为最后一条提交，HEAD 随后前进一条）
> 事实来源：`git log -1 --format=%H 740efda` = `740efda3191d73b78de44d693371c1e851721791`；整改提交 `7f3210e36547d1b58daaa4fdb63783fedaf3e769`

## 1. 整改总览

| 项 | 数量 | 说明 |
|---|---|---|
| 报告问题总数 | 3 | 对应报告第 4 节（P0=0、P1=0、P2=3、P3=0） |
| 已闭环 | 3 | 逐条见第 2 节 |
| 部分完成 | 0 | — |
| 未整改 | 0 | — |
| 申请豁免 | 0 | 无新增 L1 豁免；C 档不要求项见第 4 节与 HANDOVER §3.3，不计问题 |

一句话结论：报告 3 条 P2（`P2-D1-01`、`P2-D8-01`、`P2-D10-01`）全部闭环并附可复现证据；无 P0/P1；本回执为最后一条提交，等待治理侧 r02 复验。

## 2. 问题闭环明细

| 问题ID | 等级 | 整改动作（改了什么） | 修改文件 | commit | 复现/验证命令 | 实际结果 | 自查结论 |
|---|---|---|---|---|---|---|---|
| `P2-D1-01` | P2 | 按模板新建 `HANDOVER.md`：五段齐全 + `session_type`/`goal`/`audit_round=1`/`audit_baseline`/`known_gaps` 字段；决策与坑收编 AGENTS 真实坑 | `HANDOVER.md` | `7f3210e` | `cd ../yiAgent && export GOV_ROOT=/Users/wainshine/Workman && python3 scripts/check_handover.py --projects Name_Book` | 不合格 0；`✅ Name_Book`；exit 0 | 已闭环 |
| `P2-D8-01` | P2 | 版本对齐 1.2.0→1.3.0：`package.json` + 锁文件同步；README 版本改指针；CHANGELOG 补 `[1.3.0]`（只写已发生两提交）；不移动 tag | `package.json`; `package-lock.json`; `README.md`; `CHANGELOG.md` | `7f3210e` | `node -p "require('./package.json').version"`；`git tag --points-at HEAD`；`git tag --points-at 740efda` | `1.3.0`；锁文件第 3/9 行同为 `1.3.0`；README 第 3 行为指针；HEAD 无 tag、`v1.3.0` 仍指向 `740efda` | 已闭环 |
| `P2-D10-01` | P2 | 新建本回执并作为本批最后一条提交 | `audit/r01/AUDIT-RECEIPT.md` | 本回执提交（见 `git log -1 --format=%H -- audit/r01/AUDIT-RECEIPT.md`） | `git log -1 --format=%H -- audit/r01/AUDIT-RECEIPT.md` 与 `git rev-parse HEAD` 比对；`git status --porcelain` 为空 | 首版回执 `fa3785c` 已提交；本回执收口更新后为最后一条提交，提交后两命令输出一致（治理侧复验时执行） | 已闭环（待复验） |

## 3. 逐条证据

### 公共验证（本地门禁与构建，2026-12-01 实跑）

```text
命令：cd /Users/wainshine/Workman/Name_Book && ./scripts/check.sh
输出：[1/3] npm run test → ✓ src/lib/names.test.ts (12 tests)；Tests 12 passed (12)
      [2/3] npx tsc -b → 无输出（通过）
      [3/3] npm run lint → 无告警
      ✅ check.sh: 本地门禁全部通过
退出码：0

命令：npm run build
输出：dist/index.html  493.04 kB │ gzip: 145.68 kB；✓ built in 1.74s
退出码：0
```

### `P2-D1-01`（缺 HANDOVER.md，C 档必需）

- **原问题与证据**（引报告）：批次 `verify/Name_Book-handover.txt`：`check_handover 1.0.0｜项目 1｜不合格 1`，`❌ Name_Book / 缺 HANDOVER.md（DOC-04 / AGT-03）`。
- **整改后证据**：

```text
命令：cd /Users/wainshine/Workman/yiAgent && export GOV_ROOT=/Users/wainshine/Workman && python3 scripts/check_handover.py --projects Name_Book
输出：check_handover 1.0.0｜项目 1｜不合格 0
        ✅ Name_Book
退出码：0

命令：grep -c '^## ' /Users/wainshine/Workman/Name_Book/HANDOVER.md
输出：5（状态快照 / 待办 / 决策与坑 / 验证命令 / 下一步第一个动作 五段）

命令：grep -nE "session_type|goal|audit_round|audit_baseline|known_gaps" /Users/wainshine/Workman/Name_Book/HANDOVER.md
输出：第 4 行 session_type、第 5 行 goal、第 6 行 audit_round：1 / audit_baseline：740efda + 报告路径、第 8 行 known_gaps（含 Gen3 缺项/Canvas 无自动化测试/无 CI/C 档豁免项）
```

- **回归测试**：无代码变更（仅文档），沿用 `npm run test` 12/12 通过（见公共验证）。
- **关联变更**：CHANGELOG `[1.3.0]` 记录两提交已发生内容；CONTRACTS 不适用（C 档无对外契约）。

### `P2-D8-01`（版本口径 1.2.0 vs tag v1.3.0）

- **原问题与证据**（引报告）：`package.json` version=1.2.0、`package-lock.json` 第 3/9 行=1.2.0、README 头部 V1.2.0、CHANGELOG 最新 [1.2.0]，而 `git tag --points-at HEAD`=v1.3.0。
- **整改后证据**：

```text
命令：node -p "require('./package.json').version"
输出：1.3.0

命令：grep -n '"version"' package-lock.json | head -2
输出：3:  "version": "1.3.0",  /  9:      "version": "1.3.0",

命令：sed -n '3p' README.md
输出：> 版本：见 [package.json](package.json)（唯一源）

命令：grep -n "## \[1.3.0\]" CHANGELOG.md
输出：5:## [1.3.0] - 2026-09-04

命令：git tag --points-at HEAD   # 整改提交未打 tag
输出：（空）

命令：git tag --points-at 740efda
输出：v1.3.0   # 既有 tag 未移动

命令：grep -n "三处同步" AGENTS.md
输出：（无匹配；版本与发布节已改为"package.json 唯一源 + README 指针"）
```

- **回归测试**：`npx tsc -b`、`npm run lint` 均 exit 0（见公共验证）。
- **关联变更**：CHANGELOG `[1.3.0] - 2026-09-04`；README「版本见 package.json」；AGENTS「版本与发布」节同步。

### `P2-D10-01`（缺 audit/r01/AUDIT-RECEIPT.md 回执）

- **原问题与证据**（引报告）：`worktrees-status.txt` 中 Name_Book@740efda 行无 audit 回执；`git ls-files` 无 `audit/` 或回执。
- **整改后证据**：本文件 `audit/r01/AUDIT-RECEIPT.md` 已提交，且为本批最后一条提交；结构断言命令与期望：

```text
命令：git -C /Users/wainshine/Workman/Name_Book log -1 --format=%H -- audit/r01/AUDIT-RECEIPT.md
期望：等于 git rev-parse HEAD（本回执为最后一条提交）

命令：git -C /Users/wainshine/Workman/Name_Book status --porcelain
期望：输出为空
```

- **回归测试**：无代码变更；不涉及测试断言。
- **关联变更**：回执 ID `RCPT-Name_Book-20261201-01`，问题 ID 与报告第 4 节逐字一致。

## 4. 未闭环与豁免

| 问题ID | 状态 | 卡点 | 计划完成 | 申请豁免？ |
|---|---|---|---|---|
| — | 无未闭环问题（报告 3 条 P2 全部闭环） | — | — | 否 |

**C 档不要求项**（不计问题、不申请 L1 正式豁免；依据治理 `docs/01-文档体系.md` §2.1/§2.2 与提示词 §4「豁免」行，已登记 HANDOVER §3.3 known_gaps）：

- 不建 `docs/` 文档地图、`project.md`、`CONTRACTS.md`、`DECISIONS.md`、`RELEASE.md`、`docs/requirements/`、`audit/` 历史目录（C 档最低要求为 README + HANDOVER）；
- 测试零散（单测位于 `src/lib/names.test.ts`，无结构化 `tests/` 目录）；本轮新增本地门禁 `scripts/check.sh`，不新增 CI 平台配置。

## 5. 残留风险与说明

- **未提交改动**：无。提交后 `git status --porcelain` 为空；本回执即最后一条提交。
- **环境差异**：验证环境为本机 macOS + Node `v24.15.0` + npm `11.12.1`；未在干净 clone 上执行 `npm ci` 复现（首轮报告 D5 未覆盖项，见 HANDOVER §3.3）。
- **范围外发现**：首轮报告 §6 未覆盖项（D3 代码质量、D5 构建可复现、D9 资源性能、依赖供应链/漏洞、二进制内容扫描）不在本次整改范围；本轮按红线未改 `src/**`、未改测试断言、未移动 tag、未改依赖版本。
- **版本与 tag**：`package.json`/`package-lock.json`/README/CHANGELOG 已对齐 1.3.0；既有 tag `v1.3.0` 仍指向整改前基线 `740efda`，本轮不移动、不新打 tag（业主发版时另行打 tag）。
- **隐私**：本轮改动不含凭据/密钥/真实个人信息；`.gitignore` 新增 `.env`/`.env.*`/`*.pem`/`*.key`；`git ls-files` 无 `.env`/`.pem`/`.key`；`check_secrets.py --path /Users/wainshine/Workman/Name_Book --fail-on none` 0 风险（84 个文本文件、跳过 11 个二进制/超大/非文本）。README 示例名为虚构占位，无真实姓名/手机号/证件号入库。

## 6. 验收记录（治理仓 ACCEPTANCE 为准）

| 复验项 | 做法 | 结果 |
|---|---|---|
| 抽查 `P2-D8-01` | `node -p "require('./package.json').version"`；`sed -n '3p' README.md`；`git tag --points-at 740efda` | 待复验（自查：1.3.0 / 指针 / v1.3.0 未动） |
| 抽查 `P2-D1-01` | `python3 scripts/check_handover.py --projects Name_Book` | 待复验（自查：不合格 0，exit 0） |
| 抽查 `P2-D10-01` | `git log -1 --format=%H -- audit/r01/AUDIT-RECEIPT.md` 与 `git rev-parse HEAD` 比对；`git status --porcelain` 为空 | 待复验（结构断言） |
| 复现证据有效性 | 第 3 节命令均可独立运行，输出与回执一致 | 待复验 |
| 是否引入新问题 | `python3 scripts/audit_projects.py --projects Name_Book --no-write --fail-on none` | 待复验（自查：问题 0 项，P0=0/P1=0/P2=0/P3=0） |

- 复验人：治理主会话（L2）｜复验日期：待定｜结论：待定（本回执不代替审计验收；未经 r02 复核与 L3 签字，不得宣布验收通过）
- 签字：以治理仓 `reports/w1-dispatch/ACCEPTANCE.md` 为准。
