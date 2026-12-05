/* ============================================================
   01 · 核心：数据、工具、图标、Markdown、弹层
   ============================================================ */

'use strict';

/* ---------- 语言（中 / EN 一键切换） ---------- */
const WIKI_LANG_KEY = 'qdu_wiki_lang_v1';
function wikiLang() {
  try { return localStorage.getItem(WIKI_LANG_KEY) === 'en' ? 'en' : 'zh'; } catch { return 'zh'; }
}
function setWikiLang(lang) {
  try { localStorage.setItem(WIKI_LANG_KEY, lang === 'en' ? 'en' : 'zh'); } catch { /* noop */ }
}
function isEnName(name) { return /^English/.test(name || ''); }
function isEnPage(p) { return /^en\//.test((p && p.u) || ''); }
function catsForLang(lang) {
  const en = lang === 'en';
  const order = [
    '新生手册', '生活指南', '学习学业', '校园服务', '学院详情', '学生组织', '关于Wiki', '友情链接', '主页', '文件共享', '消息',
    'English › New Student Guide', 'English › Campus Life', 'English › Academics', 'English › Campus Services',
    'English › Colleges', 'English › Student Orgs', 'English › About Wiki', 'English › Links', 'English', 'English › Messages'
  ];
  return CATS.filter((c) => isEnName(c.n) === en)
    .slice()
    .sort((a, b) => {
      const ia = order.indexOf(a.n);
      const ib = order.indexOf(b.n);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
}
function catDisplayName(c) {
  const name = String((c && c.n) || '').replace(/^English\s*›\s*/, '');
  if (name === 'English') return wikiLang() === 'en' ? 'Home' : name;
  return name;
}

/* ---------- 数据 ---------- */
const DATA = (() => {
  try {
    const raw = (typeof LZString !== 'undefined' && window.__QDU_DATA__)
      ? LZString.decompressFromBase64(window.__QDU_DATA__)
      : '';
    return raw ? JSON.parse(raw) : { chunks: [], pages: [], cats: [], stats: {} };
  } catch (e) {
    console.error('数据解压失败', e);
    return { chunks: [], pages: [], cats: [], stats: {} };
  }
})();

const CHUNKS = DATA.chunks || [];
const PAGES = DATA.pages || [];
const CATS = DATA.cats || [];
const PAGE_BY_ID = new Map(PAGES.map((p, i) => [p.i, p]));
const CHUNK_BY_ID = new Map(CHUNKS.map((c) => [c.i, c]));
const CHUNKS_BY_PAGE = new Map();
for (const c of CHUNKS) {
  if (!CHUNKS_BY_PAGE.has(c.pg)) CHUNKS_BY_PAGE.set(c.pg, []);
  CHUNKS_BY_PAGE.get(c.pg).push(c);
}

/* ---------- DOM ---------- */
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const screenEl = () => $('#screen');

/* ---------- 基础工具 ---------- */
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function escAttr(s) { return esc(s); }
function fmtNum(n) {
  n = Number(n) || 0;
  if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
  if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
  return String(n);
}
function pad2(n) { return n < 10 ? '0' + n : '' + n; }
function todayKey(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
function timeAgo(ts) {
  if (!ts) return '';
  const t = typeof ts === 'string' ? new Date(ts).getTime() : Number(ts);
  if (!isFinite(t)) return '';
  const diff = Math.max(0, Date.now() - t);
  const m = Math.floor(diff / 60000);
  if (m < 1) return '刚刚';
  if (m < 60) return m + ' 分钟前';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' 小时前';
  const d = Math.floor(h / 24);
  if (d < 30) return d + ' 天前';
  const dt = new Date(t);
  return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
}
function debounce(fn, ms) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}
function throttle(fn, ms) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= ms) { last = now; fn.apply(this, args); }
  };
}
function uid() {
  return 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

/* ---------- 本地存储 ---------- */
const Store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch { return fallback; }
  },
  set(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch { return false; }
  },
  del(key) {
    try { localStorage.removeItem(key); } catch { /* noop */ }
  },
  str(key, fallback) {
    try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
  },
  setStr(key, val) {
    try { localStorage.setItem(key, val); } catch { /* noop */ }
  }
};

