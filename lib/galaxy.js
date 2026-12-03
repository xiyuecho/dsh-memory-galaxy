/**
 * 星图数据生成器 —— memory/viz.py 的 JavaScript 移植版。
 *
 * 为什么要有它：viz.py 是 Python，别人装插件没有 Python，也就没有星图数据（只能看空白）。
 * 移植之后插件自己就能从 memory/entries/*.md 算出 memory/.galaxy.json，一个外部依赖都不要。
 *
 * 和 viz.py 一一对应，五步：
 *   1. 节点：每条记忆 → 一个节点（分档、分数、正文、主题、关键词、来源）
 *   2. 边：引用（正文里提到别的记忆 id）+ 同一天（同日小批次全连，大批次链式）
 *   3. 主题：按 THEME_RULES 词典归类，"星系里的恒星"
 *   4. 实体：被 >= 2 条记忆共享的英文/中文词，画成实心小点
 *   5. 来源推断：正文里的磁盘路径 > 会话目录 > 正文日期 > 引用继承
 *
 * 产物和 viz.py 的 .galaxy.json 同构（字段、顺序、统计口径都对齐），
 * 这样星图既能吃插件算的，也能吃 viz.py 算的。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadAll } from "./store.js";
import { score, bucketOf } from "./engine.js";
import { shortId } from "./index-gen.js";
import { loadConfig } from "./actions.js";

/* ---------------- 正则（逐条对应 viz.py） ---------------- */
const CITE_RE = /m-20\d{6}-\d{4}/g;
const PATH_RE = /[A-Za-z]:\\[^\s，。；、,;()（）\[\]"'`<>|*\n]+/g;
const DATE_RE = /202\d-\d{2}-\d{2}/g;
const DIR_DATE_RE = /^(20\d{2}-\d{2}-\d{2})[-_ ]*(.*)$/;

/* 路径里出现这些目录名时不算"项目来源"（太泛）。
   用户名在运行时补进去：不在代码里写死任何人的机器名。 */
const GENERIC = new Set(["dshtest", "memory", "entries", "archive", "tmp", "_tmp", "tools",
  "windows", "users", "appdata", "program files"]);
try {
  const u = os.userInfo().username;
  if (u) GENERIC.add(u.toLowerCase());
} catch { /* 拿不到用户名就算了 */ }

/* 主题词典：标题命中权重 3、正文命中 1，得分最高者胜出 */
const THEME_RULES = [
  ["DSH 插件", "dsh-[a-z]+|插件|plugin|cordis|profile|bundle|node_modules|pnpm|app\\.asar|MCP"],
  ["记忆系统", "记忆|memory|groom|疤痕|scar|承诺|promise|条目|索引"],
  ["学习与课程", "超星|Moodle|课程|作业|TEAM|自评|四级|单词|教学|老师|实验报告|习题|论文|考试"],
  ["Fusion 与电子", "Fusion|SPRF|Eagle|电路|整流|滤波|原理图|SETU|PCB|电子"],
  ["Linux 与环境", "WSL|Ubuntu|linux|apt|bash|venv|pip|Python|环境变量"],
  ["Claude Code", "Claude|anthropic|API ?key"],
  ["远程与网络", "Tailscale|frp|公网|远程|端口|wireguard|隧道|直连|内网"],
  ["鸿蒙与平板", "鸿蒙|HarmonyOS|DSHM|hap|AGC|MatePad|hdc|侧载|平板|华为"],
  ["Windows 系统", "注册表|HKCU|输入法|拼音|ACL|快捷方式|C 盘|D 盘|断电|自启|U 盘|WizTree|磁盘"],
  ["安全与 CTF", "CTF|渗透|网安|靶场|漏洞|攻防|安全工具|burp|nmap"],
  ["文档与文件处理", "pdf|PDF|markdown|csv|excel|word|图片|OCR|压缩|文件处理|格式转换"],
  ["自动与工具", "计划任务|定时|自动化|浏览器|Chrome|B 站|下载|批处理"],
].map(([name, src]) => [name, new RegExp(src, "gi")]);
const MISC = "杂项";

/* 关键词关联时忽略的泛词（哪条记忆里都有，关联了没意义） */
const EN_STOP = new Set(("dsh dshtest users windows user appdata program files local roaming desktop " +
  "node python npm pnpm git github api html json http https path file files install add bin " +
  "app asar memory system the and for with that this from have will your you use using " +
  "not can all any new one two get set run make been them then than now just more some " +
  "true false null none void return function const let var class import export default").split(/\s+/));

const isAscii = (s) => /^[\x00-\x7F]*$/.test(s);
const uniq = (arr) => Array.from(new Set(arr));

/* ---------------- 1. 主题归类 ---------------- */
function classify(title, body) {
  let best = MISC;
  let bs = 0;
  for (const [name, re] of THEME_RULES) {
    const ht = uniq((title.match(new RegExp(re.source, "gi")) || []));
    const hb = uniq((body.match(new RegExp(re.source, "gi")) || []));
    const sc = ht.length * 3 + hb.length;
    if (sc > bs) { best = name; bs = sc; }
  }
  return best;
}

/** 可共享的关键词：英文 token + 主题词，按罕见度排序（越罕见越能说明关系） */
function docKeywords(e, df) {
  const text = (e.title || "") + "\n" + (e.body || "");
  const en = uniq((text.match(/[A-Za-z][A-Za-z0-9_.\-]{2,}/g) || [])
    .map((t) => t.toLowerCase())
    .filter((t) => !EN_STOP.has(t)));
  const cn = [];
  for (const [, re] of THEME_RULES) {
    for (const w of (text.match(new RegExp(re.source, "gi")) || [])) {
      if (!isAscii(w)) cn.push(w);
    }
  }
  const pool = uniq(en.concat(cn)).filter((t) => (df.get(t) || 1) >= 2);
  pool.sort((a, b) => {
    const da = df.get(a) || 99;
    const db = df.get(b) || 99;
    if (da !== db) return da - db;
    return a < b ? -1 : a > b ? 1 : 0;
  });
  return pool.slice(0, 8);
}

/* ---------------- 2. 会话目录（"当时在处理什么"） ---------------- */
function scanSessionDirs(root, extraBases) {
  const bases = [root].concat(extraBases || []);
  const dirs = [];
  for (const base of bases) {
    let items = [];
    try { items = fs.readdirSync(base, { withFileTypes: true }); } catch { continue; }
    items.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const it of items) {
      if (!it.isDirectory() || it.name.startsWith(".")) continue;
      const m = DIR_DATE_RE.exec(it.name);
      if (!m) continue;
      const abs = path.join(base, it.name);
      let sub = [];
      try {
        sub = fs.readdirSync(abs, { withFileTypes: true })
          .filter((c) => c.isDirectory() && !c.name.startsWith("."))
          .map((c) => c.name).sort().slice(0, 40);
      } catch { /* 读不了就当没有子目录 */ }
      dirs.push({ date: m[1], name: it.name, topic: m[2] || it.name, sub, path: abs });
    }
  }
  return dirs;
}

