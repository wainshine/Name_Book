# Name_Book 审计回执 — 2026-12-13

> 回执ID：`RCPT-Name_Book-20261213-01`｜对应报告ID：`none`（业务仓自服务回执；本轮无治理审计报告，自审不替代 L2）
> 审计轮次：`review-1213`｜整改执行：review-1213 存量治理自服务会话（DSH，项目侧）｜回执提交：`2026-12-13`｜复验状态：待复验（自审结论，不替代独立复验）
> 整改基线：`a0042a9`（本轮自检前 HEAD）｜整改提交：`fb53c6c`｜收口提交（证据采集与交接修正）：`9d790b8`｜回执提交：`142a4ba`｜末次修正提交：见 `git log -1 --format=%h`（本回执末次更新）｜当前 HEAD 以 `git rev-parse HEAD` 为准
> 自检：`cd ../yiAgent && python3 scripts/project_selfcheck.py --project Name_Book --json` → `result: PASS`（输出摘要见 §3；原始输出见 `audit/review-1213/evidence/selfcheck-{before,after}.json`）
> 环境注记：任务提示词给出的治理仓路径 `/Users/wainshine/newAI/yiAgent` 在本机**不存在**；`python3 scripts/machine_profile.py` 输出 `machine=workman / root=/Users/wainshine/Workman / repo=/Users/wainshine/Workman/yiAgent`，本轮按实际路径只读调用治理脚本，未改治理仓任何文件。

## 1. 整改总览

| 项 | 数量 | 说明 |
|---|---|---|
| 报告问题总数 | 0 | 本轮无治理报告；下列 3 项为自审（脚本自检 + 人工核对）新增问题，见第 2 节 |
| 自审发现问题 | 3 | P2=2、P3=1 |
| 已闭环 | 3 | 逐条见第 2 节 |
| 部分完成 | 0 | — |
| 未整改 | 0 | — |
| 申请豁免 | 0 | 无新增 L1 豁免；C 档不要求项见第 4 节与 HANDOVER §3.3，不计问题 |

一句话结论：自审发现 3 项（P2×2、P3×1）已全部闭环；整改后 `project_selfcheck` PASS、`audit_projects` P0/P1/P2/P3=0、`check_drift` 漂移 0、`check_handover` ✅、`check_secrets` 0 风险；本回执为自审，不替代 L2。

## 2. 问题闭环明细

> 无治理报告，故自审问题按审计报告模板的 `P<级别>-D<维度>-<NN>` 命名（来源：2026-12-13 `project_selfcheck` 与人工核对，非报告编号）。

| 问题ID | 等级 | 整改动作（改了什么） | 修改文件 | commit | 复现/验证命令 | 实际结果 | 自检结论 |
|---|---|---|---|---|---|---|---|
| `P2-D6-01` | P2 | 新增指针式 `CONTRACTS.md`（读谁/谁读我/不变量/格式版本/兼容承诺/失败模式/样例），明确 `name_nlp` 上游为文档级人工粘贴名单、无机器契约；README/AGENTS 补指针 | `CONTRACTS.md`; `README.md`; `AGENTS.md` | `fb53c6c` | `cd ../yiAgent && python3 scripts/check_drift.py --projects Name_Book`；`python3 scripts/audit_projects.py --projects Name_Book --no-write --skip-size --fail-on none` | 漂移 0 项（exit 0）；问题 0 项（P0/P1/P2/P3=0，exit 0） | 已闭环 |
| `P2-D10-01` | P2 | 重写 HANDOVER 五段：`audit_round=review-1213`/`audit_baseline=a0042a9`、HEAD 不再写死过期哈希、r02 已 PASS 从待办移入完成、known_gaps 不再宣称无 CONTRACTS；修正更新时间；按实跑证据改写验证表 | `HANDOVER.md` | `fb53c6c`; `9d790b8` | `cd ../yiAgent && python3 scripts/check_handover.py --projects Name_Book`；`grep -n "audit_round\|review-1213\|r02" HANDOVER.md` | `不合格 0 / ✅ Name_Book`（exit 0）；字段与待办口径已按事实更新 | 已闭环 |
| `P3-D1-01` | P3 | README 文档地图补 `CONTRACTS.md`；AGENTS 提交授权补 review-1213 批次（限批、不 push）；CHANGELOG 补「未发布」治理条目 | `README.md`; `AGENTS.md`; `CHANGELOG.md` | `fb53c6c` | `grep -n "CONTRACTS" README.md AGENTS.md`；`grep -n "review-1213" AGENTS.md CHANGELOG.md` | README 第 87 行、AGENTS 第 22/75 行、CHANGELOG 第 9–11 行均命中 | 已闭环 |

