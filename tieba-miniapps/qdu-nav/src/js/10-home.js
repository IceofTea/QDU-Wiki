/* ============================================================
   10 · 首页（结构与文案对齐 QDU-Nav 主站 Home.vue）
   ============================================================ */

function appHref(id) {
  const map = {
    assistant: '#/ai',
    timetable: '#/timetable',
    classroomNav: '#/timetable/rooms',
    campusWall: '#/wall',
    calendar: '#/timetable/calendar',
    campusNews: '#/notices',
    budget: '#/tool/ledger',
    gpa: '#/tool/gpa',
    whatToEat: '#/tool/eat',
    canteen: '#/tool/canteen',
    officialSites: '#/tool/official',
    physicalTest: '#/tool/physical',
    quiz: '#/tool/quiz',
    buildingGallery: '#/timetable/buildings'
  };
  return map[id] || '#/home';
}

function navTopbar(opts) {
  opts = opts || {};
  const avatar = TB.avatar();
  return '<header class="topbar">' +
    '<div class="brand"><div class="brand-mark">导</div>' +
      '<div class="brand-text"><div class="brand-name">青大导航</div>' +
      '<div class="brand-sub">QDU NAV · 贴吧小应用</div></div></div>' +
    '<div class="spacer"></div>' +
    (opts.right || '<button class="avatar" data-nav="#/me" aria-label="我的">' +
      (avatar ? '<img src="' + escAttr(avatar) + '" alt="">' : '我') + '</button>') +
  '</header>';
}

/* ---------- 主站对齐文案（QDU-Nav src/config/site.js） ---------- */
const HOME_WIKI = {
  title: '青大 Wiki · 校园生活手册',
  desc: '在校生经验与校园信息整理（生活 / 校园 / 学习经验分享），与本站互补的维基仓库，欢迎补充贡献',
  links: [
    { label: '网站', url: 'https://iceoftea.github.io/QDU-Wiki/' },
    { label: 'GitHub', url: 'https://github.com/IceofTea/QDU-Wiki' },
    { label: '腾讯文档', url: 'https://docs.qq.com/aio/DVFJnbFR3TWdzbFVn' }
  ]
};

const HOME_SITE = {
  developer: '炎黄YH',
  version: '1.11.0',
  aboutSource: '青岛大学教务处公开栏目 —— 教务通知（jwc.qdu.edu.cn/jwtz）、教学动态与校历、课程总表（本科，xlsx 附件）。所有数据均抓取自学校官网公开页面，版权归青岛大学及相关版权方所有。',
  aboutCrawl: 'GitHub Actions 每 6 小时自动运行爬虫（Python 与 Node 双实现），抓取 → 解析 → 生成静态数据快照 → 站点自动重新构建并部署；也可在仓库手动触发工作流，或在本地运行脚本即时更新。',
  aboutUsage: '本站仅聚合学校已公开的信息，方便学习与校园生活；数据以学校官网为准，本站不对其真实性负责。所有内容仅供学习交流与生活实用，无任何商业目的。',
  appUrl: 'https://iceoftea.github.io/QDU-Nav/app/'
};

const HOME_EXAMPLES = ['明天上什么课？', '哪里有空教室自习？', '今天吃什么', '最新教务通知'];

const HOME_CAMPUS = (DATA.campus && DATA.campus.campuses) || [];

function homeGreeting() {
  const h = new Date().getHours();
  if (h < 6) return '夜深了，早点休息';
  if (h < 12) return '早上好，青大人';
  if (h < 14) return '中午好，青大人';
  if (h < 18) return '下午好，青大人';
  return '晚上好，青大人';
}

function homeFavList() {
  const ids = (State.data.favs || []).filter((id) => APPS.some((a) => a.id === id));
  return ids.map((id) => appById(id)).filter(Boolean).slice(0, 8);
}

function homeFavChip(a) {
  return '<span class="fav-chip">' +
    '<button class="fav-open" data-nav="' + appHref(a.id) + '">' +
      '<span class="fav-icon">' + a.icon + '</span>' +
      '<span class="fav-label">' + esc(a.title) + '</span>' +
    '</button>' +
    '<button class="fav-x" data-unfav="' + escAttr(a.id) + '" aria-label="取消收藏">✕</button>' +
  '</span>';
}

