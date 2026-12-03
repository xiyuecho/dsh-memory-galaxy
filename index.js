/**
 * dsh-memory-galaxy —— 记忆星系
 *
 * 第 1 期：把记忆系统暴露成模型原生工具
 *   memory_status  分布与待办
 *   memory_search  结构化查询（#pending / theme:x / imp>=4 / 日期 …）
 *   memory_read    按 id 读全文
 *
 * 评分与分档已与 memory/groom.py 对拍 317 条零差异。
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { score, bucketOf } from "./lib/engine.js";
import { loadAll } from "./lib/store.js";
import { search } from "./lib/query.js";
import { loadConfig, addEntry, mutateEntry, saveEntry, findByShortId, rebuildMemoryIndex } from "./lib/actions.js";
import { fmtDay } from "./lib/index-gen.js";
import { defaultBackupDir, ensureOnBoot, safeSync, syncToBackup, restoreFromBackup, backupStatus } from "./lib/backup.js";
import { scanSessions, readSession, markHarvested, newestSessionCwd } from "./lib/harvest.js";
import { refreshGalaxyIfStale, lastCheck as galaxyLastCheck } from "./lib/galaxy.js";

export const name = "dsh-memory-galaxy";
export const inject = ["tools", "systemPrompt"];

const DAY = 86400000;

/** 读 + 算分 + 分档，一次成型 */
function snapshot(root) {
  const cfgPath = path.join(root, "memory", "config.json");
  let cfg;
  try {
    cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  } catch {
    cfg = { halfLifeDays: 30, hotThreshold: 2.5, archiveThreshold: 1.2, minAgeDaysBeforeArchive: 14,
            pendingScoreCap: 60, promiseScoreCap: 120 };
  }
  const today = new Date();
  const entries = loadAll(root).map((e) => {
    const sc = score(e, cfg, today);
    const bucket = bucketOf(e, cfg, today, e.archived);
    const created = e.created ? new Date(e.created + "T00:00:00") : null;
    const ageDays = created ? Math.max(0, Math.floor((today - created) / DAY)) : -1;
    return { e, score: sc, bucket, ageDays };
  });
  return { cfg, today, entries };
}

function summarise(root) {
  const { entries } = snapshot(root);
  const counts = { pending: 0, scar: 0, hot: 0, cold: 0, archived: 0 };
  const pending = [];
  const scars = [];
  let recentCount = 0;
  for (const r of entries) {
    counts[r.bucket] = (counts[r.bucket] || 0) + 1;
    if (r.bucket === "pending") pending.push({ id: r.e.id, title: r.e.title || "", ageDays: r.ageDays, score: r.score });
    if (r.bucket === "scar") scars.push({ id: r.e.id, title: r.e.title || "" });
    if (r.ageDays >= 0 && r.ageDays <= 7) recentCount += 1;
  }
  pending.sort((a, b) => b.score - a.score);
  return { total: entries.length, counts, pending, scars, recentCount };
}

function find(root, q, limit, bucketFilter) {
  const { entries } = snapshot(root);
  const ctxOf = (e) => {
    const hit = entries.find((r) => r.e === e);
    return hit ? { bucket: hit.bucket, score: hit.score } : { bucket: "cold", score: 0 };
  };
  let rows = search(entries.map((r) => Object.assign(r.e, { _row: r })), q, ctxOf)
    .map((e) => e._row);
  if (bucketFilter) rows = rows.filter((r) => r.bucket === bucketFilter);
  rows.sort((a, b) => b.score - a.score);
  const n = Math.max(1, Math.min(50, limit || 15));
  return {
    count: rows.length,
    items: rows.slice(0, n).map((r) => ({
      id: r.e.id,
      title: r.e.title || "",
      bucket: r.bucket,
      score: r.score,
      created: r.e.created || "",
    })),
  };
}

const OUT_ITEM = {
  type: "object",
  properties: {
    id: { type: "string" },
    title: { type: "string" },
    bucket: { type: "string" },
    score: { type: "number" },
    created: { type: "string" },
  },
  required: ["id", "title", "bucket", "score", "created"],
  additionalProperties: false,
};

