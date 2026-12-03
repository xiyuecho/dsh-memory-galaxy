/**
 * 记忆评分引擎（JS 版）—— 与 memory/groom.py 的 score() 逐位对齐
 *
 * 公式：
 *   疤痕 -> 500     钉住 -> 999
 *   承诺（未兑现）-> min(cap, base*hit*(1+0.5*逾期天数))
 *   未闭环        -> min(cap, base*hit*(1+0.25*已在天数))
 *   其余          -> base*hit*0.5^(距上次使用天数/半衰期)
 *   base = importance, hit = 1 + 0.5*ln(1+hits)
 */

const DAY = 86400000;

/** 解析 YYYY-MM-DD 为本地零点 */
export function parseDay(s) {
  if (!s || typeof s !== "string") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/** 与 Python `(today - date).days` 对齐的整日差 */
export function daysSince(date, today) {
  return Math.floor((today.getTime() - date.getTime()) / DAY);
}

/** 模拟 Python 的 round(x, 2)（half-even + 同样的二进制浮点起点） */
export function round2(v) {
  const p = 100;
  const x = v * p;
  const f = Math.floor(x);
  const frac = x - f;
  let r;
  if (Math.abs(frac - 0.5) < 1e-9) {
    r = f % 2 === 0 ? f : f + 1;
  } else {
    r = Math.round(x);
  }
  return r / p;
}

export function score(e, cfg, today) {
  if (e.scar) return 500.0;
  if (e.pinned) return 999.0;

  const base = Number(e.importance == null ? 3 : e.importance);
  const hit = 1.0 + 0.5 * Math.log1p(Number(e.hits == null ? 0 : e.hits));

  if (e.promise && !e.fulfilled) {
    let overdue = 0;
    const due = parseDay(e.due);
    if (due) overdue = Math.max(0, daysSince(due, today));
    return round2(Math.min(cfg.promiseScoreCap, base * hit * (1 + 0.5 * overdue)));
  }

  if (e.pending) {
    let age = 0;
    const created = parseDay(e.created);
    if (created) age = Math.max(0, daysSince(created, today));
    return round2(Math.min(cfg.pendingScoreCap, base * hit * (1 + 0.25 * age)));
  }

  const last = e.last_used || e.updated || e.created;
  const ld = parseDay(last);
  const days = ld ? Math.max(0, daysSince(ld, today)) : 0;
  const decay = Math.pow(0.5, days / Number(cfg.halfLifeDays));
  return round2(base * hit * decay);
}

/** 分档：与 groom.py / viz.py 一致 */
export function bucketOf(e, cfg, today, archived = false) {
  if (archived) return "archived";
  if (e.scar) return "scar";
  /* 承诺 = 有截止日的未闭环。必须排在 pending 之前判，
     否则星图上永远看不出「这件事有时限、而且可能在逾期」。 */
  if (e.promise && !e.fulfilled) return "promise";
  if (e.pending) return "pending";
  if (e.pinned) return "hot";
  return score(e, cfg, today) >= cfg.hotThreshold ? "hot" : "cold";
}