/** 粗略分词：英文单词 + 中文二元组，用于判断正文和哪个会话主题更贴 */
function tokens(text) {
  const out = new Set((text.match(/[A-Za-z][A-Za-z0-9_.\-]+/g) || []).map((w) => w.toLowerCase()));
  const cn = text.replace(/[^\u4e00-\u9fff]/g, "");
  for (let i = 0; i + 1 < cn.length; i++) out.add(cn.slice(i, i + 2));
  return out;
}

function pickByKeywords(cands, text) {
  if (!cands.length) return null;
  if (cands.length === 1) return [cands[0], 0];
  const t = tokens(text);
  let best = null;
  let bestHit = -1;
  for (const d of cands) {
    const dtTok = tokens(d.topic + " " + d.sub.join(" "));
    let hit = 0;
    for (const w of t) if (dtTok.has(w)) hit += 1;
    if (hit > bestHit) { best = d; bestHit = hit; }
  }
  return [best, bestHit];
}

/** 从一条磁盘路径推断所属项目目录：优先取 ...\<工作区目录>\<一级目录> */
function dirFromPath(p, anchors) {
  const parts = p.split(/\\+/).filter(Boolean);
  if (!parts.length) return null;
  const low = parts.map((x) => x.toLowerCase());
  for (const anchor of anchors || []) {
    const i = low.indexOf(anchor);
    if (i >= 0 && i + 1 < parts.length) return parts[i + 1];
  }
  // 兜底：倒数第二段（文件名前面那一级）
  const mid = parts.slice(1, -1);
  for (let i = mid.length - 1; i >= 0; i--) {
    if (!GENERIC.has(mid[i].toLowerCase())) return mid[i];
  }
  return null;
}