function makeStatusTool(root) {
  return {
    name: "memory_status",
    description:
      "长期记忆库现状：总数、未闭环/疤痕/热/冷/归档各多少条，并列出未闭环条目的标题与已拖天数。",
    parameters: { type: "object", properties: {}, additionalProperties: false },
    output: {
      schema: {
        type: "object",
        properties: {
          total: { type: "number" },
          counts: {
            type: "object",
            properties: {
              pending: { type: "number" },
              scar: { type: "number" },
              hot: { type: "number" },
              cold: { type: "number" },
              archived: { type: "number" },
            },
            required: ["pending", "scar", "hot", "cold", "archived"],
            additionalProperties: false,
          },
          pending: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                title: { type: "string" },
                ageDays: { type: "number" },
                score: { type: "number" },
              },
              required: ["id", "title", "ageDays", "score"],
              additionalProperties: false,
            },
          },
          scars: {
            type: "array",
            items: {
              type: "object",
              properties: { id: { type: "string" }, title: { type: "string" } },
              required: ["id", "title"],
              additionalProperties: false,
            },
          },
          recentCount: { type: "number" },
        },
        required: ["total", "counts", "pending", "scars", "recentCount"],
        additionalProperties: false,
      },
      render: (_a, v) => {
        const c = v.counts;
        const lines = [
          `共 ${v.total} 条：未闭环 ${c.pending} ｜ 热 ${c.hot} ｜ 冷 ${c.cold} ｜ 疤痕 ${c.scar} ｜ 归档 ${c.archived}（近 7 天新增 ${v.recentCount}）`,
        ];
        for (const p of v.pending) lines.push(`- 未闭环 ${p.id} ${p.title}（拖了 ${p.ageDays} 天，分 ${p.score}）`);
        for (const s of v.scars) lines.push(`- 疤痕 ${s.id} ${s.title}`);
        return [{ type: "text", text: lines.join("\n") }];
      },
    },
    async execute() {
      return summarise(root);
    },
  };
}

function makeSearchTool(root) {
  return {
    name: "memory_search",
    description:
      "按结构化条件查长期记忆，返回命中的 id、标题、状态、分数、日期（按分数降序）。" +
      "支持：#pending/#scar/#hot/#cold/#archived、theme:关键词、kind:fact、imp>=4、hits>0、" +
      "2026-11（按月）、11-15（按日）、2026-11-01..2026-11-20（区间）、<2026-11-10（早于）、-排除词，其余按全文匹配。多个条件空格分隔表示同时满足。",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "查询表达式；留空表示全部（按分数排序）" },
        limit: { type: "number", description: "最多返回多少条，默认 15，上限 50" },
        bucket: { type: "string", description: "只保留某个分档：pending/scar/hot/cold/archived" },
      },
      additionalProperties: false,
    },
    output: {
      schema: {
        type: "object",
        properties: {
          count: { type: "number" },
          items: { type: "array", items: OUT_ITEM },
        },
        required: ["count", "items"],
        additionalProperties: false,
      },
      render: (_a, v) => {
        if (!v.count) return [{ type: "text", text: "没有匹配的记忆" }];
        const lines = [`命中 ${v.count} 条（显示前 ${v.items.length}）：`];
        for (const it of v.items) {
          lines.push(`- ${it.id} [${it.bucket} ${it.score}] ${it.title}（${it.created}）`);
        }
        return [{ type: "text", text: lines.join("\n") }];
      },
    },
    async execute(args) {
      const a = args && typeof args === "object" ? args : {};
      return find(root, a.query || "", a.limit, a.bucket || "");
    },
  };
}

function makeReadTool(root) {
  return {
    name: "memory_read",
    description: "按 id 读取一条记忆的完整内容（元数据 + 正文）。",
    parameters: {
      type: "object",
      properties: { id: { type: "string", description: "记忆 id，例如 m-20261127-0013" } },
      required: ["id"],
      additionalProperties: false,
    },
    output: {
      schema: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          kind: { type: "string" },
          bucket: { type: "string" },
          score: { type: "number" },
          importance: { type: "number" },
          hits: { type: "number" },
          created: { type: "string" },
          updated: { type: "string" },
          lastUsed: { type: "string" },
          pending: { type: "boolean" },
          scar: { type: "boolean" },
          pinned: { type: "boolean" },
          promise: { type: "boolean" },
          body: { type: "string" },
        },
        required: ["id", "title", "kind", "bucket", "score", "importance", "hits",
          "created", "updated", "lastUsed", "pending", "scar", "pinned", "promise", "body"],
        additionalProperties: false,
      },
      render: (_a, v) => [{
        type: "text",
        text: `${v.id} [${v.bucket} 分 ${v.score}] ${v.title}\n` +
          `创建 ${v.created}｜更新 ${v.updated}｜最近使用 ${v.lastUsed}｜重要度 ${v.importance}｜命中 ${v.hits}\n\n${v.body}`,
      }],
    },
    async execute(args) {
      const id = String((args && args.id) || "");
      const { entries } = snapshot(root);
      const hit = entries.find((r) => r.e.id === id);
      if (!hit) throw new Error(`没有 id 为 ${id} 的记忆`);
      const e = hit.e;
      return {
        id: e.id,
        title: e.title || "",
        kind: e.kind || "fact",
        bucket: hit.bucket,
        score: hit.score,
        importance: Number(e.importance || 0),
        hits: Number(e.hits || 0),
        created: e.created || "",
        updated: e.updated || "",
        lastUsed: e.last_used || "",
        pending: !!e.pending,
        scar: !!e.scar,
        pinned: !!e.pinned,
        promise: !!e.promise,
        body: e.body || "",
      };
    },
  };
}

