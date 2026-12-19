#!/usr/bin/env node
// 弹注可达性清点：Annotate.astro 只在带 [data-annotate] 的文本节点上做精确子串匹配，
// 宿主为个人页事件 summary、claim_text，以及 Citation 渲染的引文 blockquote（后者出现在
// 事件 sources／claims[].sources 与人物 profile、relations、evaluations、roles 等处的 quote）。
// 匹配以「单个文本节点」为单位，故这里逐串判定，不把多串拼接后再找（拼接会产生跨节点假命中）。
// 只读告警，不阻断校验：npm run check:annotations
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const walk = (dir, acc = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith(".json")) acc.push(p);
  }
  return acc;
};

// 每个元素 = 页面上一个可注文本节点
const nodes = [];
const collectQuotes = (o) => {
  if (Array.isArray(o)) return o.forEach(collectQuotes);
  if (!o || typeof o !== "object") return;
  for (const [k, v] of Object.entries(o)) {
    if (k === "quote" && typeof v === "string") nodes.push(v);
    else collectQuotes(v);
  }
};
for (const file of walk(path.join(ROOT, "data", "events"))) {
  let doc;
  try {
    doc = readJson(file);
  } catch {
    continue;
  }
  if (!doc || typeof doc.summary !== "string") continue;
  nodes.push(doc.summary);
  for (const c of doc.claims || []) if (typeof c.claim_text === "string") nodes.push(c.claim_text);
  collectQuotes(doc);
}
for (const file of walk(path.join(ROOT, "data", "people"))) {
  let doc;
  try {
    doc = readJson(file);
  } catch {
    continue;
  }
  collectQuotes(doc);
}

const annotations = fs
  .readdirSync(path.join(ROOT, "data", "annotations"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => readJson(path.join(ROOT, "data", "annotations", f)));

const dead = [];
const aliasDup = {};
for (const a of annotations) {
  const words = [a.term, ...(a.aliases || [])];
  const hit = words.some((w) => nodes.some((n) => n.includes(w)));
  if (!hit) dead.push(a);
  for (const w of words) (aliasDup[w] = aliasDup[w] || []).push(a.id);
}
const dups = Object.entries(aliasDup).filter(([, ids]) => ids.length > 1);

console.log(
  `可注文本节点 ${nodes.length} 个（合计 ${nodes.reduce((s, n) => s + n.length, 0)} 字），弹注 ${annotations.length} 条`
);
if (dead.length) {
  console.log(`\n✗ 前端不可达（term 与 aliases 在任一节点内均无命中）：${dead.length} 条`);
  for (const a of dead) console.log(`  - ${a.id} 「${a.term}」 aliases=${JSON.stringify(a.aliases || [])}`);
  console.log("  处置：补一个在正文或引文里真实出现的别名（LM19 先例），或删条。");
} else {
  console.log("✓ 全部弹注可达");
}
if (dups.length) {
  console.log(`\n! 词条／别名重复（长词优先命中，易串注）：${dups.length} 处`);
  for (const [w, ids] of dups) console.log(`  - 「${w}」 → ${ids.join(", ")}`);
}
console.log(dead.length || dups.length ? "\n（告警，不阻断）" : "");
