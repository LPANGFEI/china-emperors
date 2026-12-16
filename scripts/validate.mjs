#!/usr/bin/env node
// 数据校验：JSON Schema + 跨文件引用 + 图片文件 + v0.1 覆盖度。
// 任何错误都会以非零状态退出；警告只打印，不阻断。

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data");
const PUBLIC = path.join(ROOT, "public");

const errors = [];
const warnings = [];
const fail = (where, message) => errors.push(`[${where}] ${message}`);
const warn = (where, message) => warnings.push(`[${where}] ${message}`);

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const listJson = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((name) => name.endsWith(".json"))
        .sort()
        .map((name) => path.join(dir, name))
    : [];
const listEventFiles = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .sort((a, b) => a.name.localeCompare(b.name))
        .flatMap((entry) => listJson(path.join(dir, entry.name)).map((file) => ({ file, regimeDir: entry.name })))
    : [];

// ---------------------------------------------------------------- schema
const schemaDir = path.join(DATA, "schema");
const schemaFiles = listJson(schemaDir);
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
for (const file of schemaFiles) {
  try {
    ajv.addSchema(readJson(file));
  } catch (error) {
    fail(path.relative(ROOT, file), `Schema 无法加载：${error.message}`);
  }
}

const validateBySchema = (schemaId, doc, where) => {
  const validate = ajv.getSchema(schemaId);
  if (!validate) {
    fail(where, `找不到 Schema：${schemaId}`);
    return;
  }
  if (!validate(doc)) {
    for (const error of validate.errors ?? []) {
      fail(where, `${error.instancePath || "/"} ${error.message}`);
    }
  }
};

// ---------------------------------------------------------------- taxonomy
const taxonomy = (name) => {
  const doc = readJson(path.join(DATA, "taxonomy", `${name}.json`));
  return new Set(doc.values.map((value) => (typeof value === "string" ? value : value.id)));
};
const sourceTypes = taxonomy("source-type");
const eventTypes = taxonomy("event-type");
const titleTypes = taxonomy("title-type");
const reviewStatuses = taxonomy("review-status");
const confidences = taxonomy("confidence");
const imageKinds = taxonomy("image-kind");
const imageReliabilities = taxonomy("image-reliability");
const placeKinds = taxonomy("place-kind");
const placePrecisions = taxonomy("place-precision");
const relationTypes = taxonomy("relation-type");
const annotationCategories = taxonomy("annotation-category");

// ---------------------------------------------------------------- load
const regimes = listJson(path.join(DATA, "regimes")).map((file) => ({
  file,
  doc: readJson(file),
}));
const people = listJson(path.join(DATA, "people")).map((file) => ({ file, doc: readJson(file) }));
const eras = listJson(path.join(DATA, "eras")).map((file) => ({ file, doc: readJson(file) }));
const places = listJson(path.join(DATA, "places")).map((file) => ({ file, doc: readJson(file) }));
const images = listJson(path.join(DATA, "images")).map((file) => ({ file, doc: readJson(file) }));
const events = listEventFiles(path.join(DATA, "events")).map(({ file, regimeDir }) => ({
  file,
  regimeDir,
  doc: readJson(file),
}));
const genealogies = listJson(path.join(DATA, "genealogy")).map((file) => ({ file, doc: readJson(file) }));
const annotations = listJson(path.join(DATA, "annotations")).map((file) => ({ file, doc: readJson(file) }));
const territories = listJson(path.join(DATA, "territories")).map((file) => ({ file, doc: readJson(file) }));

for (const { file, doc } of regimes)
  validateBySchema("https://china-emperors.dev/schema/regime.schema.json", doc, file);
for (const { file, doc } of people) validateBySchema("https://china-emperors.dev/schema/person.schema.json", doc, file);
for (const { file, doc } of eras) validateBySchema("https://china-emperors.dev/schema/era.schema.json", doc, file);
for (const { file, doc } of places) validateBySchema("https://china-emperors.dev/schema/place.schema.json", doc, file);
for (const { file, doc } of images) validateBySchema("https://china-emperors.dev/schema/image.schema.json", doc, file);
for (const { file, doc } of events) validateBySchema("https://china-emperors.dev/schema/event.schema.json", doc, file);
for (const { file, doc } of genealogies)
  validateBySchema("https://china-emperors.dev/schema/genealogy.schema.json", doc, file);
