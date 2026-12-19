#!/usr/bin/env node
// 弹注可达性清点：Annotate.astro 只在带 [data-annotate] 的文本节点上做精确子串匹配（词长降序、
// 同位取长），跨文本节点不算命中，故判定必须逐节点做，不能把多串拼接后再找。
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

// 每个元素 = 页面上一个可注文本节点；建集严格照 site/src/pages/people/[id].astro 的渲染条件：
//   L215／L272 事件 summary；L239／L277 事件 sources 引文；L219 起 claims 仅在「多说法或含 disputed」
//   时才渲染，此时 L223 claim_text、L230 claim 引文才可用；L188 profile[].sources、L305
//   relations[].sources、L329 evaluations[].source 三处引文块。roles／birth／death／burial 的
//   sources 与旧形 evaluations[].quote 不在页面上出现，人物 summary／notes、事件 notes、地点与
//   年号条目的正文同样不是宿主。
const nodes = [];
const pushQuotes = (list) => {
  for (const c of list || []) if (c && typeof c.quote === "string") nodes.push(c.quote);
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
  pushQuotes(doc.sources);
  const claims = doc.claims || [];
  if (claims.length > 1 || claims.some((c) => c.disputed)) {
    for (const c of claims) {
      if (typeof c.claim_text === "string") nodes.push(c.claim_text);
      pushQuotes(c.sources);
    }
  }
}
for (const file of walk(path.join(ROOT, "data", "people"))) {
  let doc;
  try {
    doc = readJson(file);
  } catch {
    continue;
  }
  for (const entry of doc.profile || []) pushQuotes(entry.sources);
  for (const rel of doc.relations || []) pushQuotes(rel.sources);
  for (const ev of doc.evaluations || [])
    if (ev && ev.source && typeof ev.source.quote === "string") nodes.push(ev.source.quote);
}

const annotations = fs
  .readdirSync(path.join(ROOT, "data", "annotations"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => readJson(path.join(ROOT, "data", "annotations", f)));

const dead = [];
const deadAliases = [];
const aliasDup = {};
for (const a of annotations) {
  const words = [a.term, ...(a.aliases || [])];
  const hitOne = (w) => nodes.some((n) => n.includes(w));
  if (!words.some(hitOne)) dead.push(a);
  for (const w of a.aliases || []) if (!hitOne(w)) deadAliases.push([a.id, w]);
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
if (deadAliases.length) {
  console.log(`\n! 别名零命中（词条可点，该别名不起作用）：${deadAliases.length} 处`);
  for (const [id, w] of deadAliases) console.log(`  - ${id} ← 「${w}」`);
}
if (dups.length) {
  console.log(`\n! 词条／别名重复（长词优先命中，易串注）：${dups.length} 处`);
  for (const [w, ids] of dups) console.log(`  - 「${w}」 → ${ids.join(", ")}`);
}
console.log(dead.length || deadAliases.length || dups.length ? "\n（告警，不阻断）" : "");