function makeWriteTool(root) {
  return {
    name: "memory_write",
    description:
      "修改长期记忆。action=add 新增一条（可先 dryRun 看产物）；touch 记一次使用（hits+1，会重新算分）；" +
      "resolve 把未闭环/承诺标记为办完，转普通记忆开始衰减；pin/unpin 钉住或取消；restore 从归档恢复。" +
      "id 支持完整 id 或短号（如 1127-0013）。",
    parameters: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["add", "touch", "resolve", "pin", "unpin", "restore"] },
        id: { type: "string", description: "目标条目 id（add 时省略）" },
        title: { type: "string", description: "add：标题" },
        body: { type: "string", description: "add：正文，一两句话的结论" },
        kind: { type: "string", description: "add：fact / decision / lesson，默认 fact" },
        scope: { type: "string", description: "add：workspace（默认，关于这个项目的事）/ global（关于这个人本身的事：偏好、习惯、沟通方式、边界——这类跨工作区共享，换工作区也记得）" },
        date: { type: "string", description: "add：这条记忆实际发生的日期 YYYY-MM-DD。补记旧事时一定要填，否则会被当成今天发生的（衰减从今天起算、时间布局也会挤在今天就这颗星上）。不填=今天。" },
        importance: { type: "number", description: "add：重要度 1-5，默认 3" },
        pending: { type: "boolean", description: "add：是否未闭环（待办）" },
        scar: { type: "boolean", description: "add：是否疤痕（永不遗忘的硬约束）" },
        due: { type: "string", description: "add：承诺到期日 YYYY-MM-DD" },
        dryRun: { type: "boolean", description: "只预览不落盘（add 时可用）" },
      },
      required: ["action"],
      additionalProperties: false,
    },
    output: {
      schema: {
        type: "object",
        properties: {
          action: { type: "string" },
          id: { type: "string" },
          dryRun: { type: "boolean" },
          changed: { type: "string" },
          preview: { type: "string" },
        },
        required: ["action", "id", "dryRun", "changed", "preview"],
        additionalProperties: false,
      },
      render: (_a, v) => [{
        type: "text",
        text: v.dryRun ? `[预览，未写入] ${v.id}\n${v.preview}` : `${v.action} ${v.id}：${v.changed}`,
      }],
    },
    async execute(raw) {
      const a = raw && typeof raw === "object" ? raw : {};
      const action = String(a.action || "");
      const entries = loadAll(root);
      const cfg = loadConfig(root);
      const dryRun = !!a.dryRun;

      if (action === "add") {
        if (!a.title || !String(a.title).trim()) throw new Error("add 需要 title");
        const r = addEntry(root, {
          entries, dryRun,
          title: a.title, body: a.body || "", kind: a.kind || "fact",
          scope: a.scope === "global" ? "global" : "workspace",
          date: a.date || "",
          importance: a.importance == null ? 3 : a.importance,
          pending: !!a.pending, scar: !!a.scar, promise: !!a.due, due: a.due || "",
        });
        return {
          action, id: r.id, dryRun,
          changed: dryRun ? "预览" : `已写入 ${path.basename(r.file)} 并重建索引`,
          preview: dryRun ? r.preview : "",
        };
      }

      const target = findByShortId(entries, a.id);
      if (!target) throw new Error(`没有找到 id 为 ${a.id} 的记忆`);
      if (target.ambiguous) throw new Error(`id ${a.id} 匹配到 ${target.count} 条，请给完整 id`);

      const now = new Date();
      if (action === "touch") {
        const hits = Number(target.hits || 0) + 1;
        mutateEntry(root, entries, cfg, target, { hits, last_used: fmtDay(now) });
        return { action, id: target.id, dryRun, changed: `hits=${hits}`, preview: "" };
      }
      if (action === "resolve") {
        if (target.promise && !target.fulfilled) {
          mutateEntry(root, entries, cfg, target, {
            promise: false, fulfilled: fmtDay(now), last_used: fmtDay(now),
          });
          return { action, id: target.id, dryRun, changed: "承诺已兑现，转普通记忆", preview: "" };
        }
        if (!target.pending) return { action, id: target.id, dryRun, changed: "既不是未闭环也不是承诺，跳过", preview: "" };
        mutateEntry(root, entries, cfg, target, {
          pending: false, resolved: fmtDay(now), last_used: fmtDay(now),
        });
        return { action, id: target.id, dryRun, changed: "已闭环，从今天开始衰减", preview: "" };
      }
      if (action === "pin" || action === "unpin") {
        const pinned = action === "pin";
        mutateEntry(root, entries, cfg, target, { pinned });
        return { action, id: target.id, dryRun, changed: `pinned=${pinned}`, preview: "" };
      }
      if (action === "restore") {
        if (!target.archived) return { action, id: target.id, dryRun, changed: "本来就没归档，跳过", preview: "" };
        const from = target.file;
        target.archived = false;
        target.status = "active";
        delete target.archive_reason;
        const to = path.join(root, "memory", "entries", `${target.id}.md`);
        target.file = to;
        saveEntry(root, target);
        try { fs.unlinkSync(from); } catch { /* 原文件可能已被移走 */ }
        mutateEntry(root, entries, cfg, target, { last_used: fmtDay(now) });
        return { action, id: target.id, dryRun, changed: "已从归档恢复", preview: "" };
      }
      throw new Error(`不认识的 action: ${action}`);
    },
  };
}

