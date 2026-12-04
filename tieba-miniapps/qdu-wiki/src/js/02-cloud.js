/* ============================================================
   02 · 贴吧 SDK / 计数服务 / Supabase / 用户状态 / 积分
   ============================================================ */

/* ---------- 贴吧开放能力 ---------- */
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
  nick() {
    return (this.user && (this.user.user_name || this.user.uid)) || '贴吧同学';
  },
  avatar() {
    return (this.user && this.user.user_avatar) || '';
  },
  userId() {
    return (this.user && this.user.user_id) || '';
  },
  haptic() {
    if (this.has('vibrate')) { try { this.sdk.vibrate(); } catch { /* noop */ } }
  },
  async share(opts) {
    if (this.has('share')) {
      try {
        this.sdk.share(opts);
        return true;
      } catch (e) { console.warn(e); }
    }
    if (opts && opts.url) {
      await copyText(opts.url);
      return false;
    }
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
    // 端外：触发下载
    try {
      const a = document.createElement('a');
      a.href = url; a.download = 'qdu-wiki-poster.png';
      document.body.appendChild(a); a.click(); a.remove();
      toast('已开始下载');
      return true;
    } catch { toast('请长按图片保存'); return false; }
  }
};

/* ---------- 计数服务（QDU-Nav Deno KV） ---------- */
const COUNTER_API = 'https://qdu-nav.iceoftea.deno.net';
const Counter = {
  statsCache: null,
  statsAt: 0,
  hitApps: {},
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
    const key = 'qdu_wiki_hit_' + app;
    const done = Store.str(key, '');
    if (done === '1') return this.getStats();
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
    const list = stats.apps || [];
    const hit = list.find((x) => x.name === app);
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
      const r = await fetch(
        COUNTER_API + '/api/like?app=' + encodeURIComponent(app) +
        '&vid=' + encodeURIComponent(VID) + '&on=' + (on ? 1 : 0),
        { signal: ctrl.signal }
      );
      clearTimeout(timer);
      if (!r.ok) return null;
      const d = await r.json();
      return (d && typeof d.likes === 'number') ? d : null;
    } catch { return null; }
  }
};

/* ---------- Supabase 公共社区（QDU-Nav 已有生产库） ---------- */
const SB_URL = 'https://ixbodzfubgluzjrqawuw.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml4Ym9kemZ1YmdsdXpqcnFhd3V3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE1MDI0NTAsImV4cCI6MjEwNzA3ODQ1MH0.tfHyDfXTTFVeP7F8U0MGgYVyVqGO-NRUu_sn5iGE7M4';

async function sbFetch(path, opts) {
  opts = opts || {};
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeout || 9000);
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

