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
        const BUILD = '11-29 21:42';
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