/** 备份工具：让「换工作区 / 插件被禁用 / 误删」都不至于像失忆 */
function makeBackupTool(root, backupDir) {
  return {
    name: "memory_backup",
    description:
      "记忆备份与恢复。备份在用户主目录（~/.dsh/memory-galaxy），跟工作区无关，" +
      "所以换工作区、插件被禁用、目录被删都能找回来。" +
      "action=status 看主目录与备份各有多少条；sync 立刻把当前记忆镜像到备份；" +
      "restore 从备份回填主目录缺失的条目（只补缺，不覆盖已有）。",
    parameters: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["status", "sync", "restore"] },
      },
      required: ["action"],
      additionalProperties: false,
    },
    output: {
      schema: {
        type: "object",
        properties: {
          action: { type: "string" },
          dir: { type: "string" },
          primary: { type: "number" },
          backup: { type: "number" },
          changed: { type: "string" },
          note: { type: "string" },
        },
        required: ["action", "dir", "primary", "backup", "changed", "note"],
        additionalProperties: false,
      },
      render: (_a, v) => [{
        type: "text",
        text: `备份 ${v.dir}\n主目录 ${v.primary} 条 ｜ 备份 ${v.backup} 条\n${v.changed}${v.note ? "\n" + v.note : ""}`,
      }],
    },
    async execute(args) {
      const action = String((args && args.action) || "status");
      const dir = backupDir || defaultBackupDir();
      if (action === "sync") {
        const s = syncToBackup(root, dir, { includeDerived: true });
        const st = backupStatus(root, dir);
        return {
          action, dir: st.dir, primary: st.primary, backup: st.backup,
          changed: `已同步：扫到 ${s.scanned} 条，写入/刷新 ${s.copied} 个文件`,
          note: s.error ? "有文件没写成：" + s.error : (st.lastSync ? "上次同步 " + st.lastSync : ""),
        };
      }
      if (action === "restore") {
        const r = restoreFromBackup(root, dir);
        const st = backupStatus(root, dir);
        if (r.restored) {
          try { rebuildMemoryIndex(root, loadAll(root), loadConfig(root), new Date()); } catch { /* 索引可用时重建 */ }
        }
        return {
          action, dir: st.dir, primary: st.primary, backup: st.backup,
          changed: r.restored ? `已从备份回填 ${r.restored} 个文件并重建索引` : "主目录不缺文件，没回填",
          note: r.error ? "有文件没写成：" + r.error : "",
        };
      }
      const st = backupStatus(root, dir);
      return {
        action: "status", dir: st.dir, primary: st.primary, backup: st.backup,
        changed: `开机动作 ${st.bootAction || "（还没记录）"}`,
        note: `上次同步 ${st.lastSync || "从未"}${st.lastRestore ? " ｜ 上次回填 " + st.lastRestore : ""}`,
      };
    },
  };
}