for (const { file, doc } of annotations)
  validateBySchema("https://china-emperors.dev/schema/annotation.schema.json", doc, file);
for (const { file, doc } of territories)
  validateBySchema("https://china-emperors.dev/schema/territory.schema.json", doc, file);

// ---------------------------------------------------------------- ids
const indexById = (items, label) => {
  const map = new Map();
  for (const item of items) {
    const { id } = item.doc;
    if (map.has(id)) fail(item.file, `${label} id 重复：${id}`);
    map.set(id, item);
  }
  return map;
};
const regimeById = indexById(regimes, "regime");
const personById = indexById(people, "person");
const eraById = indexById(eras, "era");
const placeById = indexById(places, "place");
const imageById = indexById(images, "image");
const eventById = indexById(events, "event");
indexById(annotations, "annotation");

const checkEnum = (value, allowed, where, label) => {
  if (value !== null && value !== undefined && !allowed.has(value)) {
    fail(where, `${label} 不在 taxonomy 中：${value}`);
  }
};

const checkCitation = (citation, where) => {
  checkEnum(citation.source_type, sourceTypes, where, "source_type");
  if (citation.quote.trim().length === 0) fail(where, "quote 为空");
  if (citation.quote.length > 1000) fail(where, "quote 超过 1000 字");
  if (!/^https?:\/\//.test(citation.link)) fail(where, `link 不是 http(s)：${citation.link}`);
};
const checkCitations = (citations, where) => {
  if (!Array.isArray(citations) || citations.length === 0) {
    fail(where, "sources 不能为空");
    return;
  }
  citations.forEach((citation, index) => checkCitation(citation, `${where} sources[${index}]`));
};

// ---------------------------------------------------------------- dates
const checkDate = (date, where, { allowNullYear = true } = {}) => {
  if (!date) return;
  if (!allowNullYear && date.year_ce === null) fail(where, "year_ce 不能为空");
  if (date.year_ce === 0) fail(where, "year_ce 不能为 0（公元前用负数）");
  if (date.precision === "day" && (date.month === null || date.day === null)) {
    fail(where, "precision=day 必须给出 month 与 day");
  }
  if (date.precision === "month" && date.month === null) fail(where, "precision=month 必须给出 month");
  if (date.precision === "unknown" && date.year_ce !== null) {
    warn(where, "precision=unknown 但给出了 year_ce，请确认");
  }
  if (date.era_id !== null && date.era_id !== undefined) {
    if (!eraById.has(date.era_id)) fail(where, `era_id 不存在：${date.era_id}`);
    if (date.era_year === null || date.era_year === undefined) {
      fail(where, `引用年号 ${date.era_id} 时必须给出 era_year`);
    }
  }
};

// ---------------------------------------------------------------- review
const checkReview = (record, where) => {
  checkEnum(record.review_status, reviewStatuses, where, "review_status");
  checkEnum(record.confidence, confidences, where, "confidence");
  if (!record.confidence_reason?.trim()) fail(where, "confidence_reason 不能为空");
  if (record.review_status === "verified") {
    if (!record.verified_by) fail(where, "verified 条目必须填写 verified_by");
    if (!record.verified_date) fail(where, "verified 条目必须填写 verified_date");
  }
  if (record.review_status === "pending") {
    if (record.verified_by || record.verified_date) {
      fail(where, "pending 条目不应填写 verified_by / verified_date");
    }
    if (record.self_verified) fail(where, "pending 条目不能标记 self_verified");
  }
};

// ---------------------------------------------------------------- regimes
for (const { file, doc } of regimes) {
  for (const id of doc.capital_ids) {
    if (!placeById.has(id)) fail(file, `capital_ids 引用了不存在的地点：${id}`);
  }
  for (const id of doc.person_ids) {
    if (!personById.has(id)) fail(file, `person_ids 引用了不存在的人物：${id}`);
  }
  if (doc.start_year !== null && doc.end_year !== null && doc.start_year > doc.end_year) {
    fail(file, "start_year 晚于 end_year");
  }
  if (doc.status === "reserved" && doc.render) fail(file, "reserved 政权不应 render=true");
  checkCitations(doc.sources, file);
}

// ---------------------------------------------------------------- places
for (const { file, doc } of places) {
  checkEnum(doc.kind, placeKinds, file, "kind");
  checkEnum(doc.precision, placePrecisions, file, "precision");
  for (const id of doc.regime_ids) {
    if (!regimeById.has(id)) fail(file, `regime_ids 引用了不存在的政权：${id}`);
  }
  checkCitations(doc.sources, file);
  for (const [index, site] of doc.alternate_sites.entries()) {
    checkCitations(site.sources, `${file} alternate_sites[${index}]`);
  }
}

// ---------------------------------------------------------------- eras
for (const { file, doc } of eras) {
  if (!regimeById.has(doc.regime_id)) fail(file, `regime_id 不存在：${doc.regime_id}`);
  for (const id of doc.ruler_ids) {
    if (!personById.has(id)) fail(file, `ruler_ids 引用了不存在的人物：${id}`);
  }
  if (doc.start.year_ce > doc.end.year_ce) fail(file, "年号起始年份晚于结束年份");
}

// ---------------------------------------------------------------- people
const eventsByPrimary = new Map();
for (const { file, doc } of events) {
  const party = doc.parties?.primary_party;
  if (!eventsByPrimary.has(party)) eventsByPrimary.set(party, []);
  eventsByPrimary.get(party).push(doc);
}

for (const { file, doc } of people) {
  const regime = regimeById.get(doc.regime_id);
  if (!regime) fail(file, `regime_id 不存在：${doc.regime_id}`);
  checkEnum(doc.title_type, titleTypes, file, "title_type");
  if (!Array.isArray(doc.roles) || doc.roles.length === 0) fail(file, "roles 不能为空");
  for (const [index, role] of doc.roles.entries()) {
    const where = `${file} roles[${index}]`;
    if (!regimeById.has(role.regime_id)) fail(where, `regime_id 不存在：${role.regime_id}`);
    checkEnum(role.title_type, titleTypes, where, "title_type");
    for (const eraId of role.era_ids) {
      if (!eraById.has(eraId)) fail(where, `era_ids 引用了不存在的年号：${eraId}`);
    }
    checkCitations(role.sources, where);
    if (role.start !== null && role.end !== null && role.start > role.end) fail(where, "start 晚于 end");
  }
  for (const [label, life] of [
    ["birth", doc.birth],
    ["death", doc.death],
  ]) {
    checkDate(life.date, `${file} ${label}.date`);
    if (life.place_id !== null && !placeById.has(life.place_id)) {
      fail(`${file} ${label}`, `place_id 不存在：${life.place_id}`);
    }
    checkCitations(life.sources, `${file} ${label}`);
  }
  if (doc.burial.place_id !== null && !placeById.has(doc.burial.place_id)) {
    fail(`${file} burial`, `place_id 不存在：${doc.burial.place_id}`);
  }
  checkCitations(doc.burial.sources, `${file} burial`);
  for (const [index, entry] of doc.profile.entries()) {
    checkCitations(entry.sources, `${file} profile[${index}]`);
  }
  for (const [index, relation] of doc.relations.entries()) {
    const where = `${file} relations[${index}]`;
    checkEnum(relation.type, relationTypes, where, "type");
    if (relation.person_id !== null && !personById.has(relation.person_id)) {
      fail(where, `person_id 不存在：${relation.person_id}`);
    }
    checkCitations(relation.sources, where);
  }
  for (const [index, evaluation] of doc.evaluations.entries()) {
    checkCitations([evaluation.source], `${file} evaluations[${index}]`);
  }
  for (const imageId of doc.images) {
    if (!imageById.has(imageId)) fail(file, `images 引用了不存在的图片：${imageId}`);
  }
  if (doc.image_status === "available") {
    if (doc.images.length === 0) fail(file, "image_status=available 但没有 images");
  } else if (doc.image_status === "no_reliable_portrait") {
    if (doc.images.length > 0) fail(file, "no_reliable_portrait 但仍有 images");
    if (!doc.image_note.trim()) fail(file, "no_reliable_portrait 必须填写 image_note");
  } else {
    fail(file, `image_status 非法：${doc.image_status}`);
  }

  const expected = new Set((eventsByPrimary.get(doc.id) ?? []).map((event) => event.id));
  const listed = new Set(doc.events);
  for (const id of expected) {
    if (!listed.has(id)) fail(file, `events 漏列事件：${id}`);
  }
  for (const id of listed) {
    const event = eventById.get(id);
    if (!event) {
      fail(file, `events 引用了不存在的事件：${id}`);
      continue;
    }
    const isPrimary = event.doc.parties.primary_party === doc.id;
    const isParticipant = event.doc.parties.participants.includes(doc.id);
    if (!isPrimary && !isParticipant) {
      fail(file, `事件 ${id} 既不以 ${doc.id} 为主方，也未将其列为参与方`);
    }
  }
  if (doc.events.length !== new Set(doc.events).size) fail(file, "events 有重复 id");
  checkReview(doc, file);
  if (doc.review_status === "verified" && !doc.self_verified) {
    warn(file, "verified 但 self_verified=false，请确认是否已有第二人复核");
  }
}

// ---------------------------------------------------------------- events
for (const { file, regimeDir, doc } of events) {
  checkEnum(doc.type, eventTypes, file, "type");
  if (!regimeById.has(doc.regime_id)) fail(file, `regime_id 不存在：${doc.regime_id}`);
  if (doc.regime_id !== regimeDir) fail(file, `事件放在 ${regimeDir}/，但 regime_id=${doc.regime_id}`);
  checkDate(doc.date, `${file} date`);
  if (doc.end_date) checkDate(doc.end_date, `${file} end_date`);
  for (const id of doc.location_ids) {
    if (!placeById.has(id)) fail(file, `location_ids 引用了不存在的地点：${id}`);
  }
  if (!personById.has(doc.parties.primary_party)) {
    fail(file, `primary_party 不是已知人物：${doc.parties.primary_party}`);
  }
  if (doc.parties.participants.includes(doc.parties.primary_party)) {
    fail(file, `participants 不应重复包含 primary_party：${doc.parties.primary_party}`);
  }
  if (doc.parties.participants.length !== new Set(doc.parties.participants).size) {
    fail(file, "participants 有重复 id");
  }
  for (const id of doc.parties.participants) {
    const participant = personById.get(id);
    if (!participant) {
      warn(file, `participants 中 ${id} 不是已收录人物`);
      continue;
    }
    if (!participant.doc.events.includes(doc.id)) {
      fail(file, `参与方 ${id} 的 events 未列出事件 ${doc.id}`);
    }
  }
  checkCitations(doc.sources, file);
  // 「两说并列、各引一书」是 disputed 条目的预期形态，仅对孤证 claim 告警：
  // 事件层有来源的 claims 不足 2 条时，才可能是缺并列。
  const sourcedClaims = doc.claims.filter((claim) => claim.sources.length > 0).length;
  for (const [index, claim] of doc.claims.entries()) {
    checkCitations(claim.sources, `${file} claims[${index}]`);
    if (claim.disputed && claim.sources.length < 2 && sourcedClaims < 2) {
      warn(`${file} claims[${index}]`, "disputed=true 但只有一条来源，请确认是否需要并列");
    }
  }
  checkReview(doc, file);
}

// ---------------------------------------------------------------- genealogy
for (const { file, doc } of genealogies) {
  if (path.basename(file) !== `${doc.regime_id}.json`) {
    fail(file, `世系文件名应为 ${doc.regime_id}.json`);
  }
  if (!regimeById.has(doc.regime_id)) fail(file, `regime_id 不存在：${doc.regime_id}`);
  const nodeIds = new Set();
  for (const node of doc.nodes) {
    const where = `${file} node ${node.id}`;
    if (nodeIds.has(node.id)) fail(file, `节点 id 重复：${node.id}`);
    nodeIds.add(node.id);
    if (node.person_id !== null && !personById.has(node.person_id)) {
      fail(where, `person_id 不存在：${node.person_id}`);
    }
    if (node.reign_start !== null && node.reign_end !== null && node.reign_start > node.reign_end) {
      fail(where, "reign_start 晚于 reign_end");
    }
  }
  for (const [index, edge] of doc.edges.entries()) {
    const where = `${file} edges[${index}]`;
    if (!nodeIds.has(edge.from)) fail(where, `from 节点不存在：${edge.from}`);
    if (!nodeIds.has(edge.to)) fail(where, `to 节点不存在：${edge.to}`);
    if (edge.from === edge.to) fail(where, "自环边");
    checkEnum(edge.type, relationTypes, where, "type");
    checkCitations(edge.sources, where);
  }
}

// ---------------------------------------------------------------- annotations
for (const { file, doc } of annotations) {
  checkEnum(doc.category, annotationCategories, file, "category");
  checkCitations(doc.sources, file);
}

// ---------------------------------------------------------------- territories
for (const { file, doc } of territories) {
  if (path.basename(file) !== `${doc.regime_id}.json`) {
    fail(file, `疆域文件名应为 ${doc.regime_id}.json`);
  }
  if (!regimeById.has(doc.regime_id)) fail(file, `regime_id 不存在：${doc.regime_id}`);
  if (doc.source_type === "self_drawn" && !doc.note.includes("示意")) {
    fail(file, "self_drawn 数据的 note 必须标注“示意”");
  }
  const polygonIds = new Set();
  for (const polygon of doc.polygons) {
    const where = `${file} polygon ${polygon.id}`;
    if (polygonIds.has(polygon.id)) fail(file, `多边形 id 重复：${polygon.id}`);
    polygonIds.add(polygon.id);
    const ring = polygon.geometry.coordinates[0];
    if (!Array.isArray(ring) || ring.length < 4) {
      fail(where, "多边形环至少 4 个点");
      continue;
    }
    const first = ring[0];
    const last = ring[ring.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) fail(where, "多边形环未闭合");
    for (const point of ring) {
      if (!Array.isArray(point) || point.length !== 2 || typeof point[0] !== "number" || typeof point[1] !== "number") {
        fail(where, "坐标点必须为 [lng, lat] 数字对");
        continue;
      }
      const [lng, lat] = point;
      if (lng < -180 || lng > 180 || lat < -90 || lat > 90) fail(where, `坐标越界：${lng},${lat}`);
    }
  }
}

// ---------------------------------------------------------------- images
const webpSize = (buffer) => {
  if (buffer.length < 30 || buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error("不是 WebP 文件");
  }
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const fourcc = buffer.toString("ascii", offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (fourcc === "VP8X") {
      return { width: buffer.readUIntLE(data + 4, 3) + 1, height: buffer.readUIntLE(data + 7, 3) + 1 };
    }
    if (fourcc === "VP8L") {
      const bits = buffer.readUInt32LE(data + 1);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (fourcc === "VP8 ") {
      const start = data + 3;
      if (buffer[start] === 0x9d && buffer[start + 1] === 0x01 && buffer[start + 2] === 0x2a) {
        return {
          width: buffer.readUInt16LE(start + 3) & 0x3fff,
          height: buffer.readUInt16LE(start + 5) & 0x3fff,
        };
      }
    }
    offset = data + size + (size & 1);
  }
  throw new Error("无法解析 WebP 尺寸");
};

for (const { file, doc } of images) {
  if (!personById.has(doc.person_id)) fail(file, `person_id 不存在：${doc.person_id}`);
  checkEnum(doc.kind, imageKinds, file, "kind");
  checkEnum(doc.reliability, imageReliabilities, file, "reliability");
  if (/非商业|noncommercial|non-commercial|\bNC\b/i.test(doc.license)) {
    fail(file, `不接受非商业许可：${doc.license}`);
  }
  const person = personById.get(doc.person_id);
  if (person && !person.doc.images.includes(doc.id)) fail(file, `人物 ${doc.person_id} 的 images 未包含 ${doc.id}`);

  const diskPath = path.join(PUBLIC, doc.file.path.replace(/^\//, ""));
  if (!fs.existsSync(diskPath)) {
    fail(file, `图片文件不存在：${path.relative(ROOT, diskPath)}`);
    continue;
  }
  const buffer = fs.readFileSync(diskPath);
  if (buffer.length !== doc.file.bytes) fail(file, `bytes 不一致：记录 ${doc.file.bytes}，实际 ${buffer.length}`);
  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
  if (sha256 !== doc.file.sha256) fail(file, `sha256 不一致：记录 ${doc.file.sha256}，实际 ${sha256}`);
  try {
    const size = webpSize(buffer);
    if (size.width !== doc.file.width || size.height !== doc.file.height) {
      fail(file, `尺寸不一致：记录 ${doc.file.width}×${doc.file.height}，实际 ${size.width}×${size.height}`);
    }
    if (Math.max(size.width, size.height) > 1600) fail(file, `长边超过 1600px：${size.width}×${size.height}`);
  } catch (error) {
    fail(file, error.message);
  }
}

// ---------------------------------------------------------------- coverage
// 覆盖度只约束单条下限，不设人数上限（决策第 42 条 v0.3 修订）：
// 所有已收录人物都须达到同一标准。
let citedEvents = 0;
let totalEventSources = 0;
const genealogyPersonIds = new Set(
  genealogies.flatMap(({ doc }) => doc.nodes.map((node) => node.person_id).filter(Boolean))
);
for (const { file, doc } of people) {
  if (!genealogyPersonIds.has(doc.id)) fail(file, "世系图缺少该人物节点");
}
const REQUIRED_TERRITORIES = [
  "legendary-era",
  "xia",
  "shang",
  "zhou",
  "chu",
  "qi",
  "jin-state",
  "yue",
  "dongzhou",
  "qin-state",
  "zhao",
  "qin",
  "western-han",
  "xin",
  "eastern-han",
  "wei",
  "shu-han",
  "wu",
  "jin",
  "former-liang",
  "cheng-han",
  "eastern-jin",
  "later-zhao",
  "former-yan",
  "ran-wei",
  "former-qin",
  "later-qin",
  "later-yan",
  "northern-wei",
  "western-liang",
  "hu-xia",
  "liu-song",
  "southern-qi",
  "liang",
  "eastern-wei",
  "western-wei",
  "northern-qi",
  "chen",
  "northern-zhou",
  "sui",
  "tang",
  "wu-zhou",
  "later-liang",
  "later-tang",
  "later-jin",
  "later-han",
  "houzhou",
  "liao",
  "northern-song",
  "jin-jurchen",
  "southern-song",
  "yuan",
  "ming",
  "houjin",
  "qing",
];
for (const id of REQUIRED_TERRITORIES) {
  if (!territories.some(({ doc }) => doc.regime_id === id)) fail("coverage", `缺少疆域示意：${id}`);
}
for (const { file, doc } of people) {
  const ownEvents = eventsByPrimary.get(doc.id) ?? [];
  if (ownEvents.length < 5) fail(file, `本纪事件不足 5 条：${ownEvents.length}`);
  const withSources = ownEvents.filter((event) => {
    const claimOk = event.claims.every((claim) => claim.sources.length > 0);
    return event.sources.length > 0 && claimOk;
  });
  if (withSources.length !== ownEvents.length) {
    fail(file, `${ownEvents.length - withSources.length} 条事件缺少引文`);
  }
  if (doc.images.length === 0 && !doc.image_note.trim()) {
    fail(file, "既无图片，也无“无可靠画像”说明");
  }
  const hasPlace =
    Boolean(doc.birth.place_id) ||
    Boolean(doc.death.place_id) ||
    Boolean(doc.burial.place_id) ||
    ownEvents.some((event) => event.location_ids.length > 0);
  if (!hasPlace) fail(file, "没有任何地点信息");
  citedEvents += withSources.length;
  totalEventSources += ownEvents.reduce((sum, event) => sum + event.sources.length, 0);
}

// 所有事件都应有归属人物，且被该人物 events 收录。
for (const { file, doc } of events) {
  const person = personById.get(doc.parties.primary_party);
  if (person && !person.doc.events.includes(doc.id)) {
    fail(file, `事件未出现在人物 ${person.doc.id} 的 events 列表中`);
  }
}

// ---------------------------------------------------------------- report
const counts = {
  regimes: regimes.length,
  people: people.length,
  events: events.length,
  places: places.length,
  eras: eras.length,
  images: images.length,
  genealogies: genealogies.length,
  annotations: annotations.length,
  territories: territories.length,
};

console.log(
  `数据：${counts.people} 人 / ${counts.events} 事件 / ${counts.regimes} 政权 / ${counts.places} 地点 / ${counts.eras} 年号 / ${counts.images} 图 / ${counts.genealogies} 世系图 / ${counts.annotations} 弹注 / ${counts.territories} 疆域示意`
);
console.log(`覆盖：${people.length} 位人物共 ${citedEvents} 条带引文事件（${totalEventSources} 条引文）`);

if (warnings.length > 0) {
  console.log(`\n警告 ${warnings.length} 条：`);
  for (const warning of warnings.slice(0, 40)) console.log(`  ! ${warning}`);
  if (warnings.length > 40) console.log(`  …另有 ${warnings.length - 40} 条`);
}

if (errors.length > 0) {
  console.error(`\n错误 ${errors.length} 条：`);
  for (const error of errors.slice(0, 100)) console.error(`  ✗ ${error}`);
  if (errors.length > 100) console.error(`  …另有 ${errors.length - 100} 条`);
  process.exit(1);
}

console.log("\n✓ validate 全部通过");