/* ---------- 会话 ID（计数服务去重） ---------- */
const VID = (() => {
  const key = 'qdu_wiki_vid';
  let v = Store.str(key, '');
  if (!v) {
    v = (crypto && crypto.randomUUID) ? crypto.randomUUID() : ('w-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
    Store.setStr(key, v);
  }
  return v;
})();

/* ---------- Toast ---------- */
let toastTimer = null;
function toast(msg, ms) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2200);
}

/* ---------- 弹层 ---------- */
let modalCloser = null;
function openModal(innerHtml, opts) {
  opts = opts || {};
  const box = $('#modal');
  if (!box) return;
  box.innerHTML = '<div class="modal-card">' + innerHtml + '</div>';
  box.classList.add('open');
  box.onclick = (e) => { if (e.target === box) closeModal(); };
  modalCloser = closeModal;
  if (opts.onMount) {
    try { opts.onMount(box.querySelector('.modal-card')); } catch (e) { console.warn(e); }
  }
  return closeModal;
}
function closeModal() {
  const box = $('#modal');
  if (!box) return;
  box.classList.remove('open');
  box.innerHTML = '';
  modalCloser = null;
}
function modalShell(title, body, actionsHtml) {
  return (
    '<div class="modal-head"><div class="modal-title">' + esc(title) + '</div>' +
    '<button class="modal-close" onclick="closeModal()" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body">' + body + '</div>' +
    (actionsHtml ? '<div class="modal-actions">' + actionsHtml + '</div>' : '')
  );
}
function confirmBox(title, text, okText) {
  return new Promise((resolve) => {
    window.__modalResolve = resolve;
    openModal(modalShell(
      title,
      '<p style="font-size:13px;color:var(--ink-2);line-height:1.8">' + esc(text) + '</p>',
      '<button class="btn" onclick="window.__modalResolve(false);closeModal()">取消</button>' +
      '<button class="btn btn-primary" onclick="window.__modalResolve(true);closeModal()">' + esc(okText || '确定') + '</button>'
    ));
  });
}
function promptBox(title, label, value, placeholder, multiline) {
  return new Promise((resolve) => {
    window.__promptResolve = resolve;
    const input = multiline
      ? '<textarea class="textarea" id="prompt-input" placeholder="' + escAttr(placeholder || '') + '">' + esc(value || '') + '</textarea>'
      : '<input class="input" id="prompt-input" value="' + escAttr(value || '') + '" placeholder="' + escAttr(placeholder || '') + '">';
    openModal(modalShell(
      title,
      (label ? '<div class="field-label">' + esc(label) + '</div>' : '') + input,
      '<button class="btn" onclick="window.__promptResolve(null);closeModal()">取消</button>' +
      '<button class="btn btn-primary" onclick="(function(){var v=document.getElementById(\'prompt-input\').value;window.__promptResolve(v);closeModal()})()">保存</button>'
    ), {
      onMount(card) {
        const el = card.querySelector('#prompt-input');
        if (el) setTimeout(() => { try { el.focus(); } catch { /* noop */ } }, 120);
      }
    });
  });
}

/* ---------- 复制 / 分享 / 外链 ---------- */
async function copyText(text) {
  const t = String(text || '');
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(t);
      toast('已复制');
      return true;
    }
  } catch { /* fallback */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = t;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast('已复制');
    return true;
  } catch {
    toast('复制失败，请长按选择');
    return false;
  }
}
function openExternal(url) {
  if (!url) return;
  try {
    if (window.tieba && window.tieba.openWebview) {
      window.tieba.openWebview({ url });
      return;
    }
  } catch { /* noop */ }
  try { window.open(url, '_blank', 'noopener'); } catch { location.href = url; }
}

