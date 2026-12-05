/* ============================================================
   02 · 贴吧 SDK / 计数 / Supabase 校园墙 / 积分 / 云状态
   ============================================================ */

const TB = {
  sdk: null,
  user: null,
  isInApp: false,
  init() {
    try { this.sdk = window.tieba || null; } catch { this.sdk = null; }
    this.isInApp = !!(this.sdk && typeof this.sdk.getUserInfo === 'function');
    if (this.isInApp) {
      document.body.classList.add('in-tieba');
      try { this.user = this.sdk.getUserInfo() || null; } catch { this.user = null; }
    }
  },
  has(name) { return !!(this.sdk && typeof this.sdk[name] === 'function'); },
  call(name) {
    if (!this.has(name)) return null;
    try { return this.sdk[name].apply(this.sdk, Array.prototype.slice.call(arguments, 1)); }
    catch (e) { console.warn('[tieba]', name, e); return null; }
  },
  async callAsync(name) {
    if (!this.has(name)) return null;
    try { return await this.sdk[name].apply(this.sdk, Array.prototype.slice.call(arguments, 1)); }
    catch (e) { console.warn('[tieba]', name, e); throw e; }
  },
  nick() { return (this.user && (this.user.user_name || this.user.uid)) || '贴吧同学'; },
  avatar() { return (this.user && this.user.user_avatar) || ''; },
  userId() { return (this.user && this.user.user_id) || ''; },
  haptic() { if (this.has('vibrate')) { try { this.sdk.vibrate(); } catch { /* noop */ } } },
  async share(opts) {
    if (this.has('share')) {
      try { this.sdk.share(opts); return true; } catch (e) { console.warn(e); }
    }
    if (opts && opts.url) { await copyText(opts.url); return false; }
    toast('请在贴吧 App 内分享');
    return false;
  },
  async saveImage(url) {
    if (this.has('saveImage')) {
      return new Promise((resolve) => {
        try {
          this.sdk.saveImage({
            imgUrl: url,
            success() { toast('已保存到相册'); resolve(true); },
            fail() { toast('保存失败，可长按图片保存'); resolve(false); }
          });
        } catch { resolve(false); }
      });
    }
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = 'qdu-nav-card.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast('已开始下载');
      return true;
    } catch { toast('请长按图片保存'); return false; }
  },
  discussPost(post) {
    if (this.has('publishPost')) {
      TB.call('publishPost', {
        title: post.title || '校园墙讨论',
        content: (post.content || '').slice(0, 500) +
          '\n\n——来自「青大导航」贴吧小应用',
        url_query: { target_page: 'wall', post: post.id }
      });
      toast('已打开贴吧发帖页');
    } else {
      copyText((post.title || '') + '\n\n' + (post.content || ''));
    }
  }
};

const COUNTER_API = 'https://qdu-nav.iceoftea.deno.net';

// 计数去重：贴吧端优先用账号 ID 的不可逆短摘要；端外回退本机匿名 VID。
// 不向计数服务发送原始 uid。
function counterVid() {
  let uid = '';
  try { uid = TB.userId() || ''; } catch { uid = ''; }
  if (!uid) return VID;
  const s = String(uid);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'tb' + (h >>> 0).toString(36);
}

const Counter = {
  statsCache: null,
  statsAt: 0,
  async getStats(force) {
    if (!force && this.statsCache && Date.now() - this.statsAt < 60000) return this.statsCache;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      const r = await fetch(COUNTER_API + '/api/stats', { signal: ctrl.signal });
      clearTimeout(timer);
      if (!r.ok) return null;
      const d = await r.json();
      this.statsCache = d; this.statsAt = Date.now();
      return d;
    } catch { return null; }
  },
  async hit(app) {
    const vid = counterVid();
    // 兼容旧版本：老 key 已计过数的设备不再重复计数
    if (Store.str('qdu_nav_hit_' + app, '') === '1') return this.getStats();
    const key = 'qdu_nav_hit_' + app + '_' + vid;
    if (Store.str(key, '') === '1') return this.getStats();
    try {
      Store.setStr(key, '1');
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      const r = await fetch(COUNTER_API + '/api/hit?vid=' + encodeURIComponent(vid) + '&app=' + encodeURIComponent(app), { signal: ctrl.signal });
      clearTimeout(timer);
      if (!r.ok) return null;
      const d = await r.json();
      this.statsCache = d; this.statsAt = Date.now();
      return d;
    } catch { return null; }
  },
  countOf(stats, app) {
    if (!stats) return null;
    const hit = (stats.apps || []).find((x) => x.name === app);
    return hit ? hit.v : 0;
  },
  async likes() {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      const r = await fetch(COUNTER_API + '/api/likes', { signal: ctrl.signal });
      clearTimeout(timer);
      if (!r.ok) return null;
      const d = await r.json();
      const map = {};
      for (const x of d.likes || []) map[x.name] = x.v;
      return map;
    } catch { return null; }
  },
  async toggleLike(app, on) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      const r = await fetch(COUNTER_API + '/api/like?app=' + encodeURIComponent(app) +
        '&vid=' + encodeURIComponent(counterVid()) + '&on=' + (on ? 1 : 0), { signal: ctrl.signal });
      clearTimeout(timer);
      if (!r.ok) return null;
      const d = await r.json();
      return (d && typeof d.likes === 'number') ? d : null;
    } catch { return null; }
  }
};

