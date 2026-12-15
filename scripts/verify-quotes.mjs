import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = process.argv[2] || process.env.CE_SRC_CACHE || path.resolve(ROOT, "../ce-src-cache");
const POINT_EDITION = /\s*\([^()]*校本\)/g;
// 链接侧可能是简体书名（史记/卷001），缓存 parse.title 多为繁体（史記/卷001），键比对前统一规范化。
const TRAD_TO_SIMP = {
  記: "记",
  漢: "汉",
  書: "书",
  後: "后",
  國: "国",
  晉: "晋",
  齊: "齐",
  陳: "陈",
  舊: "旧",
  遼: "辽",
};
// 点校本正文残留的脚注标记不是史文，比对前剥除：缓存里可能是「[1]」或未解码的「&#91;1&#93;」
const stripNotes = (value) =>
  value
    .replace(/&#91;/g, "[")
    .replace(/&#93;/g, "]")
    .replace(/\[\d+\]/g, "");
const norm = (value) =>
  value
    .replace(POINT_EDITION, "")
    .split("")
    .map((ch) => TRAD_TO_SIMP[ch] ?? ch)
    .join("")
    // 卷号补零差异：缓存卷名多作「卷05」，引文链接常作「卷5」，两式视为同卷。
    .replace(/卷0+(\d)/g, "卷$1");

const tops = ["people", "events", "places", "genealogy", "eras", "regimes", "annotations"];

if (!fs.existsSync(CACHE)) {
  console.error(`缓存目录不存在：${CACHE}`);
  console.error("抓取的正史原文不入库（见 CONTRIBUTING），须指向仓外缓存目录：");
  console.error("  node scripts/verify-quotes.mjs <缓存目录>   或   set CE_SRC_CACHE=<缓存目录>");
  process.exit(2);
}

const cacheByTitle = new Map();
for (const entry of fs.readdirSync(CACHE)) {
  if (!entry.endsWith(".json")) continue;
  const txt = path.join(CACHE, `${entry.slice(0, -5)}.txt`);
  if (!fs.existsSync(txt)) continue;
  try {
    const title = JSON.parse(fs.readFileSync(path.join(CACHE, entry), "utf8")).parse?.title;
    if (title) cacheByTitle.set(norm(title), stripNotes(fs.readFileSync(txt, "utf8")).replace(/\s+/g, ""));
  } catch {
    // 抓取失败的响应体没有 parse.title，直接跳过
  }
}

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".json")) files.push(full);
  }
};
for (const top of tops) walk(path.join(ROOT, "data", top));

const citations = [];
const collect = (value, where) => {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collect(item, `${where}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    if (typeof value.quote === "string" && typeof value.link === "string" && typeof value.work === "string") {
      citations.push({ ...value, where });
      return;
    }
    for (const [key, item] of Object.entries(value)) collect(item, `${where}.${key}`);
  }
};
for (const file of files) collect(JSON.parse(fs.readFileSync(file, "utf8")), path.relative(ROOT, file));

let checked = 0;
let undefinedLinks = 0;
const misses = [];
const uncached = new Map();
for (const citation of citations) {
  if (citation.link.includes("undefined")) undefinedLinks += 1;
  const decoded = decodeURIComponent(citation.link.replace(/^https?:\/\/zh\.wikisource\.org\/[^/]+\//, ""));
  const body = cacheByTitle.get(norm(decoded));
  if (!body) {
    const key = `${citation.work}·${citation.chapter}`;
    uncached.set(key, (uncached.get(key) ?? 0) + 1);
    continue;
  }
  checked += 1;
  const segments = citation.quote
    .split("……")
    .map((seg) => seg.replace(/\s+/g, ""))
    .filter((seg) => seg.length >= 4);
  const bad = segments.filter((seg) => !body.includes(seg));
  if (bad.length) {
    misses.push({ where: citation.where, work: citation.work, chapter: citation.chapter, quote: bad.join(" ／ ") });
  }
}

console.log(`缓存目录 ${CACHE}`);
console.log(`缓存卷数 ${cacheByTitle.size}`);
console.log(
  `引文总数 ${citations.length}，可逐字核对 ${checked} 条（${((checked / citations.length) * 100).toFixed(1)}%），` +
    `无缓存 ${uncached.size} 卷共 ${citations.length - checked} 条，未命中 ${misses.length} 条，undefined 链接 ${undefinedLinks} 条`
);

if (checked === 0) {
  console.error("可核对条数为 0——映射没补齐时脚本只会报「无缓存跳过」，此结果不代表引文正确。");
  process.exit(2);
}
for (const miss of misses) {
  console.log(`\n✗ ${miss.where}\n  ${miss.work}·${miss.chapter}\n  ${miss.quote}`);
}
if (uncached.size) {
  console.log(`\n未纳入比对（缓存缺卷）：${[...uncached.keys()].sort().join("、")}`);
}
process.exit(misses.length || undefinedLinks ? 1 : 0);