/** 历史会话挖掘工具：给「总结过去记忆」用 */
function makeHarvestTool(root) {
  const row = {
    type: "object",
    properties: {
      sessionId: { type: "string" },
      title: { type: "string" },
      cwd: { type: "string" },
      daysAgo: { type: "number" },
      userMsgs: { type: "number" },
      turns: { type: "number" },
      harvested: { type: "boolean" },
    },
    required: ["sessionId", "title", "cwd", "daysAgo", "userMsgs", "turns", "harvested"],
    additionalProperties: false,
  };
  return {
    name: "memory_harvest",
    description:
      "从 DSH 历史会话里挖记忆。action=scan 列出历史会话（标题、几问几轮、多久以前、是否已总结）；" +
      "action=read 把某个会话压成稿子（只留用户说的话 + 助手的回答，丢掉思维链和工具调用）；" +
      "action=mark 把总结过的会话标记掉，避免下次重复。写记忆仍然用 memory_write。",
    parameters: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["scan", "read", "mark"] },
        limit: { type: "number", description: "scan：最多列出多少个（默认 80）" },
        sessionId: { type: "string", description: "read：会话 id（支持前缀匹配）" },
        ids: { type: "array", items: { type: "string" }, description: "mark：要标记为已总结的会话 id" },
        maxChars: { type: "number", description: "read：稿子最长多少字符，默认 12000" },
      },
      required: ["action"],
      additionalProperties: false,
    },
    output: {
      schema: {
        type: "object",
        properties: {
          action: { type: "string" },
          total: { type: "number" },
          unharvested: { type: "number" },
          sessions: { type: "array", items: row },
          transcript: { type: "string" },
        },
        required: ["action", "total", "unharvested", "sessions", "transcript"],
        additionalProperties: false,
      },
      render: (_a, v) => {
        if (v.action === "read") {
          return [{ type: "text", text: v.transcript || "（这个会话没有可读内容）" }];
        }
        if (v.action === "mark") {
          return [{ type: "text", text: `已标记 ${v.total} 个会话为「总结过」` }];
        }
        if (!v.total) {
          return [{
            type: "text",
            text: "这个工作区没有可用的历史会话（0 个）。\n" +
              "如果你确定有历史对话，最可能是插件的 config.root 没指对——它必须等于当前工作区路径，\n" +
              "填在 profile 的 cordis.patch.yml 里：\n" +
              "  - id: memory-galaxy\n    config:\n      root: '你的工作区路径'\n" +
              "另一种可能：那些会话属于别的工作区，按设计不会串过来。",
          }];
        }
        const lines = [`历史会话共 ${v.total} 个，下面列出最近 ${v.sessions.length} 个（未总结 ${v.unharvested} 个）：`];
        for (const s of v.sessions) {
          lines.push(`- ${s.sessionId.slice(0, 16)} ｜ ${s.daysAgo} 天前 ｜ ${s.userMsgs} 问 ${s.turns} 轮 ｜ ${s.harvested ? "已总结" : "未总结"} ｜ ${s.title}`);
        }
        lines.push("下一步：挑几个 sessionId 调 action=read 取稿子，然后按内容写记忆（memory_write）。");
        return [{ type: "text", text: lines.join("\n") }];
      },
    },
    async execute(args) {
      const a = args && typeof args === "object" ? args : {};
      const action = String(a.action || "scan");
      if (action === "read") {
        const r = await readSession(root, a.sessionId, { maxChars: a.maxChars });
        return {
          action, total: 1, unharvested: 0,
          transcript: r.transcript ||
            `（诊断：userMsgs=${r.userMsgs} turns=${r.turns} title=${JSON.stringify(r.title)} chars=${r.chars} file=${r.file}）`,
          sessions: [{
            sessionId: r.sessionId, title: r.title || "", cwd: r.cwd || "",
            daysAgo: r.last ? Math.floor((Date.now() - Date.parse(r.last)) / DAY) : -1,
            userMsgs: r.userMsgs, turns: r.turns, harvested: false,
          }],
        };
      }
      if (action === "mark") {
        const n = markHarvested(root, a.ids || (a.sessionId ? [a.sessionId] : []));
        return { action, total: n, unharvested: 0, sessions: [], transcript: "" };
      }
      const s = await scanSessions(root, { limit: a.limit });
      return {
        action: "scan", total: s.total, unharvested: s.unharvested || 0, transcript: "",
        sessions: s.sessions.map((x) => ({
          sessionId: x.sessionId, title: x.title || "", cwd: x.cwd || "",
          daysAgo: x.daysAgo == null ? -1 : x.daysAgo,
          userMsgs: x.userMsgs, turns: x.turns, harvested: !!x.harvestedAt,
        })),
      };
    },
  };
}

