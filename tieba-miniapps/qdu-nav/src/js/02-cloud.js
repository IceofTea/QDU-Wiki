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
    const key = 'qdu_nav_hit_' + app;
    if (Store.str(key, '') === '1') return this.getStats();
    try {
      Store.setStr(key, '1');
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      const r = await fetch(COUNTER_API + '/api/hit?vid=' + encodeURIComponent(VID) + '&app=' + encodeURIComponent(app), { signal: ctrl.signal });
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
        '&vid=' + encodeURIComponent(VID) + '&on=' + (on ? 1 : 0), { signal: ctrl.signal });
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
const WALL_EXCLUDE = 'not.in.(wiki-thread,wiki-submission,wiki-test,wiki-report)';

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
const DEFAULT_STATE = {
  v: 1,
  myCourses: [],
  favs: [],
  history: [],
  points: 0,
  pointLog: [],
  streak: 0,
  lastSign: '',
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
      const res = await TB.callAsync('queryUserData', {
        user_id: TB.userId(), keyword: 'nav_state', rn: 10
      });
      const list = (res && res.list) || [];
      if (!list.length) return false;
      const remote = JSON.parse(list[0].content || '{}');
      if (!remote || !remote.v) return false;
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
      const snapshot = {
        v: 1,
        myCourses: this.data.myCourses.slice(0, 120),
        favs: this.data.favs.slice(0, 300),
        history: this.data.history.slice(0, 100),
        points: this.data.points,
        streak: this.data.streak,
        lastSign: this.data.lastSign,
        settings: this.data.settings,
        ledger: this.data.ledger.slice(0, 200),
        gpa: this.data.gpa.slice(0, 60),
        budget: this.data.budget,
        quizBest: this.data.quizBest,
        wallLikes: this.data.wallLikes,
        noticeRead: this.data.noticeRead,
        recentTools: this.data.recentTools,
        myPosts: this.data.myPosts.slice(0, 50),
        myReplies: this.data.myReplies.slice(0, 50),
        chat: this.data.chat.slice(-20),
        goal: this.data.goal
      };
      await TB.callAsync('saveUserData', {
        user_id: TB.userId(),
        keyword: 'nav_state',
        content: JSON.stringify(snapshot),
        record_date: '2000-01-01'
      });
      this.data.cloudSynced = Date.now();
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
  State.save();
  return { already: false, streak: State.data.streak, gain };
}