/* ---------- Supabase 公共社区 ---------- */
const SB_URL = 'https://ixbodzfubgluzjrqawuw.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml4Ym9kemZ1YmdsdXpqcnFhd3V3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE1MDI0NTAsImV4cCI6MjEwNzA3ODQ1MH0.tfHyDfXTTFVeP7F8U0MGgYVyVqGO-NRUu_sn5iGE7M4';

async function sbFetch(path, opts) {
  opts = opts || {};
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeout || 15000);
  try {
    const r = await fetch(SB_URL + '/rest/v1/' + path, {
      method: opts.method || 'GET',
      headers: {
        apikey: SB_KEY,
        Authorization: 'Bearer ' + SB_KEY,
        'Content-Type': 'application/json',
        Prefer: opts.prefer || 'return=representation'
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      signal: ctrl.signal
    });
    clearTimeout(timer);
    const text = await r.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = null; }
    if (!r.ok) {
      const msg = (data && (data.message || data.error || data.hint)) || ('HTTP ' + r.status);
      const err = new Error(msg);
      err.status = r.status;
      throw err;
    }
    return data;
  } catch (e) {
    clearTimeout(timer);
    throw e;
  }
}

const WALL_PARTS = [
  { id: 'all', name: '全部', icon: '🗂️' },
  { id: 'help', name: '求助', icon: '🙋' },
  { id: 'lost', name: '失物', icon: '🔍' },
  { id: 'food', name: '美食', icon: '🍜' },
  { id: 'study', name: '学业', icon: '📚' },
  { id: 'resource', name: '资源', icon: '📦' },
  { id: 'notice', name: '公示', icon: '📢' },
  { id: 'trade', name: '二手', icon: '♻️' },
  { id: 'ride', name: '拼车', icon: '🚗' },
  { id: 'rant', name: '吐槽', icon: '🗯️' },
  { id: 'chat', name: '闲聊', icon: '💬' }
];
const WALL_EXCLUDE = 'not.in.(wiki-thread,wiki-submission,wiki-test,wiki-report,nav-crowd,nav-course-rate)';

