/**
 * 青大百科 / 青大导航 · 贴吧小应用单文件构建脚本
 * ---------------------------------------------------------------------------
 * 用法：
 *   node shared/build.mjs            # 构建两个应用
 *   node shared/build.mjs wiki       # 只构建百科
 *   node shared/build.mjs nav        # 只构建导航
 *
 * 产物：
 *   qdu-wiki/dist/QDU-Wiki-Tieba.html
 *   qdu-nav/dist/QDU-Nav-Tieba.html
 *
 * 设计：
 *   - 源码分目录维护（HTML/CSS/JS），运行时数据压缩后内嵌；
 *   - 单文件、UTF-8、无相对资源依赖，可直接粘贴/上传到贴吧开放平台；
 *   - 贴吧 SDK 由平台自动注入，代码只使用 window.tieba。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const LZ = require('./vendor/lz-string.cjs');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

/** 数据源仓库定位：独立仓库与主仓库同级，或位于主仓库内，两种布局都支持 */
function findSource(envKey, names, relChecks) {
  const candidates = [process.env[envKey]].filter(Boolean);
  for (const rel of ['..', '../..', '../../..']) {
    candidates.push(path.resolve(ROOT, rel));
    for (const name of names) candidates.push(path.resolve(ROOT, rel, name));
  }
  for (const c of candidates) {
    if (relChecks.every((r) => exists(path.join(c, r)))) return c;
  }
  throw new Error(
    '找不到数据源仓库（' + relChecks.join('、') + '）。\n' +
    '可设置环境变量 ' + envKey + ' 指向 ' + names.join(' / ') + ' 仓库根目录。'
  );
}
const WIKI_ROOT = findSource('QDU_WIKI_ROOT', ['QDU-Wiki-agent', 'QDU-Wiki'], ['docs/assets/kb.json', 'site']);
const NAV_ROOT = findSource('QDU_NAV_ROOT', ['QDU-Nav', 'QDU-Nav-agent'], ['public/data/terms/t0.json', 'src/data/apps.js']);

const SITE = 'https://iceoftea.github.io/QDU-Wiki/';
const NAV_SITE = 'https://iceoftea.github.io/QDU-Nav/';