/* ---------- 图标 ---------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  chat: '<path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5S20 17 20 21"/>',
  back: '<path d="M15 5 8 12l7 7"/>',
  heart: '<path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 1 0-7.4 7.4L12 21l8.8-8a5.2 5.2 0 0 0 0-7.4Z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
  comment: '<path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/>',
  ai: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5Z"/><path d="M4 17.5h16"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  fire: '<path d="M12 22c4.4 0 7-3 7-7 0-3-1.5-5.5-4-8 .2 2-1 3.5-2 4 0-3-1.5-5.5-3-7-1 3.5-5 6.5-5 11 0 4 3 7 7 7Z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 5H5v2a3 3 0 0 0 3 3M16 5h3v2a3 3 0 0 1-3 3"/><path d="M12 13v4M9 21h6M10 17h4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  note: '<path d="M4 4h16v16H4Z"/><path d="M8 9h8M8 13h6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  wallet: '<path d="M3 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3Z"/><path d="M3 6a2 2 0 0 1 2-2h12"/><circle cx="17" cy="13" r="1.2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  food: '<path d="M4 3v7a2 2 0 0 0 2 2h2V3M7 3v18M16 3c-1.5 2-2 4-2 6s.5 4 2 5v7"/>',
  graduation: '<path d="m2 9 10-5 10 5-10 5Z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>'
};
function ico(name, size, cls) {
  const path = ICONS[name] || ICONS.book;
  const s = size || 20;
  return '<svg class="' + (cls || '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
}

/* ---------- Markdown ---------- */
function mdInline(text) {
  let s = esc(text);
  s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy" decoding="async">');
  s = s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return s;
}

/**
 * 解析一段可能包含 Markdown 表格的文本。
 * kb.json 里的表格常被压成一行（含多个 | 与 ---），因此不能只按行判断。
 * 返回 { before, html, after } 或 null。
 */
function parseTableText(text) {
  const s = String(text || '');
  const first = s.indexOf('|');
  if (first < 0) return null;
  const before = s.slice(0, first).trim();
  // 从第一个竖线一直取到行尾：kb 的表格末行经常没有收尾竖线，
  // 只取到 lastIndexOf('|') 会把整行数据丢到 after，导致表格解析失败。
  const rest = s.slice(first);
  const cells = rest.split('|').map((x) => x.trim()).filter((x) => x !== '');
  if (cells.length < 3) return null;
  const sep = cells.findIndex((x) => /^:?-{2,}:?$/.test(x));
  if (sep < 1) return null;
  let cols = 0;
  while (sep + cols < cells.length && /^:?-{2,}:?$/.test(cells[sep + cols])) cols++;
  if (!cols || sep < cols) return null;
  const head = cells.slice(sep - cols, sep);
  const body = cells.slice(sep + cols);
  if (!head.length || !body.length) return null;
  let html = '<table><thead><tr>' + head.map((x) => '<th>' + mdInline(x) + '</th>').join('') + '</tr></thead><tbody>';
  for (let i = 0; i + cols <= body.length; i += cols) {
    html += '<tr>' + body.slice(i, i + cols).map((x) => '<td>' + mdInline(x) + '</td>').join('') + '</tr>';
  }
  html += '</tbody></table>';
  return { before, html, after: '' };
}

const CALLOUT_LABEL = { note: '提示', tip: '小贴士', warning: '注意', quote: '原文', info: '说明', danger: '重要', caution: '当心', important: '重点', example: '示例' };
const CALLOUT_RE = /!!!\s*(note|tip|warning|quote|info|danger|caution|important|example)\s*(?:"([^"]*)")?\s*/g;