## 3. 逐条证据

### 公共验证（整改提交 `fb53c6c` + 收口提交 `9d790b8`，2026-12-13 21:53–21:55 实跑）

```text
命令：cd /Users/wainshine/Workman/Name_Book && ./scripts/check.sh
输出：[1/3] vitest run → Test Files 1 passed；Tests 12 passed (12)
      [2/3] npx tsc -b → 无输出
      [3/3] eslint . → 无告警
      ✅ check.sh: 本地门禁全部通过
退出码：0

命令：npm run build
输出：dist/index.html  493.04 kB │ gzip: 145.68 kB
      ✓ built in 2.02s
退出码：0

命令：cd /Users/wainshine/Workman/yiAgent && export GOV_ROOT=/Users/wainshine/Workman && \
      python3 scripts/project_selfcheck.py --project Name_Book --json
输出：result: PASS（head 9d790b8）
      audit_projects   issues=0 P0=0 P1=0 P2=0
      check_handover   ✅ Name_Book
      check_drift      ✅ 未发现文档漂移
      check_secrets    check_secrets: 0 项风险
      check_test_gate  ✅ Name_Book: bash scripts/check.sh（未执行，--run 可验证）
退出码：0
```

> `selfcheck-after.json` 的 `dirty=true` 仅因未跟踪的本回执证据目录（`audit/review-1213/`）；`audit_projects` 的 P3 工作区项按“已跟踪文件未提交”计，故为 0。回执提交后工作区为 clean（见 §6）。

**证据快照（sha256，2026-12-13 保存）**：

| 文件 | sha256 |
|---|---|
| `evidence/selfcheck-before.json` | `c82f25c4416cba6c1267bdcb984c1d1517e7d055add8f2eed1d293c219f6872d` |
| `evidence/selfcheck-after.json` | `7308cbe9d1f0f7cde9920cac07609cbad2ba18291506a183f6de7f3d1b763da7` |
| `evidence/audit-projects-before.json` | `44cde128b75f9974a63cbfb55fa29100af5d116fc36eee800e72d5c111322c46` |
| `evidence/audit-projects-after.json` | `202cdf00609ec712cf4e5cea754bc8b95b1ad80a347df485008b6e7f0338aef7` |
| `evidence/drift-before.txt` / `drift-after.txt` | `fb7f54ca9abc27281f1c18aca2b648f40ed909b5cf67a9795be169da0423528c` / `07b49bd79246ca899acf27b460cbe54ebf4d2b11a62ccc6a4cfb790604bb8b1a` |
| `evidence/handover-before.txt` / `handover-after.txt` | `a5281d26cafb626b1c434a20dabd881ad2acd33feb2cc55c32c058af050f394f` / `a5281d26cafb626b1c434a20dabd881ad2acd33feb2cc55c32c058af050f394f` |
| `evidence/secrets-before.txt` / `secrets-after.txt` | `2e8611022de52ae1be1fe17d18d85db591b71745e5063aa7fbdd222cc0494798` / `e3e4f2f0fde255dc78df09bff2a77c4eaa62594e303b66a3209c89bb189661a5` |
| `evidence/test-gate-after.txt` | `bd17a7235aa7cac46d90eef4269f486bbed63cf6efc61c1f4ba009a352e00bb4` |
| `evidence/check-sh-output.txt` / `build-output.txt` | `e1e369d036c7276506b23c19c35c1b0776d37977729c1e5b6cbadbc88619a91b` / `864e5040b2897b03ea23242a8aeb229ff0df17f8e42f86e2eb5d08c96d260df5` |

