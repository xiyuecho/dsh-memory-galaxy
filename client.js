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
        const BUILD = '12-03 19:09';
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