/** 压平后的 kb 文本里提示块常与正文挤在同一行；按句末切出提示正文，剩余内容还原为普通段落 */
function calloutCut(body) {
  const re = /[。！？!?](?:\s|$)|\.\s+(?=[A-Z0-9“"(])/g;
  let m, last = 0;
  while ((m = re.exec(body))) {
    const end = m.index + m[0].length;
    if (end >= 12) return end;
    last = end;
  }
  return last || 0;
}

function splitCalloutParts(line) {
  const marks = [];
  let m;
  CALLOUT_RE.lastIndex = 0;
  while ((m = CALLOUT_RE.exec(line))) {
    marks.push({ kind: m[1], title: m[2] || '', start: m.index, bodyStart: CALLOUT_RE.lastIndex });
  }
  if (!marks.length) return null;
  const parts = [];
  if (marks[0].start > 0) parts.push({ type: 'text', text: line.slice(0, marks[0].start) });
  for (let i = 0; i < marks.length; i++) {
    const mk = marks[i];
    const end = i + 1 < marks.length ? marks[i + 1].start : line.length;
    let body = line.slice(mk.bodyStart, end).trim();
    let rest = '';
    if (i === marks.length - 1 && body && !/^[-*]\s/.test(body)) {
      const cut = calloutCut(body);
      if (cut > 0 && cut < body.length) { rest = body.slice(cut).trim(); body = body.slice(0, cut).trim(); }
    }
    parts.push({ type: 'callout', kind: mk.kind, title: mk.title, body });
    if (rest) parts.push({ type: 'text', text: rest });
  }
  return parts;
}

function calloutHtml(kind, title, body) {
  return '<div class="callout ' + kind + '"><b>' + esc(title || CALLOUT_LABEL[kind] || '提示') + '</b>' +
    (body ? '<br>' + mdInline(body) : '') + '</div>';
}

function mdBlock(text) {
  const lines = String(text || '').split(/\n/);
  let html = '';
  let para = [];
  let list = null;
  const flushPara = () => {
    if (para.length) {
      html += '<p>' + para.map(mdInline).join('<br>') + '</p>';
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      html += '<' + list.tag + '>' + list.items.map((x) => '<li>' + mdInline(x) + '</li>').join('') + '</' + list.tag + '>';
      list = null;
    }
  };
  const emitTable = (t) => {
    flushPara(); flushList();
    if (t.before) html += '<p>' + mdInline(t.before) + '</p>';
    html += t.html;
    if (t.after) html += '<p>' + mdInline(t.after) + '</p>';
  };

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li].replace(/\s+$/, '');
    if (!line.trim()) { flushPara(); flushList(); continue; }

    if (line.indexOf('!!!') >= 0) {
      const parts = splitCalloutParts(line);
      if (parts) {
        flushPara(); flushList();
        for (const p of parts) {
          if (p.type === 'callout') html += calloutHtml(p.kind, p.title, p.body);
          else if (p.text.trim()) html += mdBlock(p.text);
        }
        continue;
      }
    }

    // 水平线
    if (/^\s*---+\s*$/.test(line)) { flushPara(); flushList(); html += '<hr>'; continue; }

    // 表格块：连续以 | 开头的行合并后再解析（支持标准多行表格）
    if (line.trim().startsWith('|')) {
      const buf = [line];
      let j = li + 1;
      while (j < lines.length && lines[j].trim().startsWith('|')) { buf.push(lines[j]); j++; }
      const t = parseTableText(buf.join(' '));
      if (t) { emitTable(t); li = j - 1; continue; }
      // 不是表格：继续按普通段落渲染
    }

    // 段落 + 表格混在同一行
    if (line.indexOf('|') >= 0 && /---/.test(line) && !line.trim().startsWith('|')) {
      const t = parseTableText(line);
      if (t) { emitTable(t); continue; }
    }

    const h = line.match(/^(#{3,4})\s+(.+)$/);
    if (h) {
      flushPara(); flushList();
      const tag = h[1].length === 3 ? 'h3' : 'h4';
      html += '<' + tag + '>' + mdInline(h[2]) + '</' + tag + '>';
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      flushPara();
      const item = line.replace(/^\s*[-*]\s+/, '');
      if (!list || list.tag !== 'ul') { flushList(); list = { tag: 'ul', items: [] }; }
      list.items.push(item);
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      flushPara();
      const item = line.replace(/^\s*\d+[.)]\s+/, '');
      if (!list || list.tag !== 'ol') { flushList(); list = { tag: 'ol', items: [] }; }
      list.items.push(item);
      continue;
    }

    flushList();
    // 行尾水平线（如「地址：… ---」）不当作正文
    const cleanLine = line.replace(/\s*---+\s*$/, '').trim();
    if (cleanLine) para.push(cleanLine);
  }
  flushPara(); flushList();
  return html;
}

function plainText(s) {
  return String(s || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/!!!\s*(note|tip|warning|quote|info|danger|caution|important|example)\s*(?:"[^"]*")?/g, ' ')
    .replace(/\s*:?-{3,}:?\s*/g, ' ')
    .replace(/[#>*`|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function excerpt(s, n) {
  const t = plainText(s);
  return t.length > (n || 100) ? t.slice(0, n || 100) + '…' : t;
}
function highlight(text, terms) {
  let s = esc(text);
  if (!terms || !terms.length) return s;
  const clean = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).filter(Boolean);
  if (!clean.length) return s;
  try {
    const re = new RegExp('(' + clean.join('|') + ')', 'gi');
    return s.replace(re, (m) => '<em>' + m + '</em>');
  } catch { return s; }
}

/* ---------- 搜索 ---------- */
function searchChunks(q, limit, lang) {
  const terms = String(q || '').toLowerCase().split(/\s+/).map((x) => x.trim()).filter(Boolean);
  if (!terms.length) return [];
  const out = [];
  for (const c of CHUNKS) {
    if (lang) {
      const p = PAGE_BY_ID.get(c.pg);
      if (isEnPage(p) !== (lang === 'en')) continue;
    }
    const title = (c.t || '').toLowerCase();
    const body = (c.s || '').toLowerCase();
    const page = (c.p || '').toLowerCase();
    const cat = (c.c || '').toLowerCase();
    let score = 0;
    let ok = true;
    for (const t of terms) {
      const inTitle = title.indexOf(t) >= 0;
      const inBody = body.indexOf(t) >= 0;
      const inPage = page.indexOf(t) >= 0;
      const inCat = cat.indexOf(t) >= 0;
      if (!inTitle && !inBody && !inPage && !inCat) { ok = false; break; }
      score += (inTitle ? 10 : 0) + (inBody ? 2 : 0) + (inPage ? 3 : 0) + (inCat ? 1 : 0);
    }
    if (ok) out.push({ c, score });
  }
  out.sort((a, b) => b.score - a.score || a.c.i - b.c.i);
  return out.slice(0, limit || 80);
}

function searchPages(q, limit, lang) {
  const terms = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const out = [];
  for (const p of PAGES) {
    if (lang && isEnPage(p) !== (lang === 'en')) continue;
    const hay = (p.t + ' ' + p.c + ' ' + (p.kw || '')).toLowerCase();
    let score = 0;
    let ok = true;
    for (const t of terms) {
      if (hay.indexOf(t) < 0) { ok = false; break; }
      score += 8;
    }
    if (ok) out.push({ p, score });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit || 20);
}

function pageOfChunk(c) { return PAGE_BY_ID.get(c.pg) || null; }
function chunksOfPage(p) { return CHUNKS_BY_PAGE.get(p.i) || []; }

/* ---------- 通用渲染 ---------- */
function emptyBox(icon, text) {
  return '<div class="empty"><span class="big">' + (icon || '📭') + '</span>' + esc(text) + '</div>';
}
function tagHtml(text, cls) {
  return '<span class="tag ' + (cls || '') + '">' + esc(text) + '</span>';
}
function pageLinkAttrs(pageId) {
  return 'data-nav="#/page/' + escAttr(pageId) + '"';
}