function read(p) { return fs.readFileSync(p, 'utf8'); }
function readJson(p) { return JSON.parse(read(p)); }
function exists(p) { return fs.existsSync(p); }
function listFiles(dir, exts) {
  if (!exists(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => exts.some((e) => f.endsWith(e)))
    .sort()
    .map((f) => path.join(dir, f));
}

function inject(template, map) {
  let out = template;
  for (const [key, value] of Object.entries(map)) {
    out = out.split(key).join(value);
  }
  return out;
}

function safeJs(js) {
  // 避免内联脚本被字符串中的 </script 提前截断
  return js.replace(/<\/script/gi, '<\\/script');
}

function encodeData(data) {
  const json = JSON.stringify(data);
  const b64 = LZ.compressToBase64(json);
  return { json, b64 };
}

function validateHtml(html, name) {
  const bytes = Buffer.byteLength(html, 'utf8');
  if (!html.startsWith('<!doctype html>')) throw new Error(name + ' 缺少 doctype');
  if (/src=["']\.\//.test(html)) throw new Error(name + ' 存在相对 src 资源');
  if (/href=["']\.\//.test(html)) throw new Error(name + ' 存在相对 href 资源');
  if (!html.includes('window.tieba') && !html.includes('window.__QDU_DATA__')) {
    throw new Error(name + ' 未找到 SDK/数据入口');
  }
  return bytes;
}

/* ============================================================
   数据准备：QDU-Wiki
   ============================================================ */

/** HTML 实体解码（构建期一次性处理，避免运行时依赖 DOM） */
function decodeEntities(s) {
  return String(s || '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}
function stripTags(s) {
  return decodeEntities(String(s || '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
}
function absWikiUrl(href) {
  const h = decodeEntities(href || '').trim();
  if (!h || h.startsWith('#')) return '';
  if (/^https?:\/\//i.test(h)) return h;
  return SITE + h.replace(/^\//, '');
}
function absAssetUrl(src, base) {
  const h = decodeEntities(src || '').trim();
  if (!h) return '';
  if (/^https?:\/\//i.test(h)) return h;
  try {
    return new URL(h, SITE + String(base || '')).href;
  } catch { return ''; }
}
function normTitle(s) {
  return stripTags(s).replace(/[\s·:：,，.。!！?？()（）\[\]【】"“”'‘’&]/g, '').toLowerCase();
}

/**
 * 把 MkDocs 渲染后的 article HTML 转成小应用可渲染的 Markdown 子集。
 * kb.json 的 s 只是 120 字搜索摘要，详情页需要从 site/ 回填完整正文。
 * base 为当前页面在 site/ 下的目录（如 live/dorm/），用于解析图片相对路径。
 */
function htmlToMd(html, base) {
  let s = String(html || '');
  s = s.replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<button[\s\S]*?<\/button>/gi, '')
    .replace(/<a[^>]*class="[^"]*md-content__button[^"]*"[\s\S]*?<\/a>/gi, '');
  // admonition → !!! 标记
  s = s.replace(/<div class="admonition ([a-z]+)[^"]*">([\s\S]*?)<\/div>/gi, (_, kind, inner) => {
    const tm = inner.match(/<p class="admonition-title">([\s\S]*?)<\/p>/i);
    const title = tm ? stripTags(tm[1]).replace(/"/g, '') : '';
    const body = inner.replace(/<p class="admonition-title">[\s\S]*?<\/p>/i, '');
    const md = htmlToMd(body, base).replace(/\s+/g, ' ').trim();
    return '\n\n!!! ' + kind + (title ? ' "' + title + '"' : '') + ' ' + md + '\n\n';
  });
  // 表格 → Markdown 表格
  s = s.replace(/<table[\s\S]*?<\/table>/gi, (table) => {
    const rows = [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) =>
      [...m[1].matchAll(/<(th|td)[^>]*>([\s\S]*?)<\/\1>/gi)].map((c) => stripTags(c[2]).replace(/\|/g, '/'))
    ).filter((r) => r.length);
    if (!rows.length) return '';
    const cols = Math.max(...rows.map((r) => r.length));
    const pad = (r) => r.concat(Array(Math.max(0, cols - r.length)).fill(''));
    const head = pad(rows[0]);
    let out = '\n\n| ' + head.join(' | ') + ' |\n| ' + head.map(() => '---').join(' | ') + ' |\n';
    for (const r of rows.slice(1)) out += '| ' + pad(r).join(' | ') + ' |\n';
    return out + '\n';
  });
  // 标题 / 列表 / 段落：h1 是页面标题（详情页已单独展示），直接去掉；h2/h3 映射到 ###/####
  s = s.replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, t) => {
    const lv = Number(n);
    if (lv === 1) return '\n\n';
    return '\n\n' + '#'.repeat(lv === 2 ? 3 : 4) + ' ' + stripTags(t) + '\n\n';
  });
  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, t) => '\n- ' + stripTags(t));
  s = s.replace(/<\/?(ul|ol)[^>]*>/gi, '\n');
  s = s.replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<p[^>]*>/gi, '');
  // 行内格式
  s = s.replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => '**' + stripTags(t) + '**')
    .replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => '*' + stripTags(t) + '*')
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_, t) => '`' + stripTags(t) + '`')
    .replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, t) => {
      const url = absWikiUrl(href);
      const text = stripTags(t);
      return url ? '[' + text + '](' + url + ')' : text;
    })
    .replace(/<img[^>]*>/gi, (tag) => {
      const src = (tag.match(/\ssrc=["']([^"']*)["']/i) || [])[1] || '';
      const alt = stripTags((tag.match(/\salt=["']([^"']*)["']/i) || [])[1] || '图片');
      const probe = decodeEntities(src) + ' ' + alt;
      // 二维码类图片涉及导流与隐私，不在小应用内展示
      if (/二维码|QQ群|qq群/i.test(probe)) return '\n\n（图片：' + alt + '，请到主站查看）\n\n';
      const url = absAssetUrl(src, base);
      return url ? '\n\n![' + alt.replace(/[[\]]/g, '') + '](' + url + ')\n\n' : '\n\n（图片：' + alt + '）\n\n';
    })
    .replace(/<[^>]+>/g, '');
  s = decodeEntities(s);
  return s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** 按 h2/h3/h4 拆分 article；第一段是标题前的 intro；保留 heading id 用于精确匹配 */
function wikiSections(article) {
  const parts = [];
  const re = /<h([234])([^>]*)>([\s\S]*?)<\/h\1>/gi;
  let last = 0, title = '', id = '', m;
  while ((m = re.exec(article))) {
    parts.push({ title, id, html: article.slice(last, m.index) });
    title = stripTags(m[3]);
    id = (m[2].match(/\sid=["']([^"']+)["']/i) || [])[1] || '';
    last = re.lastIndex;
  }
  parts.push({ title, id, html: article.slice(last) });
  return parts;
}

/** 用 site/ 完整正文替换 kb.json 的 120 字摘要；匹配不到时保留摘要 */
function enrichWikiChunks(chunks) {
  const cache = new Map();
  const missed = [];
  let filled = 0;
  let stillShort = 0;
  for (const c of chunks) {
    const u = String(c.u || '').split('#')[0];
    if (!u) continue;
    let secs = cache.get(u);
    if (!secs) {
      const file = path.join(WIKI_ROOT, 'site', u, 'index.html');
      if (!exists(file)) { cache.set(u, []); continue; }
      const html = read(file);
      const am = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
      secs = am ? wikiSections(am[1]) : [];
      cache.set(u, secs);
    }
    if (!secs.length) continue;
    const key = normTitle(c.t);
    const frag = decodeURIComponent(String(c.u || '').split('#')[1] || '');
    let part = frag ? secs.find((p) => p.id && p.id === frag) : null;
    if (!part) part = secs.find((p) => p.title && normTitle(p.title) === key);
    if (!part && normTitle(c.t) === normTitle(c.p)) part = secs.find((p) => !p.title);
    if (!part) {
      part = secs.find((p) => p.title && (normTitle(p.title).includes(key) || key.includes(normTitle(p.title))));
    }
    if (!part) { missed.push((c.p || '') + ' / ' + c.t); continue; }
    const md = htmlToMd(part.html, u);
    if (md && md.length > String(c.s || '').length) { c.s = md; filled++; }
    else {
      missed.push((c.p || '') + ' / ' + c.t);
      if (String(c.s || '').length >= 115) stillShort++;
    }
  }
  console.log('  Wiki 正文回填：' + filled + ' / ' + chunks.length + ' 块；仍为 120 字摘要：' + stillShort);
  if (missed.length) console.log('  未回填示例：' + missed.slice(0, 12).join('；') + (missed.length > 12 ? ' …' : ''));
  return chunks;
}

function prepareWikiData() {
  const kb = readJson(path.join(WIKI_ROOT, 'docs/assets/kb.json'));
  const raw = Array.isArray(kb.chunks) ? kb.chunks : [];
  if (!raw.length) throw new Error('kb.json 没有 chunks');

  const pageMap = new Map();
  for (const c of raw) {
    const key = c.p || c.t || '未命名';
    if (!pageMap.has(key)) {
      pageMap.set(key, {
        t: key,
        c: c.c || '未分类',
        u: String(c.u || '').split('#')[0],
        n: 0,
        first: c.id,
        sections: []
      });
    }
    const p = pageMap.get(key);
    p.n++;
    p.sections.push({ i: c.id, t: c.t || '', c: c.c || '' });
    if (/^English/.test(c.c || '') && !/^English/.test(p.c)) p.c = c.c;
  }

  const pages = Array.from(pageMap.values()).map((p) => ({
    t: p.t,
    c: p.c,
    u: p.u,
    n: p.n,
    first: p.first,
    kw: p.sections.map((s) => s.t).join(' ')
  }));

  const isEn = (c) => /^English/.test(c || '');
  pages.sort((a, b) => {
    const ea = isEn(a.c) ? 1 : 0;
    const eb = isEn(b.c) ? 1 : 0;
    if (ea !== eb) return ea - eb;
    if (a.c !== b.c) return String(a.c).localeCompare(String(b.c), 'zh');
    return a.first - b.first;
  });
  pages.forEach((p, i) => { p.i = i; });
  const pageIndex = new Map(pages.map((p) => [p.t, p.i]));

  const chunks = raw.map((c) => ({
    i: c.id,
    t: c.t || '',
    c: c.c || '',
    p: c.p || '',
    u: c.u || '',
    s: c.s || '',
    pg: pageIndex.has(c.p) ? pageIndex.get(c.p) : 0
  }));

  enrichWikiChunks(chunks);

  const catMap = new Map();
  for (const c of chunks) catMap.set(c.c, (catMap.get(c.c) || 0) + 1);
  const cats = Array.from(catMap.entries())
    .map(([n, c]) => ({ n, c }))
    .sort((a, b) => {
      const ea = isEn(a.n) ? 1 : 0;
      const eb = isEn(b.n) ? 1 : 0;
      if (ea !== eb) return ea - eb;
      return b.c - a.c;
    });

  return {
    v: 1,
    gen: new Date().toISOString().slice(0, 10),
    site: SITE,
    stats: { chunks: chunks.length, pages: pages.length, cats: cats.length },
    cats,
    pages,
    chunks
  };
}

/* ============================================================
   数据准备：QDU-Nav
   ============================================================ */
async function prepareNavData() {
  const dataDir = path.join(NAV_ROOT, 'public/data');
  const t0 = readJson(path.join(dataDir, 'terms/t0.json'));
  const snap = readJson(path.join(dataDir, 'snapshot.json'));
  const calendar = readJson(path.join(dataDir, 'course_stats.json'));
  const meta = readJson(path.join(dataDir, 'timetable_meta.json'));
  const announcements = readJson(path.join(dataDir, 'announcements.json'));

  const rows = (t0.rows || []).map((r) => [
    r.c || '', r.t || '', r.cls || '', Number(r.d) || 0, Number(r.s) || 0, Number(r.e) || 0,
    r.w || '', r.r || '', r.col || '', r.campus || '', String(r.credit || ''),
    r.kind || '', r.cat || ''
  ]);

  const notices = ((snap.notices && snap.notices.items) || []).slice(0, 60).map((x) => ({
    d: x.date || '', t: x.title || '', u: x.url || ''
  }));

  const calendarImgs = [
    { id: 'y2026', label: '2026~2027 学年', file: '2026-2027.jpg', sourceUrl: 'https://jwc.qdu.edu.cn/info/1005/6515.htm' },
    { id: 'y2025', label: '2025~2026 学年', file: '2025-2026.jpg', sourceUrl: 'https://jwc.qdu.edu.cn/info/1005/5861.htm' },
    { id: 'y2024', label: '2024~2025 学年', file: '2024-2025.jpg', sourceUrl: 'https://jwc.qdu.edu.cn/info/1005/5404.htm' },
    { id: 'y2023', label: '2023~2024 学年', file: '2023-2024.jpg', sourceUrl: 'https://jwc.qdu.edu.cn/info/1005/4840.htm' },
    { id: 'y2022', label: '2022~2023 学年', file: '2022-2023.jpg', sourceUrl: 'https://jwc.qdu.edu.cn/info/1005/3314.htm' },
    { id: 'y2021', label: '2021~2022 学年', file: '2021-2022.jpg', sourceUrl: 'https://jwc.qdu.edu.cn/info/1005/3313.htm' },
    { id: 'y2020', label: '2020~2021 学年', file: '2020-2021.jpg', sourceUrl: 'https://jwc.qdu.edu.cn/info/1005/3312.htm' },
    { id: 'y2019', label: '2019~2020 学年', file: '2019-2020-1.jpg', sourceUrl: 'https://jwc.qdu.edu.cn/info/1005/3311.htm' }
  ].map((x) => ({ id: x.id, label: x.label, image: NAV_SITE + 'data/calendar/' + x.file, sourceUrl: x.sourceUrl }));

  // 数据文件是 ESM 纯数据，直接交给 Node 加载（foods.js 内部还有一层相对导入）
  const load = async (name) => import(pathToFileURL(path.join(NAV_ROOT, 'src/data', name + '.js')).href);

  const quizData = ((await load('quiz')).quiz) || [];
  const physicalData = await load('physical');
  const officialData = await load('official');
  const canteenData = await load('canteens');
  const foodsData = await load('foods');
  const campusData = await load('campus');
  const lifeData = await load('campusLife');
  const ttData = await load('timetable');
  const appsData = await load('apps');

  const featuredIds = [
    'assistant', 'timetable', 'classroomNav', 'campusWall', 'campusNews', 'calendar',
    'budget', 'gpa', 'whatToEat', 'canteen', 'officialSites', 'physicalTest', 'quiz', 'buildingGallery'
  ];
  const apps = (appsData.apps || []).filter((x) => featuredIds.includes(x.id)).map((x) => ({
    id: x.id, title: x.title, desc: x.desc, icon: x.icon, color: x.color, group: x.group
  }));

  const faq = ((await import(pathToFileURL(path.join(NAV_ROOT, 'src/agent/faq.js')).href)).FAQ) || [];

  return {
    v: 1,
    gen: new Date().toISOString().slice(0, 10),
    site: NAV_SITE,
    semester: t0.semester || meta.currentSemester || '',
    semesterStart: (ttData.SEMESTER_STARTS || {})[t0.semester] || '2026-09-07',
    stats: {
      courses: rows.length,
      rooms: (meta.courseTable && meta.courseTable.rooms) || 0,
      notices: notices.length,
      semesters: (meta.courseTables || []).length
    },
    rows,
    notices,
    calendar: calendarImgs,
    quiz: quizData.slice(0, 102).map((q) => ({ q: q.q, o: q.options, a: q.answer, e: q.explain })),
    physical: physicalData,
    official: officialData,
    canteens: canteenData,
    foods: foodsData,
    campus: campusData,
    life: lifeData,
    periods: ttData.PERIOD_TIMES,
    periodRows: ttData.PERIOD_ROWS || 10,
    academicEvents: ttData.ACADEMIC_EVENTS || [],
    apps,
    appGroups: appsData.appGroups || [],
    groupColors: appsData.groupColors || {},
    campusStats: appsData.campusStats || {},
    faq,
    courseStats: calendar,
    courseTables: meta.courseTables || []
  };
}

/* ============================================================
   构建器
   ============================================================ */
async function buildApp(cfg) {
  const tpl = read(path.join(cfg.dir, 'src/index.html'));
  const cssFiles = listFiles(path.join(cfg.dir, 'src/css'), ['.css']);
  const jsFiles = listFiles(path.join(cfg.dir, 'src/js'), ['.js']);
  if (!cssFiles.length || !jsFiles.length) throw new Error(cfg.name + ' 缺少源码文件');

  const css = cssFiles.map((f) => '/* ' + path.basename(f) + ' */\n' + read(f)).join('\n\n');
  const appJs = jsFiles.map((f) => '/* ' + path.basename(f) + ' */\n' + read(f)).join('\n\n');

  // 语法检查（避免把坏代码打进单文件）
  new vm.Script(appJs, { filename: cfg.name + '-app.js' });

  const data = await cfg.prepare();
  const { json, b64 } = encodeData(data);
  const lz = read(path.join(HERE, 'vendor/lz-string.min.js'));

  let html = tpl;
  html = inject(html, {
    '/*__CSS__*/': css,
    '/*__LZ__*/': safeJs(lz),
    '/*__APP__*/': safeJs(appJs),
    '__DATA_B64__': b64
  });

  const outDir = path.join(cfg.dir, 'dist');
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, cfg.outFile);
  fs.writeFileSync(out, html, 'utf8');
  const bytes = validateHtml(html, cfg.name);

  console.log(
    '✔ ' + cfg.name.padEnd(10) +
    ' HTML ' + (bytes / 1024).toFixed(1).padStart(7) + ' KB' +
    ' · 数据 ' + (json.length / 1024).toFixed(1).padStart(6) + ' KB → ' + (b64.length / 1024).toFixed(1).padStart(5) + ' KB' +
    ' · ' + path.relative(ROOT, out)
  );
  return { out, bytes, data };
}

async function main() {
  const arg = (process.argv[2] || 'all').toLowerCase();
  const jobs = [];
  if (arg === 'all' || arg === 'wiki') {
    jobs.push({
      name: '青大百科',
      dir: path.join(ROOT, 'qdu-wiki'),
      outFile: 'QDU-Wiki-Tieba.html',
      prepare: prepareWikiData
    });
  }
  if (arg === 'all' || arg === 'nav') {
    jobs.push({
      name: '青大导航',
      dir: path.join(ROOT, 'qdu-nav'),
      outFile: 'QDU-Nav-Tieba.html',
      prepare: prepareNavData
    });
  }
  if (!jobs.length) {
    console.error('用法: node shared/build.mjs [wiki|nav|all]');
    process.exit(1);
  }
  for (const job of jobs) await buildApp(job);
  console.log('构建完成。上传文件位于各应用 dist/ 目录。');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e); process.exit(1); });
}

export { prepareWikiData, prepareNavData };
