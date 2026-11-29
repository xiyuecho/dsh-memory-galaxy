/**
 * 备份 / 恢复 —— 让「换个工作区」「插件被禁用」「目录被误删」都不至于看起来像失忆。
 *
 * 备份容器：~/.dsh/memory-galaxy/（跟工作区无关，所以换工作区也找得到）
 * 里面按工作区分目录，互不串台：
 *   ws-<哈希>/
 *     root.txt              这个目录对应哪个工作区（给人看的）
 *     memory/entries/*.md
 *     memory/archive/*.md
 *     memory/config.json
 *     memory/.galaxy.json   派生文件，仅开机/手动同步时带上
 *     memory.md             索引
 *     .state.json           时间戳与最近一次动作
 *
 * 两条铁律：
 *   1) 备份是「只增不减」的超集：同步只补新文件、刷新变过的文件，从不删除备份里的东西。
 *   2) 回填只在主目录缺文件时发生，绝不覆盖已有条目（用户手删的不会被复活）。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { writeAtomic } from "./store.js";

const SUB = ["entries", "archive"];
/* 备份只存「真数据」。.galaxy.json 是派生文件（能随时从 entries 重算，而且一份 500KB+），
   不进备份 —— 换工作区回填之后插件会自己重算，所以存它纯属占地方。 */

export function defaultBackupDir() {
  try {
    return path.join(os.homedir(), ".dsh", "memory-galaxy");
  } catch {
    return "";
  }
}

/** 主目录里的 memory 文件夹 */
export const primaryMemoryDir = (root) => path.join(root, "memory");
/** 备份里的 memory 文件夹 */
export const backupMemoryDir = (dir) => path.join(dir || "", "memory");

const normRoot = (p) => String(p || "").replace(/[\\/]+/g, "/").replace(/\/+$/, "").toLowerCase();

/**
 * 把「备份容器」解析成「这个工作区专属的备份目录」。
 * 不同工作区各占一个 ws-<哈希>，谁也不会把别人的记忆灌进来。
 */
export function resolveBackupDir(root, base) {
  const b = base || defaultBackupDir();
  if (!b) return "";
  const key = crypto.createHash("sha1").update(normRoot(root)).digest("hex").slice(0, 10);
  const dir = path.join(b, "ws-" + key);
  try {
    fs.mkdirSync(dir, { recursive: true });
    const tag = path.join(dir, "root.txt");
    if (!fs.existsSync(tag)) fs.writeFileSync(tag, String(root || "") + "\n", "utf8");
  } catch { /* 建不了目录就让后面各步各自报错 */ }
  return dir;
}

function mdFiles(dir) {
  try {
    return fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
  } catch {
    return [];
  }
}

/** 一个 memory 文件夹里有多少条记忆（entries + archive） */
export function countEntries(memDir) {
  let n = 0;
  for (const sub of SUB) n += mdFiles(path.join(memDir, sub)).length;
  return n;
}

function readState(dir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, ".state.json"), "utf8"));
  } catch {
    return {};
  }
}

function writeState(dir, patch) {
  const next = Object.assign(readState(dir), patch);
  try {
    fs.mkdirSync(dir, { recursive: true });
    writeAtomic(path.join(dir, ".state.json"), JSON.stringify(next, null, 2) + "\n");
  } catch { /* 状态写不进去不影响数据 */ }
  return next;
}

function sameFile(a, b) {
  try {
    const sa = fs.statSync(a);
    const sb = fs.statSync(b);
    return sa.size === sb.size && Math.abs(sa.mtimeMs - sb.mtimeMs) < 2;
  } catch {
    return false;
  }
}

function copyIfNeeded(src, dst) {
  if (sameFile(src, dst)) return false;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  return true;
}

/**
 * 老结构迁移：以前所有工作区共用一个 <容器>/memory/，现在改成 ws-<哈希>/memory/。
 * 只复制，不删旧的（旧的那份留着当保险）；迁过就不再迁。
 */