const Wall = {
  cache: {},
  async list(opt) {
    opt = opt || {};
    const tag = opt.tag || 'all';
    const limit = opt.limit || 40;
    let q = 'wall_posts?select=*&order=created_at.desc&limit=' + limit;
    if (tag === 'all') q += '&tag=' + WALL_EXCLUDE;
    else q += '&tag=eq.' + encodeURIComponent(tag);
    const posts = await sbFetch(q);
    const list = Array.isArray(posts) ? posts : [];
    if (opt.withReplies === false) {
      return list.map((p) => Object.assign({}, p, { replies: [] }));
    }
    let replies = [];
    const ids = list.map((p) => p.id);
    if (ids.length) {
      try {
        replies = await sbFetch('wall_replies?post_id=in.(' + ids.join(',') + ')&select=*&order=created_at.asc&limit=1000');
      } catch { replies = []; }
    }
    const map = {};
    for (const r of (Array.isArray(replies) ? replies : [])) {
      if (!map[r.post_id]) map[r.post_id] = [];
      map[r.post_id].push(r);
    }
    const out = list.map((p) => Object.assign({}, p, { replies: map[p.id] || [] }));
    if (opt.sort === 'hot') {
      out.sort((a, b) => hotScore(b) - hotScore(a));
    }
    return out;
  },
  async getPost(id) {
    const rows = await sbFetch('wall_posts?id=eq.' + Number(id) + '&select=*');
    return Array.isArray(rows) ? (rows[0] || null) : null;
  },
  async getReplies(id) {
    try {
      const rows = await sbFetch('wall_replies?post_id=eq.' + Number(id) + '&select=*&order=created_at.asc&limit=100', { timeout: 20000 });
      return Array.isArray(rows) ? rows : [];
    } catch { return []; }
  },
  async loadReplies(posts) {
    const ids = (posts || []).map((p) => p.id).filter(Boolean);
    if (!ids.length) return {};
    try {
      const rows = await sbFetch('wall_replies?post_id=in.(' + ids.join(',') + ')&select=*&order=created_at.asc&limit=1000', { timeout: 20000 });
      const map = {};
      for (const r of (Array.isArray(rows) ? rows : [])) {
        if (!map[r.post_id]) map[r.post_id] = [];
        map[r.post_id].push(r);
      }
      return map;
    } catch { return {}; }
  },
  async warmup() {
    try { await sbFetch('wall_posts?select=id&limit=1', { timeout: 20000 }); } catch { /* noop */ }
  },
  async get(id) {
    const post = await this.getPost(id);
    if (!post) return null;
    post.replies = await this.getReplies(id);
    return post;
  },
  async create(payload) {
    const body = {
      title: String(payload.title || '').slice(0, 60),
      content: String(payload.content || '').slice(0, 2000),
      tag: payload.tag || 'chat',
      ptype: payload.type || 'normal',
      author: payload.anonymous ? '匿名同学' : String(payload.author || TB.nick() || '匿名同学').slice(0, 24),
      anonymous: !!payload.anonymous,
      vote: payload.vote || null
    };
    const rows = await sbFetch('wall_posts', { method: 'POST', body });
    return Array.isArray(rows) ? rows[0] : rows;
  },
  async reply(postId, content) {
    const body = {
      post_id: Number(postId),
      author: String(TB.nick() || '匿名同学').slice(0, 24),
      content: String(content || '').slice(0, 1000)
    };
    const rows = await sbFetch('wall_replies', { method: 'POST', body });
    return Array.isArray(rows) ? rows[0] : rows;
  },
  async like(post) {
    const likes = Math.max(0, Number(post.likes || 0) + 1);
    await sbFetch('wall_posts?id=eq.' + Number(post.id), {
      method: 'PATCH', body: { likes }, prefer: 'return=minimal'
    });
    return likes;
  },
  async view(post) {
    await sbFetch('wall_posts?id=eq.' + Number(post.id), {
      method: 'PATCH', body: { views: Math.max(0, Number(post.views || 0) + 1) }, prefer: 'return=minimal'
    });
  },
  async vote(post, index) {
    const vote = post.vote || {};
    const tallies = Array.isArray(vote.tallies) ? vote.tallies.slice() : (vote.options || []).map(() => 0);
    tallies[index] = (tallies[index] || 0) + 1;
    vote.tallies = tallies;
    await sbFetch('wall_posts?id=eq.' + Number(post.id), {
      method: 'PATCH', body: { vote }, prefer: 'return=minimal'
    });
    return tallies;
  },
  async myPosts(author) {
    const rows = await sbFetch('wall_posts?author=eq.' + encodeURIComponent(author) +
      '&tag=' + WALL_EXCLUDE + '&select=*&order=created_at.desc&limit=30');
    return Array.isArray(rows) ? rows : [];
  }
};

/* ---------- 食堂拥挤度众包（复用 wall_posts，30 分钟窗口） ---------- */
const Crowd = {
  cache: null,
  cacheAt: 0,
  WINDOW_MS: 30 * 60 * 1000,
  async stats(force) {
    if (!force && this.cache && Date.now() - this.cacheAt < 60000) return this.cache;
    try {
      const since = new Date(Date.now() - this.WINDOW_MS).toISOString();
      const rows = await sbFetch('wall_posts?tag=eq.nav-crowd&created_at=gte.' +
        encodeURIComponent(since) + '&select=title,content,created_at&limit=1000', { timeout: 12000 });
      const map = {};
      for (const r of (Array.isArray(rows) ? rows : [])) {
        let canteen = r.title || '';
        let level = 0;
        try { const o = JSON.parse(r.content || '{}'); canteen = o.canteen || canteen; level = Number(o.level) || 0; } catch { /* 旧数据忽略 */ }
        if (!canteen || level < 1 || level > 3) continue;
        const m = map[canteen] || (map[canteen] = { levels: [0, 0, 0, 0], total: 0, last: r.created_at });
        m.levels[level]++;
        m.total++;
        if (r.created_at > m.last) m.last = r.created_at;
      }
      this.cache = map; this.cacheAt = Date.now();
      return map;
    } catch { return this.cache || {}; }
  },
  /** 返回 {ok, tooSoon, level}；本地 30 分钟防重，失败也保留本机记录 */
  async report(canteen, level) {
    const key = 'qdu_nav_crowd_' + canteen;
    try {
      const last = JSON.parse(Store.str(key, '') || '{}');
      if (last.ts && Date.now() - last.ts < this.WINDOW_MS) return { tooSoon: true, level: last.level || 0 };
    } catch { /* 无记录 */ }
    Store.setStr(key, JSON.stringify({ ts: Date.now(), level: level }));
    try {
      await sbFetch('wall_posts', {
        method: 'POST',
        body: {
          title: String(canteen).slice(0, 60),
          content: JSON.stringify({ canteen: canteen, level: level }),
          tag: 'nav-crowd',
          ptype: 'crowd',
          author: '匿名同学',
          anonymous: true,
          resource: { canteen: canteen, level: level }
        },
        timeout: 12000
      });
      this.cache = null;
      const n = earn(1, '食堂众包', 'crowd', 5);
      if (n) addPointsToast(n, '食堂众包');
      return { ok: true, level: level };
    } catch {
      return { ok: false, level: level };
    }
  },
  label(level) { return level === 1 ? '人少' : level === 3 ? '爆满' : '一般'; },
  /** 平均拥挤度：1 人少 / 2 一般 / 3 爆满 */
  avg(stat) {
    if (!stat || !stat.total) return 0;
    return (stat.levels[1] + stat.levels[2] * 2 + stat.levels[3] * 3) / stat.total;
  },
  levelOf(stat) {
    const a = this.avg(stat);
    if (!a) return 0;
    return a < 1.55 ? 1 : a < 2.35 ? 2 : 3;
  }
};

