# china-emperors 决策记录

> 逐条确认的结论，后续开工以本文件为准。
> 修订历史见文末。

| # | 决策点 | 状态 | 结论 |
|---|--------|------|------|
| 1 | 仓库名 | 已确认 | `china-emperors` |
| 2 | 可见性 | 已确认 | Public |
| 3 | 项目定位 | 已确认 | B：可核验的开放数据 + 静态站，不摆权威姿态 |
| 4 | 归属 | 已确认 | 个人账号，不建组织 |
| 5 | 政权范围 | 已确认 | B：架构覆盖全部政权、内容分批填充；到第 2 级（中原王朝 + **先秦诸侯国** + 辽金西夏 + 五代十国 + 十六国 + 北元 + 吐蕃、南诏、大理、高昌等周边政权）。草原汗国与西域诸国先留接口：登记为 `reserved regime`、不渲染，有余力再补 |
| 6 | 传说时代 | 已确认 | B：纳入但标 `era: legendary` + "非信史"，时间轴用虚线/淡化样式。`era` 取三值：`legendary`（三皇五帝：无当时文字、仅有后世追述）/ `proto_historic`（夏：有后世系统追述与考古线索，未获当时文字证实）/ `historic`。传说时代设政权占位 `regime: legendary-era` |
| 7 | 非帝号统治者 | 已确认 | 纳入政权最高统治者，`title_type` 区分（emperor/king/duke/khan/chanyu/tsenpo）。**一人多身份**：`roles[]`，每个角色带 `title_type` / `start` / `end` / `regime_id` / `posthumous`；时间轴按角色分别渲染（成吉思汗 = khan 1206–1227（蒙古，reserved 不渲染）+ 元太祖（追尊，虚线）；曹操 = 魏王 + 魏武帝）。追尊角色 `posthumous: true` + `reigned: false`；实际掌权未称帝者（吕不韦、霍光、多尔衮、慈禧）不作为帝王条目，只出现在"权臣/辅政"关系里 |
| 8 | 时间下限 | 已确认 | A：主表到 1912 清帝退位。袁世凯（1915–1916）、洪秀全（称天王未称帝）、溥仪伪满时期（1934–1945）与 1917 张勋复辟均不进主表，放 `data/appendix/`（同 schema、标 `disputed: true`），主时间轴默认不显示、可手动开启；溥仪的复辟/伪满只作为其条目下的备注 |
| 9 | 首批样板 | 已确认 | 共 26 个：边界样本 = 黄帝（legendary）、曹操（追尊）、成吉思汗（追尊 + 汗号）、朱元璋（画像存疑）；各朝代表 21 个 + 辽太祖耶律阿保机（并立政权）。第一批先做 10 个跑通管线：黄帝、秦始皇、汉武帝、唐太宗、武则天、宋太祖、成吉思汗、朱元璋、康熙、乾隆；其余 16 个第二批补 |
| 10 | 无可靠画像 | 已确认 | 主图位留空并注明"无可靠同时代画像"；有同时代物证（钱币、玺印、画像砖、壁画、陶俑、陵墓石刻）可入"物证位"，标"非画像"；"辨伪"区只做**文字辨伪**（"网上常见的某某像实为清代绘，藏于某处"），仅当图像本身有明确许可时才附图（受第 11 条约束）；AI 生成图一律不用 |
| 11 | 画像版权 | 已确认 | B：接受 PD / CC0 / CC BY / CC BY-SA（含台北故宫 OGDL 等需署名的开放数据），统一记录许可与署名；一律不收"仅限非商业/教育用途"或需单独授权的图 |
| 12 | 图片元数据 | 已确认 | 每张图必填 `source_url`、`license`、`credit`、`title`、`date`、`collection`、`kind`（portrait 画像 / object 物证 / diagram 示意图）、`reliability`（contemporary / near_contemporary / later_copy / imagined；`object` 不参与此维度）、`note`；另加 `file_hash` 防止图片被替换；无值统一写 `unknown`，不留空 |
| 13 | 史源范围 | 已确认 | 11 层，前 9 层为可信来源：1 `official_history` 正史（《清史稿》标 `draft`）；2 `chronicle` 编年/纪事本末；3 `court_record` 实录/起居注/诏令/玉牒；4 `pre_qin_text` 先秦典籍；5 `archaeology` 出土文献与考古；6 `archive` 档案；7 `gazetteer` 地方志；8 `literary_collection` 文集/碑传/行状（标溢美倾向）；9 `institutional` 政书。10 `misc` 笔记野史 → 只进 `alternative_accounts`；11 `external` 域外记载 → 留接口。**考据与评论分开**：考据类（《廿二史考异》《廿二史札记》）可作 `secondary` 来源，标 `secondary: true`，不提升 `confidence`、不与一手史料并列为主证；评论类（《读通鉴论》《史通》）只进 `evaluations` / `further_reading`。现代学术地图与疆域数据不属于史源，见第 22 条 |
| 14 | 出处 | 已确认 | ① 引用单位是"事件条目"：人物 = profile 字段（生卒、庙号、年号、在位等各自带出处）+ 若干 event（每条带出处）；② 每条 citation 必填 `work`、`chapter`（卷/篇）、`quote`（逐字原文，可用 `…` 省略，≤1000 字，超出部分给 `link`）、`link`、`edition`（底本）；③ 找不到原文的不进事实字段，只能进 `further_reading` |
| 15 | 矛盾记载 | 已确认 | `events[].claims[]`，每个 claim 带 `claim_text` + `sources[]`；两个互斥说法并存时置 `disputed: true`。页面并列卡片、按史料年代排序，不判对错；野史说法按第 13 条只进 `alternative_accounts` 并标来源层级；`note` 只写事实性差异（如"两书纪年相差一年"）；禁止无具名引用的"学界主流认为…" |
| 16 | 置信度与审校状态 | 已确认 | 三者必填：`confidence`（high = 同时代/近同时代一手史料直接记载且无矛盾；medium = 仅后世正史记载或有小出入；low = 孤证/野史/后世追述/传说）+ `confidence_reason` + `review_status`（verified = 至少一人回查原文并逐字核对引文；pending = 已录入未回查；disputed = 有未解决争议）+ `verified_by` + `verified_date` |
| 17 | 白话译文 | 已确认 | A：第一版不做译文。做"弹注"（生僻词、官名、地名、典故）；来源优先级：① 原书史注（裴松之、颜师古、胡三省等）② 政书 ③ 工具书/辞书（须标书名 + 条目，现代辞书另标版次）。每条弹注同样带出处 |
| 18 | 帝王评价 | 已确认 | `evaluations[]`，每条 = 评价者 + 出处 + 原文，分 `contemporary`（正史论赞）与 `later`（后世史评）两类，按时间排列以呈现评价变迁；不做"一句话总评"，不收无出处的当代标签 |
| 19 | 现代学术研究 | 已确认 | 第一版只做 `further_reading`（作者、书名/篇名、出版机构、年份、ISBN/DOI、链接 + 一句中性说明，不摘录结论）；`scholarship_notes`（具名观点 + 页码）留接口、不实做；禁止大段摘抄。**例外**：疆域多边形数据不适用本条，来源按第 22 条的 `territory_source` 单独标注 |
| 20 | 核验流程 | 已确认 | **分级校验**：`pending` 条目只要求 `id`/`name`/`regime_id` 齐全、`sources` 显式写 `null`；`verified` 条目强制全字段（work/chapter/quote/link/edition、confidence_reason、verified_by/date）。CI 必查 Schema、`source_type` 枚举、日期格式、图片字段 + `file_hash`；`link` 可达检查放独立 job 并 `continue-on-error`（ctext、馆藏页会限流或被墙），只告警不阻断。人工：录入时回查原文逐字核对并填 `verified_by`/`verified_date`。社区 PR 须非提交者复核；单人阶段允许自验并标 `self_verified: true`。勘误 issue = 错在哪 + 出处 + 建议改法。`quote` 与线上文本的自动比对留到后期 |
| 21 | 外部数据 | 已确认 | Wikidata（CC0）生成骨架（姓名、生卒、在位、世系），无许可传染；维基百科只作线索、不抄表述；CBDB 只做交叉核对、不导入；ctext / 维基文库取原文并遵守 robots.txt 与限速。导入骨架先落 `data/_staging/`，`review_status: pending`，不参与主校验 |
| 22 | 疆域与地图点位 | 已确认 | B：点 + 示意性疆域层。点 6 类：`capital` 都城（含陪都）、`birth` 出生地、`death` 卒地、`tomb` 陵墓、`fief` 封地/藩邸、`event` 事件地点（子类见 `taxonomy/event-type.json`，与第 30 条共用）。疆域纪律：① 图例、图层名、悬浮提示三处永久标"示意"；② 底图只用自然地理、不画现代国界（见 23）；③ 每个多边形记 `source` + `note`；④ 分裂时期多政权叠加、色彩区分、不合并；⑤ 仅做 2–3 个试点政权（秦/西汉/唐，**自 v0.2 起**），元/清暂缓，其余留空；⑥ 多边形来源用独立的 `territory_source`（`scholarly_map` / `public_dataset` / `self_drawn`），**不属于**第 13 条史源、不参与 `confidence`。预留 `territory`（面）与 `route`（线）接口。底图范围覆盖到中亚 |
| 23 | 底图 | 已确认 | 只画自然地理：海岸线、主要河流、主要山脉、主要湖泊；不画现代国界/省界/城市边界。数据源 Natural Earth（公有领域）。不自建瓦片服务、也不用第三方瓦片服务；简化 GeoJSON（≤2MB）随站点静态打包、Leaflet 矢量渲染。投影 Web Mercator。"今地参照点"（灰色小点，可开关）由 `places[].modern_coords` 生成，不单独维护图层 |
| 24 | 古今地名 | 已确认 | 地名绑定时代/政权：`places[]` 每条 = 某时代某政权下的某地，同一名字不同时代可多条。字段：`id`（规则 `{古名}-{政权}`，如 `changan-tang`、`luoyang-northern-wei`）、`name`、`aliases[]`、`modern_name`、`modern_coords`、`coords`、`precision`、`period`、`source`、`note`。先按第一批 10 位帝王的事件地点反推建库（预计 50–80 个），不预设名单。**批 8–9 补注**：跨数朝沿用之地用 `{古名}-wudai`（`taiyuan-wudai`、`chanzhou-wudai`、`yedu-wudai`），同一地不再按政权分条重复建点；陵墓类用 `{陵名}-{政权}`，同名异主时改用 `{陵名}-{帝}`（`xianling-houjin` 与 `xianling-liao`、`jianling-yizong` 与 `jianling-tang` 并存） |
| 25 | 坐标精度 | 已确认 | `precision` 三档：exact（遗址确认）/ approx（学界大致定位）/ unknown（无法可靠定位）；另加 `alternate_sites[]` 并列候选位置，各带 `source`，把"有争议"与"不知道"分开 |
| 26 | 纪年展示 | 已确认 | 年号为主、公元括注（R1 格式）；无年号时期写"秦王政二十六年（公元前 221 年）"；数据存 `year_ce`（负数表公元前）、`era_id`（引用 `data/eras/{id}.json`，见第 45 条）+ 第几年、`ganzhi`；干支默认不显示，仅在详情页或可开关处出现 |
| 27 | 时间精度 | 已确认 | 日期双层存储：农历原值（年/闰月/日）+ 换算公历（标"换算近似"；先秦各国历法不一，只能记原文纪年 + 公历近似值）；精度 `day`/`month`/`year`；只知年份的事件排当年末尾并标 `month_unknown: true`，同精度内按史书原文顺序；跨年事件用 `start`/`end` 区间不拆分 |
| 28 | 多政权并行 | 已确认 | 二级结构：总览"政权轨"（每政权一条，十六国/十国等折成组默认折叠）；点开政权展开为"帝王行"（每帝一行）。帝王 = 在位色块，点击看事件；一人多身份按角色渲染，追尊角色虚线；传说时代整轨虚线淡化。顶部"只看主要王朝"开关，白名单放 `data/taxonomy/major-regimes.json`（regime id 列表，含西夏，避免"夏商周""魏晋南北朝"这类粒度含糊） |
| 29 | 跨政权事件 | 已确认 | 事件带 `primary_party` + `participants[]`，共享同一 event id 不复制；在每个参与方时间轴上都出现并以"外部事件"图标区分；另设全局"天下大事"轨（可开关） |
| 30 | 个人时间轴 | 已确认 | 7 类固定节点：`birth`、`accession`（含藩王入继）、`era_change`、`family`（立后/立储/影响政局的子女）、`event`（子类见 `taxonomy/event-type.json`，与第 22 条共用：battle/coup/treaty/reform/tour/sacrifice/exile/other）、`abdication`、`death`（死亡 + 葬地合并显示）；个人页底部加一条细的"时代背景"轨（同期天下大事） |
| 31 | 时间轴形式 | 已确认 | 总览 = 横向卷轴，左→右；个人页 = 纵向列表，顶部固定在位区间与年号；移动端默认切纵向列表并留切换按钮；缩放为线性比例 + "跳到某朝"快捷导航；传说时代折叠成一块且不按比例绘制 |
| 32 | 关系图谱 | 已确认 | 边类型：`father`/`mother`/`spouse`/`child`/`sibling`/`adopted`（过继双线）/`succeeded`/`usurped`/`abdicated_to`/`marriage_alliance`。v1 只做"朝代世系树"，"以某帝王为中心的关系图"留接口 |
| 33 | 仓库结构 | 已确认 | monorepo：`data/regimes/{id}.json`、`data/people/{id}.json`、`data/eras/{id}.json`（年号）、`data/events/{regime-id}/{event-id}.json`（**跨政权事件存放在 `primary_party` 的目录下**）、`data/places/{id}.json`、`data/images/{id}.json`、`data/appendix/`（争议与附录）、`data/_staging/`（未核验骨架，不参与主校验）、`data/schema/*.schema.json`、`data/taxonomy/*.json`；`scripts/`；`site/` Astro；`public/images/`（Git LFS）；`docs/`。id 用人工指定的小写拼音 slug（如 `qin-shi-huang`），不用汉字文件名、不自动生成 |
| 34 | 数据格式 | 已确认 | 纯 JSON（不用 JSONC/JSON5，注释进 `docs/`）；JSON Schema draft 2020-12 + ajv；UTF-8 且汉字不转义（`ensure_ascii=false`）；prettier 统一格式化（2 空格）、字段按 schema 顺序；每文件一个顶层对象 |
| 35 | 前端与部署 | 已确认 | Astro（静态生成、零 JS 优先）；Leaflet（不加载瓦片，只画 GeoJSON 线与点）；时间轴自绘 SVG + d3-scale；检索先上 Pagefind，实测中文效果差则换 MiniSearch + `Intl.Segmenter`，检索封装为独立模块；GitHub Actions → Pages 项目页，自定义域名后议 |
| 36 | 图片存储 | 已确认 | 只存压缩后的展示图：WebP、长边 ≤1600px、质量 80；原图不入库，仅记录原始图源 URL；用 Git LFS 存 `public/images/`（按远期 1000+ 统治者规模提前用，避免重写历史）。注意：公开仓库的 **clone 会消耗 LFS 带宽**（Free 账号 1GB/月），超限 clone 会失败，README 需提示并预留镜像方案；Pages 由构建产物直出图片，页面浏览不消耗 LFS 带宽 |
| 37 | 语言 | 已确认 | UI 简体中文（`lang="zh-CN"`）；不做英文站，`name_en` 只存通用罗马化拼写；不做繁体切换，将来如有需求用构建时转换，不在数据里存两份 |
| 38 | License | 已确认 | 数据 + 文档 CC BY-SA 4.0；代码 MIT；`ATTRIBUTION.md` 汇总第三方素材署名与许可并在页面底部链接；每张图的 `license` 独立记录，CC BY 图不因仓库许可被"升级" |
| 39 | 开放贡献 | 已确认 | 开 Issues + Discussions（Discussions 承接学术争论），Wiki 关闭；Issue 模板 3 个；PR 模板 2 个；`CONTRIBUTING.md` 写清加人、核验、复核规则；不要求 CLA；加简短 CoC |
| 40 | 争议内容政策 | 已确认 | ① 有出处的分歧不删除，并列 + `disputed`，编者不下结论；② 不做现代定性（不贴民族英雄/汉奸/明君昏君标签，不写"功大于过"）；③ 涉及当代敏感的史实照史书写，用中性制度性表述 + 出处，在现代政治断言处停笔；④ 争议升级先冻结讨论、由维护者按政策裁定，只加说明不删数据。禁用清单写进 CONTRIBUTING。**清单只约束编者自述，不约束引用原文**——史评原文出现"昏君"不算违规，但必须具名并给出处 |
| 41 | 免责声明 | 已确认 | 放三处（README 顶部、站点页脚、CONTRIBUTING），四条：非学术权威、以古籍原文为准、数据含已知错误与未解争议、图片与底图版权见 `ATTRIBUTION.md`；另加 AI 辅助诚实声明 |
| 42 | 里程碑 | 已确认 | **v0.1（管线可跑）**：5 个 Schema（person/regime/event/place/image）+ taxonomy、校验脚本 + CI、10 位帝王完整数据（profile + ≥5 条事件、100% 带引文 + 图片或"无可靠画像"标记 + 地点）、站点（总览时间轴 + 个人页 + 地图点位 + 检索）、README/CONTRIBUTING/ATTRIBUTION/LICENSE/免责声明、部署到 Pages；**v0.2**：26 人 + 疆域试点（秦/西汉/唐）+ 世系树 + 弹注；**v0.3**：人物持续扩充，不设人数上限（每批 10 人，按大众知名度与二级政权覆盖优先；单人标准沿用 v0.1）+ 跨政权事件 + 天下大事轨。v0.1 验收标准写死：`validate` 全绿、CI 通过、站点构建成功、10 个页面可访问、每人 ≥5 条事件且 100% 带引文、每人 ≥1 张图或明确"无可靠画像" |
| 43 | 建仓库方式 | 已确认 | 用户手动创建空仓库并授权推送；元信息：描述"中国古代历代帝王的生平、事迹、画像、时间轴与地图，每条事实均标注史料出处"；Topics：chinese-history、emperors、timeline、maps、open-data、astro。**后续推送改用本地凭据，不再通过对话传递 token** |
| 44 | 人物称号体系 | 已确认 | 一人多称，字段分开：`names`（名、字）、`temple_name` 庙号、`posthumous_name` 谥号（全称 + 简称）、`regnal_names[]` 年号、`honorific` 尊号、`tomb_name` 陵号、`aliases[]`（俗称、史书异称如"祖龙"）、`taboo` 避讳字。页面标题用"通行称谓（庙号/谥号）+ 名"，不混用 |
| 45 | 年号实体 | 已确认 | `data/eras/{id}.json`：`name`、`regime_id`、`ruler_ids[]`（可多人共用，如"建元"汉武帝/晋康帝/苻坚）、`start` / `end`（含改元月日）、`note`。人物与日期只引用年号 id + 第几年，不存裸字符串。**批 8–9 补注**：改元月日只在本纪明文时写入 `start.month` / `end.month`，否则只到年；`end.year_ce` 按「元年 + 末年序数 − 1」口径与 display 互证（如咸通元年 860、十四年终 873）；沿用前朝年号者自该年号初改元年起算，另设本政权条目并在 `note` 写明沿用范围（后晋天福与后汉天福两条并存） |
| 46 | 跨政权事件与天下大事轨 | 已确认 | 事件仍按 `primary_party` 存放在其政权目录，**不复制**；参与方写入 `parties.participants[]`，其人物 `events` 列表须列入该事件。前端在参与方个人页以「外部事件」区块区分并链接主方，总览时间轴在参与方帝王行画空心菱形标记。`world_event: true`（事件可选字段，缺省 false）的事件进入全局「天下大事」轨（总览页显示/隐藏开关）；个人页「时代背景」轨只显示生卒年区间内的 `world_event` 事件，不再按年份窗口硬凑。参与方须为已收录人物才能写入 `participants`；未收录者在正文与出处中具名叙述 |

