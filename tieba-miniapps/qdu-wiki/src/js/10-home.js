/* ============================================================
   10 · 首页 / 分类 / 搜索
   ============================================================ */

function topbarHtml(opts) {
  opts = opts || {};
  const avatar = TB.avatar();
  return (
    '<header class="topbar">' +
      '<div class="brand">' +
        '<div class="brand-mark">百</div>' +
        '<div class="brand-text"><div class="brand-name">青大百科</div>' +
        '<div class="brand-sub">QDU WIKI · 贴吧小应用</div></div>' +
      '</div>' +
      '<div class="spacer"></div>' +
      (opts.right || (
        '<button class="avatar" data-nav="#/me" aria-label="我的">' +
        (avatar ? '<img src="' + escAttr(avatar) + '" alt="">' : '我') +
        '</button>'
      )) +
    '</header>'
  );
}

function pageSummary(page) {
  const list = chunksOfPage(page);
  if (!list.length) return '';
  const first = list.find((c) => c.s && c.s.length > 30) || list[0];
  return excerpt(first.s, 88);
}

function dailyPage() {
  const cn = PAGES.filter((p) => !/^English/.test(p.c || ''));
  const pool = cn.length ? cn : PAGES;
  if (!pool.length) return null;
  const d = new Date();
  const seed = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate();
  return pool[seed % pool.length];
}

function hotPages(n) {
  const list = PAGES.filter((p) => !/^English/.test(p.c || ''));
  return list.slice().sort((a, b) => (b.n || 0) - (a.n || 0) || a.t.localeCompare(b.t, 'zh')).slice(0, n || 6);
}