const shortDate = (d) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || ""));
  return m ? m[2] + "-" + m[3] : (d || "?");
};

/* ---------------- 3. 来源推断 ---------------- */
function buildProvenance(entries, dirs, anchors) {
  const byDate = new Map();
  for (const d of dirs) {
    if (!byDate.has(d.date)) byDate.set(d.date, []);
    byDate.get(d.date).push(d);
  }

  const prov = new Map();
  for (const e of entries) {
    const text = (e.title || "") + "\n" + (e.body || "");
    const cands = [];

    // 档 2：正文里的磁盘路径 —— 最硬的线索
    let proj = null;
    for (const p of (e.body || "").match(PATH_RE) || []) {
      const name = dirFromPath(p, anchors);
      if (name) {
        proj = name;
        cands.push({ kind: "path", rank: 3, label: name, detail: p, confidence: "high", score_kw: 0 });
        break;
      }
    }

    // 档 1：创建日期 → 会话目录
    const ds = byDate.get(e.created || "") || [];
    if (ds.length) {
      const [d, hits] = pickByKeywords(ds, text);
      const conf = (ds.length === 1 || hits > 0) ? "mid" : "low";
      let label = shortDate(d.date) + " " + d.topic;
      let detail = d.path;
      if (d.sub.length) detail += "　｜　子目录：" + d.sub.slice(0, 6).join("、");
      if (ds.length > 1) {
        const others = ds.filter((x) => x.path !== d.path).map((x) => x.topic);
        label += "（同日 " + ds.length + " 个目录" + (hits > 0 ? "，按正文关键词匹配" : "，关键词没对上，只按日期排的") + "）";
        detail += "　｜　同日其他候选：" + others.join("、");
      }
      cands.push({ kind: "date", rank: 2, label, detail, confidence: conf, score_kw: hits, dir: d });
    }

    // 档 1.5：正文里提到的别的日期，若那天有会话目录
    if (cands.length < 2) {
      const dates = uniq(((e.body || "").match(DATE_RE) || [])).sort();
      for (const dstr of dates) {
        if (dstr === (e.created || "") || !byDate.has(dstr)) continue;
        const [d, hits] = pickByKeywords(byDate.get(dstr), text);
        if (hits > 0 || byDate.get(dstr).length === 1) {
          cands.push({
            kind: "body-date", rank: 2,
            label: shortDate(dstr) + " " + d.topic,
            detail: d.path + "（正文提到该日期）",
            confidence: hits > 0 ? "mid" : "low", score_kw: hits, dir: d,
          });
        }
        break;
      }
    }

    if (cands.length) {
      cands.sort((a, b) => (b.rank - a.rank) || (b.score_kw - a.score_kw));
      const c = cands[0];
      prov.set(e.id, { kind: c.kind, label: c.label, detail: c.detail, confidence: c.confidence });
    } else {
      prov.set(e.id, {
        kind: "date-only",
        label: shortDate(e.created) + "（无对应会话目录）",
        detail: "只有创建日期可用：那天的工作目录已被删或不在工作区里",
        confidence: "low",
      });
    }
  }
  return prov;
}