/* ---------- 课程体验众包（标签投票，复用 wall_posts） ---------- */
const CourseRate = {
  cache: null,
  cacheAt: 0,
  WINDOW_MS: 180 * 86400000,
  TAGS: [
    { id: 1, label: '给分好', icon: '🎁' },
    { id: 2, label: '作业适中', icon: '📝' },
    { id: 3, label: '点名少', icon: '🙋' },
    { id: 4, label: '干货多', icon: '📚' }
  ],
  key(c) { return String(c.c || '') + '|' + String(c.t || ''); },
  myTags(c) {
    try {
      const o = JSON.parse(Store.str('qdu_nav_rate_' + this.key(c), '') || '{}');
      return Array.isArray(o.tags) ? o.tags : [];
    } catch { return []; }
  },
  async stats(force) {
    if (!force && this.cache && Date.now() - this.cacheAt < 60000) return this.cache;
    try {
      const since = new Date(Date.now() - this.WINDOW_MS).toISOString();
      const rows = await sbFetch('wall_posts?tag=eq.nav-course-rate&created_at=gte.' +
        encodeURIComponent(since) + '&select=title,content,created_at&limit=1000', { timeout: 12000 });
      const map = {};
      for (const r of (Array.isArray(rows) ? rows : [])) {
        let key = r.title || '';
        let tags = [];
        try {
          const o = JSON.parse(r.content || '{}');
          key = (o.course || '') + '|' + (o.teacher || '');
          tags = Array.isArray(o.tags) ? o.tags : [];
        } catch { /* 旧数据忽略 */ }
        if (!key || key === '|' || !tags.length) continue;
        const m = map[key] || (map[key] = { counts: [0, 0, 0, 0, 0], total: 0, last: r.created_at });
        for (const t of tags) if (t >= 1 && t <= 4) m.counts[t]++;
        m.total++;
        if (r.created_at > m.last) m.last = r.created_at;
      }
      this.cache = map; this.cacheAt = Date.now();
      return map;
    } catch { return this.cache || {}; }
  },
  async report(c, tags) {
    const key = this.key(c);
    const localKey = 'qdu_nav_rate_' + key;
    try {
      const last = JSON.parse(Store.str(localKey, '') || '{}');
      if (last.ts && Date.now() - last.ts < 30 * 86400000) return { tooSoon: true };
    } catch { /* 无记录 */ }
    const clean = Array.from(new Set((tags || []).filter((t) => t >= 1 && t <= 4)));
    if (!clean.length) return { empty: true };
    Store.setStr(localKey, JSON.stringify({ ts: Date.now(), tags: clean }));
    try {
      await sbFetch('wall_posts', {
        method: 'POST',
        body: {
          title: key.slice(0, 60),
          content: JSON.stringify({ course: c.c || '', teacher: c.t || '', tags: clean }),
          tag: 'nav-course-rate',
          ptype: 'rate',
          author: '匿名同学',
          anonymous: true,
          resource: { course: c.c || '', teacher: c.t || '', tags: clean }
        },
        timeout: 12000
      });
      // 本地先并入缓存，避免等全量刷新
      this.cache = this.cache || {};
      const m = this.cache[key] || (this.cache[key] = { counts: [0, 0, 0, 0, 0], total: 0, last: new Date().toISOString() });
      for (const t of clean) m.counts[t]++;
      m.total++;
      this.cacheAt = Date.now();
      const n = earn(2, '课程评价', 'rate', 5);
      if (n) addPointsToast(n, '课程评价');
      return { ok: true };
    } catch {
      return { ok: false };
    }
  }
};

