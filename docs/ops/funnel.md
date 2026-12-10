# FlowchartAI 漏斗

Site Insights 站点 `flowchart`，时区 Asia/Shanghai，测试号已排除（`include_qa=false`）。人 = `person`（登录后匿名访问归到同一个账号）。渠道按第一次 `page_view` 的 `source` 算；`Unknown` 当「直接」。机器人：AI 和搜索爬虫单独记在 bot-hits（PR #37），不在 `page_view` 里。

## 事件（都有，2026-10-26 起）

| 步 | 事件 | 从哪来 | 备注 |
| --- | --- | --- | --- |
| 1 到达 | `page_view`（device、source、entry_path、country） | 浏览器 | 首次来源 cookie 只存 30 天（原版 1 年） |
| 2 注册 | `signup_completed` | 服务器（user 表） | |
| 3 开始生成 | `task_started` | 服务器（billing_tasks 建行） | 一次生成可能有多行（重试） |
| 4 拿到图 | `result_ready`（浏览器）、`result_delivered`（服务器，任务结账时） | | |
| 5 看到付款框 | `paywall_viewed` | 浏览器 → growth_events | 不带触发原因 |
| 6 去结账 | `checkout_handoff` | 服务器 | 不带选了哪一档 |
| 7 付款 | `payment_succeeded`（provider、amount_micros） | **服务器，Waffo 回调** | Creem 老订阅续费**没进来** |
| 退款 | `refund_succeeded` | 服务器 | 还没出现过 |
| 成本 | `cost_recorded` | 服务器（任务结束时的模型调用） | |

## 基线：2026-11-10 至 12-09（30 天）

| 步 | 人 | 上一步到这一步 |
| --- | --- | --- |
| 到达 | 4,575 | |
| 注册 | 1,301 | 28% |
| 开始生成 | 1,187 | 91% |
| 拿到图 | 532 | **45%**（11-24 起是 0，见下） |
| 看到付款框 | 201 | 38% |
| 去结账 | 2 | **1%** |
| 付款 | 1 | |

按设备：电脑 3,647 到达 → 2 结账 → 1 付款；手机 1,012 → 0 结账。按来源：Google 3,305 到达、1,160 注册、172 看到付款框、**0 结账**；直接 948 → 2 结账 → 1 付款；Bing 194；ChatGPT 4。

## 最大的漏：11-24 起没有一个人拿到图

| 时段（每天平均） | 开始生成（人） | 拿到图（次） | 付款框 | 模型成本记录 |
| --- | --- | --- | --- | --- |
| 11-16 至 11-22 | 42 | 54 | 12 | 77 |
| 11-24 至 12-09 | 38 | **0** | 4 | **0** |

- Plausible 独立印证：「Flowchart Export Ready」11-24 起为 0，「Download Clicked」从每天 20–50 次掉到 0–15 次，「Processing Started」照常（每人点 3–4 次）。
- 11-14 以后没有部署过，所以不是我们的发布。
- 生成走 OpenRouter（`deepseek/deepseek-v4-flash`，图片 `bytedance-seed/seed-2.0-mini`），两个模型都还在。站长的 OpenRouter 账户：充值 $143、已用 $143.17，**余额是负的**（2026-12-10 读）。生产是不是用这个账户还没证实（读生产环境变量被自动模式拦了）。
- 结论（没证实）：OpenRouter 没钱了，11-23 起所有生成都失败。充值是花钱，等站长。

## 每一单从哪来（Site Insights 安装以来全部 3 单，都是 Waffo）

| 日期 | 金额 | 设备 / 国家 | 来源 → 落地页 | 路径 |
| --- | --- | --- | --- | --- |
| 11-01 | $9（Starter 月付） | 电脑 / 印尼 | 直接 → 首页 | 注册 → 生成 2 次 → 付款框 → 3 分钟内付款 |
| 11-10 | $10（积分包） | 电脑 / 美国 | 直接 → 登录页（老用户） | 登录即看到付款框 → 去设置页 → 付款 |
| 12-10 | $9（Starter 月付） | 电脑 / 印尼 | Google → 首页 | 注册 → 1 分钟内点生成 5 次（都没出图）→ 付款框 → 付款。**付了钱也出不了图**，可能来退款 |

昨天（12-09）：176 人到达、39 注册、4 看到付款框、0 结账、0 付款。

## 谁在续费

Site Insights 没有 Creem 续费（覆盖说明写着「Creem renewals and refunds not yet normalized」）。2026-11 评估：约 16 个 Creem 老订阅在续（14 个 Hobby）。Creem 后台要登录（2026-12-10 打开是登录页），这一项**读不到**，不是 0。生成坏了以后，这些续费用户也用不了产品。

## 要补的

- [ ] Creem 续费和退款进 Site Insights（或每周从 Creem 后台手抄一次）。
- [ ] `paywall_viewed` 带触发原因、`checkout_handoff` 带档位。
- [ ] 首次来源 cookie 从 30 天改 1 年（原版）。
- [ ] 生成失败告警：`task_started` 有、`result_delivered` 为 0 超过 2 小时就报（这次坏了 17 天没人知道）。