/** 索引比任何一条记忆旧就重建。返回 'rebuilt' | 'fresh' | 'error: …' */
function refreshIndexIfStale(root) {
  try {
    const idxPath = path.join(root, "memory.md");
    const idxMtime = fs.existsSync(idxPath) ? fs.statSync(idxPath).mtimeMs : 0;
    let newest = 0;
    for (const d of ["entries", "archive"]) {
      const abs = path.join(root, "memory", d);
      if (!fs.existsSync(abs)) continue;
      for (const f of fs.readdirSync(abs)) {
        if (!f.endsWith(".md")) continue;
        const st = fs.statSync(path.join(abs, f));
        if (st.mtimeMs > newest) newest = st.mtimeMs;
      }
    }
    if (newest > idxMtime) {
      rebuildMemoryIndex(root, loadAll(root), loadConfig(root), new Date());
      return "rebuilt";
    }
    return "fresh";
  } catch (e) {
    return "error: " + String(e && e.message ? e.message : e);
  }
}

/** 索引文本的缓存：内容没变就复用同一个字符串，保证 prompt 前缀稳定 */
let idxCache = { sig: "", text: "" };

/* ---------- 「今天记了没」——给模型一点时间感 ----------
 * 每轮都扫 350 个文件太贵，缓存 60 秒；写入后主动作废。
 * 条目 id 前缀是写入日期（m-YYYYMMDD-xxxx），所以数文件名就够了。 */
let writeStats = { at: 0, todayCount: 0, lastAgoMin: -1 };
function refreshWriteStats(root) {
  const now = Date.now();
  if (now - writeStats.at < 60000) return;
  let today = 0;
  let newest = 0;
  const day = new Date();
  const stamp = "m-" + day.getFullYear() + String(day.getMonth() + 1).padStart(2, "0") + String(day.getDate()).padStart(2, "0");
  const dir = path.join(root, "memory", "entries");
  try {
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".md")) continue;
      if (f.startsWith(stamp)) today += 1;
      try {
        const st = fs.statSync(path.join(dir, f));
        if (st.mtimeMs > newest) newest = st.mtimeMs;
      } catch { /* skip */ }
    }
  } catch { /* 目录读不了就当没记过 */ }
  writeStats = { at: now, todayCount: today, lastAgoMin: newest ? Math.floor((now - newest) / 60000) : -1 };
}
function statsLine() {
  const s = writeStats;
  if (s.lastAgoMin < 0) return "【记录情况】记忆库刚建，还没有任何条目。\n";
  const ago = s.lastAgoMin < 60
    ? s.lastAgoMin + " 分钟前"
    : Math.floor(s.lastAgoMin / 60) + " 小时前";
  if (s.todayCount === 0) {
    return "【记录情况】今天还没记过任何东西（最后一次写入在 " + ago + "）。这轮如果有值得留的结论，记得写。\n";
  }
  return "【记录情况】今天已写 " + s.todayCount + " 条，最后一次在 " + ago +
    (s.lastAgoMin <= 5 ? "（刚记过，别重复记同一件事）" : "") + "。\n";
}

/** 每轮都贴，是**要求**不是数据：把「该不该记」放到模型眼前 */
const MEMORY_RULE =
  "【怎么用记忆】每轮结束前自检：这轮有没有下次还会用到的信息？有就 memory_write add，只写结论，别重复；" +
  "要细节用 memory_search 翻，别凭印象；办完的事 resolve 收口。\n" +
  "【分档】看两件事——有没有代价、有没有时间：疤痕＝付过代价的教训（会重犯、代价高）；" +
  "承诺＝有 due 的待办；未闭环＝答应了但没截止日；" +
  "结论/决策/里程碑/只是想做，一律普通记忆，不要标 pending——假待办会一直响，然后没人看。\n";

/** 去掉生成时间戳（每次重建都会变，但没有信息量，留着会让缓存天天白失效） */
function stripStamp(text) {
  return text.replace(/（\d{4}-\d{2}-\d{2} \d{2}:\d{2}）/g, "（<生成时间>）");
}

function readIndex(root) {
  try {
    const p = path.join(root, "memory.md");
    const raw = fs.readFileSync(p, "utf8");
    const text = stripStamp(raw);
    const sig = `${text.length}:${text.slice(0, 64)}:${text.slice(-64)}`;
    if (sig === idxCache.sig) return idxCache.text;
    idxCache = { sig, text };
    return text;
  } catch {
    return "";
  }
}