const WikiCloud = {
  threads: new Map(),
  stats: { ok: false, lastError: '' },
  async threadFor(page, create) {
    if (this.threads.has(page.i)) return this.threads.get(page.i);
    try {
      const rows = await sbFetch('wall_posts?tag=eq.wiki-thread&resource->>page=eq.' + page.i + '&select=*&limit=1');
      const hit = Array.isArray(rows) && rows.length ? rows[0] : null;
      if (hit) { this.threads.set(page.i, hit); this.stats.ok = true; return hit; }
      if (!create) return null;
      const body = {
        title: '【百科讨论】' + page.t,
        content: '关于《' + page.t + '》的讨论帖。来自「青大百科」贴吧小应用。',
        tag: 'wiki-thread',
        ptype: 'normal',
        author: TB.nick() || '青大百科',
        anonymous: false,
        resource: { page: page.i, pageId: page.i, source: 'qdu-wiki' }
      };
      const created = await sbFetch('wall_posts', { method: 'POST', body });
      const row = Array.isArray(created) ? created[0] : created;
      if (row) { this.threads.set(page.i, row); this.stats.ok = true; }
      return row || null;
    } catch (e) {
      this.stats.lastError = e.message || '网络错误';
      return null;
    }
  },
  async comments(threadId) {
    return sbFetch('wall_replies?post_id=eq.' + Number(threadId) + '&select=*&order=created_at.asc&limit=100');
  },
  async addComment(threadId, content) {
    const body = {
      post_id: Number(threadId),
      author: TB.nick() || '匿名同学',
      content: String(content).slice(0, 1000)
    };
    const rows = await sbFetch('wall_replies', { method: 'POST', body });
    return Array.isArray(rows) ? rows[0] : rows;
  },
  async likeComment(id, likes) {
    return sbFetch('wall_replies?id=eq.' + Number(id), {
      method: 'PATCH',
      body: { likes: Math.max(0, Number(likes || 0) + 1) }
    });
  },
  async bumpView(thread) {
    if (!thread || !thread.id) return;
    const key = 'qdu_wiki_view_' + thread.id;
    if (Store.str(key, '')) return;
    Store.setStr(key, '1');
    try {
      await sbFetch('wall_posts?id=eq.' + Number(thread.id), {
        method: 'PATCH',
        body: { views: Math.max(0, Number(thread.views || 0) + 1) },
        prefer: 'return=minimal'
      });
    } catch { /* noop */ }
  },
  async feed(limit) {
    const rows = await sbFetch('wall_replies?select=*&order=created_at.desc&limit=' + (limit || 30));
    const list = Array.isArray(rows) ? rows : [];
    const ids = Array.from(new Set(list.map((x) => x.post_id).filter(Boolean)));
    let threads = [];
    if (ids.length) {
      threads = await sbFetch('wall_posts?id=in.(' + ids.join(',') + ')&select=id,title,resource,views,likes&limit=' + ids.length);
      if (!Array.isArray(threads)) threads = [];
    }
    const map = new Map(threads.map((t) => [t.id, t]));
    return list.filter((x) => map.has(x.post_id)).map((x) => ({ comment: x, thread: map.get(x.post_id) }));
  },
  async submissions(limit, order) {
    const rows = await sbFetch('wall_posts?tag=eq.wiki-submission&select=*&order=' +
      (order || 'created_at.desc') + '&limit=' + (limit || 30));
    return Array.isArray(rows) ? rows : [];
  },
  async pageSubmissions(pageId, limit) {
    const rows = await sbFetch('wall_posts?tag=eq.wiki-submission&resource->>page=eq.' +
      encodeURIComponent(String(pageId)) + '&select=id,content,resource,likes,anonymous,author,created_at&order=created_at.desc&limit=' + (limit || 3));
    return Array.isArray(rows) ? rows : [];
  },
  async likeSubmission(id, likes) {
    const rows = await sbFetch('wall_posts?id=eq.' + Number(id), {
      method: 'PATCH',
      body: { likes: Math.max(0, Number(likes || 0) + 1) }
    });
    return Array.isArray(rows) ? rows[0] : rows;
  },
  async contributors(limit) {
    const rows = await sbFetch('wall_posts?tag=eq.wiki-submission&select=id,author,anonymous,likes,resource,created_at&order=created_at.desc&limit=100');
    if (!Array.isArray(rows)) return [];
    const map = new Map();
    for (const r of rows) {
      if (r.anonymous) continue;
      const name = String(r.author || '').trim();
      if (!name || name === '匿名同学') continue;
      const cur = map.get(name) || { name, count: 0, likes: 0, last: 0 };
      cur.count += 1;
      cur.likes += Number(r.likes || 0);
      const t = new Date(r.created_at || 0).getTime();
      if (t > cur.last) cur.last = t;
      map.set(name, cur);
    }
    return Array.from(map.values())
      .sort((a, b) => b.likes - a.likes || b.count - a.count || b.last - a.last)
      .slice(0, limit || 8);
  },
  async recentSubmissions(limit) {
    const rows = await sbFetch('wall_posts?tag=eq.wiki-submission&select=id,content,resource,likes,created_at&order=created_at.desc&limit=' + (limit || 20));
    return Array.isArray(rows) ? rows : [];
  },
  async submit(payload) {
    const body = {
      title: payload.title || '百科纠错投稿',
      content: String(payload.content || '').slice(0, 2000),
      tag: 'wiki-submission',
      ptype: 'submission',
      author: payload.anonymous ? '匿名同学' : (TB.nick() || '匿名同学'),
      anonymous: !!payload.anonymous,
      resource: {
        type: payload.type || 'correct',
        page: payload.page || '',
        pageTitle: payload.pageTitle || '',
        chunkId: payload.chunkId || '',
        chunkTitle: payload.chunkTitle || '',
        contact: payload.contact || '',
        ref: payload.ref || '',
        status: payload.status || 'pending',
        source: 'qdu-wiki'
      }
    };
    const rows = await sbFetch('wall_posts', { method: 'POST', body });
    return Array.isArray(rows) ? rows[0] : rows;
  }
};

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
          score: score,
          user_msg: '百科积分 · 阅读 ' + (State.data.readCount || 0) + ' 篇'
        });
        this.lastScore = score;
      } catch { /* 排行榜可能未开启 */ }
    }, 1200);
  },
  async list(type, pn, rn) {
    if (!TB.has('getRankList')) return null;
    try {
      return await TB.callAsync('getRankList', { rank_type: type || 4, pn: pn || 1, rn: rn || 30 });
    } catch { return null; }
  },
  async self(type) {
    if (!TB.has('getRankSelf')) return null;
    try { return await TB.callAsync('getRankSelf', { rank_type: type || 4 }); }
    catch { return null; }
  }
};