function homeFavsInner(list) {
  if (!list.length) {
    return '<div class="fav-empty fav-empty-sm">还没有收藏 · 点应用右上角 ☆ 固定到这里</div>';
  }
  return '<div class="fav-row">' + list.map(homeFavChip).join('') + '</div>';
}

function homeHeroHtml() {
  return '<section class="home-hero">' +
    '<h2 class="home-greet">' + homeGreeting() + '</h2>' +
    '<p class="home-sub">欢迎回到 QDU 校园，聚合你所需的校园服务</p>' +
    '<div class="home-search">' +
      '<span class="hs-icon">🤖</span>' +
      '<input id="home-kw" class="hs-input" type="search" autocomplete="off" ' +
        'placeholder="说出你的需求：明天有空教室吗、今天吃什么、加个日程…">' +
      '<button class="hs-go" id="home-ask">执行 ›</button>' +
    '</div>' +
    '<div class="home-chips"><span class="hc-label">试试：</span>' +
      HOME_EXAMPLES.map((s) => '<button class="hc-chip" data-ask="' + escAttr(s) + '">' + esc(s) + '</button>').join('') +
    '</div>' +
  '</section>';
}

function homeTodayHtml() {
  const now = new Date();
  const day = dayIndex();
  const week = teachingWeek();
  const hasImported = (State.data.myCourses || []).length > 0;
  const list = hasImported
    ? myCourseRows().filter((c) => c.d === day && courseActive(c, week)).sort((a, b) => a.s - b.s)
    : [];
  let main;
  if (list.length) {
    main = list.slice(0, 4).map((c) => {
      const seg = c.s === c.e ? String(c.s) : c.s + '-' + c.e;
      return '<span class="ts-course">第 ' + seg + ' 节 ' + esc(c.c) + (c.r ? ' · ' + esc(c.r) : '') + '</span>';
    }).join('') + (list.length > 4 ? '<span class="ts-more">+' + (list.length - 4) + '</span>' : '');
  } else if (hasImported) {
    main = '<span class="ts-empty">今天没课，去空教室自习吧</span>';
  } else {
    main = '<span class="ts-empty ts-cta">导入你的课表，这里就能看今日课 ›</span>';
  }
  return '<section class="home-sec"><div class="today-strip" data-nav="#/timetable" role="button" tabindex="0">' +
    '<div class="ts-date"><div class="ts-day">' + (now.getMonth() + 1) + '/' + now.getDate() + '</div>' +
      '<div class="ts-wd">' + weekdayName(day) + '</div></div>' +
    '<div class="ts-main">' + main + '</div>' +
    '<span class="ts-go">›</span>' +
  '</div></section>';
}

function homeWikiHtml() {
  return '<section class="home-sec"><div class="wiki-card">' +
    '<div class="wiki-main"><div class="wiki-emoji">📚</div>' +
      '<div><div class="wiki-title">' + esc(HOME_WIKI.title) + '</div>' +
      '<div class="wiki-desc">' + esc(HOME_WIKI.desc) + '</div></div></div>' +
    '<div class="wiki-links">' +
      HOME_WIKI.links.map((l) => '<button class="wiki-link" data-ext="' + escAttr(l.url) + '">' +
        esc(l.label) + ' ↗</button>').join('') +
    '</div>' +
  '</div></section>';
}

function homeFavSectionHtml() {
  const list = homeFavList();
  return '<section class="home-sec">' +
    '<div class="home-sec-head"><h3 class="home-sec-title">⭐ 我的快捷</h3>' +
      '<div class="home-sec-right"><span class="home-sec-sub">把常用应用固定到最前</span>' +
      '<button class="home-sec-clear" id="home-fav-clear"' + (list.length ? '' : ' style="display:none"') + '>清空</button></div>' +
    '</div>' +
    '<div id="home-favs">' + homeFavsInner(list) + '</div>' +
    '<div class="home-hint" id="home-fav-hint"' + (list.length ? '' : ' style="display:none"') + '>快捷收藏保存在本机浏览器；换设备请在「我的 → 云备份」导出/导入。</div>' +
  '</section>';
}

