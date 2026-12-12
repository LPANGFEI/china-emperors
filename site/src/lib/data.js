import fs from "node:fs";
import path from "node:path";

const dataDir = path.resolve(process.cwd(), "..", "data");

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const listJson = (dir) =>
  fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => path.join(dir, name));

export const loadRegimes = () =>
  listJson(path.join(dataDir, "regimes"))
    .map(readJson)
    .sort((a, b) => a.sort - b.sort);
export const loadPeople = () => listJson(path.join(dataDir, "people")).map(readJson);
export const loadPerson = (id) => readJson(path.join(dataDir, "people", `${id}.json`));
export const loadPlaces = () => listJson(path.join(dataDir, "places")).map(readJson);
export const loadEras = () => listJson(path.join(dataDir, "eras")).map(readJson);
export const loadImages = () => listJson(path.join(dataDir, "images")).map(readJson);
export const loadGenealogies = () => listJson(path.join(dataDir, "genealogy")).map(readJson);
export const loadAnnotations = () => listJson(path.join(dataDir, "annotations")).map(readJson);

export const loadEvents = () => {
  const root = path.join(dataDir, "events");
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => listJson(path.join(root, entry.name)))
    .map(readJson);
};

export const eventIndex = () => new Map(loadEvents().map((event) => [event.id, event]));

export const sortEvents = (events) => {
  const value = (date) => {
    if (!date || date.year_ce === null) return -9999;
    return date.year_ce * 10000 + (date.month ?? 0) * 100 + (date.day ?? 0);
  };
  // 稳定排序：同精度/无年份事件保持数据中的录入顺序（决策第 27 条）
  return [...events].sort((a, b) => value(a.date) - value(b.date));
};

export const formatYear = (year) => {
  if (year === null || year === undefined) return "年代无考";
  return year < 0 ? `公元前 ${-year} 年` : `公元 ${year} 年`;
};

export const formatRange = (start, end) => {
  if (start === null && end === null) return "年代无考";
  if (start !== null && end !== null) return `${formatYear(start)}–${yearShort(end)}`;
  if (start !== null) return `${formatYear(start)}起`;
  return `至${yearShort(end)}`;
};

const yearShort = (year) => (year < 0 ? `前 ${-year}` : `${year}`);

export const withBase = (input = "/") => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const clean = input.replace(/^\//, "");
  if (!clean) return `${base}/`;
  return `${base}/${clean}`;
};