export function migrateFlatBackup(root, base, wsDir) {
  if (!base || !wsDir) return 0;
  const flat = path.join(base, "memory");
  if (!fs.existsSync(flat)) return 0;
  /* 老数据是全局一份，只能归给「第一个开机的那个工作区」。
     迁过就留标记，别的工作区不再去分这份遗产（否则又会串台）。 */
  if (fs.existsSync(path.join(base, ".migrated-to-ws"))) return 0;
  if (fs.existsSync(path.join(wsDir, "memory"))) return 0;   // 这个工作区已经有自己的备份
  let n = 0;
  for (const sub of SUB) {
    const src = path.join(flat, sub);
    const files = mdFiles(src);
    if (!files.length) continue;
    try { fs.mkdirSync(path.join(wsDir, "memory", sub), { recursive: true }); } catch { /* ignore */ }
    for (const f of files) {
      try { fs.copyFileSync(path.join(src, f), path.join(wsDir, "memory", sub, f)); n += 1; } catch { /* skip */ }
    }
  }
  for (const f of ["config.json"]) {
    try {
      const s = path.join(flat, f);
      const d = path.join(wsDir, "memory", f);
      if (fs.existsSync(s) && !fs.existsSync(d)) { fs.copyFileSync(s, d); n += 1; }
    } catch { /* skip */ }
  }
  for (const [s, d] of [[path.join(base, "memory.md"), path.join(wsDir, "memory.md")],
    [path.join(base, ".state.json"), path.join(wsDir, ".state.json")]]) {
    try { if (fs.existsSync(s) && !fs.existsSync(d)) { fs.copyFileSync(s, d); n += 1; } } catch { /* skip */ }
  }
  if (n) {
    try { fs.writeFileSync(path.join(base, ".migrated-to-ws"), new Date().toISOString() + "\n", "utf8"); } catch { /* ignore */ }
  }
  return n;
}

/* ---------------- 同步：主目录 → 备份 ---------------- */
export function syncToBackup(root, base, opts) {
  const to = resolveBackupDir(root, base);
  const o = opts || {};
  if (!to) return { copied: 0, scanned: 0, error: "拿不到用户主目录" };
  const from = primaryMemoryDir(root);
  const dest = backupMemoryDir(to);
  let copied = 0;
  let scanned = 0;
  const errs = [];

  for (const sub of SUB) {
    const src = path.join(from, sub);
    const files = mdFiles(src);
    if (!files.length) continue;
    try { fs.mkdirSync(path.join(dest, sub), { recursive: true }); } catch (e) { errs.push(String(e.message || e)); }
    for (const f of files) {
      scanned += 1;
      try {
        if (copyIfNeeded(path.join(src, f), path.join(dest, sub, f))) copied += 1;
      } catch (e) { errs.push(`${sub}/${f}: ${String(e.message || e)}`); }
    }
  }

  try {
    if (copyIfNeeded(path.join(from, "config.json"), path.join(dest, "config.json"))) copied += 1;
  } catch { /* 配置文件缺失不算错 */ }

  try {
    if (copyIfNeeded(path.join(root, "memory.md"), path.join(to, "memory.md"))) copied += 1;
  } catch { /* 索引可能还没生成 */ }


  writeState(to, {
    lastSync: new Date().toISOString(),
    lastSyncCopied: copied,
    root,
  });
  return { copied, scanned, error: errs.slice(0, 3).join("；") };
}