Pages.home = function () {
  const daily = dailyPage();
  const todayRead = (State.dailyReset().read || 0);
  const signed = State.data.lastSign === todayKey();
  const quickCats = CATS.filter((c) => !/^English/.test(c.n || '')).slice(0, 6);
  const hots = hotPages(6);
  const lastPage = (State.data.history || []).map((id) => PAGE_BY_ID.get(id)).find(Boolean);

  const dailyHtml = daily ? (
    '<a class="daily" href="#/page/' + daily.i + '" data-nav="#/page/' + daily.i + '">' +
      '<div class="daily-cat">' + esc(daily.c) + '</div>' +
      '<div class="daily-title">' + esc(daily.t) + '</div>' +
      '<div class="daily-text">' + esc(pageSummary(daily)) + '</div>' +
      '<div class="daily-foot"><span class="tag tag-accent">今日推荐</span>' +
      '<span class="small muted">' + (daily.n || 1) + ' 个小节</span>' +
      '<span class="small" style="margin-left:auto;color:var(--brand)">阅读全文 →</span></div>' +
    '</a>'
  ) : emptyBox('📖', '暂无词条');

  return (
    topbarHtml() +
    '<div class="hero">' +
      '<div class="hero-kicker">QINGDAO UNIVERSITY · EST. 1909</div>' +
      '<div class="hero-title">青大百科</div>' +
      '<div class="hero-sub">把校园生活，写成一本随时能翻的书</div>' +
      '<div class="hero-stats">' +
        '<div class="hero-stat"><b>' + fmtNum(CHUNKS.length) + '</b><span>知识小节</span></div>' +
        '<div class="hero-stat"><b>' + fmtNum(PAGES.length) + '</b><span>百科页面</span></div>' +
        '<div class="hero-stat"><b>' + fmtNum(CATS.length) + '</b><span>主题分类</span></div>' +
      '</div>' +
    '</div>' +
    '<button class="searchbar" data-nav="#/search" style="width:calc(100% - 32px);text-align:left">' +
      ico('search', 17) + '<span>搜宿舍、食堂、选课、医保…</span><span class="kbd">/</span>' +
    '</button>' +
    '<div class="row wrap" style="justify-content:center;margin-top:9px;gap:7px">' +
      '<button class="chip" id="home-shake">🎲 摇一摇，随机翻一页</button>' +
      (lastPage ? '<button class="chip" data-nav="#/page/' + lastPage.i + '">📖 继续读《' + esc(lastPage.t) + '》</button>' : '') +
    '</div>' +
    '<div class="page">' +
      '<div class="section">' +
        '<div class="section-head"><div class="section-title">从哪里开始</div>' +
        '<div class="section-sub">按主题逛百科</div>' +
        '<button class="section-more" data-nav="#/categories">全部分类 →</button></div>' +
        '<div class="quick-grid">' +
          quickCats.map((c, i) => {
            const icons = ['🌱', '📚', '🏠', '🍜', '🧭', '🎓'];
            return '<button class="quick" data-nav="#/category/' + CATS.indexOf(c) + '">' +
              '<span class="q-icon">' + icons[i % icons.length] + '</span>' +
              '<span><span class="q-name">' + esc(c.n) + '</span><br><span class="q-count">' + c.c + ' 节 · ' +
              PAGES.filter((p) => p.c === c.n).length + ' 页</span></span></button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><div class="section-title">每日一词</div>' +
        '<div class="section-sub">每天认识一点青大</div></div>' +
        dailyHtml +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><div class="section-title">热门条目</div>' +
        '<div class="section-sub">新生最常翻的几页</div></div>' +
        '<div class="card card-flat" style="padding:4px 14px">' +
          '<div class="list">' + hots.map((p, i) => (
            '<button class="list-item" style="width:100%;text-align:left" data-nav="#/page/' + p.i + '">' +
              '<span class="list-num ' + (i < 3 ? 'top' : '') + '">' + pad2(i + 1) + '</span>' +
              '<span class="list-main"><span class="list-title">' + esc(p.t) + '</span>' +
              '<span class="list-desc">' + esc(pageSummary(p)) + '</span></span>' +
              '<span class="list-side">' + (p.n || 1) + ' 节</span>' +
            '</button>'
          )).join('') + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="section" id="home-updates" style="display:none">' +
        '<div class="section-head"><div class="section-title">最近更新</div>' +
        '<button class="section-more" data-nav="#/community?tab=subs">全部投稿 →</button></div>' +
        '<div id="home-updates-list"></div>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><div class="section-title">社区新鲜事</div>' +
        '<button class="section-more" data-nav="#/community">去社区 →</button></div>' +
        '<div id="home-feed"><div class="sk" style="height:64px"></div></div>' +
      '</div>' +

      '<div class="checkin">' +
        '<div class="flame">' + (signed ? '🔥' : '📅') + '</div>' +
        '<div class="c-main"><div class="c-title">' + (signed ? '今日已签到 · 连续 ' + State.data.streak + ' 天' : '每日签到，攒百科积分') + '</div>' +
        '<div class="c-sub">今日已读 ' + todayRead + ' 篇 · 积分 ' + fmtNum(State.data.points) + '</div></div>' +
        '<button class="btn btn-sm ' + (signed ? '' : 'btn-primary') + '" id="home-sign" ' + (signed ? 'disabled' : '') + '>' +
        (signed ? '已签' : '签到 +2') + '</button>' +
      '</div>' +

      '<div class="card" style="margin-top:10px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:38px;height:38px;border-radius:12px;background:var(--brand-soft);display:grid;place-items:center;color:var(--brand)">' + ico('ai', 19) + '</div>' +
        '<div style="flex:1"><div style="font-size:13px;font-weight:700">问一问青大百科</div>' +
        '<div class="tiny muted">不知道从哪查？用一句话问 AI</div></div>' +
        '<button class="btn btn-sm btn-soft" data-nav="#/ai">去提问</button>' +
      '</div>' +

      '<div class="tiny muted center" style="padding:20px 0 8px">数据来自 QDU-Wiki 开源百科 · 内容仅供学习参考<br>共 ' +
      fmtNum(CHUNKS.length) + ' 个知识小节，持续更新</div>' +
    '</div>'
  );
};

/* ---------- 摇一摇随机词条 ---------- */
const WIKI_GYRO = { on: false, last: null, cool: 0 };

function wikiRandomPage() {
  const pool = PAGES.filter((p) => !/^English/.test(p.c || ''));
  const list = pool.length ? pool : PAGES;
  if (!list.length) return;
  const p = list[Math.floor(Math.random() * list.length)];
  TB.haptic();
  Router.go('#/page/' + p.i);
}

function startWikiGyro() {
  if (WIKI_GYRO.on || !TB.has('startGyroscope')) return;
  try {
    if (TB.has('canUseGyroscope') && !TB.call('canUseGyroscope')) return;
    TB.call('startGyroscope', {
      interval: 0.05,
      xThreshold: 0.02,
      yThreshold: 0.02,
      zThreshold: 0.02,
      onChange(frame) {
        const now = Date.now();
        if (now - WIKI_GYRO.cool < 2500) { WIKI_GYRO.last = frame; return; }
        if (WIKI_GYRO.last) {
          const d = Math.abs(frame.x - WIKI_GYRO.last.x) + Math.abs(frame.y - WIKI_GYRO.last.y);
          if (d > 0.3) {
            WIKI_GYRO.cool = now;
            WIKI_GYRO.last = frame;
            toast('摇到一页新词条');
            wikiRandomPage();
            return;
          }
        }
        WIKI_GYRO.last = frame;
      },
      fail() { WIKI_GYRO.on = false; }
    });
    WIKI_GYRO.on = true;
  } catch { WIKI_GYRO.on = false; }
}

function stopWikiGyro() {
  if (WIKI_GYRO.on && TB.has('stopGyroscope')) {
    try { TB.call('stopGyroscope'); } catch { /* noop */ }
  }
  WIKI_GYRO.on = false;
  WIKI_GYRO.last = null;
}

function updateTypeName(t) {
  return ({ correct: '纠错', add: '补充', new: '新词条', other: '建议' })[t] || '建议';
}

Pages.home.after = function () {
  const signBtn = $('#home-sign');
  if (signBtn && !signBtn.disabled) {
    signBtn.onclick = () => {
      const r = signInToday();
      if (r.already) { toast('今天已经签过啦'); return; }
      toast('签到成功 +' + r.gain + ' 积分 · 连续 ' + r.streak + ' 天');
      render();
    };
  }
  const shake = $('#home-shake');
  if (shake) {
    shake.onclick = () => wikiRandomPage();
    setTimeout(() => {
      if (Router.parse().name !== 'home') return;
      try { startWikiGyro(); } catch { /* noop */ }
    }, 1200);
  }
  // 社区动态
  WikiCloud.feed(3).then((list) => {
    const box = $('#home-feed');
    if (!box) return;
    if (!list.length) {
      box.innerHTML = '<div class="card card-flat"><div class="small muted center" style="padding:6px 0">还没有讨论，去词条页留下第一条评论吧</div></div>';
      return;
    }
    box.innerHTML = list.map((x) => {
      const title = (x.thread && x.thread.title || '').replace(/^【百科讨论】/, '');
      const pageId = x.thread && x.thread.resource && x.thread.resource.page;
      return '<div class="card card-flat" style="padding:12px 14px;margin-bottom:8px"' +
        (pageId != null ? ' data-nav="#/page/' + pageId + '"' : '') + '>' +
        '<div class="row"><span class="tag">' + esc(title || '百科讨论') + '</span>' +
        '<span class="tiny muted" style="margin-left:auto">' + timeAgo(x.comment.created_at) + '</span></div>' +
        '<div style="font-size:12px;color:var(--ink-2);margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' +
        esc(plainText(x.comment.content).slice(0, 80)) + '</div>' +
        '<div class="tiny muted" style="margin-top:4px">' + esc(x.comment.author || '同学') + '</div>' +
        '</div>';
    }).join('');
  }).catch(() => {
    const box = $('#home-feed');
    if (box) box.innerHTML = '<div class="card card-flat"><div class="small muted center" style="padding:6px 0">社区连接中…</div></div>';
  });

  // 最近更新：让读者看到词条正在被持续修订
  WikiCloud.recentSubmissions(20).then((list) => {
    const section = $('#home-updates');
    const box = $('#home-updates-list');
    if (!section || !box) return;
    const seen = new Set();
    const items = [];
    for (const r of list) {
      const res = r.resource || {};
      const pid = res.page;
      if (pid == null || pid === '' || seen.has(String(pid))) continue;
      const page = PAGE_BY_ID.get(Number(pid));
      if (!page) continue;
      seen.add(String(pid));
      items.push({ r, page, res });
      if (items.length >= 5) break;
    }
    if (!items.length) return;
    section.style.display = '';
    box.innerHTML = '<div class="card card-flat" style="padding:2px 14px">' + items.map(({ r, page, res }) => (
      '<button class="update-item" data-nav="#/page/' + page.i + '">' +
        '<span class="u-tag">' + esc(updateTypeName(res.type)) + '</span>' +
        '<span class="u-main"><span class="u-name">' + esc(page.t) + '</span>' +
        '<span class="u-meta">' + esc(res.chunkTitle || page.c) + ' · ' + timeAgo(r.created_at) + '</span></span>' +
        '<span class="u-like">👍 ' + (r.likes || 0) + '</span>' +
      '</button>'
    )).join('') + '</div>';
  }).catch(() => { /* 静默 */ });
};

/* ---------- 分类 ---------- */
Pages.categories = function () {
  const cn = CATS.filter((c) => !/^English/.test(c.n || ''));
  const en = CATS.filter((c) => /^English/.test(c.n || ''));
  const max = Math.max.apply(null, CATS.map((c) => c.c || 1));
  const card = (c, idx) => (
    '<button class="cat-card" data-nav="#/category/' + idx + '">' +
      '<span class="c-name">' + esc(c.n) + '</span>' +
      '<span class="c-meta">' + PAGES.filter((p) => p.c === c.n).length + ' 个页面 · ' + c.c + ' 个小节</span>' +
      '<span class="c-bar"><i style="width:' + Math.round((c.c / max) * 100) + '%"></i></span>' +
    '</button>'
  );
  return (
    topbarHtml() +
    '<div class="page">' +
      '<div class="section-head" style="margin-top:16px"><div class="section-title">分类浏览</div>' +
      '<div class="section-sub">像翻书一样逛校园</div></div>' +
      '<div class="cat-grid">' + cn.map((c) => card(c, CATS.indexOf(c))).join('') + '</div>' +
      (en.length ? '<div class="section-head" style="margin-top:24px"><div class="section-title">English</div>' +
        '<div class="section-sub">英文版条目</div></div><div class="cat-grid">' +
        en.map((c) => card(c, CATS.indexOf(c))).join('') + '</div>' : '') +
    '</div>'
  );
};

Pages.category = function (route) {
  const idx = Number(route.args[0]);
  const cat = CATS[idx];
  if (!cat) return '<div class="page" style="padding-top:60px">' + emptyBox('🧭', '分类不存在') + '</div>';
  const list = PAGES.filter((p) => p.c === cat.n);
  return (
    '<div class="detail-top"><button class="icon-btn" data-nav="back" aria-label="返回">' + ico('back', 18) + '</button>' +
      '<div class="grow"><div class="detail-top-title">' + esc(cat.n) + '</div></div>' +
      '<button class="icon-btn" data-nav="#/search" aria-label="搜索">' + ico('search', 17) + '</button>' +
    '</div>' +
    '<div class="page">' +
      '<div style="padding:10px 0 4px"><div class="article-cat">CATEGORY · ' + cat.c + ' SECTIONS</div>' +
      '<div class="article-title" style="font-size:25px">' + esc(cat.n) + '</div>' +
      '<div class="small muted">' + list.length + ' 个页面，共 ' + cat.c + ' 个知识小节</div></div>' +
      '<div class="section">' +
        list.map((p) => (
          '<button class="card card-link" style="width:100%;text-align:left;margin-bottom:9px" data-nav="#/page/' + p.i + '">' +
            '<div class="row"><span class="tag">' + (p.n || 1) + ' 节</span>' +
            '<span class="tiny muted" style="margin-left:auto">' + esc(p.u || '') + '</span></div>' +
            '<div style="font-family:var(--serif);font-size:17px;font-weight:700;margin:7px 0 5px">' + esc(p.t) + '</div>' +
            '<div class="small" style="color:var(--ink-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' +
            esc(pageSummary(p)) + '</div>' +
          '</button>'
        )).join('') +
      '</div>' +
    '</div>'
  );
};

/* ---------- 搜索 ---------- */
const SEARCH_HISTORY_KEY = 'qdu_wiki_search_history_v1';
const HOT_WORDS = ['宿舍', '食堂', '选课', '转专业', '医保', '校园网', '军训', '快递', '图书馆', '奖学金'];

function searchHistory() {
  const list = Store.get(SEARCH_HISTORY_KEY, []);
  return Array.isArray(list) ? list.slice(0, 10) : [];
}
function pushSearchHistory(q) {
  const t = String(q || '').trim();
  if (!t) return;
  const list = searchHistory().filter((x) => x !== t);
  list.unshift(t);
  Store.set(SEARCH_HISTORY_KEY, list.slice(0, 10));
}

Pages.search = function (route) {
  const q = route.query.q || '';
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = q ? searchChunks(q, 60) : [];
  const pageHits = q ? searchPages(q, 8) : [];
  const hist = searchHistory();
  const pageResults = pageHits.length ? (
    '<div class="section"><div class="section-head"><div class="section-title" style="font-size:15px">相关页面</div></div>' +
    pageHits.map(({ p }) => (
      '<button class="related-item" style="width:100%;text-align:left;margin-bottom:7px" data-nav="#/page/' + p.i + '">' +
        '<span class="r-ico">' + ico('book', 16) + '</span>' +
        '<span class="r-main"><span class="r-name">' + highlight(p.t, terms) + '</span>' +
        '<span class="r-meta">' + esc(p.c) + ' · ' + (p.n || 1) + ' 节</span></span>' +
        ico('chevron', 14) +
      '</button>'
    )).join('') + '</div>'
  ) : '';

  return (
    topbarHtml({ right: '<button class="icon-btn" data-nav="#/me" aria-label="我的">' + ico('user', 17) + '</button>' }) +
    '<div class="search-head">' +
      '<div class="search-input-wrap">' +
        '<span class="icon">' + ico('search', 18) + '</span>' +
        '<input class="input search-input" id="search-input" type="search" enterkeyhint="search" ' +
          'placeholder="搜词条、页面、分类…" value="' + escAttr(q) + '">' +
        (q ? '<button class="search-clear" id="search-clear" aria-label="清空">✕</button>' : '') +
      '</div>' +
    '</div>' +
    '<div class="page">' +
      (!q ? (
        '<div class="section">' +
          '<div class="section-head"><div class="section-title" style="font-size:15px">大家都在搜</div></div>' +
          '<div class="hotwords">' + HOT_WORDS.map((w) =>
            '<button class="chip" data-search-word="' + escAttr(w) + '">' + esc(w) + '</button>').join('') + '</div>' +
        '</div>' +
        (hist.length ? '<div class="section"><div class="section-head"><div class="section-title" style="font-size:15px">搜索历史</div>' +
          '<button class="section-more" id="clear-history">清空</button></div>' +
          '<div class="hotwords">' + hist.map((w) =>
          '<button class="chip" data-search-word="' + escAttr(w) + '">' + esc(w) + '</button>').join('') + '</div></div>' : '') +
        '<div class="section"><div class="card" style="text-align:center;padding:22px 16px">' +
          '<div style="font-size:26px">🔎</div>' +
          '<div class="small" style="margin-top:6px;color:var(--ink-2)">输入关键词，一次搜遍 ' + CHUNKS.length + ' 个知识小节</div>' +
          '<div class="tiny muted" style="margin-top:3px">支持多个关键词，用空格分隔</div>' +
        '</div></div>'
      ) : (
        pageResults +
        '<div class="search-meta">找到 ' + hits.length + ' 条相关内容' + (hits.length >= 60 ? '（仅显示前 60 条）' : '') + '</div>' +
        (hits.length ? hits.map(({ c }) => {
          const p = pageOfChunk(c);
          return '<button class="hit" style="width:100%;text-align:left" data-nav="#/page/' + c.pg + '?c=' + c.i + '">' +
            '<div class="hit-title">' + highlight(c.t, terms) + '</div>' +
            '<div class="hit-path">' + highlight((p ? p.t : c.p) + ' · ' + c.c, terms) + '</div>' +
            '<div class="hit-text">' + highlight(excerpt(c.s, 110), terms) + '</div>' +
          '</button>';
        }).join('') : emptyBox('🫥', '没有找到「' + q + '」相关内容，换个词试试') +
          '<div class="center" style="margin-top:12px"><button class="btn btn-sm btn-primary" id="search-request">求补充「' + esc(q) + '」</button></div>')
      )) +
    '</div>'
  );
};

Pages.search.after = function (route) {
  const input = $('#search-input');
  if (input) {
    if (!route.query.q) {
      setTimeout(() => { try { input.focus(); } catch { /* noop */ } }, 180);
    }
    const run = debounce(() => {
      const q = input.value.trim();
      if (q) pushSearchHistory(q);
      Router.go('#/search' + (q ? '?q=' + encodeURIComponent(q) : ''), true);
    }, 380);
    input.addEventListener('input', run);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = input.value.trim();
        if (q) { pushSearchHistory(q); Router.go('#/search?q=' + encodeURIComponent(q), true); }
      }
    });
    setTimeout(() => {
      try { const v = input.value; input.setSelectionRange(v.length, v.length); } catch { /* noop */ }
    }, 220);
  }
  const clear = $('#search-clear');
  if (clear) clear.onclick = () => Router.go('#/search');
  $$('[data-search-word]').forEach((btn) => {
    btn.onclick = () => {
      const w = btn.getAttribute('data-search-word');
      pushSearchHistory(w);
      Router.go('#/search?q=' + encodeURIComponent(w));
    };
  });
  const ch = $('#clear-history');
  if (ch) ch.onclick = () => { Store.set(SEARCH_HISTORY_KEY, []); render(); };
  const req = $('#search-request');
  if (req) req.onclick = () => openNewTopicSubmit(route.query.q || '');
};