/* ---------- 用户状态 ---------- */
const STATE_KEY = 'qdu_wiki_state_v1';
const CLOUD_LIMIT = 55 * 1024; // saveUserData 单条上限 60KB，留 5KB 余量
const CLOUD_KEYS = ['wiki_state', 'wiki_notes', 'wiki_activity'];

function byteLen(str) {
  try { return new TextEncoder().encode(str).length; }
  catch { return unescape(encodeURIComponent(str)).length; }
}

/** 按 60KB 上限兜底裁剪：优先保留设置/积分/收藏，活动数据先缩 */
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
  const order = ['history', 'read', 'myComments', 'mySubmissions', 'pointLog', 'favs', 'notes'];
  let guard = 0;
  while (byteLen(s) > limit && guard < 40) {
    let changed = false;
    for (const key of order) {
      if (byteLen(s) <= limit) break;
      const ok = key === 'notes' ? shrinkObject(key, 1) : shrinkArray(key, 1);
      if (ok) { changed = true; s = JSON.stringify(obj); }
    }
    if (!changed) break;
    guard++;
  }
  return s;
}

const DEFAULT_STATE = {
  v: 1,
  favs: [],
  history: [],
  read: [],
  notes: {},
  points: 0,
  pointLog: [],
  streak: 0,
  lastSign: '',
  checkinLog: {},
  daily: {},
  dailyDate: '',
  goal: 5,
  settings: { dark: false, font: 15 },
  likes: {},
  myComments: [],
  mySubmissions: [],
  aiCount: 0,
  aiDate: '',
  readCount: 0,
  commentCount: 0,
  submitCount: 0,
  cloudSynced: 0,
  cloudError: 0
};

function mergeRecords(a, b) {
  const list = [].concat(a || [], b || []);
  const seen = new Set();
  const out = [];
  for (const x of list) {
    const id = (x && typeof x === 'object') ? String(x.id || '') : String(x || '');
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(x);
  }
  return out.slice(0, 100);
}

function mergeState(a, b) {
  a = a || {}; b = b || {};
  const out = Object.assign({}, DEFAULT_STATE, a);
  if (!b || !b.v) return out;
  out.favs = Array.from(new Set([].concat(a.favs || [], b.favs || []))).slice(0, 300);
  out.history = Array.from(new Set([].concat(a.history || [], b.history || []))).slice(0, 120);
  out.read = Array.from(new Set([].concat(a.read || [], b.read || []))).slice(0, 2000);
  out.notes = Object.assign({}, b.notes || {}, a.notes || {});
  out.points = Math.max(Number(a.points) || 0, Number(b.points) || 0);
  out.readCount = Math.max(Number(a.readCount) || 0, Number(b.readCount) || 0);
  out.commentCount = Math.max(Number(a.commentCount) || 0, Number(b.commentCount) || 0);
  out.submitCount = Math.max(Number(a.submitCount) || 0, Number(b.submitCount) || 0);
  out.likes = Object.assign({}, b.likes || {}, a.likes || {});
  out.settings = Object.assign({}, DEFAULT_STATE.settings, b.settings || {}, a.settings || {});
  out.goal = Number(a.goal || b.goal || 5);
  if (String(b.lastSign || '') > String(a.lastSign || '')) {
    out.lastSign = b.lastSign; out.streak = Number(b.streak) || 0;
  }
  out.myComments = mergeRecords(a.myComments, b.myComments);
  out.mySubmissions = mergeRecords(a.mySubmissions, b.mySubmissions);
  const plog = [].concat(a.pointLog || [], b.pointLog || []);
  const seenLog = new Set();
  out.pointLog = plog.filter((x) => {
    const key = String((x && x.ts) || '') + '|' + String((x && x.reason) || '');
    if (seenLog.has(key)) return false;
    seenLog.add(key);
    return true;
  }).sort((x, y) => (y.ts || 0) - (x.ts || 0)).slice(0, 50);
  return out;
}

