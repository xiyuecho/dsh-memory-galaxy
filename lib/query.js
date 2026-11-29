/**
 * 查询语法：与 viz.html 里那套保持一致
 *   #pending #scar #hot #cold #archived   状态
 *   theme:记忆系统   kind:decision    imp>=4   hits>0
 *   2026-11   11-15   2026-11-01..2026-11-20   <2026-11-10
 *   -排除词
 *   其他 → 全文关键词
 */
import { parseDay } from "./engine.js";

const DAY = 86400000;

function cmp(a, op, b) {
  switch (op) {
    case ">": return a > b;
    case "<": return a < b;
    case ">=": return a >= b;
    case "<=": return a <= b;
    default: return a === b;
  }
}

function hay(e) {
  if (e._hay === undefined) {
    e._hay = `${e.title || ""}\n${e.body || ""}\n${e.theme || ""}`.toLowerCase();
  }
  return e._hay;
}

export function parseQuery(q) {
  const parts = String(q || "").trim().split(/\s+/).filter(Boolean);
  const preds = [];
  for (const raw of parts) {
    const p = raw.toLowerCase();
    let m;
    if (p.startsWith("#") && p.length > 1) {
      const b = p.slice(1);
      preds.push((e, ctx) => ctx.bucket === b || (b === "hot" && ctx.bucket === "hot"));
    } else if (p.startsWith("kind:")) {
      const v = p.slice(5);
      preds.push((e) => String(e.kind || "").toLowerCase() === v);
    } else if (p.startsWith("theme:")) {
      const v = p.slice(6);
      preds.push((e) => String(e.theme || "").toLowerCase().includes(v));
    } else if ((m = /^imp(>=|<=|>|<|=)(\d)$/.exec(p))) {
      preds.push((e) => cmp(Number(e.importance || 0), m[1], Number(m[2])));
    } else if ((m = /^hits(>=|<=|>|<|=)(\d+)$/.exec(p))) {
      preds.push((e) => cmp(Number(e.hits || 0), m[1], Number(m[2])));
    } else if (/^\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}$/.test(p)) {
      const [a, b] = p.split("..");
      preds.push((e) => (e.created || "") >= a && (e.created || "") <= b);
    } else if ((m = /^([<>]=?)(\d{4}-\d{2}-\d{2})$/.exec(p))) {
      const target = m[2];
      preds.push((e) => cmp(e.created || "", m[1], target));
    } else if (/^\d{4}-\d{2}$/.test(p)) {
      preds.push((e) => (e.created || "").startsWith(p));
    } else if (/^\d{2}-\d{2}$/.test(p)) {
      preds.push((e) => (e.created || "").slice(5) === p);
    } else if (p.startsWith("-") && p.length > 1) {
      const t = p.slice(1);
      preds.push((e) => !hay(e).includes(t));
    } else {
      preds.push((e) => hay(e).includes(p));
    }
  }
  return preds;
}

/** 结构化查询：返回命中的条目（调用方再按分数排序） */
export function search(entries, q, ctxOf) {
  const preds = parseQuery(q);
  if (!preds.length) return entries.slice();
  return entries.filter((e) => preds.every((fn) => fn(e, ctxOf(e))));
}