## 补充规则

- R1 纪年标注：年号后必须附公元年份，如"万历十五年（公元 1587 年）"；跨年事件写区间。
- R2 校验分级：`pending` 允许无引文的最小条目；`verified` 才强制全字段（见第 20 条）。
- R3 篡位者入帝位序列：正史不立其纪、后世目为「元凶」者（如后梁郢王友珪），仍按实际居位录入 `roles`（`reigned: true`），庙号谥号留空，并在 `notes` 记史书体例与追削之名；纪年从后继者复称之旧号（凤历二年复称乾化三年）。
- R4 闰月与岁末：闰月只写进 `display`（"天福元年闰十一月""应顺元年闰四月"），`month` 记本数、`notes` 说明依据；农历十月—十二月跨公历次年、正月—二月跨上年者，允许 `year_ce` 与「元年＋序数−1」相差一年，须在 `notes` 写明（乾祐三年十二月 = 公元 951 年 1 月）。
- R5 生卒缺项的三种写法：本纪明文者直录；仅记崩年岁数者用 `precision: "year"`、`display` 作"约公元 X 年（据崩时年 N 推算）"并在 `date.note` 注明逆推；全无可据者用 `precision: "unknown"`、`display` 作"生年无考 / 卒年无考"，仍须挂本纪引文，不许留空对象。
- R6 关系方向：`usurped` 一律由篡位者指向被篡者（后梁太祖 ← 郢王友珪、唐哀帝 ← 朱温），被篡一方不反向写；禅位用 `abdicated_to`（唐哀帝 → 后梁太祖、后周恭帝 → 宋太祖）。
- R7 尊号与别称：帝王生前行用之尊号填 `honorific`（如"嗣圣皇帝""天授皇帝""天可汗"），不得只丢进 `aliases[]`；俗称、史书异称、封爵旧称才入 `aliases`。

