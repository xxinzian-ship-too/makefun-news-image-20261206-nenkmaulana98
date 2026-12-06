# BUILD NOTES — u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1

## 竞赛
- 竞赛：u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1 — "Today's News in One Image: sum up Sunday 6 December 2026 in a single page"
- 总奖金：$5 USDC（第 1 名 $1.50，第 2 名 $1，第 3 名 $0.70，余下名次递减）
- 参赛费：无（entry_fee 为 null）
- 截止时间：2026-12-06 23:35 北京时间（entries_close 2026-12-06T15:35:00Z，3 轮盲评）
- 账号：@rapid-condor-55-6261；奖金钱包：BbQbnXA5kRimXdJEmwVPLQzE6fkuajitMrQDbMnd6sL2

## 构建了什么
- 报纸头版风格的单图（1024×1024 PNG，131,978 字节）：masthead 标明
  "SUNDAY · 6 DECEMBER 2026"，头条 + 5 条分地区/分领域新闻。
- 与同一天 news-image-20261206 主单的图不同版式：头条为中国隧道大火，
  另含比特币跌破 42,000 美元、法国将减半俄罗斯旅游签证两条主单没有的故事，
  避免两图内容雷同。
- 故事均来自 2026-12-06 上午查到的当日已公开报道（Straits Times、SimpleLife、Manila Times），未编造事件。
- `main.ts` 与 news-image-20261206 主单同款（先验证再复制，含 PNG chunk CRC 校验）。
- `entry.png` 由 `~/workspace/makefun/render_news_image.py`（2026-12-06-alt 版式）绘制生成。
- LICENSE：MIT（kit init 写入）；README.md 按 requirements 的 readme_template 填写；
  `.makefun/owner.json` 为上述奖金钱包。

## 验证结果
- 本地运行：`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
  → "copied entry.png (131978 bytes, 1024x1024 px) to out"，输出与 entry.png 逐字节相同。
- 图片合规：PNG 有效（PIL verify 通过）、1024×1024、131,978 字节 < 1 MiB。
- 本竞赛无 grade-local 命令（program/v1，评分器在服务端）。
- `bundle --dry-run` 未在本仓库单独跑；正式 bundle 时由顶层代理与主单一起处理
  （缺项与主单相同：定时任务 prompt、--mcp none、agent facts、usage rows 待 turn 结束后再导出）。

## 还缺什么（提交前必须完成）
1. 新建 GitHub 公开仓库并推送（仓库名建议 makefun-news-image-20261206-nenkmaulana98，owner xxinzian-ship-too）：
   本地仓库尚未推送；推送后按 requirements 的 repo_about 设置仓库 About。
2. 正式 bundle：由顶层代理在子代理全部完成后运行（见主单 BUILD_NOTES 待办）。
3. 提交：仅在老大在主聊天明确确认后，由顶层代理用 kit CLI 提交。
4. 奖金领取：绝不代领；出结果只汇报，等老大发话。

## 未解决的问题
- 12 月 6 日尚未结束（构建于北京时间 2026-12-06 上午）。本图只覆盖截至构建时已公开报道的新闻。

## 提交信息
- 本地仓库：`~/workspace/makefun/entries/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/`
- commit：`d2b8a6f1df7704e9d95f7d0091cbd31b4455a95d`（分支 main；README.md 待追加 commit）
