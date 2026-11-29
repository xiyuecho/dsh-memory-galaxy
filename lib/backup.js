/**
 * 备份 / 恢复 —— 让「换个工作区」「插件被禁用」「目录被误删」都不至于看起来像失忆。
 *
 * 备份位置：~/.dsh/memory-galaxy/（跟工作区无关，所以换工作区也找得到）
 *   memory/entries/*.md     真数据
 *   memory/archive/*.md     归档数据
 *   memory/config.json      评分参数
 *   memory/.galaxy.json     星图数据（派生，仅开机/手动同步时带上）
 *   memory.md               索引
 *   .state.json             时间戳与最近一次动作
 *
 * 两条铁律：
 *   1) 备份是「只增不减」的超集：同步只补新文件、刷新变过的文件，从不删除备份里的东西。
 *   2) 回填只在主目录缺文件时发生，绝不覆盖已有条目（用户手删的不会被复活）。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { writeAtomic } from "./store.js";

const SUB = ["entries", "archive"];
const DERIVED = [".galaxy.json"];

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
export const backupMemoryDir = (dir) => path.join(dir, "memory");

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

/* ---------------- 同步：主目录 → 备份 ---------------- */
export function syncToBackup(root, dir, opts) {
  const to = dir || defaultBackupDir();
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

  if (o.includeDerived) {
    for (const f of DERIVED) {
      try {
        if (copyIfNeeded(path.join(from, f), path.join(dest, f))) copied += 1;
      } catch { /* 派生文件缺失正常 */ }
    }
  }

  writeState(to, {
    lastSync: new Date().toISOString(),
    lastSyncCopied: copied,
    lastRoot: root,
    workspaces: Array.from(new Set([...(readState(to).workspaces || []), root])).slice(-20),
  });
  return { copied, scanned, error: errs.slice(0, 3).join("；") };
}

/* ---------------- 恢复：备份 → 主目录（只补缺，不覆盖） ---------------- */
export function restoreFromBackup(root, dir) {
  const to = dir || defaultBackupDir();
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

  // 配置：主目录没有才补
  try {
    const cfgDst = path.join(dest, "config.json");
    const cfgSrc = path.join(from, "config.json");
    if (!fs.existsSync(cfgDst) && fs.existsSync(cfgSrc)) { fs.copyFileSync(cfgSrc, cfgDst); restored += 1; }
  } catch { /* ignore */ }

  // 星图数据：主目录没有才补（否则一律以主目录为准）
  for (const f of DERIVED) {
    try {
      const dst = path.join(dest, f);
      const src = path.join(from, f);
      if (!fs.existsSync(dst) && fs.existsSync(src)) { fs.copyFileSync(src, dst); restored += 1; }
    } catch { /* ignore */ }
  }

  if (restored) {
    writeState(to, { lastRestore: new Date().toISOString(), lastRestoreCount: restored, lastRoot: root });
  }
  return { restored, error: errs.slice(0, 3).join("；") };
}

/* ---------------- 开机自检 ---------------- */
/**
 * 主目录空 + 备份有 → 先回填；否则主目录有内容 → 顺手同步一份到备份。
 * 返回 { action, primary, backup, restored, copied }
 */
export function ensureOnBoot(root, dir) {
  const to = dir || defaultBackupDir();
  const primary = countEntries(primaryMemoryDir(root));
  const backup = to ? countEntries(backupMemoryDir(to)) : 0;
  const out = { action: "none", primary, backup, restored: 0, copied: 0, dir: to };
  if (!to) { out.action = "nobackupdir"; return out; }

  if (primary === 0 && backup > 0) {
    const r = restoreFromBackup(root, to);
    out.action = "restored";
    out.restored = r.restored;
    if (r.error) out.error = r.error;
    writeState(to, { bootAction: "restored", bootAt: new Date().toISOString() });
    return out;
  }
  if (primary > 0) {
    const s = syncToBackup(root, to, { includeDerived: true });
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
export function safeSync(root, dir) {
  try {
    return syncToBackup(root, dir, { includeDerived: false });
  } catch (e) {
    return { copied: 0, scanned: 0, error: String((e && e.message) || e) };
  }
}

export function backupStatus(root, dir) {
  const to = dir || defaultBackupDir();
  const st = to ? readState(to) : {};
  return {
    dir: to,
    primary: countEntries(primaryMemoryDir(root)),
    backup: to ? countEntries(backupMemoryDir(to)) : 0,
    lastSync: st.lastSync || "",
    lastRestore: st.lastRestore || "",
    bootAction: st.bootAction || "",
    workspaces: st.workspaces || [],
  };
}