function homeAppTile(a, featured) {
  const on = State.isFav(a.id);
  const iconStyle = featured ? '' :
    ' style="background:' + escAttr((a.color || '#1b66c9') + '1a') + ';color:' + escAttr(a.color || '#1b66c9') + '"';
  return '<button class="service-tile' + (featured ? ' is-featured' : '') + '" data-nav="' + appHref(a.id) + '">' +
    '<span class="tile-icon"' + iconStyle + '>' + a.icon + '</span>' +
    '<span class="tile-body">' +
      '<span class="tile-title-row"><span class="tile-title">' + esc(a.title) + '</span>' +
        (featured ? '<span class="tile-badge">官方</span>' : '') + '</span>' +
      '<span class="tile-desc">' + esc(featured ? '官网 · 学院 · 部门一站直达' : (a.desc || '')) + '</span>' +
    '</span>' +
    '<span class="tile-fav' + (on ? ' on' : '') + '" data-fav="' + escAttr(a.id) + '" role="button" tabindex="0" ' +
      'aria-label="' + (on ? '取消收藏' : '收藏') + '">' + (on ? '★' : '☆') + '</span>' +
  '</button>';
}

function homeAppsSectionHtml() {
  const official = APPS.find((a) => a.id === 'officialSites');
  const rest = APPS.filter((a) => !official || a.id !== official.id);
  return '<section class="home-sec">' +
    '<div class="home-sec-head"><h3 class="home-sec-title">公开应用</h3>' +
      '<div class="home-sec-right"><span class="home-sec-sub">高频应用一键直达</span>' +
      '<button class="home-sec-link" data-nav="#/tools">查看全部分类 ›</button></div></div>' +
    '<div class="tile-grid" id="home-apps">' +
      (official ? homeAppTile(official, true) : '') +
      rest.map((a) => homeAppTile(a, false)).join('') +
    '</div>' +
    '<div class="empty" id="home-apps-empty" style="display:none">没有找到相关应用，换个词试试</div>' +
    '<div class="home-hint">学校官网置顶；点应用右上角 ☆ 可固定到「我的快捷」，共 ' + APPS.length + ' 个应用。</div>' +
  '</section>';
}

function homeStatsHtml() {
  const cs = DATA.campusStats || {};
  const items = [
    { v: cs.campuses || 3, l: '大校区' },
    { v: cs.colleges || 28, l: '个学院 + 医学部' },
    { v: cs.majors || 90, l: '个本科备案专业' },
    { v: APPS.length, l: '个校园应用' }
  ];
  return '<section class="home-sec"><div class="nav-stats">' +
    items.map((s) => '<div class="nav-stat"><div class="ns-value">' + s.v + '</div>' +
      '<div class="ns-label">' + esc(s.l) + '</div></div>').join('') +
  '</div></section>';
}

function homeInsightHtml() {
  const cs = DATA.courseStats || {};
  const terms = (cs.terms || []).slice(0, 5);
  const max = terms.reduce((m, t) => Math.max(m, t.count || 0), 1);
  const hotRoom = (cs.hotRooms || [])[0];
  const hotTeacher = (cs.hotTeachers || [])[0];
  return '<section class="home-sec">' +
    '<div class="home-sec-head"><h3 class="home-sec-title">数据洞察</h3>' +
      '<div class="home-sec-right"><button class="home-sec-link" data-nav="#/stats">查看完整统计 ›</button></div></div>' +
    '<div class="insight-card">' +
      '<div class="insight-main">' +
        '<div class="insight-title">📊 校园热度 · 课程数据洞察</div>' +
        (cs.periods
          ? '<div class="insight-desc">近 ' + (cs.terms || []).length + ' 个学期共 <b>' + cs.periods + '</b> 条排课：' +
            '最热教室 <b>' + esc(hotRoom ? hotRoom.name : '—') + '</b>' +
            (hotRoom ? '（' + hotRoom.periods + ' 节次）' : '') +
            '，最热教师 <b>' + esc(hotTeacher ? hotTeacher.name : '—') + '</b></div>'
          : '<div class="insight-desc">统计数据暂不可用</div>') +
      '</div>' +
      '<div class="insight-bars">' +
        terms.map((t) => '<div class="insight-bar" title="' + escAttr(t.semester || '') + ' · ' + t.count + '">' +
          '<div class="insight-bar-fill" style="height:' + Math.max(8, Math.round((t.count / max) * 100)) + '%"></div></div>').join('') +
      '</div>' +
    '</div>' +
  '</section>';
}