function courseRateHtml(c, stat) {
  const counts = stat ? stat.counts : [0, 0, 0, 0, 0];
  const total = stat ? stat.total : 0;
  const mine = CourseRate.myTags(c);
  const pct = (n) => total ? Math.round(n * 100 / total) : 0;
  return '<div class="field-label" style="margin-top:14px">上过这门课？随手评价' +
    '<span class="tiny muted">（匿名 · 近 180 天 ' + total + ' 人）</span></div>' +
    '<div class="rate-tags">' + CourseRate.TAGS.map((t) =>
      '<button class="rate-tag' + (mine.indexOf(t.id) >= 0 ? ' on' : '') + '" data-rate-tag="' + t.id + '">' +
      t.icon + ' ' + t.label + (total ? ' · ' + pct(counts[t.id]) + '%' : '') + '</button>').join('') +
    '</div>' +
    (total ? '<div class="rate-bars">' + CourseRate.TAGS.map((t) =>
      '<i class="rt' + t.id + '" style="width:' + pct(counts[t.id]) + '%" title="' + t.label + '"></i>').join('') + '</div>' : '') +
    '<button class="btn btn-sm btn-primary" id="rate-submit" style="margin-top:9px"' +
      (mine.length ? ' disabled' : '') + '>' + (mine.length ? '30 天内已评价，感谢分享' : '提交评价（可多选）') + '</button>' +
    '<div class="tiny muted" style="margin-top:5px">评价只代表同学个人体验，供选课参考，不代表学校立场</div>';
}

function crowdLineHtml(canteen, stat) {
  const level = Crowd.levelOf(stat);
  if (!level) {
    return '<div class="crowd-line" data-crowd-line="' + escAttr(canteen) + '">' +
      '<span class="crowd-dot idle"></span>此刻暂无上报 · <b>点详情说说人多吗</b></div>';
  }
  return '<div class="crowd-line" data-crowd-line="' + escAttr(canteen) + '">' +
    '<span class="crowd-dot lv' + level + '"></span>此刻 <b>' + Crowd.label(level) + '</b>' +
    ' · ' + stat.total + ' 人上报</div>';
}

function crowdBarsHtml(stat) {
  if (!stat || !stat.total) return '<div class="tiny muted">最近 30 分钟还没有人上报，来做第一个吧</div>';
  const total = stat.total;
  const pct = (n) => Math.round(n * 100 / total);
  return '<div class="crowd-bars">' +
    '<i class="lv1" style="width:' + pct(stat.levels[1]) + '%"></i>' +
    '<i class="lv2" style="width:' + pct(stat.levels[2]) + '%"></i>' +
    '<i class="lv3" style="width:' + pct(stat.levels[3]) + '%"></i></div>' +
    '<div class="tiny muted" style="margin-top:4px">人少 ' + stat.levels[1] + ' · 一般 ' + stat.levels[2] +
    ' · 爆满 ' + stat.levels[3] + ' · 共 ' + total + ' 人（30 分钟内）</div>';
}

function crowdVoteHtml(canteen, stat) {
  return '<div class="crowd-vote">' +
    '<button class="crowd-btn lv1" data-crowd-vote="1" data-crowd-name="' + escAttr(canteen) + '">🟢 人少</button>' +
    '<button class="crowd-btn lv2" data-crowd-vote="2" data-crowd-name="' + escAttr(canteen) + '">🟡 一般</button>' +
    '<button class="crowd-btn lv3" data-crowd-vote="3" data-crowd-name="' + escAttr(canteen) + '">🔴 爆满</button>' +
    '</div>' + crowdBarsHtml(stat);
}

function hotScore(p) {
  const ageH = (Date.now() - new Date(p.created_at || Date.now()).getTime()) / 3600000;
  const engage = Number(p.likes || 0) * 3 + ((p.replies || []).length) * 2 + Number(p.views || 0) * 0.1;
  return engage / Math.pow(ageH + 2, 1.1);
}

/* ---------- 排行榜 ---------- */
const Rank = {
  timer: null,
  lastScore: -1,
  sync(force) {
    if (!TB.has('addRankRecord')) return;
    const score = Math.max(0, Math.round(State.data.points || 0));
    if (!force && score === this.lastScore) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(async () => {
      try {
        await TB.callAsync('addRankRecord', {
          score,
          user_msg: '校园贡献 · 发帖 ' + (State.data.myPosts || []).length + ' · 回复 ' + (State.data.myReplies || []).length
        });
        this.lastScore = score;
      } catch { /* 排行榜可能未开启 */ }
    }, 1200);
  },
  async list(type, pn, rn) {
    if (!TB.has('getRankList')) return null;
    try { return await TB.callAsync('getRankList', { rank_type: type || 4, pn: pn || 1, rn: rn || 30 }); }
    catch { return null; }
  },
  async self(type) {
    if (!TB.has('getRankSelf')) return null;
    try { return await TB.callAsync('getRankSelf', { rank_type: type || 4 }); }
    catch { return null; }
  }
};