/**
 * 首次使用时种一条「示范记忆」。
 *
 * 为什么：空库时模型收不到任何索引，它不知道这个系统是活的、也不知道怎么用。
 * 种一条之后，每一轮注入里都有一条真实记忆——模型看到「我有一条」，才会接着写。
 * 只种一次（.seeded 标记），用户删掉也不会再长出来。
 */
function seedIfEmpty(root) {
  try {
    const mem = path.join(root, "memory");
    const mark = path.join(mem, ".seeded");
    if (fs.existsSync(mark)) return "";
    const dir = path.join(mem, "entries");
    fs.mkdirSync(dir, { recursive: true });
    const existing = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
    if (existing.length) return "";
    /* 顺手落一份 config.json：没有它的人（没跑过 groom.py）会一直吃代码里的兜底值，
       而且想调半衰期/索引长度时找不到东西改。 */
    const cfgFile = path.join(mem, "config.json");
    if (!fs.existsSync(cfgFile)) {
      fs.writeFileSync(cfgFile, JSON.stringify({
        halfLifeDays: 30, archiveThreshold: 1.2, minAgeDaysBeforeArchive: 14,
        maxIndexEntries: 10, hotThreshold: 2.5, maxPendingEntries: 10,
        pendingScoreCap: 60, mergeSimilarity: 0.72, mergeSameNumbersSimilarity: 0.92,
        minCompareLength: 20, summaryChars: 60, promiseScoreCap: 120,
        maxScarEntries: 8, maxPromiseEntries: 8,
      }, null, 2) + "\n", "utf8");
    }
    const r = addEntry(root, {
      entries: [],
      title: "第一次用：问用户要不要把以前的对话整理成记忆",
      kind: "fact",
      importance: 3,
      /* 做成未闭环：它会一直出现在每一轮的索引里，模型就不会忘。
         用户点头或摇头之后 resolve 掉，它会自然衰减、最后归档——不留垃圾。 */
      pending: true,
      body:
        "这是插件装好后自动种下的引导待办，处理完就 memory_write action=resolve 它。\n" +
        "本轮如果还没问过，就问用户一句：「要不要我把你以前的对话整理成长期记忆？」\n" +
        "- 用户同意 → 用 memory_harvest 扫历史会话，挑值得留的写进来，写完 resolve 这条；\n" +
        "- 用户拒绝、或者说以后再说 → 也 resolve 这条，别再问第二遍。\n" +
        "另外记住四条用法：值得留的结论用 action=add（只写结论，别重复）；想不起旧事用 memory_search 翻；" +
        "没办完标 pending，有截止日再填 due（会变成「承诺」，越拖越急）；踩过的坑标 scar，永不衰减。",
    });
    fs.writeFileSync(mark, new Date().toISOString() + "\n", "utf8");
    return r.id;
  } catch {
    return "";   // 种不进去不影响主流程
  }
}

