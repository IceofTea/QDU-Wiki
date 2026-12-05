/* ============================================================
   40 · 工具总览 / 通知 / 全局搜索 / 绩点 / 记账
   ============================================================ */

const TOOL_SEARCH_KEY = 'qdu_nav_tool_q_v1';
let TOOL_Q = '';

function toolStat() {
  return [
    { n: fmtNum(DATA.stats.courses), l: '课程' },
    { n: fmtNum(DATA.stats.rooms), l: '教室' },
    { n: fmtNum(NOTICES.length), l: '通知' },
    { n: fmtNum((DATA.canteens && DATA.canteens.canteens ? DATA.canteens.canteens.length : 21)), l: '食堂' }
  ];
}

Pages.tools = function () {
  const groups = [];
  const order = ['学习', '服务', '生活', '健康', '游戏'];
  const recent = (State.data.recentTools || [])
    .map((id) => APPS.find((a) => appHref(a.id) === '#/tool/' + id))
    .filter(Boolean)
    .filter((a, i, arr) => arr.findIndex((x) => x.id === a.id) === i)
    .slice(0, 4);
  const quickExtra = [
    { id: 'search', title: '全局搜索', desc: '课程 / 通知 / 问答', icon: '🔎', color: '#145c86', href: '#/search', group: '服务' },
    { id: 'rank', title: '贡献榜', desc: '看看谁在建设校园', icon: '🏆', color: '#b8862e', href: '#/rank', group: '服务' },
    { id: 'about', title: '关于', desc: '数据来源与致谢', icon: 'ℹ️', color: '#5d6b7a', href: '#/about', group: '服务' }
  ];
  const all = APPS.map((a) => Object.assign({}, a, { href: appHref(a.id) })).concat(quickExtra);
  for (const g of order) {
    const list = all.filter((a) => a.group === g);
    if (list.length) groups.push({ name: g, list });
  }
  const rest = all.filter((a) => order.indexOf(a.group) < 0);
  if (rest.length) groups.push({ name: '更多', list: rest });

  return navTopbar({
    right: '<button class="icon-btn" data-nav="#/search" aria-label="搜索">' + ico('search', 19) + '</button>' +
      '<button class="avatar" data-nav="#/me" aria-label="我的">' + (TB.avatar() ? '<img src="' + escAttr(TB.avatar()) + '" alt="">' : '我') + '</button>'
  }) +
    '<div class="page">' +
      '<div class="section-head" style="margin-top:14px"><div class="section-title">工具</div>' +
        '<div class="section-sub">' + (all.length) + ' 个校园服务</div></div>' +
      (recent.length ? '<div style="margin:2px 0 10px">' +
        '<div class="tiny muted" style="margin-bottom:6px">最近使用</div>' +
        '<div class="row wrap" style="gap:7px">' + recent.map((a) =>
          '<button class="chip" data-nav="' + appHref(a.id) + '">' + a.icon + ' ' + esc(a.title) + '</button>').join('') +
        '</div></div>' : '') +
      '<div class="search-input-wrap">' +
        '<span class="icon">' + ico('search', 17) + '</span>' +
        '<input class="input search-input" id="tool-search" placeholder="搜工具，如「绩点」「空教室」「吃什么」" value="' + escAttr(TOOL_Q) + '">' +
        (TOOL_Q ? '<button class="search-clear" id="tool-search-clear">✕</button>' : '') +
      '</div>' +
      '<div id="tool-results" style="margin-top:12px">' + toolsBodyHtml(groups) + '</div>' +

      '<div class="section" style="margin-top:18px">' +
        '<div class="section-head"><div class="section-title" style="font-size:15px">校园数据</div>' +
          '<div class="section-sub">实时同步</div></div>' +
        '<div class="card" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center;padding:14px 8px">' +
          toolStat().map((s) => '<div><div style="font-family:var(--serif);font-size:19px;font-weight:800;color:var(--brand)">' + s.n + '</div>' +
            '<div class="tiny muted">' + s.l + '</div></div>').join('') +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-top:14px;background:linear-gradient(120deg,var(--brand-soft),var(--paper-2));border-color:transparent">' +
        '<div class="row" style="gap:10px"><div style="font-size:22px">💡</div><div style="flex:1">' +
        '<div style="font-size:13px;font-weight:700">没找到想要的工具？</div>' +
        '<div class="tiny muted" style="margin-top:3px">去校园墙提需求，或直接问智能助手</div></div>' +
        '<button class="btn btn-sm btn-primary" data-nav="#/ai">问助手</button></div>' +
      '</div>' +

      '<div class="tiny muted center" style="padding:22px 0 12px;line-height:1.8">工具有数据来自教务处、后勤与公开资料<br>' +
        '非官方 · 仅供参考 · 以学校最新通知为准</div>' +
    '</div>';
};

function toolTileHtml(a) {
  const inner = '<span class="t-icon">' + (a.icon || '🔧') + '</span>' +
    '<span class="t-name">' + esc(a.title) + '</span>' +
    '<span class="t-desc">' + esc(a.desc || '') + '</span>';
  const href = a.href || appHref(a.id);
  return '<button class="tool-tile" data-nav="' + escAttr(href) + '">' + inner + '</button>';
}

function toolsBodyHtml(groups) {
  const q = TOOL_Q.trim().toLowerCase();
  if (q) {
    const list = APPS.concat([
      { id: 'search', title: '全局搜索', desc: '课程 / 通知 / 问答', icon: '🔎', group: '服务' },
      { id: 'rank', title: '贡献榜', desc: '看看谁在建设校园', icon: '🏆', group: '服务' },
      { id: 'about', title: '关于', desc: '数据来源与致谢', icon: 'ℹ️', group: '服务' }
    ]).filter((a) => (a.title + ' ' + (a.desc || '') + ' ' + (a.group || '')).toLowerCase().indexOf(q) >= 0);
    if (!list.length) return emptyBox('🔍', '没有匹配「' + TOOL_Q + '」的工具');
    return '<div class="tool-grid">' + list.map(toolTileHtml).join('') + '</div>';
  }
  return groups.map((g) => (
    '<div class="section" style="margin:14px 0 18px">' +
      '<div class="section-head"><div class="section-title" style="font-size:15px">' + esc(g.name) + '</div>' +
      '<div class="section-sub">' + g.list.length + ' 个</div></div>' +
      '<div class="tool-grid">' + g.list.map(toolTileHtml).join('') + '</div>' +
    '</div>'
  )).join('');
}