const State = {
  data: Object.assign({}, DEFAULT_STATE, Store.get(STATE_KEY, {})),
  cloudTimer: null,
  cloudBusy: false,
  load() {
    try {
      const local = Store.get(STATE_KEY, {});
      this.data = mergeState(local, {});
      this.data.dailyDate = this.data.dailyDate || '';
      this.data.daily = this.data.daily || {};
      if (this.data.aiDate !== todayKey()) { this.data.aiDate = todayKey(); this.data.aiCount = 0; }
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
        points: this.data.points,
        streak: this.data.streak,
        lastSign: this.data.lastSign,
        goal: this.data.goal,
        settings: this.data.settings,
        favs: this.data.favs.slice(0, 300),
        likes: this.data.likes,
        readCount: this.data.readCount,
        commentCount: this.data.commentCount,
        submitCount: this.data.submitCount,
        aiCount: this.data.aiCount,
        aiDate: this.data.aiDate
      };
      const notes = { v: 1, notes: this.data.notes || {} };
      const activity = {
        v: 1,
        history: this.data.history.slice(0, 120),
        read: this.data.read.slice(0, 2000),
        myComments: this.data.myComments.slice(0, 100),
        mySubmissions: this.data.mySubmissions.slice(0, 100),
        pointLog: (this.data.pointLog || []).slice(0, 50)
      };
      const results = await Promise.allSettled([
        TB.callAsync('saveUserData', { user_id, keyword: 'wiki_state', content: cloudPayload(core, CLOUD_LIMIT), record_date: '2000-01-01' }),
        TB.callAsync('saveUserData', { user_id, keyword: 'wiki_notes', content: cloudPayload(notes, CLOUD_LIMIT), record_date: '2000-01-01' }),
        TB.callAsync('saveUserData', { user_id, keyword: 'wiki_activity', content: cloudPayload(activity, CLOUD_LIMIT), record_date: '2000-01-01' })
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
    document.documentElement.style.setProperty('--reading-size', (this.data.settings.font || 17) + 'px');
  },
  toggleFav(pageId) {
    const arr = this.data.favs;
    const i = arr.indexOf(pageId);
    if (i >= 0) arr.splice(i, 1); else arr.unshift(pageId);
    this.data.favs = arr.slice(0, 300);
    this.save();
    return i < 0;
  },
  isFav(pageId) { return this.data.favs.indexOf(pageId) >= 0; },
  addHistory(pageId) {
    this.data.history = [pageId].concat(this.data.history.filter((x) => x !== pageId)).slice(0, 120);
    this.save();
  },
  noteOf(pageId) { return this.data.notes[String(pageId)] || ''; },
  setNote(pageId, text) {
    const t = String(text || '').slice(0, 1000);
    if (t) this.data.notes[String(pageId)] = t;
    else delete this.data.notes[String(pageId)];
    this.save();
  },
  dailyReset() {
    const d = todayKey();
    if (this.data.dailyDate !== d) {
      this.data.dailyDate = d;
      this.data.daily = { read: 0, sign: 0, comment: 0, share: 0, ai: 0 };
      this.data.aiDate = d;
      this.data.aiCount = 0;
    }
    if (!this.data.daily) this.data.daily = {};
    return this.data.daily;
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
  toast('+' + n + ' 百科积分 · ' + reason);
  TB.haptic();
}

/* ---------- 签到 ---------- */
function signInToday() {
  const today = todayKey();
  if (State.data.lastSign === today) {
    return { already: true, streak: State.data.streak, gain: 0 };
  }
  const y = new Date();
  y.setDate(y.getDate() - 1);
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

/* ---------- 阅读 ---------- */
function markReadPage(page) {
  if (!page) return;
  const id = page.i;
  const isNew = (State.data.read || []).indexOf(id) < 0;
  if (isNew) {
    State.data.read.push(id);
    State.data.readCount = (State.data.readCount || 0) + 1;
    State.addHistory(id);
    const n = earn(1, '阅读百科', 'read', 20);
    if (n) addPointsToast(n, '阅读百科');
  } else {
    State.addHistory(id);
  }
  State.save();
}

/* ---------- 收藏 / 点赞 ---------- */
function toggleFavPage(page) {
  const on = State.toggleFav(page.i);
  toast(on ? '已收藏' : '已取消收藏');
  TB.haptic();
  return on;
}

function isLiked(pageId) {
  return !!(State.data.likes && State.data.likes[pageId]);
}

async function togglePageLike(page) {
  const key = 'wiki_p' + page.i;
  const liked = !isLiked(key);
  State.data.likes[key] = liked;
  State.save();
  TB.haptic();
  const res = await Counter.toggleLike(key, liked);
  if (!res) {
    // 降级本地计数
    const localKey = 'qdu_wiki_local_like_' + key;
    const cur = Number(Store.str(localKey, '0')) || 0;
    const next = Math.max(0, cur + (liked ? 1 : -1));
    Store.setStr(localKey, String(next));
    return { liked, likes: next, local: true };
  }
  return { liked, likes: res.likes, local: false };
}

/* ---------- 分享积分 ---------- */
async function sharePage(page) {
  const n = earn(1, '分享百科', 'share', 3);
  if (n) addPointsToast(n, '分享');
  const url = (DATA.site || 'https://iceoftea.github.io/QDU-Wiki/') + (page.u || '');
  await TB.share({
    title: page.t + ' · 青大百科',
    desc: excerpt((CHUNKS_BY_PAGE.get(page.i) || [])[0] && (CHUNKS_BY_PAGE.get(page.i) || [])[0].s, 48),
    img: 'https://iceoftea.github.io/QDU-Wiki/assets/logo-autumn.png',
    url_query: { target_page: 'wiki', page: page.i },
    url
  });
}
