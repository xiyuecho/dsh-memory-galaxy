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
        const BUILD = '11-29 21:36';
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