/** 没线索的条目，从它引用的邻居那里继承来源（两跳内） */
function inheritProvenance(entries, prov, cites) {
  const weak = new Set(["date-only"]);
  for (let pass = 0; pass < 2; pass++) {
    let changed = 0;
    for (const e of entries) {
      const p = prov.get(e.id);
      if (!p || !weak.has(p.kind)) continue;
      for (const tgt of cites.get(e.id) || []) {
        const q = prov.get(tgt);
        if (q && !weak.has(q.kind) && q.kind !== "chain") {
          prov.set(e.id, {
            kind: "chain", label: q.label,
            detail: "继承自 " + tgt + " 的来源：" + q.detail, confidence: "low",
          });
          changed += 1;
          break;
        }
      }
    }
    if (!changed) break;
  }
  return prov;
}

/* ---------------- 主流程 ---------------- */
/**
 * 算出整份星图数据（结构同 memory/.galaxy.json）。
 * @param {string} root 工作区根目录
 * @param {object} [opts] { extraBases: string[] }
 */
export function buildGalaxy(root, opts) {
  const o = opts || {};
  const cfg = loadConfig(root);
  const today = new Date();
  const entries = loadAll(root);
  /* 除了工作区根目录，还可以额外扫描几个"会话目录"所在的路径。
     个人化的路径放在 memory/config.json 的 vizExtraBases 里，插件代码里不写死。 */
  const extraBases = Array.isArray(o.extraBases) && o.extraBases.length
    ? o.extraBases
    : (Array.isArray(cfg.vizExtraBases) ? cfg.vizExtraBases : []);

  const ids = new Set(entries.map((e) => e.id));

  /* ---- 边 ---- */
  const cites = new Map();
  const edgeMap = new Map();          // "a\u0000b" → edge
  const addEdge = (a, b, kind, weight) => {
    const k = a < b ? a + "\u0000" + b : b + "\u0000" + a;
    if (edgeMap.has(k)) return;
    edgeMap.set(k, { source: a < b ? a : b, target: a < b ? b : a, kind, weight });
  };

  for (const e of entries) {
    const found = [];
    for (const m of ((e.body || "") + "\n" + (e.title || "")).match(CITE_RE) || []) {
      if (m !== e.id && ids.has(m)) found.push(m);
    }
    cites.set(e.id, found);
    for (const t of found) addEdge(e.id, t, "cite", 1);
  }

  const byDay = new Map();
  for (const e of entries) {
    const d = e.created || "";
    if (!byDay.has(d)) byDay.set(d, []);
    byDay.get(d).push(e.id);
  }
  for (const group of byDay.values()) {
    if (group.length < 2) continue;
    const g = group.slice().sort();
    if (g.length <= 12) {
      for (let i = 0; i < g.length; i++) {
        for (let j = i + 1; j < g.length; j++) addEdge(g[i], g[j], "same-day", 1);
      }
    } else {
      for (let i = 0; i + 1 < g.length; i++) addEdge(g[i], g[i + 1], "same-day", 1);
    }
  }

  /* ---- 来源 ---- */
  const dirs = scanSessionDirs(root, extraBases);
  /* 锚点 = 工作区目录名 + 额外扫描目录的目录名。不写死任何人的路径。 */
  const anchors = [root].concat(extraBases)
    .map((r) => path.basename(String(r || "")).toLowerCase())
    .filter(Boolean);
  let prov = buildProvenance(entries, dirs, anchors);
  prov = inheritProvenance(entries, prov, cites);

  /* ---- 主题 / 关键词 ---- */
  const df = new Map();
  for (const e of entries) {
    const text = (e.title || "") + "\n" + (e.body || "");
    const words = uniq((text.match(/[A-Za-z][A-Za-z0-9_.\-]{2,}/g) || []).map((t) => t.toLowerCase()));
    for (const w of words) df.set(w, (df.get(w) || 0) + 1);
  }
  const themeOf = new Map();
  const kwOf = new Map();
  for (const e of entries) {
    themeOf.set(e.id, classify(e.title || "", e.body || ""));
    kwOf.set(e.id, docKeywords(e, df));
  }

  /* ---- 节点 ---- */
  const nodes = entries.map((e) => {
    const archived = !!e.archived;
    const sc = score(e, cfg, today);
    return {
      id: e.id,
      shortId: shortId(e.id),
      title: e.title || "",
      kind: e.kind || "fact",
      status: archived ? "archived" : (e.status || "active"),
      pending: !!e.pending,
      pinned: !!e.pinned,
      scar: !!e.scar,
      promise: !!e.promise,
      importance: e.importance == null ? 3 : e.importance,
      hits: e.hits == null ? 0 : e.hits,
      created: e.created || "",
      updated: e.updated || "",
      lastUsed: e.last_used || "",
      body: e.body || "",
      score: sc,
      bucket: bucketOf(e, cfg, today, archived),
      theme: themeOf.get(e.id),
      kw: kwOf.get(e.id),
      prov: prov.get(e.id),
    };
  });

  // 热度排名：默认视图靠它挑出最该看的几十条
  nodes.slice().sort((a, b) => b.score - a.score).forEach((n, i) => { n.rank = i; });
  // sort 返回的是新数组，rank 要落回原对象上（对象是同一个引用，所以上面这行就够了）

  /* ---- 实体（关键词）节点：被 >= 2 条记忆共享的词 ---------------- */
  const entCount = new Map();
  for (const e of entries) {
    for (const k of (kwOf.get(e.id) || []).slice(0, 4)) {
      entCount.set(k, (entCount.get(k) || 0) + 1);
    }
  }
  const entOf = new Map();
  for (const e of entries) {
    entOf.set(e.id, (kwOf.get(e.id) || []).slice(0, 4).filter((k) => (entCount.get(k) || 0) >= 2));
  }
  const entities = Array.from(entCount.entries())
    .filter(([, c]) => c >= 2)
    .map(([k, c]) => ({ id: "kw#" + k, name: k, count: c }));
  // 稳定排序：数量多的在前，数量相同保持出现顺序
  const entOrder = new Map(entities.map((x, i) => [x.id, i]));
  entities.sort((a, b) => (b.count - a.count) || (entOrder.get(a.id) - entOrder.get(b.id)));

  /* ---- 主题汇总：星系里的中心天体 ---------------- */
  const themeCount = new Map();
  for (const n of nodes) themeCount.set(n.theme, (themeCount.get(n.theme) || 0) + 1);
  const themeKeys = Array.from(themeCount.keys());
  const themes = themeKeys.map((name) => {
    const mem = nodes.filter((n) => n.theme === name);
    const cnt = mem.length;
    const imp = mem.reduce((s, n) => s + (n.importance || 0), 0) / (cnt || 1);
    return {
      id: "theme#" + name,
      name,
      count: cnt,
      imp: Math.round(imp * 100) / 100,
      hits: mem.reduce((s, n) => s + (n.hits || 0), 0),
      pending: mem.filter((n) => n.bucket === "pending").length,
      hot: mem.filter((n) => n.bucket === "hot").length,
      scar: mem.filter((n) => n.bucket === "scar").length,
    };
  });
  themes.sort((a, b) => (b.count - a.count) || (themeKeys.indexOf(a.name) - themeKeys.indexOf(b.name)));

  /* ---- 打包 ---------------- */
  const provStats = {};
  for (const n of nodes) provStats[n.prov.kind] = (provStats[n.prov.kind] || 0) + 1;

  const edges = Array.from(edgeMap.values());
  for (const [eid, ks] of entOf) {
    for (const k of ks) edges.push({ source: eid, target: "kw#" + k, kind: "kw" });
  }

  return {
    generatedAt: localIso(new Date()),
    stats: {
      total: nodes.length,
      pending: nodes.filter((n) => n.bucket === "pending").length,
      promise: nodes.filter((n) => n.bucket === "promise").length,
      hot: nodes.filter((n) => n.bucket === "hot").length,
      cold: nodes.filter((n) => n.bucket === "cold").length,
      archived: nodes.filter((n) => n.bucket === "archived").length,
      scar: nodes.filter((n) => n.bucket === "scar").length,
      prov: provStats,
    },
    nodes,
    themes,
    entities,
    edges,
  };
}

