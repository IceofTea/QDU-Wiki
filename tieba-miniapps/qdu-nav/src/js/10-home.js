/* ============================================================
   10 · 首页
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

function navHeroHtml() {
  const week = teachingWeek();
  const day = dayIndex();
  const today = new Date();
  const myToday = myCourseRows().filter((c) => c.d === day && courseActive(c, week)).sort((a, b) => a.s - b.s);
  const next = nextCourseToday();
  const mins = minutesToNextCourse();
  const events = (DATA.academicEvents || []).filter((e) => daysUntil(e.start) >= 0).sort((a, b) => daysUntil(a.start) - daysUntil(b.start));
  const ev = events[0];
  const evDays = ev ? daysUntil(ev.start) : null;
  return '<div class="hero">' +
    '<div class="hero-kicker">QDU · ' + today.getFullYear() + ' · ' + weekdayName(day) + '</div>' +
    '<div class="hero-title">' + dateLabel(today) + '，第 ' + week + ' 教学周</div>' +
    '<div class="hero-sub">' + (State.data.myCourses.length ? '按你的课表，安排今天' : '先设置班级课表，解锁今日课程与空教室') + '</div>' +
    '<div class="hero-mini">' +
      '<div class="m"><b>' + (State.data.myCourses.length ? myToday.length : '—') + '</b><span>今日课程</span></div>' +
      '<div class="m"><b>' + (next ? (periodTimes()[next.s - 1] || [])[0] || '—' : '—') + '</b><span>下一节课</span></div>' +
      '<div class="m"><b>' + (evDays != null ? evDays : '—') + '</b><span>' + (ev ? ev.name + '倒计时' : '假期') + '</span></div>' +
    '</div>' +
    (next ? '<div class="hero-next"><span class="dot"></span><b>' + esc(next.c) + '</b>' +
      '<span>' + esc(next.r || '教室待定') + '</span>' +
      (mins != null && mins > 0 ? '<span style="margin-left:auto">' + mins + ' 分钟后上课</span>' : '<span style="margin-left:auto">即将上课</span>') +
      '</div>' : '<div class="hero-next"><span class="dot"></span><span>今天没有下一节课，去空教室自习吧</span></div>') +
  '</div>';
}

function nowCardHtml() {
  const week = teachingWeek();
  const day = dayIndex();
  const period = currentPeriod();
  const now = nowMinutes();
  const times = periodTimes();
  const cur = times[period - 1] || [];
  const inClass = cur.length && now >= minutesOf(cur[0]) && now <= minutesOf(cur[1]);
  const next = nextCourseToday();
  const mins = minutesToNextCourse();
  const freeCount = emptyRooms(day, period, 'all', 'all')
    .filter((r) => !/篮球场|排球场|足球场|网球场|羽毛球馆|田径场|体操教室|训练基地|水上|操场|球场|基地/.test(r)).length;
  return '<div class="card" style="margin-top:12px;background:linear-gradient(135deg,var(--paper-2),var(--brand-soft));border-color:transparent">' +
    '<div class="row"><div style="font-size:13px;font-weight:800">⏱ 此刻</div>' +
    '<span class="tiny muted" style="margin-left:auto">第 ' + week + ' 周 · ' + weekdayName(day) + '</span></div>' +
    '<div class="now-grid">' +
      '<div class="now-item"><b>' + (inClass ? '第 ' + period + ' 节' : '课间') + '</b><span>当前</span></div>' +
      '<div class="now-item"><b>' + freeCount + '</b><span>空闲教室</span></div>' +
      '<div class="now-item"><b>' + (next ? esc(String(next.c).slice(0, 7)) : '无课') + '</b><span>' +
        (next ? (mins > 0 ? mins + ' 分钟后' : '即将上课') : '今日课程') + '</span></div>' +
    '</div>' +
    '<div class="row" style="gap:8px;margin-top:10px">' +
      '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/timetable/rooms">找空教室</button>' +
      '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/tool/eat">吃什么</button>' +
      '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/notices">看通知</button>' +
    '</div>' +
  '</div>';
}

Pages.home = function () {
  const notices = NOTICES.slice(0, 4);
  const quick = ['timetable', 'classroomNav', 'campusWall', 'budget', 'gpa', 'whatToEat', 'campusNews', 'calendar'];
  const signed = State.data.lastSign === todayKey();
  const unreadNotices = (typeof unreadNoticeCount === 'function') ? unreadNoticeCount() : 0;

  return navTopbar() +
    navHeroHtml() +
    '<button class="searchbar" data-nav="#/search" style="width:calc(100% - 32px);text-align:left">' +
      ico('search', 17) + '<span>搜课程、班级、教室、通知…</span><span class="kbd">/</span>' +
    '</button>' +
    '<div class="page">' +
      nowCardHtml() +
      '<div class="card" style="margin-top:10px;display:flex;align-items:center;gap:11px;background:linear-gradient(120deg,var(--brand-soft),var(--paper-2))">' +
        '<div style="width:42px;height:42px;border-radius:13px;background:var(--brand);color:#fff;display:grid;place-items:center">' + ico('ai', 20) + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:800">问一句，办一件事</div>' +
        '<div class="tiny muted">查课表 · 找空教室 · 看通知 · 随机吃什么</div></div>' +
        '<button class="btn btn-sm btn-primary" data-nav="#/ai">去问</button>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><div class="section-title">常用</div>' +
        '<div class="section-sub">按每天的使用频率排</div></div>' +
        '<div class="app-grid">' + quick.map((id) => {
          const a = appById(id);
          if (!a) return '';
          return '<button class="app-tile" data-nav="' + appHref(id) + '">' +
            '<span class="a-icon" style="background:' + escAttr(a.color + '18') + '">' + a.icon + '</span>' +
            '<span class="a-name">' + esc(a.title) + '</span></button>';
        }).join('') + '</div>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><div class="section-title">全部应用</div>' +
        '<div class="section-sub">' + APPS.length + ' 个校园工具</div>' +
        '<button class="section-more" data-nav="#/tools">更多 →</button></div>' +
        '<div class="app-grid">' + APPS.map((a) => (
          '<button class="app-tile" data-nav="' + appHref(a.id) + '">' +
            '<span class="a-icon" style="background:' + escAttr((a.color || '#1b66c9') + '16') + '">' + a.icon + '</span>' +
            '<span class="a-name">' + esc(a.title) + '</span></button>'
        )).join('') + '</div>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><div class="section-title">校园动态</div>' +
        '<button class="section-more" data-nav="#/notices">' +
          (unreadNotices ? unreadNotices + ' 条新通知 →' : '全部通知 →') + '</button></div>' +
        '<div class="card card-flat" style="padding:2px 14px">' +
          notices.map((n) => {
            const d = String(n.d || '');
            return '<button class="notice-item" style="width:100%;text-align:left" data-nav="#/notices">' +
              '<span class="notice-date"><b>' + esc(d.slice(8, 10) || '·') + '</b>' + esc(d.slice(5, 7)) + '月</span>' +
              '<span class="notice-main"><span class="notice-title">' + esc(n.t) + '</span>' +
              '<span class="notice-src">教务处 · 点击查看全部</span></span></button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><div class="section-title">校园墙热帖</div>' +
        '<button class="section-more" data-nav="#/wall">去逛逛 →</button></div>' +
        '<div id="home-wall"><div class="sk" style="height:80px"></div></div>' +
      '</div>' +

      '<div class="checkin">' +
        '<div class="flame">' + (signed ? '✅' : '📅') + '</div>' +
        '<div class="c-main"><div class="c-title">' + (signed ? '今日已签到 · 连续 ' + State.data.streak + ' 天' : '每日签到领贡献积分') + '</div>' +
        '<div class="c-sub">积分 ' + fmtNum(State.data.points) + ' · 全站访问 <span id="home-pv">—</span> 次</div></div>' +
        '<button class="btn btn-sm ' + (signed ? '' : 'btn-primary') + '" id="home-sign" ' + (signed ? 'disabled' : '') + '>' +
        (signed ? '已签' : '签到 +2') + '</button>' +
      '</div>' +

      '<div class="row wrap" style="gap:8px;margin-top:14px">' +
        '<button class="btn btn-sm btn-soft" id="home-share">' + ico('share', 14) + ' 分享应用</button>' +
        '<button class="btn btn-sm btn-soft" id="home-invite">' + ico('user', 14) + ' 邀请好友</button>' +
        '<button class="btn btn-sm" data-nav="#/rank">🏆 贡献榜</button>' +
      '</div>' +
      '<div class="tiny muted center" style="padding:20px 0 8px">数据来自青岛大学教务处公开页面 · 非官方，仅供参考<br>' +
      '课程 ' + fmtNum(DATA.stats.courses) + ' 条 · 教室 ' + fmtNum(DATA.stats.rooms) + ' 间 · ' + DATA.semester + '</div>' +
    '</div>';
};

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

  Counter.getStats().then((stats) => {
    const el = $('#home-pv');
    if (el && stats) el.textContent = fmtNum(stats.pv);
  });

  const renderHomeWall = (list) => {
    const box = $('#home-wall');
    if (!box) return;
    if (!list.length) {
      box.innerHTML = '<div class="card card-flat"><div class="small muted center" style="padding:8px 0">还没有帖子，去校园墙发第一条吧</div></div>';
      return;
    }
    box.innerHTML = list.map((p) => {
      const part = WALL_PARTS.find((x) => x.id === p.tag) || WALL_PARTS[0];
      const replies = (p.replies || []).length || p.replyCount || 0;
      return '<button class="post-card" style="width:100%;text-align:left" data-nav="#/wall/' + p.id + '">' +
        '<div class="row"><span class="post-tag">' + part.icon + ' ' + esc(part.name) + '</span>' +
        '<span class="tiny muted" style="margin-left:auto">' + timeAgo(p.created_at) + '</span></div>' +
        '<div class="post-title" style="margin-top:6px">' + esc(p.title || '无标题') + '</div>' +
        '<div class="post-text">' + esc(plainText(p.content).slice(0, 90)) + '</div>' +
        '<div class="post-meta"><span>👍 ' + (p.likes || 0) + '</span><span>💬 ' + replies + '</span>' +
        '<span>' + esc(p.author || '同学') + '</span></div></button>';
    }).join('');
  };

  const wallCache = Store.get('qdu_nav_wall_cache_v2', null);
  if (wallCache && wallCache.key === 'all|hot' && wallCache.list.length) {
    renderHomeWall(wallCache.list.slice(0, 3));
  }

  Wall.list({ sort: 'hot', limit: 3, withReplies: false }).then(renderHomeWall).catch(() => {
    const box = $('#home-wall');
    if (box && !box.querySelector('.post-card')) {
      box.innerHTML = '<div class="card card-flat"><div class="small muted center" style="padding:8px 0">校园墙连接中…</div></div>';
    }
  });
};
