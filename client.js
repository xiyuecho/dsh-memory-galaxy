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