function homeCampusHtml() {
  if (!HOME_CAMPUS.length) return '';
  return '<section class="home-sec"><h3 class="home-sec-title home-sec-title-solo">三大校区</h3>' +
    '<div class="campus-cards">' +
      HOME_CAMPUS.map((c, i) => (
        '<button class="campus-card" data-campus="' + i + '">' +
          '<div class="campus-head"><div class="campus-emoji">' + c.emoji + '</div>' +
            '<div class="campus-main"><div class="campus-name">' + esc(c.name) + '</div>' +
            '<div class="campus-alias">' + esc(c.alias) + '</div></div>' +
            '<span class="campus-toggle">展开 ▾</span></div>' +
          '<div class="campus-addr">' + esc(c.address) + '</div>' +
          '<div class="campus-detail">' +
            '<div class="campus-desc">' + esc(c.desc) + '</div>' +
            '<div class="campus-colleges">' + (c.colleges || []).map((x) =>
              '<span class="campus-tag">' + esc(x) + '</span>').join('') + '</div>' +
            '<div class="campus-links">' + (c.links || []).map((l) =>
              '<span class="btn btn-sm btn-soft" data-campus-go="' + escAttr(appHref(l.app)) + '">' +
              esc(l.label) + ' ›</span>').join('') + '</div>' +
          '</div>' +
        '</button>'
      )).join('') +
    '</div>' +
  '</section>';
}

const SITE_LIKE_KEY = 'qdu_nav_site_liked';
function siteLiked() { return !!Store.get(SITE_LIKE_KEY, false); }
function setSiteLiked(on) { Store.set(SITE_LIKE_KEY, !!on); }

function homeAboutHtml() {
  const liked = siteLiked();
  return '<section class="home-sec"><h3 class="home-sec-title home-sec-title-solo">关于本站</h3>' +
    '<div class="about-card">' +
      '<div class="about-line"><b>网站开发者：</b>' + esc(HOME_SITE.developer) + '（贴吧版由社区移植维护）</div>' +
      '<div class="about-line"><b>网站版本：</b>v' + esc(HOME_SITE.version) + '</div>' +
      '<div class="about-line"><b>数据来源：</b>' + esc(HOME_SITE.aboutSource) + '</div>' +
      '<div class="about-line"><b>抓取方式：</b>' + esc(HOME_SITE.aboutCrawl) + '</div>' +
      '<div class="about-line"><b>用途与版权：</b>' + esc(HOME_SITE.aboutUsage) + '</div>' +
      '<div class="about-actions">' +
        '<button class="about-btn" data-ext="' + escAttr(HOME_SITE.appUrl) + '">📱 手机版 App（iPhone 可添加到主屏幕）↗</button>' +
        '<button class="about-btn" data-nav="#/rank">🏆 查看贡献榜 ›</button>' +
      '</div>' +
      '<div class="visit-grid" id="home-visits">' +
        '<div class="visit-cell"><b id="visit-uv">—</b><span>全站访客</span></div>' +
        '<div class="visit-cell"><b id="visit-pv">—</b><span>全站访问</span></div>' +
        '<button class="visit-cell visit-like' + (liked ? ' on' : '') + '" id="site-like">' +
          '<b id="site-like-count">—</b><span id="site-like-label">' + (liked ? '✅ 已点赞' : '👍 全站点赞') + '</span></button>' +
        '<div class="visit-cell"><b id="visit-today-uv">—</b><span>今日访客</span></div>' +
        '<div class="visit-cell"><b id="visit-today-pv">—</b><span>今日访问</span></div>' +
        '<div class="visit-cell"><b id="visit-app">—</b><span>小应用累计</span></div>' +
      '</div>' +
      '<div class="visit-note">全站含网页版与贴吧端 · 小应用按设备/账号去重<br>数据实时来自本站计数服务（非贴吧官方）</div>' +
    '</div>' +
  '</section>';
}