/* ---------- 云状态 ---------- */
const STATE_KEY = 'qdu_nav_state_v1';
const CLOUD_LIMIT = 55 * 1024; // saveUserData 单条上限 60KB，留 5KB 余量
const CLOUD_KEYS = ['nav_state', 'nav_records', 'nav_activity'];

function byteLen(str) {
  try { return new TextEncoder().encode(str).length; }
  catch { return unescape(encodeURIComponent(str)).length; }
}

/** 按 60KB 上限兜底裁剪：先缩活动记录，再缩收藏与账本 */
function cloudPayload(obj, limit) {
  let s = JSON.stringify(obj);
  if (byteLen(s) <= limit) return s;
  const shrinkArray = (key, min) => {
    if (!Array.isArray(obj[key]) || obj[key].length <= min) return false;
    obj[key] = obj[key].slice(0, Math.max(min, Math.floor(obj[key].length / 2)));
    return true;
  };
  const shrinkObject = (key, min) => {
    if (!obj[key] || typeof obj[key] !== 'object') return false;
    const keys = Object.keys(obj[key]);
    if (keys.length <= min) return false;
    const next = {};
    keys.slice(0, Math.max(min, Math.floor(keys.length / 2))).forEach((k) => { next[k] = obj[key][k]; });
    obj[key] = next;
    return true;
  };
  const order = ['history', 'pointLog', 'myPosts', 'myReplies', 'chat', 'favs', 'ledger', 'gpa', 'myCourses', 'wallLikes', 'wallViews', 'noticeRead'];
  let guard = 0;
  while (byteLen(s) > limit && guard < 40) {
    let changed = false;
    for (const key of order) {
      if (byteLen(s) <= limit) break;
      const isObj = key === 'wallLikes' || key === 'wallViews' || key === 'noticeRead';
      const ok = isObj ? shrinkObject(key, 1) : shrinkArray(key, 1);
      if (ok) { changed = true; s = JSON.stringify(obj); }
    }
    if (!changed) break;
    guard++;
  }
  return s;
}

const DEFAULT_STATE = {
  v: 1,
  myCourses: [],
  favs: [],
  history: [],
  points: 0,
  pointLog: [],
  streak: 0,
  lastSign: '',
  checkinLog: {},
  daily: {},
  dailyDate: '',
  settings: { dark: false, font: 15 },
  ledger: [],
  gpa: [],
  budget: 1500,
  quizBest: 0,
  wallLikes: {},
  wallViews: {},
  noticeRead: {},
  recentTools: [],
  myPosts: [],
  myReplies: [],
  chat: [],
  goal: 3,
  cloudSynced: 0,
  cloudError: 0,
  readCount: 0
};

function mergeById(listA, listB, cap) {
  const seen = new Set();
  const out = [];
  for (const x of [].concat(listB || [], listA || [])) {
    const id = String((x && x.id) || '');
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(x);
  }
  return out.slice(0, cap || 300);
}

function mergeState(a, b) {
  a = a || {}; b = b || {};
  const out = Object.assign({}, DEFAULT_STATE, a);
  if (!b || !b.v) return out;
  out.myCourses = Array.from(new Set([].concat(a.myCourses || [], b.myCourses || []))).slice(0, 120);
  out.favs = Array.from(new Set([].concat(a.favs || [], b.favs || []))).slice(0, 300);
  out.history = Array.from(new Set([].concat(a.history || [], b.history || []))).slice(0, 100);
  out.points = Math.max(Number(a.points) || 0, Number(b.points) || 0);
  out.quizBest = Math.max(Number(a.quizBest) || 0, Number(b.quizBest) || 0);
  out.budget = Number(a.budget || b.budget || 1500);
  out.goal = Number(a.goal || b.goal || 3);
  out.settings = Object.assign({}, DEFAULT_STATE.settings, b.settings || {}, a.settings || {});
  out.wallLikes = Object.assign({}, b.wallLikes || {}, a.wallLikes || {});
  out.wallViews = Object.assign({}, b.wallViews || {}, a.wallViews || {});
  out.noticeRead = Object.assign({}, b.noticeRead || {}, a.noticeRead || {});
  out.recentTools = Array.from(new Set([].concat(a.recentTools || [], b.recentTools || []))).slice(0, 8);
  out.ledger = mergeById(a.ledger, b.ledger, 300);
  out.gpa = mergeById(a.gpa, b.gpa, 60);
  out.myPosts = mergeById(a.myPosts, b.myPosts, 50);
  out.myReplies = mergeById(a.myReplies, b.myReplies, 50);
  out.chat = mergeById(a.chat, b.chat, 30).sort((x, y) => (x.ts || 0) - (y.ts || 0));
  const plog = [].concat(a.pointLog || [], b.pointLog || []);
  const seenLog = new Set();
  out.pointLog = plog.filter((x) => {
    const key = String((x && x.ts) || '') + '|' + String((x && x.reason) || '');
    if (seenLog.has(key)) return false;
    seenLog.add(key);
    return true;
  }).sort((x, y) => (y.ts || 0) - (x.ts || 0)).slice(0, 50);
  if (String(b.lastSign || '') > String(a.lastSign || '')) {
    out.lastSign = b.lastSign;
    out.streak = Number(b.streak) || 0;
  }
  return out;
}

