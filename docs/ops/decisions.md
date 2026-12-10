# FlowchartAI 决策记录

最新的在最上面。每条四部分：决定（谁定的、原话）、数据、改动、之后。站长原话照抄；没找到原话的写「原话待补」，不编。「之后」一栏到期回来补，它最重要。

## D7 · 2026-12-11 · 上线内页 /ai-workflow-diagram-generator

- 决定：运营这边（D1 授权，过第 9 步检查直接上线）。
- 数据：GSC 90 天 ai workflow diagram / workflow ai generator / ai workflow generator 等约 2,000 次展示，全落在首页，位置 5–7，点击率约 1%；美国月搜 40–90 每个；Trends 3–5 月高峰后低位平稳。首页结果：主词没人专门做（open），workflow ai generator 有一个小站 #3。
- 改动：PR #45（合并 e8800f9），部署 flowchartai-ohsryxbfl → flowchartai.org。进 sitemap、llms.txt、页脚；flowchart-symbols-guide 正文加一条内链（只加链接，标题描述 H1 没动）。检查：生产构建通过；线上 200、标题和 canonical 对、FAQ 结构化数据；1366 和 375 看过，无横向滚动；IndexNow 200。没测：登录后真生成一次。
- 风险：首页现在排这些词 5–7，新页可能和首页抢。D+14 看两页各自的位置，新页没起来、首页掉了就撤回新页。
- 之后：2026-12-14 收录；2026-12-25 GSC 两页位置和点击；2027-01-08 注册。

## D6 · 2026-12-10 · 上线内页 /code-to-flowchart

- 决定：运营这边（D1 授权：内页做完、过第 9 步检查直接上线）。站长同日在对话里回「Yes, merge and deploy」。
- 数据：Trends 30 天「flowchart maker from code」飙升；code to flowchart 美国约 720 次/月，首页结果是 Facebook / Quora / YouTube，没有专门的工具页。
- 改动：PR #39（合并提交 51906e6），部署 flowchartai-ozlvs1mhd → flowchartai.org。页面带代码框 + 语言选择，走现有文字生成流程；进 sitemap、llms.txt、页脚；algorithm-and-flowchart 博客加一条内链。检查：生产构建通过；线上 200、标题和 canonical 对、有 FAQ 结构化数据；1366 和 375 宽看过，手机无横向滚动；IndexNow 202。没测：登录后真生成一次（本地没测试号）。
- 之后：2026-12-13 看收录；2026-12-24 看 GSC 有没有 code to flowchart 的展示和点击；2027-01-07 看这页带来的注册。

## D5 · 2026-12-10 · 不充 OpenRouter，生成换成我们的 OpenAI（gpt-6.2-sol，medium 推理）

- 决定：站长 12-10（`~/knowledge/decisions.md` 暂无这一条，原话照抄）：「我们直接换openai，图片文字都可以直接openai啦…模型直接用6.2 sol medium就好了」；不再充 OpenRouter，用 OpenAI 赠送额度，没成本。
- 数据：见 D3（11-24 起生成 0 成功；OpenRouter 充 $143、用 $143.17）。API 模型列表里真实 ID 是 `gpt-6.2-sol`。本地真跑：文字 12 秒 16 个形状扣 11 积分，图片 22 秒 12 个形状扣 4 积分。
- 改动：PR 分支 `claude/openai-switch-783056`（提交 0c3726e）：Mastra 智能体里换成 AI SDK 的 OpenAI 提供方（Responses API），文字和图片都用 `gpt-6.2-sol`、reasoning effort = medium；去掉 OpenRouter 路由。积分照旧价：文字按原 V4 Pro 费率、图片按原 Seed 2.0 Mini 费率，推理 token 不计费（以前这两个模型都关着思考），所以用户每张图花的积分和以前差不多。生产要加环境变量 `OPENAI_API_KEY`（Vercel → flowchartai → Settings → Environment Variables，Production）。
- 已知缺口：线上没有用测试号在页面上跑文字 / 图片（Ego 里没登录测试号，生产库查测试号被拦，不能在线上输密码）；主会话定改为：上线后看服务器日志有没有 OpenAI 报错 + Site Insights `result_delivered` / `cost_recorded` 几小时内有没有真实用户结果，没有就回滚。
- 之后：2026-12-13 看 Site Insights `result_delivered` 每天是否回到以前约 54 次、`cost_recorded` 约 70；2026-12-17 再看一次并看那位 $9 印尼买家是否成功生成（D4）。没回来就查服务器日志 `flowchart-diagnostics`。
  - 12-10 21:08 首次回看：部署（16:56）后 7 次生成开始、7 次交付（100%），`cost_recorded` 19；11-24 以来第一次大于 0。生成恢复（看到的数）。每天的量 12-13 再看。