## 修订记录

**2026-12-13 · 批 8–9 口径审查**

| 代号 | 问题 | 落点 |
|------|------|------|
| B1 | 篡位者（后梁郢王友珪）无收录体例，正史不立其纪 | 补充规则 R3 |
| B2 | 闰月与岁末跨年无统一写法，年号换算与 `year_ce` 互有出入 | 补充规则 R4；第 45 条补注 |
| B3 | 生年、卒年缺项时字段填法不一（留空 / 推算 / 无考混写） | 补充规则 R5 |
| B4 | `usurped` 方向各条相反，禅位无固定关系类型 | 补充规则 R6 |
| B5 | 尊号被并入 `aliases`，与第 44 条字段分工不符 | 补充规则 R7；`yelu-deguang`、`ye-luruan` 数据改写 |
| B6 | 第 24 条地名 id 规则未覆盖跨朝沿用地与同名陵墓 | 第 24 条补注 |
| B7 | 引文逐字复验脚本只在仓外使用，仓库内无口径说明 | CONTRIBUTING「本地校验」补注（脚本暂未入库） |

**2026-12-12 · v0.3 开工审查**

| 代号 | 问题 | 落点 |
|------|------|------|
| A1 | v0.3 目标写死 100 人，与实际分批扩充节奏不符 | 第 42 条（按实际人数，不设上限；每批 10 人） |
| A2 | 跨政权事件只有 schema 字段，校验强制 `primary_party`，等于不可用 | 第 46 条；`validate.mjs` participants 双向校验 |
| A3 | 天下大事轨无数据落点，个人页时代背景按年份硬凑 | 第 46 条（`world_event` 可选字段）；总览轨 + 个人页改写 |
| A4 | 覆盖度校验写死 26 人，新人物不受同等标准约束 | `validate.mjs`（全部人物同标准） |

