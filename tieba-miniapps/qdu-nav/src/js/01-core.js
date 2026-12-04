/* ============================================================
   01 · 青大导航核心：数据、课程索引、日期、工具、图标
   ============================================================ */

'use strict';

const DATA = (() => {
  try {
    const raw = (typeof LZString !== 'undefined' && window.__QDU_DATA__)
      ? LZString.decompressFromBase64(window.__QDU_DATA__)
      : '';
    return raw ? JSON.parse(raw) : { rows: [], notices: [], apps: [] };
  } catch (e) {
    console.error('导航数据解压失败', e);
    return { rows: [], notices: [], apps: [] };
  }
})();

const ROWS = (DATA.rows || []).map((r, i) => ({
  i,
  c: r[0] || '',
  t: r[1] || '',
  cls: r[2] || '',
  d: Number(r[3]) || 0,
  s: Number(r[4]) || 0,
  e: Number(r[5]) || 0,
  w: r[6] || '',
  r: r[7] || '',
  col: r[8] || '',
  campus: r[9] || '',
  credit: String(r[10] || ''),
  kind: r[11] || '',
  cat: r[12] || ''
}));

const APPS = DATA.apps || [];
const NOTICES = DATA.notices || [];
const FAQ = DATA.faq || [];
const CALENDAR = DATA.calendar || [];
const QUIZ = DATA.quiz || [];
const PERIODS = DATA.periods || { spring: [], autumn: [] };
const PERIOD_ROWS = Number(DATA.periodRows) || 10;

/* ---------- 课程索引 ---------- */
function pushMap(map, key, val) {
  if (!key) return;
  if (!map.has(key)) map.set(key, []);
  map.get(key).push(val);
}
const CLASS_MAP = new Map();
const TEACHER_MAP = new Map();
const ROOM_MAP = new Map();
const COURSE_MAP = new Map();
for (const c of ROWS) {
  for (const cls of String(c.cls).split(/[,，、]/).map((x) => x.trim()).filter(Boolean)) {
    pushMap(CLASS_MAP, cls, c);
  }
  pushMap(TEACHER_MAP, c.t, c);
  pushMap(ROOM_MAP, c.r, c);
  pushMap(COURSE_MAP, c.c, c);
}
const CLASSES = Array.from(CLASS_MAP.keys()).sort((a, b) => a.localeCompare(b, 'zh'));
const TEACHERS = Array.from(TEACHER_MAP.keys()).filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh'));
const ROOMS = Array.from(ROOM_MAP.keys()).filter((x) => x && !/线上|不排教室|待定/.test(x)).sort((a, b) => a.localeCompare(b, 'zh'));
const COURSE_NAMES = Array.from(COURSE_MAP.keys()).filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh'));

/* ---------- DOM / 基础工具 ---------- */
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const screenEl = () => $('#screen');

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
function uid() { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function plainText(s) {
  return String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}
function excerpt(s, n) {
  const t = plainText(s);
  return t.length > (n || 100) ? t.slice(0, n || 100) + '…' : t;
}

/* ---------- 存储 ---------- */
const Store = {
  get(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch { return fallback; }
  },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch { return false; } },
  del(key) { try { localStorage.removeItem(key); } catch { /* noop */ } },
  str(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } },
  setStr(key, val) { try { localStorage.setItem(key, val); } catch { /* noop */ } }
};

