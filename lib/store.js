/**
 * 记忆存储层：读写 memory/ 下的 markdown 条目
 * 与 memory/groom.py 的 parse_front / entry_to_text 对齐
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/** 写回时的字段顺序，和 groom.py 的 FIELDS 一致 */
export const FIELDS = ["id", "title", "kind", "status", "pinned", "pending", "scar", "promise",
  "due", "fulfilled", "importance", "created", "updated", "last_used", "resolved",
  "hits", "merged_from", "archive_reason"];

const BOOLS = ["pinned", "pending", "scar", "promise", "fulfilled"];
const NUMS = ["importance", "hits"];

export function parseFront(text) {
  // 统一换行：Python 侧是文本模式读文件（CRLF 自动变 LF），这边也归一，两边产物才对得上
  const s = String(text).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(s);
  if (!m) return null;
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i < 0) continue;
    const k = line.slice(0, i).trim();
    const v = line.slice(i + 1).trim();
    if (!v) continue;
    if (BOOLS.includes(k)) meta[k] = v === "true" || v === "1" || v === "yes";
    else if (NUMS.includes(k)) meta[k] = Number(v) || 0;
    else meta[k] = v;
  }
  meta.body = m[2].trim();
  return meta;
}

export function serializeEntry(e) {
  const lines = ["---"];
  for (const k of FIELDS) {
    const v = e[k];
    if (v === undefined || v === null || v === "") continue;
    if (typeof v === "boolean") lines.push(`${k}: ${v ? "true" : "false"}`);
    else lines.push(`${k}: ${v}`);
  }
  lines.push("---", "", e.body || "");
  return lines.join("\n") + "\n";
}

/** 原子写：先写临时文件再改名 */
export function writeAtomic(file, text) {
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, text, "utf8");
  fs.renameSync(tmp, file);
}

/** 读全部条目；archived 标记来自所在目录 */
/**
 * 跨工作区共享的「全局记忆」：装关于人的东西（偏好、习惯、边界），不跟项目走。
 * 工作区记忆回答"这个项目做到哪了"，全局记忆回答"这个人是什么样的"。
 */
export function sharedRoot() {
  try { return path.join(os.homedir(), ".dsh", "memory-shared"); } catch { return ""; }
}

function collect(base, dir, archived, scope, out) {
  const abs = path.join(base, dir);
  let files = [];
  try {
    files = fs.readdirSync(abs).filter((f) => f.endsWith(".md"));
  } catch {
    return;
  }
  for (const f of files) {
    try {
      const file = path.join(abs, f);
      const meta = parseFront(fs.readFileSync(file, "utf8"));
      if (!meta) continue;
      meta.archived = archived;
      meta.scope = scope;
      meta.file = file;
      out.push(meta);
    } catch {
      /* 单条坏了不拖垮整体 */
    }
  }
}

export function loadAll(root, opts) {
  const o = opts || {};
  const out = [];
  const base = path.join(root, "memory");
  collect(base, "entries", false, "workspace", out);
  collect(base, "archive", true, "workspace", out);
  if (o.withShared !== false) {
    const sh = sharedRoot();
    if (sh) {
      const seen = new Set(out.map((e) => e.id));
      const extra = [];
      collect(sh, "entries", false, "global", extra);
      collect(sh, "archive", true, "global", extra);
      /* 去重：同一个 id 两处都有时，工作区那份优先（groom.py 老版本会把全局条目复制进来） */
      for (const e of extra) if (!seen.has(e.id)) out.push(e);
    }
  }
  return out;
}
