/**
 * 历史会话挖掘 —— 给「总结过去记忆」用。
 *
 * DSH 把每个会话存成 ~/.dsh/sessions/<工作区>/<sessionId>/session.v4.jsonl.zstd
 * （zstd 压缩的 JSONL，每条记录 {type, seq, time, data}）。
 *
 * 这里只做两件事：
 *   scan  列出有哪些历史会话（标题、轮数、字数、最后活动时间），带磁盘缓存，重复扫描几乎零成本
 *   read  把某个会话压成「人话稿」：只留用户说的话 + 助手的回答，丢掉思维链和工具调用
 * 剩下「把稿子变成记忆」交给模型，那本来就得模型来做。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { writeAtomic } from "./store.js";

const CACHE_NAME = ".sessions-cache.json";
const CACHE_VERSION = 4;   // 解析逻辑一改就 +1，旧缓存自动作废（v4：cwd 从顶层取）

/**
 * 解压会话文件。
 * ⚠ DSH 会往同一个 .zstd 文件里追加**多帧**（每次落盘一帧）。一个 400KB 的会话里能有 334 帧，
 * 而 zstdDecompressSync 和流式解码在 Electron 的 Node 24 上都只解第一帧 —— 1MB 的会话只出 191 个字符。
 * 所以这里按 zstd 帧魔数把文件切开，逐帧解压再拼起来（切错了就把下一段并进来重试）。
 */
const ZSTD_MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

function zstdToText(buf) {
  if (!buf || !buf.length) return "";
  const cuts = [0];
  let i = buf.indexOf(ZSTD_MAGIC, 4);
  while (i > 0) { cuts.push(i); i = buf.indexOf(ZSTD_MAGIC, i + 4); }
  cuts.push(buf.length);

  const parts = [];
  let a = 0;
  while (a < cuts.length - 1) {
    let done = false;
    for (let b = a + 1; b < cuts.length; b++) {
      try {
        parts.push(zlib.zstdDecompressSync(buf.subarray(cuts[a], cuts[b])));
        a = b;
        done = true;
        break;
      } catch { /* 这段不是完整帧，往后并一段再试 */ }
    }
    if (!done) break;   // 剩下的解不开就放弃，不拖垮整体
  }
  if (!parts.length) {
    try { return zlib.zstdDecompressSync(buf).toString("utf8"); } catch { return ""; }
  }
  return Buffer.concat(parts).toString("utf8");
}

export function sessionsRoot() {
  try {
    return path.join(os.homedir(), ".dsh", "sessions");
  } catch {
    return "";
  }
}

const cachePath = (root) => path.join(root, "memory", CACHE_NAME);

function readCache(root) {
  try {
    const o = JSON.parse(fs.readFileSync(cachePath(root), "utf8"));
    if (!o || typeof o !== "object" || !o.files) return { v: CACHE_VERSION, files: {}, marks: {} };
    if (o.v !== CACHE_VERSION) return { v: CACHE_VERSION, files: {}, marks: {} };   // 旧版本缓存整份作废
    if (!o.marks || typeof o.marks !== "object") o.marks = {};
    return o;
  } catch {
    return { v: CACHE_VERSION, files: {}, marks: {} };
  }
}

function writeCache(root, cache) {
  try {
    cache.v = CACHE_VERSION;
    writeAtomic(cachePath(root), JSON.stringify(cache));
  } catch { /* 缓存写不进去只影响速度 */ }
}