## D4 · 2026-12-10 · 不主动退款；12-10 那位 $9 买家不退

- 决定：站长 12-10（`~/knowledge/decisions.md` 暂无这一条，原话照抄）：「用户没要求就不退款，不要主动提退款。那位 $9 的印尼买家不退，生成恢复后他的积分照常能用。以后退款只在客户自己提出时按 policy.md 处理。」
- 数据：12-10 15:09 一笔 $9 Starter（印尼，Google），付款时生成正坏着。
- 改动：`policy.md` 加「只在客户自己提出时处理退款」。
- 之后：生成恢复后看这位买家有没有成功生成（Site Insights `result_delivered`，按 person）。

## D3 · 2026-12-10 · 生成 17 天 0 成功：先停内页上线，报站长充值 OpenRouter

- 决定：运营会话。充值是花钱，按授权表先问站长；在修好之前不上新内页、不加外链量（来了也出不了图）。外链今天这 1 条照常（指首页，不花钱）。
- 数据：Site Insights `result_delivered` 和 `cost_recorded` 11-24 起每天 0（之前约 54 / 77）；Plausible「Flowchart Export Ready」同样 0；11-14 后没有部署；站长 OpenRouter 账户充值 $143、已用 $143.17。
- 改动：无代码改动。写进 `funnel.md`、`log/2026-12-10.md`，发消息给主会话。
- 之后：充值后 1 小时内看 `result_delivered` 是否恢复；12-17 看付款框和付款是否回到 11 月中旬水平（每天约 12 次付款框）。
  - 12-10：没充值，换成了 OpenAI（D5），换完 4 小时内交付恢复（7/7）。

## D2 · 2026-12-10 · 第 7 步第一天：外链从首页开始，内页先报机会不上线

- 决定：运营会话（在授权表内）。外链属于「自己做」；内页要部署生产，本轮主会话交代「不在这一轮里部署到生产」，所以只出候选卡给站长勾。
- 数据：Ahrefs DR 6.0（Domain Rating by Ahrefs，2026-12-10）；外链账本里 FlowChart 之前没有产品档案。Trends 30 天：「flowchart maker from code」「online flowchart maker free without login」飙升；US 搜索量 code to flowchart 720/月（竞争低，CPC $12）、flowchart symbols and meanings 590/月。
- 改动：建 `backlinks/products/flowchartai/product.json`（每天 10 个、只发首页），算了相似度；今天 7 个目录站 + 1 个博客评论交给 Codex。
- 之后：2026-12-17 看外链 live 和收录数；2026-12-24 看 GSC 有没有新的引荐和首页排名变化（GSC 权限先要修好）。

## D1 · 2026-12-10 · FlowChart 进第一批每天运营的 5 个站，由 AI 全权接手

- 决定：站长。原话（`~/knowledge/decisions.md` 2026-12-10）：「FlowChart 交给我全权接手（站长：改起来方便）；真钱、退款还是站长定。」「按公式算的天花板只作参考，实际一定远高于它（站长：FlowChart 以前的 MRR 就远不止公式给的 $100/月）。」退款：「原版允许 AI 每天自己退 1 笔 这个也可以的，多了的来找我」。
- 授权：全权接手的站，修复、内容、页面、布局过了第 9 步检查就直接上线，记一条 D，做完再汇报；价格、花钱、删客户数据、法律页先问（site-ops 技能「工作规矩」第 3 条，站长 12-10：「后续不要再出现这些问题」）。
- 数据：Site Insights（2026-10-26 起）约 2 万次页面访问、2,117 次注册、478 次付款框、9 次去结账、3 笔付款；约 5.5 万账号、14 个 Creem 续费订阅。
- 改动：建 `docs/ops/`（手册、九步清单、决策、实验、漏斗、政策、日志）；`AGENTS.md` 指到 `docs/ops/CLAUDE.md`。
- 之后：2027-01-07（TAN-682 回看）：每天真人访客、注册、付款对比 12-10 前 30 天的基线（`funnel.md`）。