Pages.tools.after = function () {
  const input = $('#tool-search');
  if (input) {
    input.addEventListener('input', debounce(() => {
      TOOL_Q = input.value;
      const box = $('#tool-results');
      const groups = [];
      const order = ['学习', '服务', '生活', '健康', '游戏'];
      const all = APPS.map((a) => Object.assign({}, a, { href: appHref(a.id) }));
      for (const g of order) {
        const list = all.filter((a) => a.group === g);
        if (list.length) groups.push({ name: g, list });
      }
      if (box) box.innerHTML = toolsBodyHtml(groups);
    }, 160));
  }
  const clear = $('#tool-search-clear');
  if (clear) clear.onclick = () => { TOOL_Q = ''; render(); };
};

/* ---------- 通知 ---------- */
let NOTICE_Q = '';
let NOTICE_YEAR = 'all';
let NOTICE_STAR_ONLY = false;

function noticeKey(n) {
  return String(n.d || '') + '|' + String(n.t || '').slice(0, 30);
}
function noticeDaysAgo(n) {
  const d = String(n.d || '');
  if (!/^\d{4}-\d{2}-\d{2}/.test(d)) return 999;
  return Math.floor((Date.now() - new Date(d.slice(0, 10) + 'T00:00:00').getTime()) / 86400000);
}
function recentUnreadNotices() {
  const read = State.data.noticeRead || {};
  return NOTICES.filter((n) => {
    const days = noticeDaysAgo(n);
    return days >= 0 && days <= 30 && !read[noticeKey(n)];
  });
}
function unreadNoticeCount() { return recentUnreadNotices().length; }
function markNoticeRead(n) {
  if (!n) return;
  State.data.noticeRead = State.data.noticeRead || {};
  State.data.noticeRead[noticeKey(n)] = 1;
  State.save();
}

Pages.notices = function () {
  const years = Array.from(new Set(NOTICES.map((n) => String(n.d || '').slice(0, 4)).filter(Boolean))).sort().reverse();
  const list = noticeFiltered();
  const unread = unreadNoticeCount();
  return '<div class="detail-top">' +
      '<button class="icon-btn" data-nav="back" aria-label="返回">' + ico('back', 18) + '</button>' +
      '<div class="grow"><div class="detail-top-title" style="opacity:1">教务处通知</div></div>' +
      '<button class="icon-btn" id="notice-home" aria-label="首页">' + ico('home', 17) + '</button>' +
    '</div>' +
    '<div class="page" style="padding-top:4px">' +
      '<div class="row" style="padding:2px 0 8px"><div class="tiny muted" id="notice-unread">' +
        (unread ? unread + ' 条未读 · 最近 30 天' : '最近 30 天通知已读完') + '</div>' +
        (unread ? '<button class="section-more" id="notice-read-all">全部已读</button>' : '') +
      '</div>' +
      '<div class="search-input-wrap">' +
        '<span class="icon">' + ico('search', 17) + '</span>' +
        '<input class="input search-input" id="notice-search" placeholder="搜通知标题…" value="' + escAttr(NOTICE_Q) + '">' +
      '</div>' +
      '<div class="chips" style="margin-top:10px">' +
        '<button class="chip ' + (NOTICE_YEAR === 'all' ? 'active' : '') + '" data-notice-year="all">全部</button>' +
        years.map((y) => '<button class="chip ' + (NOTICE_YEAR === y ? 'active' : '') + '" data-notice-year="' + y + '">' + y + ' 年</button>').join('') +
        '<button class="chip ' + (NOTICE_STAR_ONLY ? 'active' : '') + '" data-notice-star-only="1">⭐ 收藏</button>' +
      '</div>' +
      '<div class="tiny muted" style="padding:8px 2px">共 ' + list.length + ' 条 · 数据来自青岛大学教务处</div>' +
      '<div class="card card-flat" id="notice-list" style="padding:2px 14px">' + noticeListHtml(list) + '</div>' +
      '<div class="tiny muted center" style="padding:18px 0 12px">点击条目查看标题与原文入口<br>以教务处官网发布为准</div>' +
    '</div>';
};