**2026-12-10 · 首次审查**

| 代号 | 问题 | 落点 |
|------|------|------|
| A1 | CI 强制引文 ↔ 允许导入 pending 骨架，互相打架 | 第 20、21 条（分级校验 + `_staging`） |
| A2 | 辨伪区要收"流传最广的假图"，但这类图多无许可 | 第 10 条（默认只做文字辨伪） |
| A3 | 疆域必然来自现代地图，但史源 11 层里没有这一类 | 第 13、19、22 条（`territory_source`） |
| A4 | 成吉思汗既是蒙古大汗又是元太祖，单一 `reigned` 字段装不下 | 第 7、28 条（`roles[]`） |
| B1 | 未定义庙号/谥号/尊号/陵号/别名/避讳的字段与规则 | 新增第 44 条 |
| B2 | 年号只存字段，未建实体；且多人共用年号 | 新增第 45 条，修订第 26、33 条 |
| B3 | 地名要求按时代分条，但没有 id 规则 | 第 24 条（`{古名}-{政权}`） |
| B4 | 传说时代要画轨，但没有对应政权条目 | 第 6 条（`legendary-era`） |
| B5 | 先秦诸侯国属不属于政权范围未定 | 第 5 条 |
| B6 | "争议与附录"没有落点 | 第 8、33 条（`data/appendix/`） |
| B7 | 夏介于传说与信史之间，只有 legendary 两值不够 | 第 6 条（`proto_historic`） |
| C1 | `reliability` 把"物证"和"可靠度"混在一维 | 第 12 条（拆 `kind` + `reliability`） |
| C2 | "今地参照点"与 `modern_name` 概念重复 | 第 23、24 条（`modern_coords` 生成） |
| C3 | CI 检查外链可达，ctext/馆藏页易限流导致假红 | 第 20 条（独立 job + 告警） |
| C4 | "史评"一刀切，把考据类著作也排除了 | 第 13 条（考据/评论分开） |
| C5 | event 子类在第 22、30 条各定义一遍且不一致 | 第 22、30 条（统一 taxonomy） |
| C6 | "主要王朝"用字符串，粒度含糊且漏西夏 | 第 28 条（regime id 白名单文件） |
| C7 | 禁用表述会误伤引用原文 | 第 40 条（只约束编者自述） |
| C8 | LFS 带宽配额未提示；规模表述 400 与 1000+ 不一致 | 第 36 条 |
| C9 | 第 22 条 ⑤ 仍写"v1"，与第 42 条 v0.2 冲突 | 第 22 条 |
| C10 | 跨政权事件按 `{regime-id}` 分目录，未定归属 | 第 33 条（放 `primary_party`） |
