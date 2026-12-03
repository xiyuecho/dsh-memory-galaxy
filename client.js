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
        const BUILD = '12-03 19:21';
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