/* ---------------- 恢复：备份 → 主目录（只补缺，不覆盖） ---------------- */
export function restoreFromBackup(root, base) {
  const to = resolveBackupDir(root, base);
  if (!to) return { restored: 0, error: "拿不到用户主目录" };
  const from = backupMemoryDir(to);
  const dest = primaryMemoryDir(root);
  let restored = 0;
  const errs = [];

  for (const sub of SUB) {
    const src = path.join(from, sub);
    const files = mdFiles(src);
    if (!files.length) continue;
    try { fs.mkdirSync(path.join(dest, sub), { recursive: true }); } catch (e) { errs.push(String(e.message || e)); }
    for (const f of files) {
      const dst = path.join(dest, sub, f);
      if (fs.existsSync(dst)) continue;   // 已有的一律不动
      try { fs.copyFileSync(path.join(src, f), dst); restored += 1; } catch (e) { errs.push(`${sub}/${f}: ${String(e.message || e)}`); }
    }
  }

  try {
    const cfgDst = path.join(dest, "config.json");
    const cfgSrc = path.join(from, "config.json");
    if (!fs.existsSync(cfgDst) && fs.existsSync(cfgSrc)) { fs.copyFileSync(cfgSrc, cfgDst); restored += 1; }
  } catch { /* ignore */ }


  if (restored) {
    writeState(to, { lastRestore: new Date().toISOString(), lastRestoreCount: restored, root });
  }
  return { restored, error: errs.slice(0, 3).join("；") };
}

/**
 * 备份里不该有派生文件：`.galaxy.json` 一份 500KB+，随时能从 entries 重算。
 * 老版本存过，开机顺手清掉（插件在宿主进程里跑，有权限；用户手动删也行）。
 */
function pruneDerived(dir) {
  if (!dir) return 0;
  let n = 0;
  for (const p of [path.join(dir, "memory", ".galaxy.json")]) {
    try { if (fs.existsSync(p)) { fs.unlinkSync(p); n += 1; } } catch { /* 删不掉不影响功能 */ }
  }
  return n;
}

/* ---------------- 开机自检 ---------------- */
/**
 * 主目录空 + 这个工作区的备份有 → 先回填；否则主目录有内容 → 顺手同步一份到备份。
 * 返回 { action, primary, backup, restored, copied, migrated }
 */
export function ensureOnBoot(root, base) {
  const b = base || defaultBackupDir();
  const primary = countEntries(primaryMemoryDir(root));
  const out = { action: "none", primary, backup: 0, restored: 0, copied: 0, migrated: 0, dir: "", base: b };
  if (!b) { out.action = "nobackupdir"; return out; }

  const to = resolveBackupDir(root, b);
  out.dir = to;
  out.migrated = migrateFlatBackup(root, b, to);
  /* 顺手清掉老版本在备份里留下的派生文件（当前工作区 + 老结构那份） */
  const pruned = pruneDerived(to) + pruneDerived(b);
  if (pruned) out.pruned = pruned;
  const backup = countEntries(backupMemoryDir(to));
  out.backup = backup;

  if (primary === 0 && backup > 0) {
    const r = restoreFromBackup(root, b);
    out.action = "restored";
    out.restored = r.restored;
    if (r.error) out.error = r.error;
    writeState(to, { bootAction: "restored", bootAt: new Date().toISOString() });
    return out;
  }
  if (primary > 0) {
    const s = syncToBackup(root, b);
    out.action = backup === 0 ? "seeded" : "synced";
    out.copied = s.copied;
    if (s.error) out.error = s.error;
    writeState(to, { bootAction: out.action, bootAt: new Date().toISOString() });
    return out;
  }
  out.action = "empty-both";
  writeState(to, { bootAction: "empty-both", bootAt: new Date().toISOString() });
  return out;
}

/** 写完一条记忆就顺手同步（失败不影响主流程） */
export function safeSync(root, base) {
  try {
    return syncToBackup(root, base);
  } catch (e) {
    return { copied: 0, scanned: 0, error: String((e && e.message) || e) };
  }
}

export function backupStatus(root, base) {
  const b = base || defaultBackupDir();
  const to = b ? resolveBackupDir(root, b) : "";
  const st = to ? readState(to) : {};
  return {
    dir: to,
    base: b,
    primary: countEntries(primaryMemoryDir(root)),
    backup: to ? countEntries(backupMemoryDir(to)) : 0,
    lastSync: st.lastSync || "",
    lastRestore: st.lastRestore || "",
    bootAction: st.bootAction || "",
  };
}
