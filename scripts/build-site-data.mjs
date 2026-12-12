#!/usr/bin/env node
// 生成站点所需的数据快照：site/src/data/db.json
// 只做排序与索引，不改动原始数据。

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data");
const OUT = path.join(ROOT, "site", "src", "data", "db.json");

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const listJson = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((name) => name.endsWith(".json"))
        .sort()
        .map((name) => path.join(dir, name))
    : [];
const listEvents = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .sort((a, b) => a.name.localeCompare(b.name))
        .flatMap((entry) => listJson(path.join(dir, entry.name)))
        .map(readJson)
    : [];

const dateValue = (date) => {
  if (!date || date.year_ce === null || date.year_ce === undefined) return -9999;
  return date.year_ce * 10000 + (date.month ?? 0) * 100 + (date.day ?? 0);
};
const byDate = (a, b) => dateValue(a.date) - dateValue(b.date) || a.id.localeCompare(b.id);

const regimes = listJson(path.join(DATA, "regimes"))
  .map(readJson)
  .sort((a, b) => a.sort - b.sort);
const people = listJson(path.join(DATA, "people"))
  .map(readJson)
  .sort((a, b) => a.sort_name.localeCompare(b.sort_name));
const places = listJson(path.join(DATA, "places")).map(readJson);
const eras = listJson(path.join(DATA, "eras")).map(readJson);
const images = listJson(path.join(DATA, "images")).map(readJson);
const genealogies = listJson(path.join(DATA, "genealogy")).map(readJson);
const annotations = listJson(path.join(DATA, "annotations")).map(readJson);
const territories = listJson(path.join(DATA, "territories")).map(readJson);
const events = listEvents(path.join(DATA, "events")).sort(byDate);

const regimeName = new Map(regimes.map((regime) => [regime.id, regime.name]));
const regimeSort = new Map(regimes.map((regime) => [regime.id, regime.sort]));
const regimeColor = new Map(regimes.map((regime) => [regime.id, regime.color]));
const eventById = new Map(events.map((event) => [event.id, event]));
const placeById = new Map(places.map((place) => [place.id, place]));
const imageById = new Map(images.map((image) => [image.id, image]));
const personById = new Map(people.map((person) => [person.id, person]));

const genealogySummaries = genealogies
  .map((genealogy) => ({
    id: genealogy.id,
    regime_id: genealogy.regime_id,
    regime_name: regimeName.get(genealogy.regime_id) ?? genealogy.regime_id,
    regime_sort: regimeSort.get(genealogy.regime_id) ?? 999,
    title: genealogy.title,
    note: genealogy.note,
    nodes: genealogy.nodes.map((node) => ({
      id: node.id,
      name: node.name,
      title: node.title,
      person_id: node.person_id,
      person_name: node.person_id ? (personById.get(node.person_id)?.name ?? null) : null,
      reign_start: node.reign_start,
      reign_end: node.reign_end,
      note: node.note,
    })),
    edges: genealogy.edges.map((edge) => ({
      from: edge.from,
      to: edge.to,
      type: edge.type,
      note: edge.note,
    })),
  }))
  .sort((a, b) => a.regime_sort - b.regime_sort || a.id.localeCompare(b.id));

const annotationSummaries = annotations.map((annotation) => ({
  id: annotation.id,
  term: annotation.term,
  aliases: annotation.aliases,
  category: annotation.category,
  gloss: annotation.gloss,
  sources: annotation.sources.map((source) => ({
    work: source.work,
    chapter: source.chapter,
    quote: source.quote,
    link: source.link,
    note: source.note ?? null,
  })),
}));

const territorySummaries = territories
  .map((territory) => ({
    id: territory.id,
    regime_id: territory.regime_id,
    regime_name: regimeName.get(territory.regime_id) ?? territory.regime_id,
    regime_sort: regimeSort.get(territory.regime_id) ?? 999,
    color: regimeColor.get(territory.regime_id) ?? "#8a8175",
    title: territory.title,
    source_type: territory.source_type,
    note: territory.note,
    polygons: territory.polygons.map((polygon) => ({
      id: polygon.id,
      name: polygon.name,
      note: polygon.note,
      geometry: polygon.geometry,
    })),
  }))
  .sort((a, b) => a.regime_sort - b.regime_sort || a.id.localeCompare(b.id));