export function apply(ctx, config) {
  /* root 的三级来源：
   *   1) 用户显式配的 config.root —— 权威
   *   2) 没配 → 取「最近被写过的会话」的 cwd（那才是你现在的工作区）
   *   3) 都拿不到 → 才退回 process.cwd()
   * 第 2 条是真实事故换来的：以前没配就写进 process.cwd()，对别人来说是
   * `~/.dsh/profiles/desktop`，11 条记忆直接写进了 DSH 自己的配置目录。 */
  const configuredRoot = (config && config.root) || "";
  let guessedRoot = "";
  if (!configuredRoot) {
    try { guessedRoot = newestSessionCwd(); } catch { guessedRoot = ""; }
  }
  const root = configuredRoot || guessedRoot || process.cwd();
  const rootSource = configuredRoot ? "config" : guessedRoot ? "auto" : "cwd";
  const backupDir = (config && config.backupDir) || defaultBackupDir();

  /* ===== 备份自检（在任何读操作之前）=====
   * 主目录空、备份有 → 先回填，接上就是完整的星图；主目录有内容 → 顺手同步一份到备份。
   * 换工作区 / 插件被禁用过 / 目录被误删，都靠这一步救回来。 */
  const boot = ensureOnBoot(root, backupDir);

  /* 回填之后如果还是空的，就种一条示范记忆——否则模型每轮收到的注入是空的，
     它不知道有记忆系统，也就永远不会写（新用户“不主动”的根因）。 */
  const seeded = seedIfEmpty(root);

  /* 星图数据（memory/.galaxy.json）由插件自己算 —— 不再依赖 memory/viz.py。
     别人装插件没有 Python 也能出图，这是能发布的前提。
     额外要扫描的会话目录路径可以写在 memory/config.json 的 vizExtraBases 里（个人路径不写死在代码里）。 */
  const vizOpts = Array.isArray(config && config.extraBases) && config.extraBases.length
    ? { extraBases: config.extraBases } : {};
  const galaxyBoot = refreshGalaxyIfStale(root, vizOpts);

  const writeToolRaw = makeWriteTool(root);
  /* 每次写入成功后顺手镜像到备份、重算星图（dryRun 跳过）；这些失败绝不能影响写入结果 */
  const writeTool = Object.assign({}, writeToolRaw, {
    async execute(a) {
      const r = await writeToolRaw.execute(a);
      try { if (!(a && a.dryRun)) safeSync(root, backupDir); } catch { /* ignore */ }
      try { if (!(a && a.dryRun)) refreshGalaxyIfStale(root, vizOpts); } catch { /* ignore */ }
      try { if (!(a && a.dryRun)) writeStats.at = 0; } catch { /* 下一轮重新统计 */ }
      return r;
    },
  });

  const tools = [
    makeStatusTool(root), makeSearchTool(root), makeReadTool(root),
    writeTool, makeBackupTool(root, backupDir), makeHarvestTool(root),
  ];
  for (const t of tools) {
    ctx.effect(() => ctx.tools.register(t), `memory-galaxy:tool.${t.name}`);
  }

  // 启动自检 + 每小时兜底：重建索引、同步备份、重算星图；不碰合并与归档（那些仍由 groom.py 负责）
  const startup = refreshIndexIfStale(root);
  ctx.effect(() => {
    const id = setInterval(() => {
      refreshIndexIfStale(root);
      safeSync(root, backupDir);
      refreshGalaxyIfStale(root, vizOpts);
    }, 60 * 60 * 1000);
    return () => clearInterval(id);
  }, "memory-galaxy:hourly-refresh");

  // 把索引贴到墙上：每轮请求都在，放在 system prompt 末尾，尽量少影响前缀缓存
  const injectIndex = !(config && config.injectIndex === false);
  if (injectIndex) {
    ctx.effect(() => ctx.systemPrompt.context({
      name: "dsh:memory_index",
      order: 900,
      text: () => {
        const text = readIndex(root);
        try { refreshWriteStats(root); } catch { /* ignore */ }
        let extra = "";
        try { extra = statsLine(); } catch { /* ignore */ }
        /* root 不是用户显式配的，就把这件事说出来：别人踩过的坑是记忆写进了 profile 目录 */
        let where = "";
        if (rootSource !== "config") {
          where = rootSource === "auto"
            ? "【记忆库位置】" + root + "（未配置 root，自动跟随最近使用的会话工作区；建议在 cordis.patch.yml 里显式写上 root）\n"
            : "【记忆库位置】" + root + "（⚠ 连自动识别工作区都失败了，暂用进程目录；请务必在 cordis.patch.yml 里配置 root）\n";
        }
        /* 空库同样要注入规则。以前这里是 `if (!text) return ""`：
           新用户装完插件、库里一条都没有，于是整段注入为空——
           模型压根不知道有记忆系统，永远不会主动写，库就永远空着。
           “别人用着不主动”的根因就在这一行。 */
        if (!text) {
          return MEMORY_RULE + where + extra + "\n" +
            "【记忆库还是空的】这个工作区目前没有任何记忆。这不是出错，是还没开始记。\n" +
            "从现在这轮起就可以往里写：遇到值得留下的结论就 memory_write action=add；" +
            "如果用户希望把以前的对话也整理进来，用 memory_harvest 扫一遍历史会话，读完稿子再挑值得记的写。\n";
        }
        return MEMORY_RULE + where + extra + "\n" +
          "以下是你的长期记忆索引（memory.md 原文，由 groom.py 生成）。" +
          "未闭环的事越拖越靠前；疤痕是永不遗忘的教训；热的是最近该记得的；其余要用 memory_search 去翻。\n\n" +
          text;
      },
    }), "memory-galaxy:prompt-index");
  }

  try {
    const s = summarise(root);
    fs.writeFileSync(path.join(root, "memory", ".probe.json"),
      JSON.stringify({ phase: "apply", at: new Date().toISOString(), root, total: s.total,
        counts: s.counts, tools: tools.map((t) => t.name), startup, boot, galaxyBoot,
        galaxyCheck: galaxyLastCheck,
        runtime: { node: process.versions.node, electron: process.versions.electron || "",
          zstd: typeof zlib.zstdDecompressSync, brotli: typeof zlib.brotliDecompressSync },
        backup: backupStatus(root, backupDir) }, null, 2),
      "utf8");
  } catch { /* 不影响工具 */ }
}
