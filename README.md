# 中国历代帝王志 · china-emperors

> **免责声明**：本项目不是学术权威著作，只是古籍记载的索引与整理，存在已知错误与未解争议。一切以所引古籍原文为准；学术引用请直接引原书。图片与底图版权见 [ATTRIBUTION.md](ATTRIBUTION.md)。

> 中国古代历代帝王的生平、事迹、画像、时间轴与地图。**每条事实都标注史料出处。**

## 这是什么

把一个皇帝拆成可核验的数据：生卒、即位、年号、事件、画像、地点、关系。

- **每条事实** —— 直接引古籍原文（书名 · 卷篇 + 引文）
- **每处分歧** —— 并列呈现，不替史学家下结论
- **每张画像** —— 标注可靠性（同时代写生 / 后世追绘 / 纯想象）与许可
- **争议内容** —— 只陈述有出处的记载，不做现代定性

## 当前状态

**v0.2 完成**：26 位帝王完整数据、世系树、弹注（15 条）与疆域示意层（秦 / 西汉 / 唐，编者手绘示意）已就绪，10 个 Schema（含 citation、era、genealogy、annotation、territory）与 taxonomy、校验脚本与 CI、静态站点（总览时间轴 / 个人页 / 地图点位 / 检索 / 世系）与部署工作流沿用 v0.1。

| 版本             | 内容                                                                                |
| ---------------- | ----------------------------------------------------------------------------------- |
| v0.1             | Schema + 校验 + CI + 10 位帝王数据 + 时间轴 / 个人页 / 地图点位 / 检索 + Pages 部署 |
| **v0.2（当前）** | **26 人、世系树、弹注（15 条）、疆域示意层（秦 / 西汉 / 唐）已完成**                |
| v0.3             | 100 人 + 跨政权事件 + "天下大事"轨                                                  |

### 26 人数据

| 帝王       | id              | 在位                     | 事件 | 画像                   |
| ---------- | --------------- | ------------------------ | ---- | ---------------------- |
| 黄帝       | `huang-di`      | 传说时代                 | 6    | 无可靠同时代画像       |
| 商汤       | `shang-tang`    | 年代无考（约前 16 世纪） | 7    | 无可靠同时代画像       |
| 周武王     | `zhou-wu-wang`  | 约前 1046–前 1043        | 6    | 无可靠同时代画像       |
| 秦始皇     | `qin-shi-huang` | 前 221–前 210            | 6    | 无可靠同时代画像       |
| 汉高祖     | `han-gaozu`     | 前 202–前 195            | 6    | 无可靠同时代画像       |
| 汉武帝     | `han-wu-di`     | 前 141–前 87             | 7    | 无可靠同时代画像       |
| 王莽       | `wang-mang`     | 9–23                     | 6    | 无可靠同时代画像       |
| 光武帝     | `guangwu-di`    | 25–57                    | 6    | 无可靠同时代画像       |
| 曹操       | `cao-cao`       | 216–220（魏王）          | 6    | 无可靠同时代画像       |
| 晋武帝     | `jin-wudi`      | 265–290                  | 6    | 无可靠同时代画像       |
| 北魏孝文帝 | `xiaowen-di`    | 471–499                  | 6    | 无可靠同时代画像       |
| 隋文帝     | `sui-wendi`     | 581–604                  | 5    | 无可靠同时代画像       |
| 唐太宗     | `tang-taizong`  | 626–649                  | 6    | 无可靠同时代画像       |
| 武则天     | `wu-zetian`     | 690–705                  | 6    | 无可靠同时代画像       |
| 唐玄宗     | `tang-xuanzong` | 712–756                  | 6    | 无可靠同时代画像       |
| 耶律阿保机 | `yeli-abaoji`   | 907–926                  | 5    | 无可靠同时代画像       |
| 周世宗     | `zhou-shizong`  | 954–959                  | 5    | 无可靠同时代画像       |
| 宋太祖     | `song-taizu`    | 960–976                  | 6    | 无可靠同时代画像       |
| 金太祖     | `jin-taizu`     | 1115–1123                | 6    | 无可靠同时代画像       |
| 宋高宗     | `song-gaozong`  | 1127–1162                | 6    | 无可靠同时代画像       |
| 成吉思汗   | `genghis-khan`  | 1206–1227                | 6    | 无可靠同时代画像       |
| 元世祖     | `yuan-shizu`    | 1260–1294                | 5    | 无可靠同时代画像       |
| 朱元璋     | `zhu-yuanzhang` | 1368–1398                | 6    | 明太祖坐像（公有领域） |
| 明神宗     | `ming-shenzong` | 1572–1620                | 6    | 无可靠同时代画像       |
| 康熙       | `kangxi`        | 1661–1722                | 6    | 康熙朝服像（公有领域） |
| 乾隆       | `qianlong`      | 1735–1796                | 7    | 乾隆朝服像（公有领域） |