const State = {
  data: Object.assign({}, DEFAULT_STATE, Store.get(STATE_KEY, {})),
  cloudTimer: null,
  cloudBusy: false,
  load() {
    try {
      this.data = mergeState(Store.get(STATE_KEY, {}), {});
      this.data.daily = this.data.daily || {};
      this.applyTheme();
    } catch (e) { console.warn(e); }
  },
  save() {
    this.data.v = 1;
    Store.set(STATE_KEY, this.data);
    this.scheduleCloud();
  },
  scheduleCloud() {
    if (!TB.isInApp || !TB.userId()) return;
    clearTimeout(this.cloudTimer);
    this.cloudTimer = setTimeout(() => this.pushCloud(), 2500);
  },
  async pullCloud() {
    if (!TB.has('queryUserData') || !TB.userId()) return false;
    try {
      const user_id = TB.userId();
      const results = await Promise.all(CLOUD_KEYS.map((keyword) =>
        TB.callAsync('queryUserData', { user_id, keyword, rn: 10 }).catch(() => null)
      ));
      const remote = { v: 1 };
      let found = false;
      for (const res of results) {
        const list = (res && res.list) || [];
        if (!list.length) continue;
        try {
          const part = JSON.parse(list[0].content || '{}');
          if (part && part.v) { Object.assign(remote, part); found = true; }
        } catch { /* 单条损坏不影响其他分片 */ }
      }
      if (!found) return false;
      this.data = mergeState(this.data, remote);
      Store.set(STATE_KEY, this.data);
      this.applyTheme();
      return true;
    } catch (e) { console.warn('云端读取失败', e); return false; }
  },
  async pushCloud() {
    if (!TB.has('saveUserData') || !TB.userId() || this.cloudBusy) return;
    this.cloudBusy = true;
    try {
      const user_id = TB.userId();
      const core = {
        v: 1,
        myCourses: this.data.myCourses.slice(0, 120),
        favs: this.data.favs.slice(0, 300),
        points: this.data.points,
        streak: this.data.streak,
        lastSign: this.data.lastSign,
        goal: this.data.goal,
        settings: this.data.settings,
        budget: this.data.budget,
        quizBest: this.data.quizBest,
        wallLikes: this.data.wallLikes,
        wallViews: this.data.wallViews,
        noticeRead: this.data.noticeRead,
        recentTools: this.data.recentTools,
        readCount: this.data.readCount
      };
      const records = {
        v: 1,
        ledger: this.data.ledger.slice(0, 200),
        gpa: this.data.gpa.slice(0, 60)
      };
      const activity = {
        v: 1,
        history: this.data.history.slice(0, 100),
        pointLog: (this.data.pointLog || []).slice(0, 50),
        myPosts: this.data.myPosts.slice(0, 50),
        myReplies: this.data.myReplies.slice(0, 50),
        chat: this.data.chat.slice(-20)
      };
      const results = await Promise.allSettled([
        TB.callAsync('saveUserData', { user_id, keyword: 'nav_state', content: cloudPayload(core, CLOUD_LIMIT), record_date: '2000-01-01' }),
        TB.callAsync('saveUserData', { user_id, keyword: 'nav_records', content: cloudPayload(records, CLOUD_LIMIT), record_date: '2000-01-01' }),
        TB.callAsync('saveUserData', { user_id, keyword: 'nav_activity', content: cloudPayload(activity, CLOUD_LIMIT), record_date: '2000-01-01' })
      ]);
      const failed = results.filter((r) => r.status === 'rejected').length;
      if (failed) {
        this.data.cloudError = Date.now();
        console.warn('云端同步部分失败', failed + '/' + CLOUD_KEYS.length);
      } else {
        this.data.cloudError = 0;
        this.data.cloudSynced = Date.now();
      }
      Store.set(STATE_KEY, this.data);
    } catch (e) {
      console.warn('云端同步失败', e);
    } finally {
      this.cloudBusy = false;
    }
  },
  applyTheme() {
    const dark = !!this.data.settings.dark;
    document.body.classList.toggle('dark', dark);
    document.documentElement.style.setProperty('--reading-size', (this.data.settings.font || 15) + 'px');
  },
  dailyReset() {
    const d = todayKey();
    if (this.data.dailyDate !== d) {
      this.data.dailyDate = d;
      this.data.daily = { sign: 0, post: 0, reply: 0, like: 0, tool: 0, ai: 0, share: 0 };
    }
    if (!this.data.daily) this.data.daily = {};
    return this.data.daily;
  },
  toggleFav(id) {
    const arr = this.data.favs;
    const i = arr.indexOf(id);
    if (i >= 0) arr.splice(i, 1); else arr.unshift(id);
    this.data.favs = arr.slice(0, 300);
    this.save();
    return i < 0;
  },
  isFav(id) { return this.data.favs.indexOf(id) >= 0; },
  addHistory(id) {
    this.data.history = [id].concat(this.data.history.filter((x) => x !== id)).slice(0, 100);
    this.save();
  }
};

