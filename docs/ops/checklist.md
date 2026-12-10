# FlowchartAI · rapduo 九步清单

更新：2026-12-10。状态：✅ 有了　🟡 部分　❌ 没有　⏸ 现在还用不上（写明什么时候开）

| # | 原版这一步 | 状态 | 证据（文件、数字、链接） | 缺什么、下一步 | 日期 |
| --- | --- | --- | --- | --- | --- |
| 1 | 访问到付款的数据连起来（服务器报付款、第一次来源、排除测试号和机器人） | 🟡 | Site Insights `flowchart`：13 种事件，付款由 Waffo 回调从服务器报（`insights-payment.ts`），测试号排除，爬虫另记（PR #37）；说得出每一单从哪来（`funnel.md`） | Creem 续费 / 退款没进来；首次来源 cookie 30 天（原版 1 年）；付款框不带触发原因、结账不带档位 | 2026-12-10 |
| 2 | 给 AI 看数和动手的工具 | 🟡 | 读：`site_insights.py`（catalog / query / export）、Plausible API、`bwt`；动手：仓库 + Vercel CLI | GSC MCP 读 `sc-domain:flowchartai.org` 报 403（要给 927 账号加权限）；Creem 后台没登录；读生产环境变量被自动模式拦；没有「今天对昨天同时段」的现成查询 | 2026-12-10 |
| 3 | 运营手册 + 授权表 + 决策日志 | ✅ | `docs/ops/CLAUDE.md`、`decisions.md`（D1 站长原话、D2）、`AGENTS.md` 指过来 | D1 原话要补原句；生产部署算不算「做完再汇报」等站长一句话 | 2026-12-10 |
| 4 | 实验系统（每天约 4 单再开收入实验） | ⏸ | 模块已建好、默认关（`docs/analytics-experiments.md`）：首页标题、模块顺序、小积分包价格 | 现在约每月 1–3 单，到每天约 4 单再开；搜索实验随时可开 | 2026-12-10 |
| 5 | 看数：最大流失，按设备 / 来源 / 市场拆，扣手续费 | 🟡 | 30 天漏斗按设备、来源拆了（`funnel.md`）；最大流失：11-24 起生成 0 成功；其次付款框 → 结账 1% | Waffo 费率没查到；14 / 30 / 45 天三个窗口等有单再用 | 2026-12-10 |
| 6 | 告警和回滚（平时每 6 小时 ≥4 单再开） | ❌ | 按单数的告警现在用不上；但这次生成坏了 17 天没人发现 | 先加一条不看单数的：开始生成有、拿到图为 0 超过 2 小时就报（交 `mksaas-build` 会话做） | 2026-12-10 |
| 7 | 拉流量：热点页 + 内页 + 外链 + 助手会引用的内容 | 🟡 | 外链：建了 `backlinks/products/flowchartai`，DR 6，今天提交 1/10（whatsthebigdata.com）；Trends：「flowchart maker from code」飙升，code to flowchart US 720/月、首页全是 Facebook / Quora / YouTube（空位）；热点页 0 | 内页 `/code-to-flowchart` 待建（生成修好后再上，不然来了也出不了图）；GSC 权限 | 2026-12-10 |
| 8 | 客服按政策（policy.md 和线上退款页一致） | ✅ | `policy.md` 和线上 /terms「Refund Policy」逐条对过（Waffo 首购 7 天积分未用；Creem 首订 14 天） | 线上没有单独的 /refund 页（改法律页要问站长）；12-10 那单可能来退款 | 2026-12-10 |
| 9 | 每次发布同一套检查 | 🟡 | `build-execution-discipline` + `qa-acceptance`；发布流程在记忆 `flowchartai-release-workflow`（本地 prebuilt 部署，先对 `main`） | 没有 `/api/version`（线上 404），部署后核对靠 `vercel ls --prod`；最近一次线上检查：没有记录 | 2026-12-10 |