/** 本地时间的 ISO 串（带 +08:00 这样的偏移），和 Python 的 astimezone().isoformat() 一致 */
function localIso(d) {
  const pad = (n) => String(n).padStart(2, "0");
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  const abs = Math.abs(off);
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
    "T" + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()) +
    sign + pad(Math.floor(abs / 60)) + ":" + pad(abs % 60);
}

/* ---------------- 落盘：memory/.galaxy.json ---------------- */
export const GALAXY_FILE = ".galaxy.json";
/** 星图数据每次重算后写一个「戳」，客户端靠它判断"该重新加载了"（几十字节，比整个文件便宜得多） */
export const GALAXY_STAMP = ".galaxy.stamp";

function writeStamp(root) {
  try {
    fs.writeFileSync(path.join(root, "memory", GALAXY_STAMP), String(Date.now()) + "\n", "utf8");
  } catch { /* 写不了就算了，客户端只是刷新得慢一点 */ }
}

/** 最近一次 refresh 的现场（给 .probe.json 用，排查"为什么没重建"） */
export let lastCheck = null;

function newestEntryMtime(root) {
  let newest = 0;
  for (const sub of ["entries", "archive"]) {
    const abs = path.join(root, "memory", sub);
    let files = [];
    try { files = fs.readdirSync(abs); } catch { continue; }
    for (const f of files) {
      if (!f.endsWith(".md")) continue;
      try {
        const st = fs.statSync(path.join(abs, f));
        if (st.mtimeMs > newest) newest = st.mtimeMs;
      } catch { /* 单条读不了跳过 */ }
    }
  }
  return newest;
}

