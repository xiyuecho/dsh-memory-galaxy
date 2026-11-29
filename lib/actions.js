/**
 * 写操作：add / touch / resolve / pin / restore
 * 与 groom.py 的同名命令行为一致；所有写入走原子写并重建索引。
 */
import fs from "node:fs";
import path from "node:path";
import { serializeEntry, writeAtomic } from "./store.js";
import { fmtDay, nextId, buildIndex } from "./index-gen.js";

export function loadConfig(root) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, "memory", "config.json"), "utf8"));
  } catch {
    return { halfLifeDays: 30, hotThreshold: 2.5, archiveThreshold: 1.2, minAgeDaysBeforeArchive: 14,
             maxIndexEntries: 40, maxPendingEntries: 10, summaryChars: 60,
             promiseScoreCap: 120, maxScarEntries: 8, maxPromiseEntries: 8 };
  }
}

export function saveEntry(root, e) {
  const dir = e.archived ? "archive" : "entries";
  const file = e.file || path.join(root, "memory", dir, `${e.id}.md`);
  writeAtomic(file, serializeEntry(e));
  e.file = file;
  return file;
}

export function rebuildMemoryIndex(root, entries, cfg, today) {
  const { text, ...stats } = buildIndex(entries, cfg, today, { merged: 0, archived: 0 });
  writeAtomic(path.join(root, "memory.md"), text);
  return stats;
}

/** 新增一条记忆。返回 { id, file, dryRun, preview } */
export function addEntry(root, opts) {
  const today = new Date();
  const cfg = loadConfig(root);
  const entries = opts.entries;
  const id = nextId(entries, today);
  const day = fmtDay(today);
  const e = {
    id,
    title: String(opts.title || "").trim(),
    kind: opts.kind || "fact",
    status: "active",
    pinned: false,
    pending: !!opts.pending,
    scar: !!opts.scar,
    promise: !!opts.promise,
    due: opts.due || "",
    importance: Number.isFinite(Number(opts.importance)) ? Number(opts.importance) : 3,
    created: day,
    updated: day,
    last_used: day,
    hits: 0,
    body: String(opts.body || "").trim(),
  };
  const file = path.join(root, "memory", "entries", `${id}.md`);
  const text = serializeEntry(e);

  if (opts.dryRun) return { id, file, dryRun: true, preview: text };

  writeAtomic(file, text);
  entries.push(Object.assign(e, { archived: false, file }));
  rebuildMemoryIndex(root, entries, cfg, today);
  return { id, file, dryRun: false };
}

function findByShortId(entries, idOrShort) {
  const q = String(idOrShort || "").trim();
  if (!q) return null;
  const exact = entries.find((e) => e.id === q);
  if (exact) return exact;
  // 支持短号（MMDD-NNNN）与唯一后缀匹配
  const byShort = entries.filter((e) => {
    const parts = String(e.id).split("-");
    const short = parts.length >= 3 ? parts[parts.length - 2].slice(4) + "-" + parts[parts.length - 1] : "";
    return short === q;
  });
  if (byShort.length === 1) return byShort[0];
  const byTail = entries.filter((e) => String(e.id).endsWith(q));
  if (byTail.length === 1) return byTail[0];
  if (byShort.length > 1 || byTail.length > 1) return { ambiguous: true, count: (byShort.length || byTail.length) };
  return null;
}

/** touch / resolve / pin / restore 共用：改字段 → 保存 → 重建索引 */
export function mutateEntry(root, entries, cfg, target, patch) {
  const now = new Date();
  Object.assign(target, patch, { updated: fmtDay(now) });
  saveEntry(root, target);
  rebuildMemoryIndex(root, entries, cfg, now);
  return target;
}

export { findByShortId };