const VID = (() => {
  const key = 'qdu_nav_vid';
  let v = Store.str(key, '');
  if (!v) {
    v = (crypto && crypto.randomUUID) ? crypto.randomUUID() : ('n-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
    Store.setStr(key, v);
  }
  return v;
})();

/* ---------- Toast / 弹层 ---------- */
let toastTimer = null;
function toast(msg, ms) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2200);
}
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
  return '<div class="modal-head"><div class="modal-title">' + esc(title) + '</div>' +
    '<button class="modal-close" onclick="closeModal()" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body">' + body + '</div>' +
    (actionsHtml ? '<div class="modal-actions">' + actionsHtml + '</div>' : '');
}
function confirmBox(title, text, okText) {
  return new Promise((resolve) => {
    window.__modalResolve = resolve;
    openModal(modalShell(title, '<p style="font-size:13px;color:var(--ink-2);line-height:1.8">' + esc(text) + '</p>',
      '<button class="btn" onclick="window.__modalResolve(false);closeModal()">取消</button>' +
      '<button class="btn btn-primary" onclick="window.__modalResolve(true);closeModal()">' + esc(okText || '确定') + '</button>'));
  });
}
function promptBox(title, label, value, placeholder, multiline) {
  return new Promise((resolve) => {
    window.__promptResolve = resolve;
    const input = multiline
      ? '<textarea class="textarea" id="prompt-input" placeholder="' + escAttr(placeholder || '') + '">' + esc(value || '') + '</textarea>'
      : '<input class="input" id="prompt-input" value="' + escAttr(value || '') + '" placeholder="' + escAttr(placeholder || '') + '">';
    openModal(modalShell(title, (label ? '<div class="field-label">' + esc(label) + '</div>' : '') + input,
      '<button class="btn" onclick="window.__promptResolve(null);closeModal()">取消</button>' +
      '<button class="btn btn-primary" onclick="(function(){var v=document.getElementById(\'prompt-input\').value;window.__promptResolve(v);closeModal()})()">保存</button>'), {
      onMount(card) {
        const el = card.querySelector('#prompt-input');
        if (el) setTimeout(() => { try { el.focus(); } catch { /* noop */ } }, 120);
      }
    });
  });
}
async function copyText(text) {
  const t = String(text || '');
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(t); toast('已复制'); return true; }
  } catch { /* fallback */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    toast('已复制'); return true;
  } catch { toast('复制失败，请长按选择'); return false; }
}
function openExternal(url) {
  if (!url) return;
  try { if (window.tieba && window.tieba.openWebview) { window.tieba.openWebview({ url }); return; } } catch { /* noop */ }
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
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.3-2.3Z"/>'
};
function ico(name, size, cls) {
  const path = ICONS[name] || ICONS.book;
  const s = size || 20;
  return '<svg class="' + (cls || '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
}

/* ---------- 日期 / 教学周 ---------- */
const SEM_START = new Date((DATA.semesterStart || '2026-09-07') + 'T00:00:00');
function dayIndex(d) { return ((d || new Date()).getDay() + 6) % 7 + 1; }
function teachingWeek(d) {
  const date = d || new Date();
  const diff = Math.floor((new Date(date.getFullYear(), date.getMonth(), date.getDate()) - SEM_START) / 86400000);
  return Math.floor(diff / 7) + 1;
}
function weekDate(week, day) {
  const d = new Date(SEM_START.getTime() + ((week - 1) * 7 + (day - 1)) * 86400000);
  return d;
}
function dateLabel(d) { return (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
function weekdayName(day) { return ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'][day] || ''; }
function daysUntil(dateStr) {
  const target = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  const t = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const n = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.ceil((t - n) / 86400000);
}
function season() {
  const m = new Date().getMonth() + 1;
  return (m >= 5 && m <= 9) ? 'spring' : 'autumn';
}
function periodTimes() { return PERIODS[season()] || PERIODS.autumn || []; }
function periodRange(s, e) {
  const arr = periodTimes();
  const a = arr[s - 1], b = arr[e - 1];
  return a && b ? a[0] + ' - ' + b[1] : '';
}
function nowMinutes() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
function minutesOf(hhmm) { if (!hhmm) return 0; const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; }
function isSpringSeason() { return season() === 'spring'; }
function currentPeriod() {
  const now = nowMinutes();
  const times = periodTimes();
  for (let i = 0; i < times.length; i++) {
    if (now >= minutesOf(times[i][0]) && now <= minutesOf(times[i][1])) return i + 1;
  }
  for (let i = 0; i < times.length; i++) {
    if (now < minutesOf(times[i][0])) return i + 1;
  }
  return 1;
}
function weekLabel(w) {
  const s = String(w || '');
  if (/^\d+\s*-\s*\d+$/.test(s)) return s.replace(/\s+/g, '') + ' 周';
  const arr = Array.from(weekSet(s)).sort((a, b) => a - b);
  if (!arr.length) return s || '周次待定';
  if (arr.length > 2 && arr.every((n) => n % 2 === 1)) return '单周';
  if (arr.length > 2 && arr.every((n) => n % 2 === 0)) return '双周';
  return arr.join(',') + ' 周';
}

/* ---------- 周次解析 ---------- */
function weekSet(w) {
  const set = new Set();
  String(w || '').split(/[,，]/).forEach((part) => {
    const s = part.trim();
    let m = s.match(/^(\d+)\s*-\s*(\d+)\s*([单双])?$/);
    if (m) {
      const a = Number(m[1]), b = Number(m[2]), parity = m[3];
      for (let i = a; i <= b; i++) {
        if (!parity || (parity === '单' ? i % 2 === 1 : i % 2 === 0)) set.add(i);
      }
      return;
    }
    m = s.match(/^(\d+)\s*([单双])$/);
    if (m) {
      const i = Number(m[1]);
      if (!m[2] || (m[2] === '单' ? i % 2 === 1 : i % 2 === 0)) set.add(i);
      return;
    }
    if (/^\d+$/.test(s)) set.add(Number(s));
  });
  return set;
}
function courseActive(c, week) {
  return weekSet(c.w).has(week);
}

/* ---------- 今日 / 我的课表 ---------- */
function todayCourses(week) {
  const w = week || teachingWeek();
  const d = dayIndex();
  return ROWS.filter((c) => c.d === d && courseActive(c, w)).sort((a, b) => a.s - b.s || a.c.localeCompare(b.c, 'zh'));
}
function myCourseRows() {
  const idxs = (State.data.myCourses || []);
  return idxs.map((i) => ROWS[i]).filter(Boolean);
}
function nextCourseToday() {
  const now = nowMinutes();
  const week = teachingWeek();
  const day = dayIndex();
  // 只从「我的课表」取下一节；未导入班级时不能拿全校课表冒充
  const list = myCourseRows().filter((c) => c.d === day && courseActive(c, week)).filter((c) => {
    const t = periodTimes()[c.e - 1];
    return t && minutesOf(t[1]) >= now;
  });
  if (!list.length) return null;
  list.sort((a, b) => minutesOf((periodTimes()[a.s - 1] || [])[0]) - minutesOf((periodTimes()[b.s - 1] || [])[0]));
  return list[0];
}
function minutesToNextCourse() {
  const c = nextCourseToday();
  if (!c) return null;
  const t = periodTimes()[c.s - 1];
  if (!t) return null;
  const diff = minutesOf(t[0]) - nowMinutes();
  return diff >= 0 ? diff : 0;
}
function courseColor(c) {
  const palette = ['#1b66c9', '#0f766e', '#b45309', '#7c3aed', '#be123c', '#0369a1', '#4d7c0f', '#a16207'];
  let h = 0;
  for (const ch of String(c.c || '')) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return palette[h % palette.length];
}

/* ---------- 空教室 / 教室占用 ---------- */
function roomBuilding(room) {
  return String(room || '').replace(/\d.*$/, '').replace(/[（(].*$/, '').trim();
}
function occupiedRooms(day, period, week) {
  const set = new Set();
  for (const c of ROWS) {
    if (c.d !== day) continue;
    if (!(c.s <= period && c.e >= period)) continue;
    if (!courseActive(c, week)) continue;
    if (c.r) set.add(c.r);
  }
  return set;
}
function emptyRooms(day, period, campus, building) {
  const week = teachingWeek();
  const occupied = occupiedRooms(day, period, week);
  return ROOMS.filter((r) => {
    if (occupied.has(r)) return false;
    if (campus && campus !== 'all') {
      const list = ROOM_MAP.get(r) || [];
      if (!list.some((c) => c.campus === campus)) return false;
    }
    if (building && building !== 'all' && roomBuilding(r) !== building) return false;
    return true;
  });
}
function roomSchedule(room, week) {
  const w = week || teachingWeek();
  return (ROOM_MAP.get(room) || []).filter((c) => courseActive(c, w))
    .sort((a, b) => a.d - b.d || a.s - b.s);
}
function roomBuildings(campus) {
  const set = new Set();
  for (const r of ROOMS) {
    if (campus && campus !== 'all') {
      const list = ROOM_MAP.get(r) || [];
      if (!list.some((c) => c.campus === campus)) continue;
    }
    set.add(roomBuilding(r));
  }
  return Array.from(set).filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh'));
}

/* ---------- 搜索 ---------- */
function matchText(hay, terms) {
  const t = String(hay || '').toLowerCase();
  return terms.every((x) => t.indexOf(x) >= 0);
}
function searchCourses(q, limit) {
  const terms = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const out = [];
  for (const c of ROWS) {
    const hay = c.c + ' ' + c.t + ' ' + c.cls + ' ' + c.r + ' ' + c.col + ' ' + c.campus;
    if (matchText(hay, terms)) out.push(c);
    if (out.length >= (limit || 120)) break;
  }
  return out;
}
function searchNotices(q, limit) {
  const terms = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return NOTICES.slice(0, limit || 20);
  return NOTICES.filter((n) => matchText(n.t, terms)).slice(0, limit || 20);
}
function searchApps(q) {
  const terms = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return APPS;
  return APPS.filter((a) => matchText(a.title + ' ' + a.desc + ' ' + a.group, terms));
}
function matchFaq(q) {
  const t = String(q || '').toLowerCase().replace(/\s+/g, '');
  if (!t) return null;
  let best = null, bestScore = 0;
  for (const f of FAQ) {
    let score = 0;
    for (const p of (f.patterns || [])) {
      const k = String(p).toLowerCase().replace(/\s+/g, '');
      if (!k) continue;
      if (t === k) score = Math.max(score, 100);
      else if (t.indexOf(k) >= 0) score = Math.max(score, 60 + k.length * 2);
      else if (k.indexOf(t) >= 0 && t.length >= 2) score = Math.max(score, 40 + t.length * 2);
    }
    if (score > bestScore) { bestScore = score; best = f; }
  }
  return bestScore >= 40 ? best : null;
}

/* ---------- 通用渲染 ---------- */
function emptyBox(icon, text) {
  return '<div class="empty"><span class="big">' + (icon || '📭') + '</span>' + esc(text) + '</div>';
}
function tagHtml(text, cls) { return '<span class="tag ' + (cls || '') + '">' + esc(text) + '</span>'; }
function appById(id) { return APPS.find((a) => a.id === id) || null; }
const WALL_VOTES_KEY = 'qdu_nav_wall_votes_v1';
function votedMap() { return Store.get(WALL_VOTES_KEY, {}); }
function hasVoted(id) { return !!votedMap()[String(id)]; }
function markVoted(id) {
  const m = votedMap();
  m[String(id)] = 1;
  Store.set(WALL_VOTES_KEY, m);
}