/* ---------- 积分 ---------- */
function earn(points, reason, type, cap) {
  const daily = State.dailyReset();
  if (type) {
    const used = Number(daily[type] || 0);
    if (cap && used >= cap) return 0;
    daily[type] = used + 1;
  }
  const n = Math.max(0, Math.round(points));
  if (!n) return 0;
  State.data.points = (State.data.points || 0) + n;
  State.data.pointLog = [{ n, reason, ts: Date.now() }].concat(State.data.pointLog || []).slice(0, 50);
  State.save();
  Rank.sync();
  return n;
}
function addPointsToast(n, reason) {
  if (!n) return;
  toast('+' + n + ' 贡献积分 · ' + reason);
  TB.haptic();
}
function signInToday() {
  const today = todayKey();
  if (State.data.lastSign === today) return { already: true, streak: State.data.streak, gain: 0 };
  const y = new Date(); y.setDate(y.getDate() - 1);
  const yesterday = todayKey(y);
  State.data.streak = (State.data.lastSign === yesterday) ? (Number(State.data.streak) || 0) + 1 : 1;
  State.data.lastSign = today;
  let gain = 2;
  if (State.data.streak === 3) gain += 1;
  if (State.data.streak === 7) gain += 3;
  if (State.data.streak === 30) gain += 10;
  earn(gain, '每日签到', 'sign', 1);
  State.data.checkinLog = State.data.checkinLog || {};
  State.data.checkinLog[today] = { gain: gain, streak: State.data.streak };
  const keep = Object.keys(State.data.checkinLog).sort().slice(-120);
  const nextLog = {};
  keep.forEach((k) => { nextLog[k] = State.data.checkinLog[k]; });
  State.data.checkinLog = nextLog;
  State.save();
  syncCheckinLog(today, gain);
  return { already: false, streak: State.data.streak, gain };
}

/* 按天写入贴吧云存储（commonStorage 推荐用法），失败不影响签到 */
async function syncCheckinLog(date, gain) {
  if (!TB.has('saveUserData') || !TB.userId()) return;
  try {
    await TB.callAsync('saveUserData', {
      user_id: TB.userId(),
      keyword: 'checkin_log',
      content: JSON.stringify({ gain: gain, streak: State.data.streak }),
      record_date: date
    });
  } catch { /* noop */ }
}

/* 拉取本月云端签到记录，补全换机后的签到日历 */
async function pullCheckinLog() {
  if (!TB.has('queryUserData') || !TB.userId()) return false;
  try {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const res = await TB.callAsync('queryUserData', {
      user_id: TB.userId(),
      keyword: 'checkin_log',
      record_date_start: todayKey(start),
      record_date_end: todayKey(now),
      rn: 100
    });
    const list = (res && res.list) || [];
    if (!list.length) return false;
    State.data.checkinLog = State.data.checkinLog || {};
    let changed = false;
    for (const item of list) {
      if (!item || !item.record_date) continue;
      try {
        State.data.checkinLog[item.record_date] = JSON.parse(item.content || '{}');
        changed = true;
      } catch { /* 单条损坏跳过 */ }
    }
    if (changed) { Store.set(STATE_KEY, State.data); }
    return changed;
  } catch { return false; }
}
