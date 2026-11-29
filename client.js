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
      const [galaxy, setGalaxy] = useState(null);  // 当前工作区的 live 星图数据（读不到就用内联那份）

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
            if (alive && D && Array.isArray(D.nodes)) setGalaxy(D);
          } catch (e) { /* 读不到就用内联那份，不打扰用户 */ }
        })();
        return () => { alive = false; };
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
        const BUILD = '11-29 20:15';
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
