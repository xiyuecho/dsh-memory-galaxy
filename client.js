/**
 * 记忆星系 —— DSH 客户端视图
 *
 * ⚠ 本文件由 tmp/build-client.mjs 生成，不要手改。
 *   视觉/交互一律改 plugin/lib/render.js（它又来自 memory/viz-template.html），
 *   然后跑：node tmp/build-render.mjs && node tmp/build-client.mjs
 *
 * 这里只负责三件事：从工作区读 memory/.galaxy.json → mountGalaxy() → 卸载时 dispose。
 */
window.__ModuleLoader__.load({
  id: '@xiyuecho/dsh-memory-galaxy',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useRef, useState, useEffect } = React;

    /* viz.html 整页（脚本+数据都在里面）在构建期被 gzip 后 base64 内联到这里。
       DSH 启动时只下载这串 base64，挂载时解压一次，之后全局缓存复用。 */
    const VIZ_GZ_B64 = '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';

    let vizCache = '';
    let vizPromise = null;
    /* 最近一次成功拿到的星图数据 + 它的「戳」。
       为什么要缓存：切全屏会重挂载一次，重挂载时万一拿不到 sessionId 就会退回内嵌数据——
       而发布版的内嵌数据是空的（为隐私抹掉了），于是"点全屏就变空白"。
       有了这份缓存，重挂载先画上次的数据，不会空白。 */
    let galaxyCache = null;
    let galaxyStamp = '';
    function inflateB64(b64) {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      if (typeof DecompressionStream !== 'function') {
        return Promise.reject(new Error('当前环境不支持 DecompressionStream'));
      }
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return new Response(stream).text();
    }
    function getVizHtml() {
      if (vizCache) return Promise.resolve(vizCache);
      if (!vizPromise) {
        vizPromise = inflateB64(VIZ_GZ_B64)
          .then((t) => {
            if (!t || t.length < 1000) throw new Error('解压结果异常（' + (t ? t.length : 0) + ' 字符）');
            vizCache = t;
            return t;
          })
          .catch((e) => { vizPromise = null; throw e; });
      }
      return vizPromise;
    }

    /* ================= 渲染引擎（内联自 lib/render.js） ================= */
function mountGalaxy() { throw new Error('本构建未内联 canvas 引擎（视觉走 iframe）'); }
    /* ================= 渲染引擎结束 ================= */

    function toBytes(v) {
      if (!v) return null;
      if (typeof Uint8Array !== 'undefined' && v instanceof Uint8Array) return v;
      if (typeof ArrayBuffer !== 'undefined' && v instanceof ArrayBuffer) return new Uint8Array(v);
      if (Array.isArray(v)) return Uint8Array.from(v);
      if (typeof v === 'object') {
        const ks = Object.keys(v);
        if (ks.length && ks.every((k) => /^\d+$/.test(k))) {
          const a = new Uint8Array(ks.length);
          for (const k of ks) a[Number(k)] = v[k] & 0xff;
          return a;
        }
      }
      if (typeof v === 'string') {
        const el = v.length;
        if (el > 2 && el % 2 === 0) {
          try {
            const bin = atob(v);
            const out = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
            return out;
          } catch { /* 不是 base64，按原文 */ }
        }
        return new TextEncoder().encode(v);
      }
      return null;
    }
    const describe = (v) => {
      if (v === null || v === undefined) return String(v);
      if (typeof v !== 'object') return `${typeof v} (${String(v).slice(0, 40)})`;
      return `${Array.isArray(v) ? 'array' : 'object'} {${Object.keys(v).slice(0, 8).join(',')}}`;
    };
    function unwrap(r) {
      let v = r;
      if (v && typeof v === 'object' && 'ok' in v) {
        if (v.ok !== true) {
          const d = v.value && (v.value.message || v.value.code)
            ? (v.value.message || v.value.code) : JSON.stringify(v.value).slice(0, 160);
          throw new Error('RPC 失败：' + d);
        }
        v = v.value;
      }
      return v;
    }

    /* ---------- 读 memory/.galaxy.json（viz.py 生成，与 viz.html 内嵌数据同一份） ---------- */
    async function fetchGalaxy(wf, sid) {
      const P = 'memory/.galaxy.json';
      const errs = [];
      try {
        const raw = unwrap(await wf.readBytes(sid, P, {}, undefined));
        const payload = raw && typeof raw === 'object' && 'data' in raw ? raw.data : raw;
        const b = toBytes(payload);
        if (!b) throw new Error('data 形态不认识：' + describe(payload));
        const text = new TextDecoder().decode(b);
        try {
          return JSON.parse(text);
        } catch (e) {
          throw new Error(`解析失败（${text.length} 字符，开头 "${text.slice(0, 40)}"，结尾 "${text.slice(-40)}"）：${e.message}`);
        }
      } catch (e) { errs.push('readBytes: ' + (e && e.message ? e.message : e)); }
      try {
        const raw = unwrap(await wf.read(sid, P, { offset: 1, limit: 5 }, undefined));
        const t = raw && typeof raw === 'object' && 'text' in raw ? raw.text : raw;
        if (typeof t !== 'string') throw new Error('text 形态不认识：' + describe(raw));
        return JSON.parse(t);
      } catch (e) { errs.push('read: ' + (e && e.message ? e.message : e)); }
      throw new Error(errs.join(' ； '));
    }

    let wfSvc = null;
    let sessionsSvc = null;

    /* ---------- 星图「戳」：几十字节，用来看记忆有没有变过 ---------- */
    async function fetchStamp(wf, sid) {
      try {
        const raw = unwrap(await wf.readBytes(sid, 'memory/.galaxy.stamp', {}, undefined));
        const payload = raw && typeof raw === 'object' && 'data' in raw ? raw.data : raw;
        const b = toBytes(payload);
        return b ? new TextDecoder().decode(b).trim() : '';
      } catch (e) {
        return '';   // 文件不存在很正常（还没写过记忆）
      }
    }

    /* sessionId 的三条来源：props（conversation.view 有）→ sessions 服务（侧栏也有）→ boot/URL */
    function currentSid(props) {
      const p = props || {};
      for (const c of [p.sessionId, p.session && p.session.sessionId, p.session && p.session.id, p.id]) {
        if (typeof c === 'string' && c) return c;
      }
      try {
        const svc = sessionsSvc;
        const snap = svc && typeof svc.getSnapshot === 'function' ? svc.getSnapshot() : null;
        const cur = snap && (snap.current || (snap.state && snap.state.current));
        if (typeof cur === 'string' && cur) return cur;
        if (cur && typeof cur.id === 'string' && cur.id) return cur.id;
      } catch { /* ignore */ }
      try {
        if (window.__DSH_BOOT__ && typeof window.__DSH_BOOT__.sessionId === 'string') return window.__DSH_BOOT__.sessionId;
      } catch { /* ignore */ }
      try {
        const q = new URLSearchParams(location.search);
        for (const k of ['session', 'sessionId', 'sid']) { const v = q.get(k); if (v) return v; }
      } catch { /* ignore */ }
      return '';
    }

    /* ---------- DSH 里的可视区修正 ----------
     * composer（底部输入框）浮在 conversation.view 之上，盖住画布底部 100~140px。
     *   SAFE_BOTTOM 132px   —— 图例/侧栏让出这段；同时作为"可视带"要扣掉的高度
     *   CENTER_Y    'auto'  —— 不再写死百分比：按「画布矩形 ∩ 视口，再扣掉输入框」算出可视带，
     *                          把内容包围盒迭代对到带中心。槽位比视口高、被别的东西撑高、窗口缩放都不出错。
     *                          （写成数字则退回固定比例，0.5 = 模板原样）
     * 控制台临时调：window.__MG_SAFE_BOTTOM__ = 120；window.__MG_CENTER_Y__ = 'auto' | 0.44
     */
    const SAFE_BOTTOM = 'auto';
    const CENTER_Y = 'auto';
    function viewOpts() {
      let sb = SAFE_BOTTOM, cy = CENTER_Y;
      try {
        const a = Number(window.__MG_SAFE_BOTTOM__);
        const raw = window.__MG_CENTER_Y__;
        const b = Number(raw);
        if (isFinite(a) && a >= 0) sb = a;
        if (raw === 'auto') cy = 'auto';
        else if (isFinite(b) && b > 0.2 && b < 0.8) cy = b;
      } catch { /* ignore */ }
      return { keys: 'host', safeBottom: sb, centerY: cy };
    }

    /* ---------- 临时自测探针（DEV ONLY：发布前删掉） ----------
     * 把"引擎以为的几何"和"真实 DOM 的几何"一起打到本机静态服务的访问日志里，
     * 这样调位置时不用问用户、也不用看屏幕，读 http.log 就知道差在哪。 */
    const PROBE_URL = '';
    /* 引擎出错时"当场"上报（组件崩了就没有下一次探针了） */
    try {
      window.__MG_REPORT__ = function (tag, stack) {
        try { probe('stack:' + tag, stack); } catch (e) { /* ignore */ }
      };
    } catch (e) { /* ignore */ }

    function probe(tag, extra) {
      if (!PROBE_URL) return;          // 发布版没有探针地址，直接不干活
      try {
        const inst = window.__MG__;
        const d = inst && inst.debug ? inst.debug() : {};
        const hit = (y) => {
          const el = document.elementFromPoint(window.innerWidth / 2, y);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return {
            cls: (el.tagName.toLowerCase() + '.' + String(el.className || '').split(' ').slice(0, 2).join('.')).slice(0, 40),
            top: Math.round(r.top), h: Math.round(r.height),
          };
        };
        const chain = [];
        let n = inst && inst.el ? inst.el.parentElement : null;
        for (let i = 0; n && i < 6; i++, n = n.parentElement) {
          const r = n.getBoundingClientRect();
          chain.push((n.tagName.toLowerCase() + '.' + String(n.className || '').split(' ')[0]).slice(0, 26) + ':' + Math.round(r.height));
        }
        const p = {
          tag, d, chain,
          build: (function () { try { return window.__MG_BUILD__; } catch (e) { return '?'; } })(),
          slots: (function () { try { return window.__MG_SLOTS__ || []; } catch (e) { return []; } })(),
          mgErr: (function () { try { return [...new Set((window.__MG_ERR__ || []).map(String))].slice(0, 4); } catch (e) { return []; } })(),
          stacks: (function () {
            try {
              const s = (window.__MG_ERR_STACK__ || []).slice(-2).map(String);
              if (extra) s.push(String(extra).slice(0, 700));
              return s;
            } catch (e) { return extra ? [String(extra).slice(0, 700)] : []; }
          })(),
          bottom40: hit(window.innerHeight - 40),
          bottom8: hit(window.innerHeight - 8),
          scrollY: Math.round(window.scrollY || 0),
        };
        const url = PROBE_URL + '?p=' + encodeURIComponent(JSON.stringify(p));
        try { const im = new Image(); im.src = url; } catch (e) { /* ignore */ }
        try { fetch(url, { mode: 'no-cors' }).catch(() => {}); } catch (e) { /* ignore */ }
      } catch (e) { /* ignore */ }
    }

    /* ---------- 视图：一个容器 + 引擎自建的 shadow DOM ---------- */
    function GalaxyView(props) {
      const boxRef = useRef(null);
      const [err, setErr] = useState('');
      const [ready, setReady] = useState(false);   // 首帧淡入：挂载后再亮，避免启动闪烁
      const [viz, setViz] = useState(vizCache);    // 解压后的 viz.html；已缓存则首帧就有
      const [galaxy, setGalaxy] = useState(galaxyCache);  // 先用上次的数据，避免重挂载空白

      /* 解压内嵌网页。一次解压，全局缓存：切标签、重复挂载都不再解。 */
      useEffect(() => {
        let alive = true;
        if (!viz) {
          getVizHtml()
            .then((t) => { if (alive) setViz(t); })
            .catch((e) => { if (alive) setErr('星图没解压出来：' + String((e && e.message) || e)); });
        }
        return () => { alive = false; };
      }, []);

      /* 星图数据：优先读当前工作区的 memory/.galaxy.json，读不到才退回内联的那份。
         这样换工作区、增删记忆都能立刻反映出来，也不会把别人的记忆画出来。 */
      useEffect(() => {
        let alive = true;
        (async () => {
          for (let i = 0; i < 12 && !wfSvc; i++) {
            await new Promise((r) => setTimeout(r, 200));
            if (!alive) return;
          }
          if (!alive || !wfSvc) return;
          const sid = currentSid(props);
          if (!sid) return;
          try {
            const D = await fetchGalaxy(wfSvc, sid);
            if (alive && D && Array.isArray(D.nodes)) {
              galaxyCache = D;
              setGalaxy(D);
              galaxyStamp = await fetchStamp(wfSvc, sid);
            }
          } catch (e) { /* 读不到就用内联那份，不打扰用户 */ }
        })();
        return () => { alive = false; };
      }, []);

      /* 记忆变了就自动重画：每 10 秒读一次「戳」（几十字节），变了才去拉完整星图。
         没有这一步，AI 写完记忆你看到的还是旧图——真机踩过。 */
      useEffect(() => {
        let alive = true;
        const tick = async () => {
          if (!alive || !wfSvc) return;
          if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
          const sid = currentSid(props);
          if (!sid) return;
          const t = await fetchStamp(wfSvc, sid);
          if (!alive || !t) return;
          if (!galaxyStamp) { galaxyStamp = t; return; }
          if (t === galaxyStamp) return;
          galaxyStamp = t;
          try {
            const D = await fetchGalaxy(wfSvc, sid);
            if (alive && D && Array.isArray(D.nodes)) { galaxyCache = D; setGalaxy(D); }
          } catch (e) { /* ignore */ }
        };
        const id = setInterval(tick, 10000);
        const onVis = () => { if (document.visibilityState === 'visible') tick(); };
        try { document.addEventListener('visibilitychange', onVis); } catch (e) { /* ignore */ }
        return () => {
          alive = false;
          clearInterval(id);
          try { document.removeEventListener('visibilitychange', onVis); } catch (e) { /* ignore */ }
        };
      }, []);

      useEffect(() => {
        if (VIZ_GZ_B64) return undefined;   // 内嵌网页可用时，canvas 引擎根本不启动
        let alive = true;
        let dispose = null;
        const sid = currentSid(props);
        (async () => {
          for (let i = 0; i < 15 && !wfSvc; i++) {
            await new Promise((r) => setTimeout(r, 200));
            if (!alive) return;
          }
          if (!alive) return;
          if (!wfSvc) { setErr('拿不到 remote.workspaceFiles'); return; }
          if (!sid) { setErr('拿不到 sessionId（可稍后重试，或用顶部「记忆」标签看完整星图）'); return; }
          try {
            const D = await fetchGalaxy(wfSvc, sid);
            if (!alive || !boxRef.current) return;
            const inst = mountGalaxy(boxRef.current, D, Object.assign(viewOpts(), props && props.compact ? { compact: true } : {}));
            dispose = () => { try { inst.dispose(); } catch { /* ignore */ } };
            try {
              window.__MG__ = inst;
              probe('mount:' + ((props && props.host) || 'view'));
              setTimeout(() => probe('settled'), 1500);
            } catch { /* ignore */ }
            /* 引擎挂上后，等两帧再亮：第一帧不做透明闪 */
            requestAnimationFrame(() => requestAnimationFrame(() => { if (alive) setReady(true); }));

            /* HUD 上的「全屏」按钮：进/退全屏（注册/注销 main + layout.selectPanel） */
            try {
              const sr = boxRef.current && boxRef.current.shadowRoot;
              const hud2 = sr && sr.querySelector('#hud');
              if (hud2 && !sr.querySelector('#mg-full')) {   // 已启用：现在是 iframe 渲染，试试全屏会不会白
                const btn = document.createElement('button');
                btn.id = 'mg-full';
                btn.type = 'button';
                btn.textContent = '全屏';
                btn.title = '切到无输入框的主区视图';
                btn.style.cssText = 'margin-top:9px;padding:6px 12px;border-radius:8px;border:1px solid #232b3d;' +
                  'background:rgba(12,17,28,.82);color:#b9c3d4;cursor:pointer;font:12.5px/1 "Microsoft YaHei",system-ui';
                btn.onclick = () => {
                  const on = !window.__MG_FS_ON__;
                  window.__MG_FS_ON__ = on;
                  const ok = (typeof window.__MG_FULLSCREEN__ === 'function') ? window.__MG_FULLSCREEN__(on) : false;
                  btn.textContent = on ? '退出全屏' : '全屏';
                  if (!ok) btn.title = '当前 DSH 版本未提供视图切换 API';
                };
                hud2.appendChild(btn);
              }
            } catch (e) { /* ignore */ }
          } catch (e) {
            if (alive) setErr('数据没拿到：' + String(e && e.message ? e.message : e));
          }
        })();
        return () => {
          alive = false;
          if (dispose) { try { dispose(); } catch { /* ignore */ } }
        };
      }, []);

      // 首选：直接内嵌已经调好的网页版（渲染完全交给 viz.html，不再自己画 canvas）。
      // 这样闪烁 / 容器高度 / 输入框遮挡三类问题一次绕开。
      if (viz) {
        /* 有 live 数据就把它塞进 iframe 的 window.__MG_DATA__（viz.html 优先用它），
           没有就让 iframe 用构建时内联的那份。 */
        let html = viz;
        if (galaxy) {
          try {
            const json = JSON.stringify(galaxy).replace(/<\/script/gi, '<\/script');
            const inject = '<script>window.__MG_DATA__=' + json + ';</script>';
            html = /<head[^>]*>/i.test(viz) ? viz.replace(/(<head[^>]*>)/i, '$1' + inject) : inject + viz;
          } catch (e) { html = viz; }
        }
        return h('div', {
          style: { position: 'relative', width: '100%', height: '100%', minHeight: 320, overflow: 'hidden' },
        }, [
          h('iframe', {
            key: 'viz',
            srcDoc: html,
            title: '记忆星系',
            style: { width: '100%', height: '100%', border: 0, display: 'block', background: '#03040a' },
            sandbox: 'allow-scripts allow-same-origin allow-popups',
          }),
          // 全屏按钮浮在 iframe 之上（iframe 铺满，按钮 z-index 更高才点得到）
          h('button', {
            key: 'fs',
            onClick: (ev) => {
              ev.stopPropagation();
              const on = !window.__MG_FS_ON__;
              window.__MG_FS_ON__ = on;
              try { if (window.__MG_SET_FS__) window.__MG_SET_FS__(on); } catch (e) { /* ignore */ }
              try { ev.currentTarget.textContent = on ? '退出全屏' : '全屏'; } catch (e) { /* ignore */ }
            },
            style: {
              position: 'absolute', right: 14, top: 14, zIndex: 999,
              padding: '6px 12px', borderRadius: 8, border: '1px solid #3d5480',
              background: 'rgba(90,169,255,0.18)', color: '#dbe8ff', fontSize: 12,
              cursor: 'pointer', fontFamily: 'inherit', backdropFilter: 'blur(4px)',
            },
          }, window.__MG_FS_ON__ ? '退出全屏' : '全屏'),
        ]);
      }

      return h('div', {
        ref: boxRef,
        style: {
          position: 'relative', width: '100%', minWidth: 0, height: '100%', minHeight: 320,
          boxSizing: 'border-box', overflow: 'hidden',
          opacity: ready ? 1 : 0, transition: 'opacity .26s ease-out',
        },
      }, err
        ? h('div', {
          style: {
            position: 'absolute', left: 20, top: 20, right: 20, zIndex: 9, padding: '12px 14px',
            borderRadius: 10, border: '1px solid rgba(255,79,99,.35)', background: 'rgba(30,10,16,.9)',
            color: '#ff8a97', fontSize: 12.5, lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
          },
        }, err)
        : null);
    }

    /* ---------- 错误边界：任何 React 层异常都不许把整块视图变黑 ---------- */
    class ViewBoundary extends React.Component {
      constructor(p) {
        super(p);
        this.state = { error: null };
      }
      static getDerivedStateFromError(e) { return { error: e }; }
      componentDidCatch(e, info) {
        try {
          const stack = String((e && e.stack) || e) + '\n' + String((info && info.componentStack) || '');
          (window.__MG_ERR__ = window.__MG_ERR__ || []).push('boundary: ' + stack.slice(0, 300));
          if (typeof window.__MG_REPORT__ === 'function') window.__MG_REPORT__('boundary', stack);
        } catch (x) { /* ignore */ }
      }
      render() {
        if (!this.state.error) return this.props.children;
        const e = this.state.error;
        return h('div', {
          style: {
            padding: '14px 16px', color: '#ff8a97', font: '12.5px/1.7 Consolas, monospace',
            background: '#1a0d12', border: '1px solid rgba(255,79,99,.35)', borderRadius: 10, margin: 12,
            whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: '80%', overflow: 'auto',
          },
        }, [
          h('div', { key: 't', style: { fontWeight: 700, marginBottom: 6 } }, '记忆星系：渲染出错（画布已停）'),
          h('div', { key: 'm' }, String((e && e.message) || e)),
          h('div', { key: 's', style: { opacity: .7, marginTop: 6, fontSize: 11 } }, String((e && e.stack) || '').slice(0, 600)),
          h('button', {
            key: 'r',
            onClick: () => this.setState({ error: null }),
            style: { marginTop: 10, padding: '5px 12px', borderRadius: 7, border: '1px solid #3d5480', background: 'rgba(90,169,255,.14)', color: '#dbe8ff', cursor: 'pointer' },
          }, '重试'),
        ]);
      }
    }


    function PanellistView(props) {
      const [st, setSt] = useState({ phase: 'loading', stats: null, pending: [], total: 0, err: '' });

      useEffect(() => {
        let alive = true;
        (async () => {
          for (let i = 0; i < 15 && !wfSvc; i++) {
            await new Promise((r) => setTimeout(r, 200));
            if (!alive) return;
          }
          if (!alive) return;
          if (!wfSvc) { setSt({ phase: 'warn', stats: null, pending: [], total: 0, err: '文件服务未就绪' }); return; }
          const sid = currentSid(props);
          if (!sid) { setSt({ phase: 'warn', stats: null, pending: [], total: 0, err: '' }); return; }
          try {
            const D = await fetchGalaxy(wfSvc, sid);
            const nodes = (D && D.nodes) || [];
            const pending = nodes.filter((n) => n.bucket === 'pending').slice(0, 5);
            if (alive) setSt({ phase: 'ready', stats: (D && D.stats) || {}, pending, total: nodes.length, err: '' });
          } catch (e) {
            if (alive) setSt({ phase: 'warn', stats: null, pending: [], total: 0, err: String(e && e.message ? e.message : e) });
          }
        })();
        return () => { alive = false; };
      }, []);

      const wrap = {
        width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '12px 12px 16px',
        display: 'flex', flexDirection: 'column', gap: 8, overflow: 'hidden',
        color: '#cfd7e6', font: '12.5px/1.65 "Microsoft YaHei", system-ui, sans-serif',
        background: 'linear-gradient(180deg, #0a0e18, #070a12)',
      };
      const row = (k, v, c) => h('div', {
        key: k, style: { display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 },
      }, [
        h('span', { key: 'k', style: { color: '#8b93a5', flex: '0 0 auto' } }, k),
        h('span', {
          key: 'v',
          style: {
            color: c || '#dfe7f5', fontWeight: 600, marginLeft: 'auto',
            fontVariantNumeric: 'tabular-nums', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          },
        }, String(v)),
      ]);

      const s = st.stats;
      const head = h('div', { key: 'h', style: { display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 } }, [
        h('span', {
          key: 't', style: { fontSize: 13, fontWeight: 600, letterSpacing: '.08em', color: '#e8ecf4', flex: '0 0 auto' },
        }, '记忆星系'),
        h('span', { key: 'n', style: { color: '#6b7689', fontSize: 11, marginLeft: 'auto', whiteSpace: 'nowrap' } },
          st.phase === 'ready' ? st.total + ' 条' : ''),
      ]);

      const body = [];
      if (st.phase === 'loading') body.push(h('div', { key: 'l', style: { color: '#6b7689' } }, '读取中…'));
      else if (st.phase === 'ready' && s) {
        body.push(row('未闭环', s.pending || 0, '#ff6b7a'));
        body.push(row('热', s.hot || 0, '#ffc24d'));
        body.push(row('冷', s.cold || 0, '#7aa2ff'));
        body.push(row('疤痕', s.scar || 0, '#c07bff'));
        body.push(row('归档', s.archived || 0, '#7b8494'));
        if (st.pending.length) {
          body.push(h('div', { key: 'sec', style: { color: '#5f6a80', fontSize: 10.5, letterSpacing: '.14em', marginTop: 4 } }, '还没办完'));
          for (const n of st.pending) {
            body.push(h('div', {
              key: 'p' + n.id,
              title: n.title,
              style: {
                color: '#dfe7f5', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                borderLeft: '2px solid rgba(255,79,99,.55)', paddingLeft: 7, minWidth: 0,
              },
            }, n.title));
          }
        }
      } else {
        body.push(h('div', { key: 'w', style: { color: '#8b93a5' } },
          '星图要用画布，放侧栏会被挤坏；完整星图请打开顶部「记忆」标签。'));
        if (st.err) body.push(h('div', { key: 'e', style: { color: '#7d8798', fontSize: 11, wordBreak: 'break-word' } }, st.err));
      }

      body.push(h('div', {
        key: 'f',
        style: { marginTop: 'auto', paddingTop: 8, borderTop: '1px solid #161c2a', color: '#5f6a80', fontSize: 11 },
      }, '点侧栏「记忆星系」入口 → 全屏星图（无输入框）'));

      return h('div', { style: wrap }, [head].concat(body));
    }

    /* ---------- 宽度自适应壳：够宽才画星图，窄了就退回文本卡片 ---------- */
    function AutoView(props) {
      const ref = useRef(null);
      const [wide, setWide] = useState(false);
      useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const measure = () => { try { setWide(el.clientWidth >= 380); } catch { /* ignore */ } };
        measure();
        let ro = null;
        if (typeof ResizeObserver !== 'undefined') {
          ro = new ResizeObserver(measure);
          ro.observe(el);
          return () => { try { ro.disconnect(); } catch { /* ignore */ } };
        }
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
      }, []);
      return h('div', {
        ref,
        style: { width: '100%', minWidth: 0, height: '100%', minHeight: 240, boxSizing: 'border-box', overflow: 'hidden' },
      }, wide ? h(GalaxyView, props) : h(PanellistView, props));
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        /* 构建戳 + 槽位清单：既方便真机核对"跑的是哪一版"，也用来确认侧栏入口是否真的注册上了 */
        const BUILD = '12-03 14:42';
        try { window.__MG_BUILD__ = BUILD; } catch { /* ignore */ }
        const slots = [];
        window.__MG_SLOTS__ = slots;
        /* DEV ONLY：插件一加载就回报一次，用来确认通道通不通（不需要打开标签页） */
        try { probe('apply'); setTimeout(() => probe('apply+2s'), 2000); } catch { /* ignore */ }

        /* 空白星系里点「总结过去记忆」→ iframe postMessage 过来：
           把触发句复制进剪贴板，再回一条提示让 iframe 自己显示（不往 document.body 加节点）。 */
        ctx.effect(() => {
          const say = '总结过去记忆';
          const onMsg = (ev) => {
            const d = ev && ev.data;
            if (!d || d.type !== 'mg-harvest') return;
            let note = '直接对我说一句：' + say;
            try {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(say).then(() => {}, () => {});
                note = '已复制「' + say + '」，粘贴到输入框发送即可';
              }
            } catch (e) { /* ignore */ }
            try { if (ev.source) ev.source.postMessage({ type: 'mg-harvest-done', text: note }, '*'); } catch (e) { /* ignore */ }
          };
          window.addEventListener('message', onMsg);
          return () => { try { window.removeEventListener('message', onMsg); } catch (e) { /* ignore */ } };
        }, 'memory-galaxy:harvest-msg');

        /* 真机崩溃自动回传：任何未捕获错误立刻打一条探针，带着消息，省掉"你再描述一遍" */
        try {
          const pushErr = (kind, msg) => {
            try { (window.__MG_ERR__ = window.__MG_ERR__ || []).push(kind + ': ' + msg); } catch (e) { /* ignore */ }
            try { probe(kind); } catch (e) { /* ignore */ }
          };
          window.addEventListener('error', (ev) => {
            const m = (ev && ev.message) || 'unknown';
            if (/Failed to load resource|404/.test(m)) return;
            pushErr('err', m + ' @' + ((ev && ev.filename) || '') + ':' + ((ev && ev.lineno) || 0));
          });
          window.addEventListener('unhandledrejection', (ev) => {
            const r = ev && ev.reason;
            pushErr('reject', String((r && r.message) || r).slice(0, 160));
          });
        } catch (e) { /* ignore */ }
        ctx.effect(() => {
          try {
            if (typeof ctx.inject === 'function') {
              const dispose = ctx.inject(['remote', 'remote.workspaceFiles'], (c) => {
                const r = c && c.remote ? c.remote : null;
                wfSvc = r && r.workspaceFiles ? r.workspaceFiles : null;
                return () => { wfSvc = null; };
              });
              return () => { if (typeof dispose === 'function') dispose(); };
            }
            return () => { wfSvc = null; };
          } catch (e) {
            wfSvc = null;
            return () => { };
          }
        }, 'memory-galaxy:remote');

        /* sessions 服务：侧栏的 props 不带 sessionId，这是最可靠的一条来源 */
        ctx.effect(() => {
          try {
            if (typeof ctx.inject !== 'function') return () => { };
            const off = ctx.inject(['sessions'], (c) => {
              sessionsSvc = c && c.sessions ? c.sessions : null;
              return () => { sessionsSvc = null; };
            });
            return () => { if (typeof off === 'function') off(); };
          } catch (e) {
            return () => { };
          }
        }, 'memory-galaxy:sessions');

        const reg = (name, def, comp) => {
          try {
            ctx.slots.inject(name, () => ctx.slots.register(def, comp));
            slots.push(name);
          } catch (e) { slots.push(name + ':ERR ' + (e && e.message ? e.message : e)); }
        };

        /* 主区全屏视图（main.key 必须与某个入口的 id 相同才会被打开）。
           用户明确不要左侧栏入口，所以默认不注册（mainOn=false）；
           需要时可在控制台 window.__MG_MAIN__(true) 临时打开做验证。 */
        let mainOn = false;
        let disposeMain = null;
        const setMain = (on, ctx2) => {
          const want = !!on;
          if (want === !!disposeMain) return;
          if (want) {
            try {
              const off = ctx2.slots.inject('main', () => ctx2.slots.register(
                { name: 'main', key: 'memory-galaxy' },
                (p) => h(ViewBoundary, null, h(GalaxyView, Object.assign({}, p, { host: 'main' }))),
              ));
              disposeMain = typeof off === 'function' ? off : () => {};
              slots.push('main');
            } catch (e) { slots.push('main:ERR ' + (e && e.message ? e.message : e)); }
          } else {
            try { disposeMain(); } catch (e) { /* ignore */ }
            disposeMain = null;
          }
        };
        setMain(mainOn, ctx);
        try { window.__MG_MAIN__ = (on) => setMain(on, ctx); } catch { /* ignore */ }

        /* ---------- 全屏切换（HUD 按钮用） ----------
         * DSH 切主区的真实 API 是 layout.selectPanel(id)（真机报错日志里露出来的）。
         * 进：注册 main(key=memory-galaxy) → selectPanel('memory-galaxy') → 对话区被替换，输入框消失。
         * 退：注销 main → clearPanel() / selectPanel('conversation')。
         * 不注册 sidebar.panellist（用户明确不要左侧栏出现东西）。 */
        let layoutSvc = null;
        let layoutHow = 'none';
        /* ctx.layout 可能是"直接属性"而不是 cordis 服务，逐条试 */
        try {
          if (ctx && ctx.layout && typeof ctx.layout.selectPanel === 'function') { layoutSvc = ctx.layout; layoutHow = 'ctx.layout'; }
        } catch (e) { /* ignore */ }
        if (!layoutSvc) {
          try {
            const l = (typeof ctx.get === 'function') ? ctx.get('layout') : null;
            if (l && typeof l.selectPanel === 'function') { layoutSvc = l; layoutHow = 'get'; }
          } catch (e) { /* ignore */ }
        }
        if (!layoutSvc) {
          try {
            if (typeof ctx.inject === 'function') {
              ctx.inject(['layout'], (c) => {
                const l = (c && c.layout) || null;
                if (l && typeof l.selectPanel === 'function') { layoutSvc = l; layoutHow = 'inject'; }
                return () => { /* keep */ };
              });
            }
          } catch (e) { /* ignore */ }
        }
        try {
          window.__MG_LAYOUT__ = () => layoutSvc;
          setTimeout(() => { try { probe('layout:' + layoutHow + (layoutSvc ? '/ok' : '/none')); } catch (e) { /* ignore */ } }, 900);
        } catch { /* ignore */ }

        /* 首次加载自动进一次全屏：这样"打开就能看到铺满的星图、输入框让位"，
           也让我能靠系统截图自己验证（DSH 窗口我无法点击）。用户点「退出全屏」即可回对话。 */
        try {
          if (false && !window.__MG_AUTOFS__) {   /* 已禁用：真机验证会切到 main 但组件白屏，等修好再开 */
            window.__MG_AUTOFS__ = true;
            setTimeout(() => {
              try {
                if (layoutSvc && typeof layoutSvc.selectPanel === 'function') {
                  setMain(true, ctx);
                  layoutSvc.selectPanel('memory-galaxy');
                  probe('autofs:on');
                } else {
                  probe('autofs:nolayout');
                }
              } catch (e) { probe('autofs:err ' + (e && e.message ? e.message : e)); }
            }, 1200);
          }
        } catch (e) { /* ignore */ }

        try { window.__MG_SET_FS__ = (v) => setFullscreen(v); } catch (e) { /* ignore */ }
        const setFullscreen = (on) => {
          try {
            setMain(!!on, ctx);
            const L = layoutSvc;
            if (on) {
              if (L && typeof L.selectPanel === 'function') L.selectPanel('memory-galaxy');
              else slots.push('fs:no-selectPanel');
            } else if (L) {
              /* 官方文档：selectPanel(null) 选回 Conversation，且不改变当前会话 */
              if (typeof L.selectPanel === 'function') L.selectPanel(null);
              else if (typeof L.clearPanel === 'function') L.clearPanel();
            }
            try { probe('fs:' + (on ? 'on' : 'off') + '/' + (L ? 'ok' : 'nolayout')); } catch (e) { /* ignore */ }
            return true;
          } catch (e) {
            try { slots.push('fs:ERR ' + (e && e.message ? e.message : e)); } catch (e2) { /* ignore */ }
            return false;
          }
        };
        try { window.__MG_FULLSCREEN__ = setFullscreen; } catch { /* ignore */ }

        reg('conversation.view',
          { name: 'conversation.view', id: 'memory-galaxy', order: 60, label: () => '记忆' },
          (p) => h(ViewBoundary, null, h(GalaxyView, p)));

        /* 左侧栏入口：用户要求去掉（曾把侧栏挤成一条线，吓到过他）。
           不要再加回来；需要时用 main 视图 + 其它入口。 */
        // reg('sidebar.panellist', { name:'sidebar.panellist', id:'memory-galaxy', order:60, label:()=>'记忆星系' }, PanellistView);

        /* 右侧栏标签：宽了就画星图，窄了自动退回卡片（AutoView） */
        reg('sidebar.right.pane.tab',
          { name: 'sidebar.right.pane.tab', key: 'memory-galaxy' },
          (p) => h(ViewBoundary, null, h(AutoView, p)));
        reg('sidebar.right.pane.tab.title',
          { name: 'sidebar.right.pane.tab.title', key: 'memory-galaxy' },
          () => h('span', null, '记忆'));
      },
    };
  },
});