function homeCheckinHtml() {
  const signed = State.data.lastSign === todayKey();
  return '<section class="home-sec">' +
    '<div class="checkin">' +
      '<div class="flame">' + (signed ? '✅' : '📅') + '</div>' +
      '<div class="c-main"><div class="c-title">' + (signed ? '今日已签到 · 连续 ' + State.data.streak + ' 天' : '每日签到领贡献积分') + '</div>' +
      '<div class="c-sub">积分 ' + fmtNum(State.data.points) + ' · 签到记录可随云备份恢复</div></div>' +
      '<button class="btn btn-sm ' + (signed ? '' : 'btn-primary') + '" id="home-sign" ' + (signed ? 'disabled' : '') + '>' +
      (signed ? '已签' : '签到 +2') + '</button>' +
    '</div>' +
    '<div class="home-actions-row">' +
      '<button class="btn btn-sm btn-soft" id="home-share">' + ico('share', 14) + ' 分享应用</button>' +
      '<button class="btn btn-sm btn-soft" id="home-invite">' + ico('user', 14) + ' 邀请好友</button>' +
    '</div>' +
  '</section>';
}

Pages.home = function () {
  return navTopbar() +
    '<div class="home-wrap">' +
      homeHeroHtml() +
      homeTodayHtml() +
      homeFavSectionHtml() +
      homeAppsSectionHtml() +
      homeWikiHtml() +
      homeStatsHtml() +
      homeInsightHtml() +
      homeCampusHtml() +
      homeAboutHtml() +
      homeCheckinHtml() +
      '<div class="home-foot">数据来自青岛大学教务处公开页面 · 非官方，仅供参考<br>' +
        '课程 ' + fmtNum(DATA.stats.courses) + ' 条 · 教室 ' + fmtNum(DATA.stats.rooms) + ' 间 · ' + esc(DATA.semester || '') + '<br>' +
        '<span style="opacity:.7">QDU-Nav 贴吧小应用 · 与青岛大学官方无关</span></div>' +
    '</div>' +
    '<button class="fab-ai" data-nav="#/ai" aria-label="打开智能助手">' +
      '<span class="fab-emoji">🤖</span><span class="fab-badge">AI</span>' +
    '</button>';
};

/* ---------- 事件 ---------- */
function homeRefreshFavUI() {
  const list = homeFavList();
  const box = $('#home-favs');
  if (box) box.innerHTML = homeFavsInner(list);
  $$('.tile-fav[data-fav]').forEach((el) => {
    const on = State.isFav(el.getAttribute('data-fav'));
    el.classList.toggle('on', on);
    el.textContent = on ? '★' : '☆';
    el.setAttribute('aria-label', on ? '取消收藏' : '收藏');
  });
  const clear = $('#home-fav-clear');
  if (clear) clear.style.display = list.length ? '' : 'none';
  const hint = $('#home-fav-hint');
  if (hint) hint.style.display = list.length ? '' : 'none';
}