### `P2-D6-01`（registry 登记上游后缺 `CONTRACTS.md`，API-01/API-02）

- **原问题与证据**：
  - `evidence/selfcheck-before.json`：`result: FAIL`（head `a0042a9`），`audit_projects` 退出码 0 但 `issues=1 P0=0 P1=0 P2=1`，`check_drift` 退出码 1。
  - `evidence/audit-projects-before.json`：`issue_by_check={"contracts":1}`，明细 `{"check":"contracts","rule":"API-01","severity":"P2","detail":"缺少 CONTRACTS.md（根或 docs/；无契约也要写“当前无对外契约+依据”）"}`。
  - `evidence/drift-before.txt`：`[contracts] CONTRACTS.md — T0/T1 或有上下游的仓必须有 CONTRACTS.md（API-01）`，`退出码 1`。
  - 事实依据：`registry/projects.yaml` 本仓条目 `upstream: [name_nlp]`（2026-12-13 业主订正，`registry/projects.yaml:522`）；治理 `docs/01-文档体系.md` §2.1：C 档有上下游登记按 API-01 必须有 `CONTRACTS.md`（可指针式）。
- **整改后证据**：

```text
命令：cd /Users/wainshine/Workman/Name_Book && wc -l CONTRACTS.md && grep -n '^## ' CONTRACTS.md
输出：128 CONTRACTS.md
      8:## 0. 连接方式声明（API-03）
      14:## 1. 读谁（上游输入）
      25:## 2. 谁读我（本仓输出）
      43:## 3. 不变量
      53:## 4. 格式版本
      59:## 5. 兼容承诺
      66:## 6. 失败模式（含超时与重试）
      81:## 7. 数据与产物格式
      98:## 8. 样例
      124:## 9. 变更记录

命令：cd ../yiAgent && python3 scripts/check_drift.py --projects Name_Book
输出：check_drift 1.1.0｜项目 1 个｜漂移 0 项
      ✅ 未发现文档漂移
退出码：0

命令：python3 scripts/audit_projects.py --projects Name_Book --no-write --skip-size --fail-on none
输出：{'P0': 0, 'P1': 0, 'P2': 0, 'P3': 0}，issue_total=0；achieved_tier=B-lite（registry 期望 C，tier_ok=true）
退出码：0
```

- **回归测试**：无代码变更（仅文档）；`npm run test` 12/12、`npx tsc -b`、`npm run lint` 均 exit 0（见公共验证）。
- **关联变更**：CHANGELOG `[未发布]` 第 9 行；CONTRACTS §9 变更记录；HANDOVER 决策 `review-1213-D01/D02`。

### `P2-D10-01`（HANDOVER 状态与事实漂移）

- **原问题与证据**（`git show a0042a9:HANDOVER.md`）：
  - 第 15 行：`Git 分支 / HEAD | main / fa3785c`，而实际 HEAD 为 `a0042a9`；
  - 第 41 行：P1「治理侧 r02 复核」仍列待办，但治理侧已记 **W1 复验 PASS（2026-12-02）**（`registry/projects.yaml` 本仓 `note`；`docs/machines/workman.md` §2 记“通过×2（slcxj、Name_Book，其中 Name_Book 为 PASS）”）；
  - 第 55 行 W1-D03、第 76 行 known_gaps 仍宣称「C 档不建 CONTRACTS.md」，与本轮 API-01 要求冲突；
  - 头部更新日期/最近验证仍停在 2026-12-01。
