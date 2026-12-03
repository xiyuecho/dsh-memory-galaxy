/**
 * memory.md 索引生成 —— 逐字对齐 groom.py 的 rebuild_index()
 */
import { score } from "./engine.js";

export function shortId(id) {
  const parts = String(id).split("-");
  if (parts.length >= 3 && parts[parts.length - 2].length === 8) {
    const tail = parts[parts.length - 2].slice(4) + "-" + parts[parts.length - 1];
    /* 全局记忆（g-YYYYMMDD-NNNN）加 g- 前缀，否则会和工作区条目撞成同一个短号 */
    return parts[0] === "g" ? "g-" + tail : tail;
  }
  return String(id);
}

/** 与 groom.make_summary 一致：空白压缩后按字符截断 */
export function makeSummary(body, limit = 60) {
  const one = String(body || "").replace(/\s+/g, " ").trim();
  if (one.length > limit) return one.slice(0, limit - 1) + "…";
  return one;
}

const pad2 = (n) => String(n).padStart(2, "0");
export function fmtDay(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
export function fmtMinute(d) {
  return `${fmtDay(d)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/**
 * 生成索引文本。返回 { text, shown, cold, pending, scars, promises }，调用方负责写文件。
 * actions: { merged, archived } —— 只有 groom.py run 才有意义，工具路径传 0 即可。
 */
export function buildIndex(entries, cfg, today, actions = { merged: 0, archived: 0 }) {
  const active = entries.filter((e) => !e.archived && (e.status === undefined || e.status === "active"));

  for (const e of active) {
    e._score = score(e, cfg, today);
    e._summary = makeSummary(e.body, cfg.summaryChars);
  }

  const byScore = (a, b) => b._score - a._score;
  const scars = active.filter((e) => e.scar).sort(byScore).slice(0, cfg.maxScarEntries);
  const promises = active.filter((e) => e.promise && !e.fulfilled).sort(byScore).slice(0, cfg.maxPromiseEntries);
  /* 承诺从 pending 里排除：它已经在承诺段落里了，否则同一条会同时出现在两段 */
  const isPromise = (e) => e.promise && !e.fulfilled;
  const pending = active.filter((e) => e.pending && !isPromise(e)).sort(byScore).slice(0, cfg.maxPendingEntries);

  /* 特殊档（疤痕/承诺/未闭环）整体不参与「重点」排序。
     以前只排除「列出来的前 N 条」，于是第 9 条以后的疤痕会掉进普通池，
     用 500 分把重点名额全占了 —— 真实踩到：13 条疤痕时重点段里 5 条是落选疤痕。 */
  const special = new Set();
  for (const e of active) if (e.scar || e.pending || e.promise) special.add(e.id);

  const rest = active.filter((e) => !special.has(e.id));
  rest.sort((a, b) => (b._score - a._score) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  const hotPool = rest.filter((e) => e._score >= cfg.hotThreshold);
  const shown = hotPool.slice(0, cfg.maxIndexEntries);
  const hotIds = new Set(shown.map((e) => e.id));

  for (const e of active) {
    e._tier = e.scar ? "scar"
      : promises.some((x) => x.id === e.id) ? "promise"
      : pending.some((x) => x.id === e.id) ? "pending"
      : hotIds.has(e.id) ? "hot" : "cold";
  }

  const cold = rest.length - shown.length;
  const archived = entries.filter((e) => e.archived || e.status === "archived").length;

  const head = [
    "# 长期记忆",
    "",
    `> 由 \`memory/groom.py\` 生成（${fmtMinute(today)}），**别手改这里**；` +
      "改条目请动 `memory/entries/` 下的文件，或让我用 `groom.py add`。",
    `> 疤痕 ${scars.length}｜承诺 ${promises.length}｜未闭环 ${pending.length}（越拖越显眼）｜` +
      `热 ${shown.length}（每会话读）｜冷 ${cold}（不占 token）｜归档 ${archived} 条。`,
    `> 本次合并 ${actions.merged || 0} 对、归档 ${actions.archived || 0} 条。` +
      "承诺兑现：`groom.py resolve <id>`；冷条目回热：`touch <id>`。",
    "",
  ];

  const body = [];
  if (scars.length) {
    body.push("## ⛔ 硬约束（永不过期）", "");
    for (const e of scars) body.push(`- \`${shortId(e.id)}\` ${e.title} — ${e._summary}`);
    body.push("");
  }
  if (promises.length) {
    body.push("## 📌 承诺", "");
    for (const e of promises) body.push(`- \`${shortId(e.id)}\` ${e.title}（到期 ${e.due || "未定"}）— ${e._summary}`);
    body.push("");
  }
  if (pending.length) {
    body.push("## 🔴 未闭环", "");
    for (const e of pending) body.push(`- \`${shortId(e.id)}\` ${e.title} — ${e._summary}`);
    body.push("");
  }
  body.push("## 🎯 重点", "");
  if (shown.length) for (const e of shown) body.push(`- \`${shortId(e.id)}\` ${e.title} — ${e._summary}`);
  else body.push("- （空）");

  return {
    text: head.concat(body).join("\n") + "\n",
    shown: shown.length, cold, pending: pending.length, scars: scars.length, promises: promises.length,
  };
}

/** 下一次可用的 id：m-YYYYMMDD-NNNN */
export function nextId(entries, today) {
  const d = fmtDay(today).replace(/-/g, "");
  const prefix = `m-${d}-`;
  let max = 0;
  for (const e of entries) {
    const id = String(e.id || "");
    if (!id.startsWith(prefix)) continue;
    const tail = id.split("-").pop();
    const n = parseInt(String(tail).replace(/\D/g, ""), 10);
    if (Number.isFinite(n) && n > max) max = n;
  }
  return `${prefix}${String(max + 1).padStart(4, "0")}`;
}
