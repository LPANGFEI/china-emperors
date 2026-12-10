# china-emperors 决策记录

> 逐条确认的结论，后续开工以本文件为准。
> 状态：已确认 = 已拍板；待定 = 仅为默认建议，尚未确认。

| # | 决策点 | 状态 | 结论 / 默认建议 |
|---|--------|------|----------------|
| 1 | 仓库名 | 已确认 | `china-emperors` |
| 2 | 可见性 | 已确认 | Public |
| 3 | 项目定位 | 已确认 | B：可核验的开放数据 + 静态站，不摆权威姿态 |
| 4 | 归属 | 已确认 | 个人账号，不建组织 |
| 5 | 政权范围 | 已确认 | B：架构覆盖全部政权、内容分批填充；到第 2 级（中原王朝 + 辽金西夏 + 五代十国 + 十六国 + 北元 + 吐蕃、南诏、大理、高昌等周边政权）。草原汗国与西域诸国先留接口，有余力再补 |
| 6 | 传说时代 | 已确认 | B：纳入但标 `era: legendary` + "非信史"，时间轴用虚线/淡化样式 |
| 7 | 非帝号统治者 | 已确认 | 纳入政权最高统治者，用 `title_type` 区分（emperor/king/duke/khan/chanyu/tsenpo）；追尊者建条目并标 `posthumous: true` + `reigned: false`；实际掌权未称帝者（吕不韦、霍光、多尔衮、慈禧）不作为帝王条目，只出现在"权臣/辅政"关系里 |
| 8 | 时间下限 | 已确认 | A：主表到 1912 清帝退位。袁世凯（1915–1916）、洪秀全（称天王未称帝）、溥仪伪满时期（1934–1945）与 1917 张勋复辟均不进主表，放"争议与附录"分组并标 `disputed: true`；溥仪的复辟/伪满只作为其条目下的备注 |
| 9 | 首批样板 | 已确认 | 共 26 个：边界样本 = 黄帝（legendary）、曹操（追尊）、成吉思汗（追尊 + 汗号，替换原西夏景宗李元昊）、朱元璋（画像存疑）；各朝代表 21 个（原 20 个 + 明神宗）+ 辽太祖耶律阿保机（并立政权样本）。第一批先做 10 个跑通管线：黄帝、秦始皇、汉武帝、唐太宗、武则天、宋太祖、成吉思汗、朱元璋、康熙、乾隆；其余 16 个第二批补 |
| 10 | 无可靠画像 | 已确认 | 主图位留空并注明"无可靠同时代画像"；有同时代物证（钱币、玺印、画像砖、壁画、陶俑、陵墓石刻）可入"物证位"，标"非画像"；流传最广的后世想象图收进独立"辨伪"区，标 `reliability: imagined` + 不可移除角标 + 说明；AI 生成图一律不用 |
| 11 | 画像版权 | 已确认 | B：接受 PD / CC0 / CC BY / CC BY-SA（含台北故宫 OGDL 等需署名的开放数据），统一记录许可与署名；一律不收"仅限非商业/教育用途"或需单独授权的图 |
| 12 | 图片元数据 | 已确认 | 每张图必填 `source_url`、`license`、`credit`、`title`、`date`、`collection`、`reliability`（contemporary / near_contemporary / later_copy / imagined / object）、`note`；另加 `file_hash` 防止图片被替换；无值统一写 `unknown`，不留空 |
| 13 | 史源范围 | 已确认 | 分 11 层，前 9 层为可信来源：1 `official_history` 正史（《清史稿》标 `draft`）；2 `chronicle` 编年/纪事本末；3 `court_record` 实录/起居注/诏令/玉牒；4 `pre_qin_text` 先秦典籍；5 `archaeology` 出土文献与考古；6 `archive` 档案（内阁大库、军机处录副、题本）；7 `gazetteer` 地方志（主要供地名/地理）；8 `literary_collection` 文集/碑传/行状（标溢美倾向）；9 `institutional` 政书（通典、会要、会典）。10 `misc` 笔记野史只进 `alternative_accounts`；11 `external` 域外记载留接口。史评（史通、读通鉴论）不进史源，归 `further_reading` |
| 14 | 出处 | 已确认 | ① 引用单位是"事件条目"：人物 = profile 字段（生卒、庙号、年号、在位等各自带出处）+ 若干 event（每条带出处）；② 每条 citation 必填 `work`、`chapter`（卷/篇）、`quote`（逐字原文，可用 `…` 省略，≤1000 字，超出部分给 `link`）、`link`（维基文库 / ctext 锚点）、`edition`（底本）；③ 找不到原文的不进事实字段，只能进 `further_reading` |
| 15 | 矛盾记载 | 已确认 | `events[].claims[]`，每个 claim 带 `claim_text` + `sources[]`；两个互斥说法并存时置 `disputed: true`。页面并列卡片、按史料年代排序，不判对错；野史说法按第 13 条只进 `alternative_accounts` 并标来源层级；`note` 只写事实性差异（如"两书纪年相差一年"）；禁止无具名引用的"学界主流认为…" |
| 16 | 置信度与审校状态 | 已确认 | 三者必填：`confidence`（high = 同时代/近同时代一手史料直接记载且无矛盾；medium = 仅后世正史记载或有小出入；low = 孤证/野史/后世追述/传说）+ `confidence_reason`（一句话说明）+ `review_status`（verified = 至少一人回查原文并逐字核对引文；pending = 已录入未回查；disputed = 有未解决争议）+ `verified_by` + `verified_date` |
| 17 | 白话译文 | 已确认 | A：第一版不做译文。另做"弹注"（生僻词、官名、地名、典故，点开看小注）；弹注来源优先级：① 原书史注（裴松之、颜师古、胡三省等）② 政书（通典、会要、会典）③ 工具书/辞书（须标书名 + 条目，现代辞书另标版次）。每条弹注同样带出处 |
| 18 | 帝王评价 | 已确认 | `evaluations[]`，每条 = 评价者 + 出处 + 原文，分 `contemporary`（正史论赞：太史公曰、史臣曰、赞曰）与 `later`（后世史评：王夫之、赵翼等）两类，按时间排列以呈现评价变迁；不做"一句话总评"，不收无出处的当代标签 |
| 19 | 现代学术研究 | 已确认 | 第一版只做 `further_reading`（作者、书名/篇名、出版机构、年份、ISBN/DOI、链接 + 一句中性说明，不摘录结论）；具名学术观点区 `scholarship_notes` 留接口、不实做，若启用须带书名 + 页码且不影响 `confidence` / `review_status`；禁止大段摘抄 |
| 20 | 核验流程 | 已确认 | CI 必查：Schema、`work`/`chapter`/`quote` 非空、`link` 可达（白名单：维基文库、ctext、馆藏页）、`source_type` 在枚举内、`confidence_reason` 非空、日期格式、图片字段 + `file_hash` 齐全。人工：录入时回查原文逐字核对并填 `verified_by`/`verified_date`。社区 PR 须非提交者复核；单人阶段允许自验并标 `self_verified: true`。勘误 issue 模板 = 错在哪 + 出处 + 建议改法。`quote` 与线上文本的自动比对留到后期 |
| 21 | 外部数据 | 已确认 | Wikidata（CC0）用于生成骨架（姓名、生卒、在位、世系），无许可传染；维基百科只作查找线索、不抄表述；CBDB 只做交叉核对、不导入（再分发条款与 CC BY-SA 有冲突）；ctext / 维基文库取原文并遵守 robots.txt 与限速。所有导入骨架一律 `review_status: pending` |
| 22 | 疆域与地图点位 | 已确认 | B：点 + 示意性疆域层。点分 6 类：`capital` 都城（含陪都）、`birth` 出生地、`death` 卒地、`tomb` 陵墓、`fief` 封地/藩邸、`event` 事件地点（子类 battle/coup/treaty/reform/tour/exile/other）。疆域纪律：① 图例、图层名、悬浮提示三处永久标"示意"；② 底图仍只用自然地理、不画现代国界（见 23）；③ 每个多边形记 `source` + `note`（概括依据与简化程度）；④ 分裂时期多政权叠加、色彩区分、不合并；⑤ v1 试点政权 = 秦、西汉、唐，元/清暂缓，其余留空。数据结构预留 `territory`（面）与 `route`（线）接口。底图范围覆盖到中亚（成吉思汗活动到撒马尔罕） |
| 23 | 底图 | 已确认 | 只画自然地理：海岸线、主要河流、主要山脉、主要湖泊；不画现代国界/省界/城市边界。数据源 Natural Earth（公有领域）。不自建瓦片服务、也不用第三方瓦片服务；改为简化后的 GeoJSON（目标 ≤2MB）随站点静态打包、Leaflet 矢量渲染。投影 Web Mercator。加"今地参照点"（灰色小点，可开关） |
| 24 | 古今地名 | 已确认 | 地名必须绑定时代/政权：`places[]` 每条 = 某时代某政权下的某地，同一名字不同时代可有多条。字段：`id`、`name`、`aliases[]`、`modern_name`、`coords`、`precision`、`period`、`source`、`note`。先按第一批 10 位帝王的事件地点反推建库（预计 50–80 个），不预设 200 个名单 |
| 25 | 坐标精度 | 已确认 | `precision` 三档：exact（遗址确认）/ approx（学界大致定位）/ unknown（无法可靠定位）；另加 `alternate_sites[]` 并列多个候选位置，各带 `source`，把"有争议"与"不知道"分开 |
| 26 | 纪年展示 | 已确认 | 年号为主、公元括注（R1 格式）；无年号时期写"秦王政二十六年（公元前 221 年）"；数据层同时存 `year_ce`（负数表公元前）、`era`（年号 + 第几年）、`ganzhi`；干支默认不显示，仅在详情页或可开关处出现 |
| 27 | 时间精度 | 已确认 | 日期双层存储：农历原值（年/闰月/日）+ 换算公历（标"换算近似"，先秦用古六历误差更大须注明）；精度标记 `day`/`month`/`year`；只知年份的事件排当年末尾并标 `month_unknown: true`，同精度内按史书原文顺序；跨年事件用 `start`/`end` 区间不拆分 |
| 28 | 多政权并行 | 已确认 | 二级结构：总览为"政权轨"（每政权一条，十六国/十国等折成组默认折叠）；点开政权后展开为"帝王行"（每帝一行）。帝王 = 在位区间色块，点击看事件；追尊者不占区间、仅在起点虚线标记；传说时代整轨虚线淡化。顶部"只看主要王朝"开关，白名单固定为 夏商周秦汉魏晋南北朝隋唐五代宋辽金元明清，不做主观取舍 |
| 29 | 跨政权事件 | 已确认 | 事件带 `primary_party` + `participants[]`，共享同一 event id 不复制；在每个参与方时间轴上都出现并以"外部事件"图标区分；另设全局"天下大事"轨（可开关），汇总所有跨政权事件 |
| 30 | 个人时间轴 | 已确认 | 7 类固定节点：`birth` 出生、`accession` 即位（含藩王入继）、`era_change` 改元、`family` 立后/立储/影响政局的子女（只收影响政局者）、`event`（子类 battle/coup/reform/tour/sacrifice/other）、`abdication` 退位/禅位/被废、`death` 死亡 + 葬地合并显示；个人页底部加一条细的"时代背景"轨（同期天下大事） |
| 31 | 时间轴形式 | 已确认 | 总览 = 横向卷轴，左→右；个人页 = 纵向列表，顶部固定在位区间与年号；移动端默认切纵向列表并留切换按钮；缩放为线性比例 + "跳到某朝"快捷导航；传说时代折叠成一块且不按比例绘制 |
| 32 | 关系图谱 | 已确认 | 边类型：`father`/`mother`/`spouse`/`child`/`sibling`/`adopted`（过继双线）/`succeeded`/`usurped`/`abdicated_to`/`marriage_alliance`（跨政权和亲）。v1 只做"朝代世系树"视图，"以某帝王为中心的关系图"留接口 |
| 33 | 仓库结构 | 已确认 | monorepo：`data/regimes/{id}.json`、`data/people/{id}.json`、`data/events/{regime-id}/{event-id}.json`（事件独立成文件，避免跨政权重复与 PR 冲突）、`data/places/{id}.json`、`data/images/{id}.json`、`data/schema/*.schema.json`、`data/taxonomy/*.json`；`scripts/` 校验与索引生成；`site/` Astro；`public/images/`（Git LFS）；`docs/`。id 用人工指定的小写拼音 slug（如 `qin-shi-huang`），不用汉字文件名、不自动生成 |
| 34 | 数据格式 | 已确认 | 纯 JSON（不用 JSONC/JSON5，注释进 `docs/`）；JSON Schema draft 2020-12 + ajv 校验；UTF-8 且汉字不转义（`ensure_ascii=false`）；prettier 统一格式化（2 空格）、字段按 schema 顺序；每文件一个顶层对象 |
| 35 | 前端与部署 | 已确认 | Astro（静态生成、零 JS 优先）；地图用 Leaflet（不加载瓦片，只画 GeoJSON 线与点，不用 MapLibre）；时间轴自绘 SVG + d3-scale；检索先上 Pagefind，实测中文效果差则换 MiniSearch + `Intl.Segmenter`，检索封装为独立模块；GitHub Actions 部署到 GitHub Pages 项目页（`用户名.github.io/china-emperors`），自定义域名后议 |
| 36 | 图片存储 | 已确认 | 只存压缩后的展示图：WebP、长边 ≤1600px、质量 80；原图不入库，仅记录原始图源 URL；用 Git LFS 存 `public/images/`（按远期 400+ 人规模提前用，避免重写历史）；Pages 部署的 Actions checkout 必须带 `lfs: true` |
| 37 | 语言 | 已确认 | UI 简体中文（`lang="zh-CN"`）；不做英文站，`name_en` 只存通用罗马化拼写（如 "Qin Shi Huang"），不存英译、不做双语对照；不做繁体切换，将来如有需求用构建时转换，不在数据里存两份 |
| 38 | License | 已确认 | 数据 + 文档 CC BY-SA 4.0；代码 MIT；单独 `ATTRIBUTION.md` 汇总第三方素材署名与许可并在页面底部链接；每张图的 `license` 字段独立记录，CC BY 图不因仓库许可被"升级" |
| 39 | 开放贡献 | 已确认 | 开 Issues + Discussions（Discussions 承接学术争论），Wiki 关闭；Issue 模板 3 个（勘误 / 新增人物建议 / 数据争议）；PR 模板 2 个（数据 PR 必填出处与核验状态 / 代码 PR）；`CONTRIBUTING.md` 写清加人、核验、复核规则；不要求 CLA；加简短 CoC |
| 40 | 争议内容政策 | 已确认 | ① 有出处的分歧不删除，并列 + `disputed`，编者不下结论；② 不做现代定性（不贴民族英雄/汉奸/明君昏君标签，不写"功大于过"）；③ 涉及当代敏感的史实照史书写，用中性制度性表述 + 出处，在现代政治断言处停笔；④ 争议升级先冻结讨论、由维护者按政策裁定，只加说明不删数据。第 3 条的边界用**明确的禁用表述清单**写进 CONTRIBUTING，不靠临场判断 |
| 41 | 免责声明 | 已确认 | 放三处（README 顶部、站点页脚、CONTRIBUTING），四条：非学术权威、以古籍原文为准（学术引用请直接引原书）、数据含已知错误与未解争议（`review_status` 如实反映）、图片与底图版权见 `ATTRIBUTION.md`。另加 AI 辅助诚实声明："结构化录入与校对可能借助工具，但不生成史实；所有事实以引文为据并标注核验状态" |
| 42 | 里程碑 | 已确认 | **v0.1（管线可跑）**：5 个 Schema（person/regime/event/place/image）+ taxonomy、校验脚本 + CI、10 位帝王完整数据（profile + ≥5 条事件、100% 带引文 + 图片或"无可靠画像"标记 + 地点）、站点（总览时间轴 + 个人页 + 地图点位 + 检索）、README/CONTRIBUTING/ATTRIBUTION/LICENSE/免责声明、部署到 Pages；**v0.2**：26 人 + 疆域试点（秦/西汉/唐）+ 世系树 + 弹注；**v0.3**：100 人 + 跨政权事件 + 天下大事轨。疆域从"v1"后移至 v0.2。v0.1 验收标准写死：`validate` 全绿、CI 通过、站点构建成功、10 个页面可访问、每人 ≥5 条事件且 100% 带引文、每人 ≥1 张图或明确"无可靠画像" |
| 43 | 建仓库方式 | 已确认 | B：用户手动创建空仓库（Public，不勾任何初始化文件），提供 GitHub 用户名 + 细粒度 PAT（仅 Contents 读/写，短有效期），由我在沙箱内推送到远端；token 用后立即吊销。元信息：描述"中国古代历代帝王的生平、事迹、画像、时间轴与地图，每条事实均标注史料出处"；Topics：chinese-history、emperors、timeline、maps、open-data、astro |

## 补充规则（用户直接指定）

- R1 纪年标注：年号后必须附公元年份，如"万历十五年（公元 1587 年）"；跨年事件写区间。
