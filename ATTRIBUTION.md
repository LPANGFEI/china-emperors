# 第三方素材署名

本项目的数据来自所引古籍（公有领域）与下列来源，按各来源许可注明。

## 地图底图

| 来源                                               | 许可     | 说明                                                         |
| -------------------------------------------------- | -------- | ------------------------------------------------------------ |
| [Natural Earth](https://www.naturalearthdata.com/) | 公有领域 | 海岸线、河流、山脉、湖泊（简化后随站点打包，不使用瓦片服务） |

## 骨架数据

| 来源     | 许可 | 说明                                         |
| -------- | ---- | -------------------------------------------- |
| Wikidata | CC0  | 仅用于生成骨架字段，所有事实均回查古籍后重录 |

## 画像与物证

> 每张图的许可与署名也记录在 `data/images/{id}.json` 的 `license` / `credit` 字段中。展示图为原图的 WebP 转换（长边 ≤1600px、质量 80），原始图不入库。

| 条目   | 作品                 | 作者 / 收藏                                          | 许可          | 来源                                                                                                                                               |
| ------ | -------------------- | ---------------------------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 康熙   | 清圣祖康熙皇帝朝服像 | 清代宫廷画师（佚名）；Royal Academy of Arts 展览图像 | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Portrait_of_the_Kangxi_Emperor_in_Court_Dress.jpg)                                     |
| 乾隆   | 清高宗乾隆帝朝服像   | 郎世宁（Giuseppe Castiglione）；故宫博物院藏         | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%E6%B8%85%E9%AB%98%E5%AE%97%E4%B9%BE%E9%9A%86%E5%B8%9D%E6%9C%9D%E6%9C%8D%E5%83%8F.jpg) |
| 朱元璋 | 明太祖坐像           | 明代佚名；国立故宫博物院（台北）藏                   | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:A_Seated_Portrait_of_Ming_Emperor_Taizu.jpg)                                           |

上述原图均为公有领域；本仓库中的 WebP 展示图不附加新的许可限制，但仍建议保留作者、收藏与来源信息。

无可靠同时代画像的条目：黄帝、秦始皇、汉武帝、唐太宗、武则天、宋太祖、成吉思汗。主图位留空并写明理由，不用后世想象图或 AI 生成图填充。

## 许可全文

- CC BY-SA 4.0：[LICENSE-DATA](LICENSE-DATA)
- MIT：[LICENSE](LICENSE)