function listSessionFiles(rootDir) {
  const out = [];
  let ws = [];
  try { ws = fs.readdirSync(rootDir, { withFileTypes: true }); } catch { return out; }
  for (const w of ws) {
    if (!w.isDirectory()) continue;
    const wdir = path.join(rootDir, w.name);
    let ses = [];
    try { ses = fs.readdirSync(wdir, { withFileTypes: true }); } catch { continue; }
    for (const s of ses) {
      if (!s.isDirectory()) continue;
      const sdir = path.join(wdir, s.name);
      let files = [];
      try { files = fs.readdirSync(sdir); } catch { continue; }
      const f = files.find((n) => n.startsWith("session") && n.endsWith(".zstd"));
      if (!f) continue;
      const abs = path.join(sdir, f);
      let st;
      try { st = fs.statSync(abs); } catch { continue; }
      out.push({ file: abs, dir: sdir, sessionId: s.name, workspaceDir: w.name, size: st.size, mtime: st.mtimeMs });
    }
  }
  out.sort((a, b) => b.mtime - a.mtime);
  return out;
}

const info_ok = (i) => !!i && typeof i === "object" && typeof i.sessionId === "string" && i.sessionId.length > 0;

/** 路径归一：反斜杠统一、去尾部斜杠、转小写。用来判断"这个会话属于哪个工作区" */
const normPath = (p) => String(p || "").replace(/[\\/]+/g, "/").replace(/\/+$/, "").toLowerCase();

/**
 * 猜「你现在在用的工作区」：最近被写过的那个会话记录里的 cwd。
 *
 * 为什么需要它：插件 config.root 没配时，旧代码用了 process.cwd()——那在别人机器上是
 * `~/.dsh/profiles/desktop`，于是记忆被写进了 DSH 自己的目录（真实事故）。
 * 会话文件的第一帧就带 cwd，读它比猜目录名可靠得多（目录名是转义过的，有损）。
 *
 * 只读文件头 64KB、只解第一帧，几十毫秒的事，可以放在 apply 里同步调用。
 */
export function newestSessionCwd(opts) {
  const o = opts || {};
  const sroot = o.sessionsRoot || sessionsRoot();
  if (!sroot) return "";
  let files = [];
  try {
    files = listSessionFiles(sroot);
  } catch {
    return "";
  }
  if (!files.length) return "";
  files.sort((a, b) => b.mtime - a.mtime);
  for (const f of files.slice(0, 5)) {
    try {
      const fd = fs.openSync(f.file, "r");
      const buf = Buffer.alloc(65536);
      const n = fs.readSync(fd, buf, 0, buf.length, 0);
      fs.closeSync(fd);
      const head = buf.subarray(0, n);
      const end = head.indexOf(ZSTD_MAGIC, 4);
      const frame = end > 0 ? head.subarray(0, end) : head;
      const text = zlib.zstdDecompressSync(frame).toString("utf8");
      const m = text.match(/"cwd"\s*:\s*"((?:[^"\\]|\\.)*)"/);
      if (!m) continue;
      const cwd = JSON.parse('"' + m[1] + '"');
      if (cwd) return cwd;
    } catch { /* 换个会话再试 */ }
  }
  return "";
}

const textOfParts = (parts, kinds) => {
  if (!Array.isArray(parts)) return "";
  const out = [];
  for (const p of parts) {
    if (!p || typeof p !== 'object') continue;
    if (!kinds.includes(p.type)) continue;
    if (typeof p.text === "string" && p.text) out.push(p.text);
  }
  return out.join("\n").trim();
};

/* 这些是 DSH 自己往对话里塞的上下文，不是用户说的话，总结记忆时只会添噪音 */
const NOISE = [
  /^Time sampled while preparing/,
  /^Elapsed since the preceding/,
  /^Browser time zone for this request/,
  /^以下是你的长期记忆索引/,
  /^You are repeating the exact same tool call/,
  /^The user changed the approval policy/,
  /^<[a-zA-Z_-]+>[\s\S]*<\/[a-zA-Z_-]+>$/,
];
const isNoise = (txt) => NOISE.some((re) => re.test(txt));

