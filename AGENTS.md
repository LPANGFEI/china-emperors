# 中国历代帝王志

历代帝王数据站（npm workspaces，站点在 `site/`）。数据在 `data/`（events/、annotations/ 等 JSON），`scripts/` 为校验与生成脚本。

## 命令

- 提交前校验：`npm run verify`（validate + verify:quotes）与 `npm run format:check`（新增数据/文档落盘后先 `npm run format` 统一 Prettier 排版；CI「校验数据与格式」job 必查）
- 外链可达性（仅告警不阻断）：`npm run check:links`
- 站点构建：`npm run build`（validate + data:build + site build）

## 依赖与口径

- `verify:quotes` 依赖仓外缓存 `../ce-src-cache`（维基文库各卷 JSON/TXT）；换机需先恢复该目录，否则引文核对不完整。
- 引文一律逐字对源；抓取口径见记忆 reference-classical-text-sources（api.wikimedia.org / IPv6 优先）。

## 提交与部署

- 单人仓库：直接提交 main、不走 PR；批次收官单 commit。
- 并行会话共用工作区：批次收官构造提交前先 `git fetch`，核对 `git status -sb`（或 `git rev-parse HEAD origin/main`）与最新 `git log`；基线有变动就按新基线隔离暂存本批改动；暂存按本批路径 `git add <files>` 后以 `git diff --cached --stat` 复核，共用文件用 `git add -p` 按块暂存或与他会话约定提交顺序，确认本批未被覆盖再提交。
- push 前全局 pre-push 自动跑 `npm run verify`，失败拦截。
- push main 触发 `pages.yml` 部署；推送后核查 run 与线上页（`sh ~/.agents/skills/batch-finish/scripts/deploy-check.sh`）。