const personSummaries = people.map((person) => {
  const ownEvents = person.events.map((id) => eventById.get(id)).filter(Boolean);
  const firstRole = person.roles[0];
  const image = person.images.map((id) => imageById.get(id)).find(Boolean) ?? null;
  return {
    id: person.id,
    name: person.name,
    name_en: person.name_en,
    sort_name: person.sort_name,
    aliases: person.aliases,
    title_type: person.title_type,
    regime_id: person.regime_id,
    regime_name: regimeName.get(person.regime_id) ?? person.regime_id,
    roles: person.roles.map((role) => ({
      regime_id: role.regime_id,
      regime_name: regimeName.get(role.regime_id) ?? role.regime_id,
      title: role.title,
      start: role.start,
      end: role.end,
      posthumous: role.posthumous,
      reigned: role.reigned,
    })),
    reign:
      firstRole && firstRole.start !== null
        ? { start: firstRole.start, end: firstRole.end, title: firstRole.title, posthumous: firstRole.posthumous }
        : null,
    birth_year: person.birth.date.year_ce,
    death_year: person.death.date.year_ce,
    image_status: person.image_status,
    image_note: person.image_note,
    image: image
      ? {
          id: image.id,
          path: image.file.path,
          title: image.title,
          width: image.file.width,
          height: image.file.height,
          credit: image.credit,
          license: image.license,
          license_url: image.license_url,
          source_url: image.source_url,
          reliability: image.reliability,
          note: image.note,
        }
      : null,
    event_count: ownEvents.length,
    events: person.events,
    summary: person.profile[0]?.value ?? "",
  };
});

const eventSummaries = events.map((event) => ({
  id: event.id,
  person_id: event.parties.primary_party,
  person_name: people.find((person) => person.id === event.parties.primary_party)?.name ?? "",
  participant_ids: event.parties.participants,
  participant_names: event.parties.participants.map((id) => personById.get(id)?.name ?? id),
  world_event: event.world_event === true,
  regime_id: event.regime_id,
  regime_name: regimeName.get(event.regime_id) ?? event.regime_id,
  title: event.title,
  type: event.type,
  date: event.date,
  display: event.date.display,
  year: event.date.year_ce,
  summary: event.summary,
  location_ids: event.location_ids,
  location_names: event.location_ids.map((id) => placeById.get(id)?.name).filter(Boolean),
}));

const placeSummaries = places
  .map((place) => ({
    id: place.id,
    name: place.name,
    aliases: place.aliases,
    modern_name: place.modern_name,
    modern_coords: place.modern_coords,
    coords: place.coords,
    precision: place.precision,
    kind: place.kind,
    period: place.period,
    regime_ids: place.regime_ids,
    regime_names: place.regime_ids.map((id) => regimeName.get(id) ?? id),
    note: place.note,
  }))
  .sort((a, b) => a.name.localeCompare(b.name, "zh-Hans-CN"));

const db = {
  generated_at: new Date().toISOString(),
  version: "0.1.0",
  regimes: regimes.map((regime) => ({
    id: regime.id,
    name: regime.name,
    full_name: regime.full_name,
    sort: regime.sort,
    start_year: regime.start_year,
    end_year: regime.end_year,
    status: regime.status,
    render: regime.render,
    color: regime.color,
    description: regime.description,
    person_ids: regime.person_ids,
  })),
  people: personSummaries,
  events: eventSummaries,
  places: placeSummaries,
  eras: eras.map((era) => ({ id: era.id, name: era.name, regime_id: era.regime_id, start: era.start, end: era.end })),
  genealogies: genealogySummaries,
  annotations: annotationSummaries,
  territories: territorySummaries,
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `${JSON.stringify(db, null, 2)}\n`, "utf8");
console.log(
  `db.json：${db.people.length} 人 / ${db.events.length} 事件 / ${db.places.length} 地点 / ${db.regimes.length} 政权 / ${db.genealogies.length} 世系图 / ${db.annotations.length} 弹注 / ${db.territories.length} 疆域示意 -> ${path.relative(ROOT, OUT)}`
);