- **整改后证据**：

```text
命令：grep -n "audit_round\|review-1213\|r02\|治理侧按需" HANDOVER.md
输出：6:> audit_round：`review-1213`｜audit_baseline：`a0042a9 / audit/review-1213/AUDIT-RECEIPT.md`
      4:> 更新者：review-1213 存量治理自服务会话（DSH）｜session_type：主会话（自审 → 自修 → 自验）
      42:| P1 | 治理侧按需只读抽检 review-1213 回执 | ...（被动，不阻断本仓）
      58:| review-1213-D01 | ... 补指针式 CONTRACTS.md；不升 B 档、不改 registry ...
      （待办表已无“r02 复核”；r02 PASS 记入 §1 最近完成第 5 条）

命令：cd ../yiAgent && python3 scripts/check_handover.py --projects Name_Book
输出：check_handover 1.0.0｜项目 1｜外围豁免 0｜不合格 0
      ✅ Name_Book
退出码：0

命令：grep -n "更新：" HANDOVER.md | head -1
输出：3:> 文档ID：`NB-HO-001`｜状态：生效｜归属：主会话｜生效：`2026-12-01`｜更新：`2026-12-13 21:55`
```

- **回归测试**：无代码变更；`check_handover` 与 `check_drift` 均 exit 0。
- **关联变更**：CHANGELOG `[未发布]` 第 10 行；HANDOVER §3.1 新增 `review-1213-D01/D02`；`9d790b8` 修正更新时间与验证表口径。

### `P3-D1-01`（README/AGENTS/CHANGELOG 文档地图与授权未同步）

- **原问题与证据**：`git show a0042a9:README.md`「相关文档」仅 AGENTS/HANDOVER/CHANGELOG 三条；`git show a0042a9:AGENTS.md` 提交授权仅 W1 批次；`CHANGELOG.md` 无 review-1213 记录。
- **整改后证据**：

```text
命令：grep -n "CONTRACTS" README.md AGENTS.md
输出：README.md:87:- [CONTRACTS.md](CONTRACTS.md)：对外契约（上下游、不变量、失败模式；本仓无机器契约，指针式）
      AGENTS.md:22:- **对外契约**：`CONTRACTS.md`（指针式）——上游 `name_nlp` 是文档级人工粘贴名单，无机器契约；改程序化读取须走跨仓工单

命令：grep -n "review-1213" AGENTS.md CHANGELOG.md
输出：AGENTS.md:75:- 提交授权：默认由业主提交；W1 规范化整改批次、review-1213 存量治理自服务批次按治理提示词授权 Agent 提交（作者 `yiAgent <yiAgent@local>`，body 末两行 ...），授权仅限对应批次；不 push
      CHANGELOG.md:9/10/11: [未发布] 三条治理条目（CONTRACTS/文档指针/回执）
```

- **回归测试**：文档链接存在性检查（见 §6 抽查项）；无代码变更。
- **关联变更**：README 文档地图、AGENTS 提交授权、CHANGELOG `[未发布]`。

## 4. 未闭环与豁免

| 问题ID | 状态 | 卡点 | 计划完成 | 申请豁免？ |
|---|---|---|---|---|
| — | 无未闭环问题（自审 3 项全部闭环） | — | — | 否 |

**C 档不要求项**（不计问题、不申请 L1 正式豁免；依据治理 `docs/01-文档体系.md` §2.1/§2.2，已登记 HANDOVER §3.3）：

- 不建 `docs/` 文档地图、`project.md`、`DECISIONS.md`、`RELEASE.md`、`docs/requirements/`、`docs/requests/`（当前无跨仓变更）；`CONTRACTS.md` 已按 API-01 补齐，**不再属豁免项**；
- 测试零散（单测位于 `src/lib/names.test.ts`，无结构化 `tests/` 目录）；不新增 CI 平台配置，使用本地 `scripts/check.sh`。