/** 解析一个会话文件，抽出元数据和「人话稿」 */
async function parseSession(file, opt) {
  const o = opt || {};
  const raw = await zstdToText(fs.readFileSync(file));
  const lines = raw.split("\n");
  const meta = { title: "", cwd: "", created: 0, last: 0, turns: 0, userMsgs: 0, chars: raw.length };
  const users = [];
  const replies = [];
  for (const line of lines) {
    if (!line) continue;
    let r;
    try { r = JSON.parse(line); } catch { continue; }
    const t = r.type;
    if (typeof r.time === "number") {
      if (!meta.created || r.time < meta.created) meta.created = r.time;
      if (r.time > meta.last) meta.last = r.time;
    }
    if (t === "session") {
      /* session 这条记录的字段在**顶层**，不在 data 里（踩过一次：cwd 一直取到空） */
      meta.cwd = (r.data && r.data.cwd) || r.cwd || "";
      const ca = (r.data && r.data.createdAt) || r.createdAt;
      if (ca) meta.created = ca;
    } else if (t === "session/title") {
      const ti = r.data && r.data.title;
      if (ti) meta.title = String(ti);
    } else if (t === "turn/start") {
      meta.turns += 1;
    } else if (t === "user/message") {
      const d = r.data || {};
      const src = d.source && d.source.kind;
      if (src === "system" || src === "developer") continue;   // 系统插入的不算用户发言
      const txt = textOfParts(d.content, ["text"]);
      if (!txt) continue;
      if (/^\s*</.test(txt)) continue;                          // 通知/注入类消息
      if (isNoise(txt)) continue;
      meta.userMsgs += 1;
      users.push({ time: r.time || 0, text: txt });
    } else if (t === "assistant/message") {
      const d = r.data || {};
      const txt = textOfParts(d.message && d.message.content, ["text"]);
      if (!txt) continue;
      replies.push({ time: r.time || 0, text: txt });
    }
  }
  if (!meta.title && users.length) meta.title = users[0].text.replace(/\s+/g, " ").slice(0, 40);
  return { meta, users, replies };
}

/* ---------------- scan：有哪些历史会话 ---------------- */
export async function scanSessions(root, opts) {
  const o = opts || {};
  const sroot = o.sessionsRoot || sessionsRoot();
  if (!sroot) return { sessions: [], total: 0, scanned: 0, cached: 0, error: "拿不到 ~/.dsh/sessions" };
  const limit = Math.max(1, Math.min(500, o.limit || 80));
  const files = listSessionFiles(sroot);
  const cache = readCache(root);
  const now = Date.now();
  /* 只认这个工作区的会话：不同工作区不串味。
     归属靠会话文件第一条记录里的 cwd 判断，不靠目录名（那个编码是有损的）。 */
  const wantCwd = normPath(o.cwd == null ? root : o.cwd);
  const out = { sessions: [], total: 0, scanned: 0, cached: 0, error: "", skippedOther: 0, skippedUnknown: 0 };

  for (const f of files) {
    /* 正在写的会话（60 秒内还在追加）读到的是半截文件，跳过：它本来就还没定稿 */
    if (now - f.mtime < 60000) continue;
    const hit = cache.files[f.file];
    let info = hit && info_ok(hit.info) && hit.size === f.size && Math.abs(hit.mtime - f.mtime) < 2 ? hit.info : null;
    if (info && info.turns === 0 && info.userMsgs === 0) info = null;   // 上次读到的残片，重读
    if (info) {
      out.cached += 1;
    } else {
      try {
        const { meta } = await parseSession(f.file);
        if (!meta.turns && !meta.userMsgs) continue;    // 空文件/坏文件，不缓存也不列出
        info = {
          sessionId: f.sessionId,
          workspace: f.workspaceDir,
          title: meta.title,
          cwd: meta.cwd,
          created: meta.created ? new Date(meta.created).toISOString() : "",
          last: new Date(meta.last || f.mtime).toISOString(),
          turns: meta.turns,
          userMsgs: meta.userMsgs,
          bytes: f.size,
          chars: meta.chars,
        };
        cache.files[f.file] = { size: f.size, mtime: f.mtime, info };
        out.scanned += 1;
      } catch (e) {
        continue;   // 单个文件坏了不拖垮整体
      }
    }
    /* 工作区过滤：别人的会话不列进来 */
    if (wantCwd) {
      const c = normPath(info.cwd);
      if (!c) { out.skippedUnknown += 1; continue; }
      if (c !== wantCwd) { out.skippedOther += 1; continue; }
    }
    out.total += 1;
    if (out.sessions.length < limit) {
      out.sessions.push(Object.assign({}, info, {
        harvestedAt: cache.marks[info.sessionId] || "",
        daysAgo: info.last ? Math.floor((now - Date.parse(info.last)) / 86400000) || 0 : -1,
      }));
    }
  }
  if (out.scanned) { cache.at = new Date().toISOString(); writeCache(root, cache); }
  out.unharvested = out.sessions.filter((s) => !s.harvestedAt).length;
  return out;
}