function noticeFiltered() {
  const q = NOTICE_Q.trim().toLowerCase();
  const stars = State.data.noticeStar || {};
  return NOTICES.filter((n) => {
    if (NOTICE_YEAR !== 'all' && String(n.d || '').slice(0, 4) !== NOTICE_YEAR) return false;
    if (NOTICE_STAR_ONLY && !stars[noticeKey(n)]) return false;
    if (q && String(n.t || '').toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
}

function noticeListHtml(list) {
  if (!list.length) return emptyBox('📭', NOTICE_STAR_ONLY ? '还没有收藏的通知' : '没有找到相关通知');
  const stars = State.data.noticeStar || {};
  return list.map((n, i) => {
    const d = String(n.d || '');
    const days = noticeDaysAgo(n);
    const unread = days >= 0 && days <= 30 && !(State.data.noticeRead || {})[noticeKey(n)];
    const starred = !!stars[noticeKey(n)];
    return '<button class="notice-item" style="width:100%;text-align:left" data-notice="' + i + '">' +
      '<span class="notice-date"><b>' + esc(d.slice(8, 10) || '·') + '</b>' + esc(d.slice(5, 7) || '—') + '月</span>' +
      '<span class="notice-main"><span class="notice-title">' + (unread ? '<i class="notice-dot"></i>' : '') + esc(n.t) + '</span>' +
      '<span class="notice-src">' + esc(d) + ' · 教务处</span></span>' +
      '<span class="notice-star' + (starred ? ' on' : '') + '" data-notice-star="' + i + '" role="button" aria-label="' + (starred ? '取消收藏' : '收藏') + '">' + (starred ? '★' : '☆') + '</span>' +
      '<span class="menu-arrow">›</span></button>';
  }).join('');
}

Pages.notices.after = function () {
  const home = $('#notice-home');
  if (home) home.onclick = () => Router.go('#/home');
  const input = $('#notice-search');
  if (input) {
    input.addEventListener('input', debounce(() => {
      NOTICE_Q = input.value;
      const list = noticeFiltered();
      const box = $('#notice-list');
      if (box) box.innerHTML = noticeListHtml(list);
      bindNoticeItems();
    }, 200));
  }
  $$('[data-notice-year]').forEach((btn) => {
    btn.onclick = () => { NOTICE_YEAR = btn.getAttribute('data-notice-year'); render(); };
  });
  const starOnly = $('[data-notice-star-only]');
  if (starOnly) starOnly.onclick = () => { NOTICE_STAR_ONLY = !NOTICE_STAR_ONLY; render(); };
  const readAll = $('#notice-read-all');
  if (readAll) readAll.onclick = () => {
    State.data.noticeRead = State.data.noticeRead || {};
    for (const n of NOTICES) State.data.noticeRead[noticeKey(n)] = 1;
    State.save();
    toast('已全部标为已读');
    render();
  };
  bindNoticeItems();
};

function bindNoticeItems() {
  $$('[data-notice]').forEach((btn) => {
    btn.onclick = () => {
      const n = noticeFiltered()[Number(btn.getAttribute('data-notice'))];
      if (n) openNotice(n, btn);
    };
  });
  $$('[data-notice-star]').forEach((el) => {
    el.onclick = (e) => {
      e.stopPropagation();
      e.preventDefault();
      const n = noticeFiltered()[Number(el.getAttribute('data-notice-star'))];
      if (!n) return;
      const key = noticeKey(n);
      State.data.noticeStar = State.data.noticeStar || {};
      if (State.data.noticeStar[key]) delete State.data.noticeStar[key];
      else State.data.noticeStar[key] = 1;
      State.save();
      render();
      toast(State.data.noticeStar[key] ? '已收藏通知' : '已取消收藏');
    };
  });
}

function openNotice(n, btn) {
  markNoticeRead(n);
  if (btn) {
    const dot = btn.querySelector('.notice-dot');
    if (dot) dot.remove();
    const left = unreadNoticeCount();
    const label = $('#notice-unread');
    if (label) label.textContent = left ? left + ' 条未读 · 最近 30 天' : '最近 30 天通知已读完';
    const all = $('#notice-read-all');
    if (!left && all) all.remove();
  }
  const body = '<div style="font-size:17px;font-weight:800;line-height:1.5">' + esc(n.t) + '</div>' +
    '<div class="row" style="gap:8px;margin:10px 0 4px"><span class="tag">📢 教务处</span>' +
    '<span class="tiny muted">' + esc(n.d || '') + '</span></div>' +
    '<div class="divider"></div>' +
    '<div class="small muted" style="line-height:1.9">本应用仅同步通知标题与原文链接，完整内容请前往教务处官网查看。<br>' +
    '如链接失效，可在教务处「通知公告」栏目按日期查找。</div>' +
    (n.u ? '<div class="card card-flat" style="margin-top:12px;word-break:break-all"><div class="tiny muted">原文链接</div>' +
      '<div class="small" style="margin-top:4px;color:var(--brand-2)">' + esc(n.u) + '</div></div>' : '');
  openModal(modalShell('通知详情', body,
    '<button class="btn" id="notice-copy">复制标题</button>' +
    (n.u ? '<button class="btn btn-primary" id="notice-open">查看原文</button>' : '<button class="btn" onclick="closeModal()">关闭</button>')
  ), {
    onMount(card) {
      const copy = card.querySelector('#notice-copy');
      if (copy) copy.onclick = () => copyText(n.t);
      const open = card.querySelector('#notice-open');
      if (open) open.onclick = () => openExternal(n.u);
    }
  });
}

/* ---------- 全局搜索 ---------- */
const SEARCH_HISTORY_KEY = 'qdu_nav_search_history_v1';
let GLOBAL_Q = '';

Pages.search = function () {
  const history = Store.get(SEARCH_HISTORY_KEY, []);
  return '<div class="detail-top">' +
      '<button class="icon-btn" data-nav="back" aria-label="返回">' + ico('back', 18) + '</button>' +
      '<div class="grow"><div class="detail-top-title" style="opacity:1">全局搜索</div></div>' +
      '<button class="icon-btn" id="search-clear-history" aria-label="清空历史">' + ico('close', 16) + '</button>' +
    '</div>' +
    '<div class="page" style="padding-top:4px">' +
      '<div class="search-input-wrap">' +
        '<span class="icon">' + ico('search', 17) + '</span>' +
        '<input class="input search-input" id="global-search" placeholder="课程 / 教师 / 教室 / 通知 / 问题" value="' + escAttr(GLOBAL_Q) + '" autofocus>' +
      '</div>' +
      '<div id="global-results" style="margin-top:12px">' + globalResultsHtml() + '</div>' +
      (history.length && !GLOBAL_Q ? '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">最近搜索</div>' +
        '<button class="section-more" id="search-history-clear">清空</button></div>' +
        '<div class="hotwords">' + history.slice(0, 12).map((h) => '<button class="chip" data-history="' + escAttr(h) + '">' + esc(h) + '</button>').join('') + '</div></div>' : '') +
      '<div class="tiny muted center" style="padding:18px 0">支持多关键词，用空格分隔</div>' +
    '</div>';
};

function saveSearchHistory(q) {
  const k = String(q || '').trim();
  if (!k) return;
  const arr = Store.get(SEARCH_HISTORY_KEY, []).filter((x) => x !== k);
  arr.unshift(k);
  Store.set(SEARCH_HISTORY_KEY, arr.slice(0, 20));
}

function globalResultsHtml() {
  const q = GLOBAL_Q.trim();
  if (!q) {
    const hot = ['高等数学', '计算机', '博学楼', '选课', '空教室', '奖学金', '放假', '食堂'];
    return '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">试试搜索</div></div>' +
      '<div class="hotwords">' + hot.map((h) => '<button class="chip" data-history="' + escAttr(h) + '">' + esc(h) + '</button>').join('') + '</div></div>' +
      '<div class="card" style="margin-top:12px;display:flex;gap:12px;align-items:center">' +
      '<div style="font-size:24px">💡</div><div class="small muted" style="flex:1;line-height:1.7">输入课程名可查上课时间与教室；输入教师名可查其全部课程；输入「空教室」「吃什么」可直达工具。</div></div>';
  }
  saveSearchHistory(q);
  const courses = searchCourses(q, 20);
  const notices = searchNotices(q, 8);
  const faqs = FAQ.filter((f) => (f.q + ' ' + (f.a || '') + ' ' + (f.patterns || []).join(' ')).toLowerCase().indexOf(q.toLowerCase()) >= 0).slice(0, 5);
  const apps = searchApps(q).slice(0, 6);
  if (!courses.length && !notices.length && !faqs.length && !apps.length) {
    return emptyBox('🫥', '没有找到「' + q + '」') +
      '<div class="center" style="margin-top:12px"><button class="btn btn-soft" data-nav="#/ai">问问智能助手</button></div>' +
      '<div class="center" style="margin-top:8px"><button class="btn btn-sm btn-soft" id="search-wall">去校园墙搜「' + esc(q) + '」</button></div>';
  }
  let html = '';
  if (apps.length) {
    html += '<div class="section" style="margin-top:0"><div class="section-head"><div class="section-title" style="font-size:14px">工具</div></div>' +
      '<div class="tool-grid">' + apps.map(toolTileHtml).join('') + '</div></div>';
  }
  if (courses.length) {
    html += '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">课程</div>' +
      '<div class="section-sub">' + courses.length + ' 条' + (courses.length >= 20 ? '+' : '') + '</div></div>' +
      courses.slice(0, 10).map((c) => courseCard(c, { addable: true })).join('') + '</div>';
  }
  if (notices.length) {
    html += '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">通知</div></div>' +
      notices.map((n) => '<button class="list-item" style="width:100%;text-align:left" data-search-notice>' +
        '<div class="list-main"><div class="list-title" style="font-size:13px">' + esc(n.t) + '</div>' +
        '<div class="list-desc">' + esc(n.d) + ' · 教务处</div></div></button>').join('') + '</div>';
  }
  if (faqs.length) {
    html += '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">常见问题</div></div>' +
      faqs.map((f) => '<button class="list-item" style="width:100%;text-align:left" data-search-faq="' + escAttr(f.q) + '">' +
        '<div class="list-main"><div class="list-title" style="font-size:13px">' + esc(f.q) + '</div>' +
        '<div class="list-desc">' + esc(String(f.a || '').slice(0, 70)) + '</div></div></button>').join('') + '</div>';
  }
  return html;
}

Pages.search.after = function () {
  const input = $('#global-search');
  const draw = () => {
    saveSearchHistory(GLOBAL_Q);
    const box = $('#global-results');
    if (box) box.innerHTML = globalResultsHtml();
    bindCourseCards();
    $$('[data-search-faq]').forEach((btn) => {
      btn.onclick = () => openFaqAnswer(btn.getAttribute('data-search-faq'));
    });
    $$('[data-search-notice]').forEach((btn) => {
      btn.onclick = () => { Router.go('#/notices'); };
    });
    $$('[data-history]').forEach((btn) => {
      btn.onclick = () => { GLOBAL_Q = btn.getAttribute('data-history'); Router.go('#/search'); render(); };
    });
    const wallBtn = $('#search-wall');
    if (wallBtn) wallBtn.onclick = () => {
      if (typeof WALL !== 'undefined') {
        WALL.q = GLOBAL_Q.trim();
        WALL.tag = 'all';
      }
      Router.go('#/wall');
    };
  };
  if (input) {
    setTimeout(() => { try { input.focus(); } catch { /* noop */ } }, 200);
    input.addEventListener('input', debounce(() => { GLOBAL_Q = input.value; draw(); }, 220));
  }
  const clear = $('#search-clear-history');
  if (clear) clear.onclick = () => {
    Store.set(SEARCH_HISTORY_KEY, []);
    toast('已清空搜索历史');
    render();
  };
  const clear2 = $('#search-history-clear');
  if (clear2) clear2.onclick = () => { Store.set(SEARCH_HISTORY_KEY, []); toast('已清空'); render(); };
  $$('[data-history]').forEach((btn) => {
    btn.onclick = () => { GLOBAL_Q = btn.getAttribute('data-history'); render(); };
  });
  bindCourseCards();
  $$('[data-search-faq]').forEach((btn) => {
    btn.onclick = () => openFaqAnswer(btn.getAttribute('data-search-faq'));
  });
  $$('[data-search-notice]').forEach((btn) => {
    btn.onclick = () => Router.go('#/notices');
  });
};

/* ---------- 工具子路由 ---------- */
Pages.tool = function (route) {
  const sub = route.args[0] || '';
  if (sub === 'gpa') return gpaPage();
  if (sub === 'ledger') return ledgerPage();
  if (sub === 'physical') return physicalPage();
  if (sub === 'eat') return eatPage();
  if (sub === 'canteen') return canteenPage();
  if (sub === 'official') return officialPage();
  if (sub === 'quiz') return quizPage();
  if (sub === 'faq') return faqPage();
  if (sub === 'campus') return campusPage();
  if (sub === 'life') return lifePage();
  return navTopbar() + '<div class="page">' + emptyBox('🧰', '工具不存在') + '</div>';
};

Pages.tool.after = function (route) {
  const sub = route.args[0] || '';
  if (sub) {
    const app = APPS.find((a) => appHref(a.id) === '#/tool/' + sub);
    const cur = State.data.recentTools || [];
    if (app && cur[0] !== app.id) {
      State.data.recentTools = [app.id].concat(cur.filter((x) => x !== app.id)).slice(0, 8);
      State.save();
    }
  }
  if (sub === 'gpa') return gpaAfter();
  if (sub === 'ledger') return ledgerAfter();
  if (sub === 'physical') return physicalAfter();
  if (sub === 'eat') return eatAfter();
  if (sub === 'canteen') return canteenAfter();
  if (sub === 'official') return officialAfter();
  if (sub === 'quiz') return quizAfter();
  if (sub === 'faq') return faqAfter();
  if (sub === 'campus') return campusAfter();
  if (sub === 'life') return lifeAfter();
};

function toolTop(title, sub, right) {
  return '<div class="detail-top">' +
    '<button class="icon-btn" data-nav="back" aria-label="返回">' + ico('back', 18) + '</button>' +
    '<div class="grow"><div class="detail-top-title" style="opacity:1">' + esc(title) + '</div>' +
    (sub ? '<div style="font-size:10px;color:var(--ink-3);margin-top:1px">' + esc(sub) + '</div>' : '') + '</div>' +
    (right || '') +
  '</div>';
}

/* ---------- 绩点 ---------- */
const GPA_RULES = [
  [90, 4.0], [85, 3.7], [82, 3.3], [78, 3.0], [75, 2.7],
  [72, 2.3], [68, 2.0], [64, 1.5], [60, 1.0], [0, 0]
];
function scoreToPoint(score) {
  const s = Number(score);
  if (!isFinite(s)) return 0;
  for (const [min, p] of GPA_RULES) if (s >= min) return p;
  return 0;
}
function gpaSummary() {
  const list = (State.data.gpa || []).filter((x) => x && Number(x.credit) > 0);
  let credits = 0, weighted = 0, weightedScore = 0;
  for (const c of list) {
    const cr = Number(c.credit) || 0;
    credits += cr;
    weighted += cr * (Number(c.point) || 0);
    weightedScore += cr * (Number(c.score) || 0);
  }
  return {
    list,
    credits: Math.round(credits * 10) / 10,
    gpa: credits ? weighted / credits : 0,
    avg: credits ? weightedScore / credits : 0,
    points: weighted
  };
}

function gpaPage() {
  const s = gpaSummary();
  const target = Number(Store.get('qdu_nav_gpa_target_v1', 3.5)) || 3.5;
  const plan = Number(Store.get('qdu_nav_gpa_plan_v1', 20)) || 20;
  const need = (target * (s.credits + plan) - s.points) / (plan || 1);
  const row = (c) => (
    '<div class="ledger-row">' +
      '<div class="l-ico">' + (Number(c.score) >= 90 ? '🌟' : Number(c.score) >= 60 ? '📘' : '⚠️') + '</div>' +
      '<div class="l-main"><div class="l-name">' + esc(c.name) + '</div>' +
        '<div class="l-time">' + c.credit + ' 学分 · ' + esc(c.score) + ' 分</div></div>' +
      '<div style="text-align:right"><div class="l-amt in">' + Number(c.point).toFixed(1) + '</div>' +
        '<button class="tiny muted" data-gpa-del="' + c.id + '" style="margin-top:2px">删除</button></div>' +
    '</div>'
  );
  return toolTop('绩点计算器', '按学分加权 · 4.0 制',
      '<button class="icon-btn" id="gpa-add-top" aria-label="添加">＋</button>') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="card" style="background:linear-gradient(140deg,var(--brand),var(--brand-2));color:#fff;border:0;padding:18px">' +
        '<div style="font-size:10px;letter-spacing:.2em;opacity:.7">WEIGHTED GPA</div>' +
        '<div style="display:flex;align-items:flex-end;gap:8px;margin-top:4px">' +
          '<div style="font-family:var(--serif);font-size:46px;font-weight:800;line-height:1">' + (s.credits ? s.gpa.toFixed(2) : '—') + '</div>' +
          '<div style="font-size:12px;opacity:.72;padding-bottom:7px">/ 4.0</div>' +
          '<div style="margin-left:auto;text-align:right;font-size:11px;opacity:.8">' + s.list.length + ' 门课<br>' + s.credits + ' 学分</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;margin-top:14px">' +
          '<div class="hero-mini" style="flex:1;margin:0"><div class="m" style="flex:1"><b>' + (s.credits ? s.avg.toFixed(1) : '—') + '</b><span>加权平均分</span></div>' +
          '<div class="m" style="flex:1"><b>' + s.list.filter((x) => Number(x.score) >= 60).length + '</b><span>及格门数</span></div></div>' +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-top:12px">' +
        '<div class="section-head" style="margin-bottom:6px"><div class="section-title" style="font-size:14px">目标 GPA 反推</div>' +
          '<button class="section-more" id="gpa-edit-target">调整</button></div>' +
        '<div class="row" style="gap:8px"><div class="small" style="flex:1">目标 <b>' + target.toFixed(1) + '</b> · 剩余 <b>' + plan + '</b> 学分</div>' +
          '<div style="text-align:right"><div style="font-size:18px;font-weight:800;color:' + (need > 4 ? 'var(--danger)' : 'var(--brand)') + '">' +
          (need > 0 ? need.toFixed(2) : '已达成') + '</div><div class="tiny muted">需要平均绩点</div></div></div>' +
        '<div class="bar-track" style="margin-top:10px"><i style="width:' + clamp(s.gpa / target * 100, 0, 100) + '%"></i></div>' +
        '<div class="tiny muted" style="margin-top:6px">' + (need > 4 ? '按当前目标，剩余课程需超过 4.0，建议调整目标或增加学分' : '仅供规划参考，实际以学校绩点规则为准') + '</div>' +
      '</div>' +

      '<div class="section" style="margin-top:16px">' +
        '<div class="section-head"><div class="section-title" style="font-size:15px">我的课程 · ' + s.list.length + '</div>' +
          '<button class="section-more" id="gpa-add">＋ 添加</button></div>' +
        '<div class="card card-flat" style="padding:2px 14px" id="gpa-list">' +
          (s.list.length ? s.list.map(row).join('') : '<div class="empty" style="padding:30px 10px"><span class="big">📈</span>还没有课程，添加后自动算加权 GPA</div>') +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-top:10px">' +
        '<div class="tiny muted" style="line-height:1.8">换算规则：90-100→4.0；85-89→3.7；82-84→3.3；78-81→3.0；75-77→2.7；72-74→2.3；68-71→2.0；64-67→1.5；60-63→1.0；&lt;60→0。<br>' +
        '不同学院保研、评优可能采用不同口径，请以教务系统为准。</div>' +
      '</div>' +
      '<div class="row wrap" style="gap:8px;margin-top:12px">' +
        '<button class="btn btn-sm" id="gpa-export">导出成绩单</button>' +
        '<button class="btn btn-sm btn-soft" id="gpa-clear">清空</button>' +
        '<button class="btn btn-sm btn-soft" data-nav="#/tool/quiz">去答题放松</button>' +
      '</div>' +
      '<div class="tiny muted center" style="padding:18px 0">成绩仅保存在本机与你的贴吧云空间</div>' +
    '</div>';
}

function gpaAfter() {
  const list = () => {
    const s = gpaSummary();
    const box = $('#gpa-list');
    if (!box) { render(); return; }
    box.innerHTML = s.list.length ? s.list.map((c) => (
      '<div class="ledger-row">' +
        '<div class="l-ico">' + (Number(c.score) >= 90 ? '🌟' : Number(c.score) >= 60 ? '📘' : '⚠️') + '</div>' +
        '<div class="l-main"><div class="l-name">' + esc(c.name) + '</div>' +
          '<div class="l-time">' + c.credit + ' 学分 · ' + esc(c.score) + ' 分</div></div>' +
        '<div style="text-align:right"><div class="l-amt in">' + Number(c.point).toFixed(1) + '</div>' +
          '<button class="tiny muted" data-gpa-del="' + c.id + '" style="margin-top:2px">删除</button></div>' +
      '</div>'
    )).join('') : '<div class="empty" style="padding:30px 10px"><span class="big">📈</span>还没有课程，添加后自动算加权 GPA</div>';
    bindGpaDel();
    const card = $('.card[style*="linear-gradient"]');
    if (card) {
      const first = card.querySelector('div[style*="font-size:46px"]');
      if (first) first.textContent = s.credits ? s.gpa.toFixed(2) : '—';
    }
  };
  const add = $('#gpa-add');
  if (add) add.onclick = openGpaAdd;
  const addTop = $('#gpa-add-top');
  if (addTop) addTop.onclick = openGpaAdd;
  const target = $('#gpa-edit-target');
  if (target) target.onclick = async () => {
    const v = await promptBox('目标 GPA', '输入目标绩点（0-4.0）', String(Store.get('qdu_nav_gpa_target_v1', 3.5)), '如 3.5');
    if (v == null) return;
    const n = clamp(Number(v), 0, 4);
    if (!isFinite(n)) { toast('请输入数字'); return; }
    Store.set('qdu_nav_gpa_target_v1', n);
    const p = await promptBox('剩余学分', '预计还需修多少学分', String(Store.get('qdu_nav_gpa_plan_v1', 20)), '如 20');
    if (p != null) Store.set('qdu_nav_gpa_plan_v1', clamp(Number(p) || 0, 1, 200));
    render();
  };
  const exp = $('#gpa-export');
  if (exp) exp.onclick = () => {
    const s = gpaSummary();
    const text = s.list.map((c) => c.name + '\t' + c.credit + '\t' + c.score + '\t' + Number(c.point).toFixed(1)).join('\n');
    copyText('课程\t学分\t成绩\t绩点\n' + text + '\n\n加权 GPA：' + s.gpa.toFixed(2) + '\n加权平均分：' + s.avg.toFixed(1));
  };
  const clear = $('#gpa-clear');
  if (clear) clear.onclick = async () => {
    if (await confirmBox('清空成绩', '将删除全部绩点记录，操作不可撤销。', '清空')) {
      State.data.gpa = [];
      State.save();
      toast('已清空');
      render();
    }
  };
  bindGpaDel();
}

function bindGpaDel() {
  $$('[data-gpa-del]').forEach((btn) => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-gpa-del');
      State.data.gpa = (State.data.gpa || []).filter((x) => String(x.id) !== id);
      State.save();
      toast('已删除');
      render();
    };
  });
}

function openGpaAdd() {
  const body = '<div class="field"><label class="field-label">课程名称</label>' +
      '<input class="input" id="gpa-name" maxlength="30" placeholder="如：高等数学 A"></div>' +
    '<div class="row" style="gap:10px">' +
      '<div class="field" style="flex:1"><label class="field-label">学分</label>' +
        '<input class="input" id="gpa-credit" type="number" inputmode="decimal" step="0.5" min="0" max="20" placeholder="4"></div>' +
      '<div class="field" style="flex:1"><label class="field-label">成绩（百分制）</label>' +
        '<input class="input" id="gpa-score" type="number" inputmode="decimal" min="0" max="100" placeholder="92"></div>' +
    '</div>' +
    '<div class="tiny muted">按百分制自动换算 4.0 绩点，成绩 <60 记 0。</div>';
  openModal(modalShell('添加课程', body,
    '<button class="btn" onclick="closeModal()">取消</button>' +
    '<button class="btn btn-primary" id="gpa-save">保存</button>'
  ), {
    onMount(card) {
      const name = card.querySelector('#gpa-name');
      const credit = card.querySelector('#gpa-credit');
      const score = card.querySelector('#gpa-score');
      const save = card.querySelector('#gpa-save');
      setTimeout(() => { try { name.focus(); } catch { /* noop */ } }, 150);
      save.onclick = () => {
        const n = (name.value || '').trim();
        const cr = Number(credit.value);
        const sc = Number(score.value);
        if (n.length < 1) { toast('请输入课程名称'); name.focus(); return; }
        if (!(cr > 0)) { toast('学分需大于 0'); credit.focus(); return; }
        if (!(sc >= 0 && sc <= 100)) { toast('成绩需在 0-100 之间'); score.focus(); return; }
        State.data.gpa = (State.data.gpa || []).concat([{
          id: uid(), name: n.slice(0, 30), credit: cr, score: sc, point: scoreToPoint(sc)
        }]).slice(-60);
        State.save();
        const earnN = earn(1, '录入成绩', 'tool', 5);
        closeModal();
        toast('已添加' + (earnN ? ' +1 积分' : ''));
        render();
      };
    }
  });
}

/* ---------- 记账 ---------- */
const LEDGER_CATS = [
  { id: 'food', name: '餐饮', icon: '🍜' },
  { id: 'traffic', name: '交通', icon: '🚌' },
  { id: 'study', name: '学习', icon: '📚' },
  { id: 'shop', name: '购物', icon: '🛍️' },
  { id: 'fun', name: '娱乐', icon: '🎮' },
  { id: 'daily', name: '日用', icon: '🧴' },
  { id: 'health', name: '医疗', icon: '💊' },
  { id: 'other', name: '其他', icon: '📦' }
];
const LEDGER_IN = { id: 'income', name: '收入', icon: '💰' };
let LEDGER_FILTER = 'all';

function ledgerCat(id) {
  if (id === 'income') return LEDGER_IN;
  return LEDGER_CATS.find((c) => c.id === id) || LEDGER_CATS[LEDGER_CATS.length - 1];
}

function monthStart() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

function ledgerSummary() {
  const list = (State.data.ledger || []);
  const start = monthStart();
  const month = list.filter((x) => Number(x.ts) >= start);
  const out = month.filter((x) => x.type !== 'in').reduce((a, x) => a + Number(x.amount || 0), 0);
  const inc = month.filter((x) => x.type === 'in').reduce((a, x) => a + Number(x.amount || 0), 0);
  const budget = Number(State.data.budget) || 1500;
  const d = new Date();
  const day = d.getDate();
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return { list, month, out, inc, budget, left: budget + inc - out, day, days, avg: day ? out / day : 0 };
}

function ledgerPage() {
  const s = ledgerSummary();
  const cats = LEDGER_CATS.map((c) => ({ c, n: s.month.filter((x) => x.type !== 'in' && x.cat === c.id).reduce((a, x) => a + Number(x.amount || 0), 0) }))
    .filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  const totalOut = s.out || 1;
  const list = (LEDGER_FILTER === 'all' ? s.list : s.list.filter((x) => (LEDGER_FILTER === 'in' ? x.type === 'in' : x.cat === LEDGER_FILTER)))
    .filter((x) => Number(x.ts) >= monthStart())
    .sort((a, b) => Number(b.ts) - Number(a.ts));
  return toolTop('生活费记账', '本月 · ' + s.day + '/' + s.days + ' 天',
      '<button class="icon-btn" id="ledger-budget" aria-label="预算">⚙️</button>') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="card" style="background:linear-gradient(140deg,#0c3b56,#1b7f86);color:#fff;border:0;padding:18px">' +
        '<div class="tiny" style="opacity:.7;letter-spacing:.18em">本月结余</div>' +
        '<div style="font-family:var(--serif);font-size:38px;font-weight:800;line-height:1.15;margin-top:4px">¥ ' + fmtNum(Math.round(s.left)) + '</div>' +
        '<div class="tiny" style="opacity:.72;margin-top:2px">预算 ¥' + fmtNum(s.budget) + ' · 已花 ¥' + fmtNum(Math.round(s.out)) + '</div>' +
        '<div class="bar-track" style="margin-top:12px;background:rgba(255,255,255,.18)"><i style="width:' + clamp(s.out / (s.budget || 1) * 100, 0, 100) + '%;background:#7ee0c8"></i></div>' +
        '<div class="row" style="margin-top:12px;gap:8px">' +
          '<div style="flex:1;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:8px 10px"><b style="font-size:15px">' + fmtNum(Math.round(s.avg)) + '</b><span style="font-size:9px;opacity:.66;display:block">日均支出</span></div>' +
          '<div style="flex:1;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:8px 10px"><b style="font-size:15px">' + (s.avg ? Math.max(0, Math.floor(s.left / s.avg)) : '—') + '</b><span style="font-size:9px;opacity:.66;display:block">预计可用天数</span></div>' +
          '<div style="flex:1;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:8px 10px"><b style="font-size:15px">' + fmtNum(Math.round(s.inc)) + '</b><span style="font-size:9px;opacity:.66;display:block">本月收入</span></div>' +
        '</div>' +
      '</div>' +

      '<div class="row" style="gap:8px;margin-top:12px">' +
        '<button class="btn btn-primary" style="flex:1" id="ledger-add">＋ 记一笔</button>' +
        '<button class="btn" style="flex:0 0 90px" id="ledger-export">导出</button>' +
      '</div>' +

      (cats.length ? '<div class="section" style="margin-top:16px"><div class="section-head"><div class="section-title" style="font-size:14px">本月分类</div>' +
        '<div class="section-sub">共 ' + cats.length + ' 类</div></div>' +
        cats.slice(0, 5).map((x) => '<div class="bar-row"><div class="bar-label"><span>' + x.c.icon + ' ' + x.c.name + '</span>' +
          '<span>¥' + fmtNum(Math.round(x.n)) + ' · ' + Math.round(x.n / totalOut * 100) + '%</span></div>' +
          '<div class="bar-track"><i style="width:' + Math.round(x.n / totalOut * 100) + '%"></i></div></div>').join('') +
        '</div>' : '') +

      '<div class="section" style="margin-top:14px">' +
        '<div class="section-head"><div class="section-title" style="font-size:14px">账本</div>' +
          '<div class="section-sub">' + list.length + ' 笔</div>' +
          '<button class="section-more" id="ledger-clear-month">清空本月</button></div>' +
        '<div class="chips">' +
          '<button class="chip ' + (LEDGER_FILTER === 'all' ? 'active' : '') + '" data-ledger-filter="all">全部</button>' +
          '<button class="chip ' + (LEDGER_FILTER === 'in' ? 'active' : '') + '" data-ledger-filter="in">收入</button>' +
          LEDGER_CATS.map((c) => '<button class="chip ' + (LEDGER_FILTER === c.id ? 'active' : '') + '" data-ledger-filter="' + c.id + '">' + c.icon + ' ' + c.name + '</button>').join('') +
        '</div>' +
        '<div class="card card-flat" style="padding:2px 14px;margin-top:8px" id="ledger-list">' +
          (list.length ? list.map(ledgerRowHtml).join('') : '<div class="empty" style="padding:26px 10px"><span class="big">🧾</span>本月还没有记录，记下第一笔吧</div>') +
        '</div>' +
      '</div>' +
      '<div class="tiny muted center" style="padding:16px 0">账本保存在本机并同步到贴吧云空间<br>不经过任何第三方服务器</div>' +
    '</div>';
}

function ledgerRowHtml(x) {
  const c = ledgerCat(x.cat);
  const d = new Date(Number(x.ts) || Date.now());
  const isIn = x.type === 'in';
  return '<div class="ledger-row">' +
    '<div class="l-ico">' + (isIn ? '💰' : c.icon) + '</div>' +
    '<div class="l-main"><div class="l-name">' + esc(x.note || (isIn ? '收入' : c.name)) + '</div>' +
      '<div class="l-time">' + (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ' · ' + (isIn ? '收入' : c.name) + '</div></div>' +
    '<div style="text-align:right"><div class="l-amt ' + (isIn ? 'in' : 'out') + '">' + (isIn ? '+' : '-') + '¥' + fmtNum(Number(x.amount || 0)) + '</div>' +
      '<button class="tiny muted" data-ledger-del="' + x.id + '" style="margin-top:2px">删除</button></div>' +
  '</div>';
}

function ledgerAfter() {
  const add = $('#ledger-add');
  if (add) add.onclick = () => openLedgerAdd('out');
  const budget = $('#ledger-budget');
  if (budget) budget.onclick = async () => {
    const v = await promptBox('本月预算', '设置每月生活费预算（元）', String(State.data.budget || 1500), '1500');
    if (v == null) return;
    const n = Math.round(Number(v));
    if (!(n > 0)) { toast('请输入有效金额'); return; }
    State.data.budget = n;
    State.save();
    toast('预算已更新');
    render();
  };
  const exp = $('#ledger-export');
  if (exp) exp.onclick = () => {
    const list = (State.data.ledger || []).slice().sort((a, b) => a.ts - b.ts);
    const text = list.map((x) => {
      const d = new Date(Number(x.ts));
      return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + '\t' +
        (x.type === 'in' ? '收入' : ledgerCat(x.cat).name) + '\t' + x.amount + '\t' + (x.note || '');
    }).join('\n');
    copyText('日期\t类型\t金额\t备注\n' + text);
  };
  const clear = $('#ledger-clear-month');
  if (clear) clear.onclick = async () => {
    if (await confirmBox('清空本月账本', '只删除本月记录，历史月份保留。确定吗？', '清空')) {
      const start = monthStart();
      State.data.ledger = (State.data.ledger || []).filter((x) => Number(x.ts) < start);
      State.save();
      toast('已清空本月');
      render();
    }
  };
  $$('[data-ledger-filter]').forEach((btn) => {
    btn.onclick = () => { LEDGER_FILTER = btn.getAttribute('data-ledger-filter'); render(); };
  });
  $$('[data-ledger-del]').forEach((btn) => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-ledger-del');
      State.data.ledger = (State.data.ledger || []).filter((x) => String(x.id) !== id);
      State.save();
      toast('已删除');
      render();
    };
  });
}

