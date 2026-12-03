/**
 * 写操作：add / touch / resolve / pin / restore
 * 与 groom.py 的同名命令行为一致；所有写入走原子写并重建索引。
 */
import fs from "node:fs";
import path from "node:path";
import { serializeEntry, writeAtomic, sharedRoot } from "./store.js";
import { fmtDay, nextId, buildIndex } from "./index-gen.js";

export function loadConfig(root) {
  try {
    /* 去掉 BOM：Windows 记事本保存 JSON 会带 U+FEFF，JSON.parse 会因为"第一个字符不是 {"直接报错。
     用户手改 config.json 是很正常的事，不能因此让插件崩掉。 */
  const text = fs.readFileSync(path.join(root, "memory", "config.json"), "utf8").replace(/^\uFEFF/, "");
  return JSON.parse(text);
  } catch {
    /* 没有 config.json 时的默认值，必须和资源里那份保持一致（maxIndexEntries 已从 40 收到 10） */
    return { halfLifeDays: 30, hotThreshold: 2.5, archiveThreshold: 1.2, minAgeDaysBeforeArchive: 14,
             maxIndexEntries: 10, maxPendingEntries: 10, summaryChars: 60,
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

/** 校验 YYYY-MM-DD；不合法返回 null */
function normDay(s) {
  const t = String(s || "").trim();
  if (!t || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return null;
  const d = new Date(t + "T00:00:00");
  if (Number.isNaN(d.getTime())) return null;
  return t;
}

/** 全局记忆的 id：g-YYYYMMDD-NNNN，和工作区的 m- 前缀分开，不会撞号 */
function nextGlobalId(entries, today) {
  const day = fmtDay(today).replace(/-/g, "");
  const pre = "g-" + day + "-";
  let max = 0;
  for (const e of entries) {
    if (!e.id || !e.id.startsWith(pre)) continue;
    const n = Number(e.id.slice(pre.length));
    if (Number.isFinite(n) && n > max) max = n;
  }
  return pre + String(max + 1).padStart(4, "0");
}

/** 新增一条记忆。返回 { id, file, dryRun, preview } */
export function addEntry(root, opts) {
  const today = new Date();
  const cfg = loadConfig(root);
  const entries = opts.entries;
  /* scope=global：关于人的记忆（偏好、习惯、边界），跨工作区共享，写到 ~/.dsh/memory-shared */
  const scope = opts.scope === "global" ? "global" : "workspace";
  const shRoot = scope === "global" ? sharedRoot() : "";
  if (scope === "global" && !shRoot) throw new Error("拿不到用户主目录，没法写全局记忆");
  const id = scope === "global" ? nextGlobalId(entries, today) : nextId(entries, today);
  const day = fmtDay(today);
  /* 补记旧事时用真实发生日期：衰减从那天起算，时间布局也排在正确的一天。
     不填就是今天。id 仍按写入日期生成（避免和已有的撞号）。 */
  const bornInput = String(opts.date || "").trim();
  if (bornInput && !normDay(bornInput)) throw new Error("date 必须是 YYYY-MM-DD，例如 2026-11-24");
  const born = normDay(bornInput) || day;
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
    created: born,
    updated: day,
    /* 补记的旧事：那天之后没再被"用到"过，所以 last_used 也跟着走 created，
       否则衰减会从今天重新起算，一堆旧事全被算成"新的"。 */
    last_used: born,
    hits: 0,
    body: String(opts.body || "").trim(),
  };
  const file = scope === "global"
    ? path.join(shRoot, "entries", `${id}.md`)
    : path.join(root, "memory", "entries", `${id}.md`);
  const text = serializeEntry(e);

  if (opts.dryRun) return { id, file, dryRun: true, preview: text };

  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeAtomic(file, text);
  entries.push(Object.assign(e, { archived: false, scope, file }));
  rebuildMemoryIndex(root, entries, cfg, today);
  return { id, file, dryRun: false };
}

function findByShortId(entries, idOrShort) {
  const q = String(idOrShort || "").trim();
  if (!q) return null;
  const exact = entries.find((e) => e.id === q);
  if (exact) return exact;
  // 支持短号（MMDD-NNNN）与唯一后缀匹配；全局条目带 g- 前缀（g-MMDD-NNNN）
  const byShort = entries.filter((e) => {
    const parts = String(e.id).split("-");
    const tail = parts.length >= 3 ? parts[parts.length - 2].slice(4) + "-" + parts[parts.length - 1] : "";
    const short = parts[0] === "g" ? "g-" + tail : tail;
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