/* ---------------- read：把一个会话压成稿子 ---------------- */
export async function readSession(root, idOrShort, opts) {
  const o = opts || {};
  const sroot = o.sessionsRoot || sessionsRoot();
  const q = String(idOrShort || "").trim();
  if (!q) throw new Error("要给 sessionId");
  const files = listSessionFiles(sroot);
  const hit = files.find((f) => f.sessionId === q) || files.find((f) => f.sessionId.includes(q)) || null;
  if (!hit) throw new Error(`没找到会话 ${q}`);

  const { meta, users, replies } = await parseSession(hit.file);
  /* 不跨工作区取稿子：别人的工作区不串味 */
  const wantCwd = normPath(o.cwd == null ? root : o.cwd);
  if (wantCwd && normPath(meta.cwd) !== wantCwd) {
    throw new Error("会话 " + q + " 属于另一个工作区（" + (meta.cwd || "未知") + "），不读");
  }
  const maxUser = Math.max(50, Math.min(4000, o.maxUserChars || 700));
  const maxReply = Math.max(50, Math.min(4000, o.maxReplyChars || 300));
  const budget = Math.max(1000, Math.min(60000, o.maxChars || 12000));

  /* 用户说的话全留（那是记忆的原料），助手只留前 300 字（那是结论）。
     每行前面带 MM-DD：模型靠它知道这条记忆该记在哪一天（时间布局才排得对）。 */
  const body = [];
  let i = 0;
  let j = 0;
  const mmdd = (t) => {
    const d = new Date(t || 0);
    if (!t || Number.isNaN(d.getTime())) return "??-??";
    return String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const events = [];
  for (const u of users) events.push({ t: u.time, kind: "u", text: u.text });
  for (const r of replies) events.push({ t: r.time, kind: "a", text: r.text });
  events.sort((a, b) => a.t - b.t);

  for (const ev of events) {
    if (ev.kind === "u") {
      i += 1;
      body.push(`[${mmdd(ev.t)} 用户 ${i}] ${ev.text.slice(0, maxUser)}`);
    } else {
      j += 1;
      body.push(`[${mmdd(ev.t)} 助手] ${ev.text.replace(/\s+/g, " ").slice(0, maxReply)}`);
    }
    if (body.join("\n").length > budget) { body.push("……（后面还有，已截断）"); break; }
  }

  return {
    sessionId: hit.sessionId,
    title: meta.title,
    cwd: meta.cwd,
    created: meta.created ? new Date(meta.created).toISOString() : "",
    last: new Date(meta.last || hit.mtime).toISOString(),
    turns: meta.turns,
    userMsgs: users.length,
    chars: meta.chars,
    file: hit.file,
    transcript: body.join("\n"),
  };
}

/* ---------------- mark：记住哪些会话已经总结过 ---------------- */
export function markHarvested(root, ids) {
  const cache = readCache(root);
  const now = new Date().toISOString();
  let n = 0;
  for (const id of ids || []) {
    const k = String(id || "").trim();
    if (!k) continue;
    cache.marks[k] = now;
    n += 1;
  }
  if (n) writeCache(root, cache);
  return n;
}