function openLedgerAdd(type) {
  const body = '<div class="seg" style="margin:0 0 12px" id="ledger-type">' +
      '<button class="' + (type !== 'in' ? 'active' : '') + '" data-ltype="out">支出</button>' +
      '<button class="' + (type === 'in' ? 'active' : '') + '" data-ltype="in">收入</button>' +
    '</div>' +
    '<div class="field"><label class="field-label">金额（元）</label>' +
      '<input class="input" id="ledger-amount" type="number" inputmode="decimal" step="0.01" min="0" placeholder="0.00" style="font-size:22px;font-weight:800;height:52px"></div>' +
    '<div class="field" id="ledger-cat-field"><label class="field-label">分类</label>' +
      '<div class="hotwords" id="ledger-cats">' + LEDGER_CATS.map((c, i) => '<button class="chip ' + (i === 0 ? 'active' : '') + '" data-lcat="' + c.id + '">' + c.icon + ' ' + c.name + '</button>').join('') + '</div></div>' +
    '<div class="field"><label class="field-label">备注（选填）</label>' +
      '<input class="input" id="ledger-note" maxlength="30" placeholder="如：午餐、校车、买书"></div>';
  openModal(modalShell('记一笔', body,
    '<button class="btn" onclick="closeModal()">取消</button>' +
    '<button class="btn btn-primary" id="ledger-save">保存</button>'
  ), {
    onMount(card) {
      let curType = type === 'in' ? 'in' : 'out';
      let curCat = 'food';
      const amount = card.querySelector('#ledger-amount');
      const note = card.querySelector('#ledger-note');
      const catField = card.querySelector('#ledger-cat-field');
      setTimeout(() => { try { amount.focus(); } catch { /* noop */ } }, 150);
      card.querySelectorAll('[data-ltype]').forEach((btn) => {
        btn.onclick = () => {
          curType = btn.getAttribute('data-ltype');
          card.querySelectorAll('[data-ltype]').forEach((b) => b.classList.toggle('active', b === btn));
          if (catField) catField.style.display = curType === 'in' ? 'none' : 'block';
        };
      });
      card.querySelectorAll('[data-lcat]').forEach((btn) => {
        btn.onclick = () => {
          curCat = btn.getAttribute('data-lcat');
          card.querySelectorAll('[data-lcat]').forEach((b) => b.classList.toggle('active', b === btn));
        };
      });
      const save = card.querySelector('#ledger-save');
      save.onclick = () => {
        const n = Number(amount.value);
        if (!(n > 0)) { toast('请输入金额'); amount.focus(); return; }
        State.data.ledger = (State.data.ledger || []).concat([{
          id: uid(), type: curType, amount: Math.round(n * 100) / 100,
          cat: curType === 'in' ? 'income' : curCat,
          note: (note.value || '').trim().slice(0, 30),
          ts: Date.now()
        }]).slice(-500);
        State.save();
        const earned = earn(1, '记账', 'tool', 5);
        closeModal();
        toast('已记下' + (earned ? ' +1 积分' : ''));
        render();
      };
    }
  });
}