合计 155 条事件，全部带逐字引文；118 处地点；3 张公有领域画像。所有条目的 `review_status` 目前为 `pending`：引文取自维基文库简体标点本并逐字核对，尚未人工回查原文，**不冒充已复核**。

## 快速开始

需要 Node.js ≥ 22.12。

```bash
npm ci                 # 安装根目录与 site/ 依赖
npm run validate       # JSON Schema + 跨文件引用 + 图片哈希 + 覆盖度（26 人）
npm run format:check   # prettier
npm run dev            # 本地开发，默认 base /china-emperors
SITE_BASE=/ npm run dev   # 本地根路径 http://localhost:4321/
npm run build          # validate + 生成 db.json + Astro 构建
```

站点为 Astro 静态输出，零前端框架；检索页使用 MiniSearch + `Intl.Segmenter` 在浏览器内建索引。地图使用 Leaflet 只渲染 GeoJSON，不加载任何第三方瓦片。

## 目录结构

```
data/
  regimes/{id}.json               政权元数据、帝王顺序
  people/{id}.json                生平、关系、事件引用、图片引用
  genealogy/{regime}.json         朝代世系（节点 + 带引文关系边）
  annotations/{id}.json           弹注（释义 + 史注引文）
  territories/{regime}.json       疆域示意（手绘多边形 + 示意说明）
  events/{regime-id}/{event-id}.json  事件（含 claims、sources）
  eras/{id}.json                  年号
  places/{id}.json                地名（按时代/政权分条）
  images/{id}.json                图片元数据（含文件哈希）
  schema/*.schema.json            JSON Schema（draft 2020-12）
  taxonomy/*.json                 枚举
scripts/                          校验、站点数据、外链检查
site/                             Astro 前端
public/images/                    画像（Git LFS）
public/geo/                        Natural Earth 陆地底图（公有领域）
docs/                             设计决策、数据规范
```

## 数据纪律

1. **无出处不立传** —— 每条事实必须有可点击的原文引用；找不到原文只能进 `further_reading`。
2. **有分歧就并列** —— `claims[]` + `disputed`，编者不下结论。
3. **不做现代定性** —— 不贴标签、不评分、不做政治断言；禁用清单只约束编者自述，不约束引用原文。
4. **图片与地图** —— 只收 PD / CC0 / CC BY / CC BY-SA；不用 AI 生成图；底图只画自然地理，不画现代国界，不使用第三方瓦片；疆域示意图层为编者手绘，不表示精确边界。

## 图片存储与 LFS

`public/images/` 使用 Git LFS。克隆会消耗 LFS 带宽（GitHub Free 账号每月 1GB），超限时 `git lfs pull` 可能失败；可改用 GitHub 生成的源码压缩包或直接浏览 Pages 站点。展示图统一为 WebP、长边 ≤1600px、质量 80，原始图不入库，仅记录图源 URL。

## 参与

见 [CONTRIBUTING.md](CONTRIBUTING.md)。勘误、新增条目、代码改进都欢迎。数据 PR 必须通过 `npm run validate` 与 `npm run format:check`。

## 部署

`.github/workflows/pages.yml` 在 `main` 分支推送时构建并部署到 GitHub Pages 项目页 `/china-emperors`。仓库 Settings → Pages 的 Source 需选择 **GitHub Actions**。`.github/workflows/ci.yml` 在 PR 上运行校验、构建与外链告警（外链 job 为 `continue-on-error`）。

## 许可

- 数据与文档：[CC BY-SA 4.0](LICENSE-DATA)
- 代码：[MIT](LICENSE)
- 第三方素材署名：[ATTRIBUTION.md](ATTRIBUTION.md)

结构化录入、格式整理与自动化比对可能借助工具完成；工具不生成史实。所有引文均可在所附链接回查。