/** 数据比记忆旧就重算。返回 'rebuilt' | 'fresh' | 'empty' | 'error: …' */
export function refreshGalaxyIfStale(root, opts) {
  try {
    const out = path.join(root, "memory", GALAXY_FILE);
    const newest = newestEntryMtime(root);
    let outMtime = 0;
    let exists = false;
    try { const st = fs.statSync(out); outMtime = st.mtimeMs; exists = true; } catch { outMtime = 0; }
    lastCheck = { out, exists, outMtime, newest };
    if (outMtime && outMtime >= newest) {
      /* 数据是新的，不用重算；但可能是老版本留下的、没有戳 —— 补一个，
         否则客户端永远拿不到戳，记忆变了也不会自动重画。 */
      if (!fs.existsSync(path.join(root, "memory", GALAXY_STAMP))) writeStamp(root);
      return "fresh";
    }
    const payload = buildGalaxy(root, opts);
    if (!payload.nodes.length) {
      // 一条记忆都没有：写一份空数据，让星图能画出「空白星系」面板而不是报错
      fs.writeFileSync(out, JSON.stringify(payload), "utf8");
      writeStamp(root);
      return "empty";
    }
    fs.writeFileSync(out, JSON.stringify(payload), "utf8");
    writeStamp(root);
    return "rebuilt";
  } catch (e) {
    return "error: " + String((e && e.message) || e);
  }
}
