#!/usr/bin/env node
// 外链可达性检查：独立 CI job，continue-on-error，只告警不阻断。
// 默认并发 4、10 秒超时；维基文库、馆藏页等可能限流，429 退避重试 2 次（5s/20s，尊重 Retry-After）。

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data");
const TIMEOUT_MS = Number(process.env.LINK_TIMEOUT_MS ?? 10000);
const CONCURRENCY = Number(process.env.LINK_CONCURRENCY ?? 4);
const RETRIES = Number(process.env.LINK_RETRIES ?? 2);
const RETRY_BASE_MS = Number(process.env.LINK_RETRY_BASE_MS ?? 5000);
const RETRY_MAX_WAIT_MS = Number(process.env.LINK_RETRY_MAX_WAIT_MS ?? 30000);
const USER_AGENT = "china-emperors-link-check/0.1 (+https://github.com/lpangfei/china-emperors)";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const files = [];
const walkDir = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "_staging" || entry.name === "appendix" || entry.name === "schema") continue;
      walkDir(full);
    } else if (entry.name.endsWith(".json") && !full.includes(`${path.sep}taxonomy${path.sep}`)) {
      files.push(full);
    }
  }
};
walkDir(DATA);

const links = new Set();
const collect = (node) => {
  if (Array.isArray(node)) {
    node.forEach(collect);
    return;
  }
  if (node && typeof node === "object") {
    if (typeof node.link === "string" && /^https?:\/\//.test(node.link)) links.add(node.link);
    Object.values(node).forEach(collect);
  }
};
for (const file of files) collect(JSON.parse(fs.readFileSync(file, "utf8")));

const targets = [...links].sort();
console.log(`检查 ${targets.length} 个唯一外链（超时 ${TIMEOUT_MS}ms，并发 ${CONCURRENCY}）`);

const queue = [...targets];
const results = [];
const worker = async () => {
  while (queue.length > 0) {
    const url = queue.shift();
    for (let attempt = 0; ; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      try {
        let response = await fetch(url, {
          method: "HEAD",
          redirect: "follow",
          signal: controller.signal,
          headers: { "user-agent": USER_AGENT },
        });
        if (response.status === 405 || response.status === 403 || response.status === 501) {
          await response.body?.cancel();
          response = await fetch(url, {
            method: "GET",
            redirect: "follow",
            signal: controller.signal,
            headers: { "user-agent": USER_AGENT },
          });
        }
        if (response.status === 429 && attempt < RETRIES) {
          const retryAfter = Number(response.headers.get("retry-after"));
          const waitMs = Math.min(
            Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : RETRY_BASE_MS * 4 ** attempt,
            RETRY_MAX_WAIT_MS
          );
          await response.body?.cancel();
          console.log(`  … 429 退避重试 ${attempt + 1}/${RETRIES}（等 ${Math.round(waitMs / 1000)}s） ${url}`);
          await sleep(waitMs);
          continue;
        }
        await response.body?.cancel();
        results.push({ url, status: response.status, ok: response.ok, retries: attempt });
        break;
      } catch (error) {
        results.push({ url, status: 0, ok: false, error: error.name === "AbortError" ? "timeout" : error.message });
        break;
      } finally {
        clearTimeout(timer);
      }
    }
  }
};

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, targets.length) }, worker));

const failed = results.filter((result) => !result.ok);
for (const result of results.filter((r) => !r.ok)) {
  console.log(`  ✗ ${result.status || "ERR"} ${result.url}${result.error ? ` (${result.error})` : ""}`);
}
console.log(`\n可达 ${results.length - failed.length}/${results.length}`);
if (failed.length > 0) {
  console.log("外链检查有失败项；该 job 在 CI 中为 continue-on-error，只告警。");
  process.exitCode = 1;
}