Pages.home.after = function () {
  const sign = $('#home-sign');
  if (sign && !sign.disabled) {
    sign.onclick = () => {
      const r = signInToday();
      if (r.already) { toast('今天已经签过啦'); return; }
      toast('签到成功 +' + r.gain + ' 积分 · 连续 ' + r.streak + ' 天');
      render();
    };
  }

  const share = $('#home-share');
  if (share) share.onclick = () => TB.share({
    title: '青大导航 · 一个贴吧小应用装下校园服务',
    desc: '课表、空教室、校园墙、记账、绩点…',
    img: 'https://iceoftea.github.io/QDU-Nav/logo.png',
    url_query: { target_page: 'home' }
  });
  const invite = $('#home-invite');
  if (invite) invite.onclick = () => {
    if (TB.has('inviteFriends')) TB.call('inviteFriends', { url_query: { target_page: 'home' } });
    else toast('请在贴吧 App 内邀请好友');
  };

  // 搜索：本地实时过滤应用卡片；回车/执行交给智能体
  const kw = $('#home-kw');
  const goAi = (q) => {
    q = String(q || '').trim();
    Router.go('#/ai' + (q ? '?q=' + encodeURIComponent(q) : ''));
  };
  const filterApps = () => {
    const q = (kw ? kw.value : '').trim().toLowerCase();
    let shown = 0;
    $$('#home-apps .service-tile').forEach((el) => {
      const text = el.textContent.toLowerCase();
      const hit = !q || text.indexOf(q) >= 0;
      el.style.display = hit ? '' : 'none';
      if (hit) shown++;
    });
    const empty = $('#home-apps-empty');
    if (empty) empty.style.display = shown ? 'none' : '';
  };
  if (kw) {
    kw.addEventListener('input', filterApps);
    kw.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        goAi(kw.value);
      }
    });
  }
  const ask = $('#home-ask');
  if (ask) ask.onclick = () => goAi(kw ? kw.value : '');
  $$('.hc-chip[data-ask]').forEach((btn) => {
    btn.onclick = () => goAi(btn.getAttribute('data-ask'));
  });

  // 收藏切换（应用卡片 + 我的快捷）
  const appsBox = $('#home-apps');
  if (appsBox) {
    appsBox.addEventListener('click', (e) => {
      const fav = e.target.closest('[data-fav]');
      if (!fav) return;
      e.preventDefault();
      e.stopPropagation();
      const id = fav.getAttribute('data-fav');
      const on = State.toggleFav(id);
      toast(on ? '已固定到「我的快捷」' : '已取消收藏');
      homeRefreshFavUI();
    });
  }
  const favsBox = $('#home-favs');
  if (favsBox) {
    favsBox.addEventListener('click', (e) => {
      const x = e.target.closest('[data-unfav]');
      if (!x) return;
      e.preventDefault();
      State.toggleFav(x.getAttribute('data-unfav'));
      homeRefreshFavUI();
    });
  }
  const favClear = $('#home-fav-clear');
  if (favClear) {
    favClear.onclick = () => {
      (State.data.favs || []).filter((id) => APPS.some((a) => a.id === id)).forEach((id) => State.toggleFav(id));
      homeRefreshFavUI();
      toast('已清空快捷收藏');
    };
  }

  // 三大校区展开
  $$('.campus-card[data-campus]').forEach((card) => {
    card.onclick = (e) => {
      const go = e.target.closest('[data-campus-go]');
      if (go) {
        e.preventDefault();
        Router.go(go.getAttribute('data-campus-go'));
        return;
      }
      const open = card.classList.toggle('open');
      const t = card.querySelector('.campus-toggle');
      if (t) t.textContent = open ? '收起 ▴' : '展开 ▾';
    };
  });

  // 外链
  $$('[data-ext]').forEach((el) => {
    el.onclick = () => openExternal(el.getAttribute('data-ext'));
  });

  // 全站访问统计（失败保留 —）
  Counter.getStats().then((stats) => {
    if (!stats) return;
    const set = (id, v) => { const el = $('#' + id); if (el && v != null) el.textContent = fmtNum(v); };
    set('visit-uv', stats.uv);
    set('visit-pv', stats.pv);
    set('visit-today-uv', stats.today && stats.today.uv);
    set('visit-today-pv', stats.today && stats.today.pv);
    set('visit-app', Counter.countOf(stats, 'qdu-nav'));
  }).catch(() => {});

  // 全站点赞：真实计数（/api/likes），本机记录已赞状态
  let likeBusy = false;
  let likeTouched = false;
  Counter.likes().then((map) => {
    if (!map || likeTouched) return;
    const el = $('#site-like-count');
    if (el) el.textContent = fmtNum(map.site || 0);
  }).catch(() => {});
  const likeBtn = $('#site-like');
  if (likeBtn) {
    likeBtn.onclick = async () => {
      if (likeBusy) return;
      likeBusy = true;
      likeTouched = true;
      const on = !siteLiked();
      setSiteLiked(on);
      likeBtn.classList.toggle('on', on);
      const label = $('#site-like-label');
      if (label) label.textContent = on ? '✅ 已点赞' : '👍 全站点赞';
      const countEl = $('#site-like-count');
      const res = await Counter.toggleLike('site', on);
      if (countEl) {
        if (res && typeof res.likes === 'number') countEl.textContent = fmtNum(res.likes);
        else {
          const cur = Number((countEl.textContent || '0').replace(/[^\d]/g, '')) || 0;
          countEl.textContent = fmtNum(Math.max(0, cur + (on ? 1 : -1)));
        }
      }
      likeBusy = false;
      if (on) toast('感谢点赞 · 已计入全站点赞数');
    };
  }
};