> `audit_projects` 对 C 档仍提示 `requests`（API-10）warning：本仓无待发跨仓变更，不建工单目录；若后续改为程序化读取 `name_nlp` 产物，再按 API-05 建 `docs/requests/` 工单（已写入 CONTRACTS §0/§5）。

## 5. 残留风险与说明

- **未提交改动**：本回执、`audit/review-1213/evidence/` 与末次复核修正为同批提交；末尾提交后 `git status --porcelain` 为空（见 §6 验收抽查）。
- **环境差异**：验证环境为本机 macOS + Node `v24.15.0` + npm `11.12.1`；未在干净 clone 上执行 `npm ci` 复现（D5 未覆盖，HANDOVER §3.3 已登记）。
- **治理仓路径差异**：提示词给出的 `/Users/wainshine/newAI/yiAgent` 在本机不存在；实际治理仓为 `/Users/wainshine/Workman/yiAgent`（`machine_profile.py` 输出）。本轮未改/未提交/未 push 治理仓任何文件。
- **范围外发现**：D3 代码质量、D9 资源性能未做独立审计；依赖供应链/漏洞（`npm audit`）未审计；`check_secrets` 为文本扫描，跳过二进制/超大/非文本文件（§3 自检快照时 94 个文本文件/12 个跳过；回执与证据入库后为 103 个文本文件/11 个跳过，均 0 风险），`image/` 图片内容级审查未做。
- **版本与 tag**：本轮为文档/治理整改，不升版本（仍 `1.3.0`，唯一源 `package.json`），不移动既有 tag `v1.3.0`（仍指向 `740efda`），不新打 tag。
- **隐私**：本轮改动不含凭据/密钥/真实个人信息；`check_secrets.py --path /Users/wainshine/Workman/Name_Book --fail-on none` 0 风险；新增 `CONTRACTS.md` 样例均为虚构占位名。
- **自审属性**：本回执为 L1 自审 + 自修 + 自验，不是独立 L2；不得据此宣布验收通过或发版放行。

## 6. 验收记录（待独立复验；自审不代签）

| 复验项 | 做法 | 结果 |
|---|---|---|
| 抽查 `P2-D6-01` | `cd ../yiAgent && python3 scripts/check_drift.py --projects Name_Book`；`python3 scripts/audit_projects.py --projects Name_Book --no-write --skip-size --fail-on none` | 待复验（自审：漂移 0、问题 0） |
| 抽查 `P2-D10-01` | `python3 scripts/check_handover.py --projects Name_Book`；`grep -n "audit_round\|r02" HANDOVER.md` | 待复验（自审：不合格 0；无 r02 待办） |
| 抽查 `P3-D1-01` | `grep -n "CONTRACTS" README.md AGENTS.md`；`grep -n "review-1213" AGENTS.md CHANGELOG.md` | 待复验（自审：均命中） |
| 复现证据有效性 | 第 3 节命令可独立运行；证据文件 sha256 与 §3 表一致 | 待复验（自审：命令均实跑；快照已留 `evidence/`） |
| 是否引入新问题 | `python3 scripts/audit_projects.py --projects Name_Book --no-write --skip-size --fail-on none` | 待复验（自审：问题 0 项，P0/P1/P2/P3=0） |
| 工作区收口 | `git status --porcelain`；`git log -1 --format=%H -- audit/review-1213/AUDIT-RECEIPT.md` 与 `git rev-parse HEAD` 比对 | 待复验（自审：回执提交 `142a4ba`；末次修正提交后工作区 clean，复核时执行并比对） |

- 复验人：独立 L2/治理侧只读抽检（本轮无牵头会话）｜复验日期：待定｜结论：自审通过，待独立复验；未经复验不得宣布验收通过。
- 签字：本回执不代签；验收结论以治理侧按需复核记录为准。
