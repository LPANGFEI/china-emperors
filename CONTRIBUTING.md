# 参与指南

## 报告错误

用「勘误」Issue 模板，必须包含三样：**错在哪** + **出处**（书名 · 卷篇 + 原文）+ **建议改法**。

## 新增人物 / 事件

用「新增人物建议」模板，尽量附《二十四史》对应本纪的卷次。

## 数据 PR 的要求

1. 每条事实必须有 `sources[]`：`work`、`chapter`、`quote`（逐字原文）、`link`、`edition`
2. 填 `confidence`（high / medium / low）与 `confidence_reason`
3. 填 `review_status`、`verified_by`、`verified_date`
4. 找不到原文的内容只能进 `further_reading`，不许写成事实
5. 跨政权事件按 `primary_party` 存放，不复制；参与方写入 `parties.participants[]`，并在其人物 `events` 中列入该事件
6. `npm run validate` 与 `npm run format:check` 必须通过

### 审校字段的硬规则

- `verified`：必须至少一人回查原文并逐字核对，填写 `verified_by` / `verified_date`；社区 PR 须由非提交者复核。
- 回查由工具代做时，`verified_by` 须写明工具名与方式（如「Qoder（AI 逐条回查）」）并保持 `self_verified: true`，站点与 README 同步说明这不是第二人复核；换人回查后再改为具名人工复核。
- `pending`：只表示已录入、未回查；`verified_by` / `verified_date` 必须为 `null`，不能标 `self_verified: true`。
- `disputed`：存在未解决争议，互斥说法并列在 `claims[]`，不得只留一种说法。
- 单人阶段允许自验，但必须标 `self_verified: true`，不能冒充第二人复核。

## 本地校验

```bash
npm ci
npm run validate
npm run format:check
npm run build
npm run verify:quotes
```

`validate` 会检查 JSON Schema、taxonomy 枚举、跨文件引用、日期精度、年号引用、图片文件哈希与尺寸，以及覆盖度（所有已收录人物均须：本纪事件 ≥5 条、100% 带引文、有地点、图片或“无可靠画像”说明、出现在世系图中）。

引文另有一道仓外复核：`npm run verify:quotes`（= `scripts/verify-quotes.mjs`）。抓取的正史原文文本不入库，脚本按缓存文件里的 `parse.title` 自动建立「卷名 → 正文」映射（点校本重定向后缀需剥除），把每条 `quote` 按「……」分段后逐字 `includes` 判定。缓存目录默认取仓库同级的 `../ce-src-cache`，可用位置参数或环境变量 `CE_SRC_CACHE` 覆盖；目录不存在时脚本以退出码 2 报错，不静默通过。**判据是「可核对条数」随新增书卷上升**——映射没补齐时脚本只会报「无缓存跳过」，未命中 0 属虚假安全。

## 图片与地图

- 只收 Public Domain / CC0 / CC BY / CC BY-SA；不收“仅限非商业 / 教育用途”或需单独授权的图。
- 不使用 AI 生成图；没有可靠画像就写 `image_status: "no_reliable_portrait"` 并说明理由。
- 展示图统一为 WebP、长边 ≤1600px、质量 80；原始图不入库，只记录 `source_url`。
- `public/images/` 使用 Git LFS；提交前确认 `git lfs ls-files` 能看到文件。
- 底图只用自然地理数据，不画现代国界，不使用第三方瓦片服务。

## 有争议的内容

- 分歧并列 + `disputed: true`，编者不下结论
- 严格区分"有争议"（`alternate_sites` / 多个 claim）和"不知道"（`unknown`）
- 禁止无具名引用的"学界主流认为……"

## 禁用表述清单

以下表述不允许出现在任何数据字段中：

- 民族英雄 / 汉奸 / 卖国贼 / 千古罪人 等现代定性标签
- "功大于过""功过相抵"一类总体评价
- "自古以来属于……"等无出处的领土表述
- 把古代政权等同于现代国家、把历史疆域等同于现代国界的表述
- 任何涉及当代政治的断言

需要呈现评价时，引具名史评原文（见决策第 18 条）。

## 行为准则

见 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。历史话题容易上头，请对事不对人。

## 免责声明

- 本项目不是学术权威著作，只是古籍记载的索引与整理。
- 一切以所引古籍原文为准；学术引用请直接引原书。
- 数据含已知错误与未解争议，`review_status` 如实反映审校进度。
- 图片与底图版权见 [ATTRIBUTION.md](ATTRIBUTION.md)，各图许可独立。
