/* ============================================================
   50 · 我的：资料 / 收藏 / 帖子 / 积分 / 报告 / 设置
   ============================================================ */

let checkinPulledAt = 0;

Pages.me = function (route) {
  const sub = route.args[0] || '';
  if (sub === 'favs') return meFavsPage();
  if (sub === 'posts') return mePostsPage();
  if (sub === 'replies') return meRepliesPage();
  if (sub === 'points') return mePointsPage();
  if (sub === 'report') return meReportPage();
  if (sub === 'settings') return meSettingsPage();
  return meMainPage();
};

Pages.me.after = function (route) {
  const sub = route.args[0] || '';
  if (sub === 'favs') return bindBackOnly();
  if (sub === 'posts') return bindMePosts();
  if (sub === 'replies') return bindMeReplies();
  if (sub === 'points') return bindBackOnly();
  if (sub === 'report') return bindMeReport();
  if (sub === 'settings') return meSettingsAfter();
  return meMainAfter();
};

function bindBackOnly() {}

function meMainPage() {
  const signed = State.data.lastSign === todayKey();
  const avatar = TB.avatar();
  const uid = TB.userId();
  const favCount = (State.data.favs || []).length;
  const syncText = !TB.isInApp ? '端外 · 仅本机保存'
    : (State.data.cloudError ? '上次同步失败 · 点右侧重试'
      : (State.data.cloudSynced ? '已同步 · ' + timeAgo(State.data.cloudSynced) : '等待同步'));
  const menus = [
    {
      title: '我的内容', items: [
        { icon: '🗓️', name: '我的课表', desc: (State.data.myCourses || []).length + ' 条课程', href: '#/timetable' },
        { icon: '⭐', name: '我的收藏', desc: favCount + ' 个收藏', href: '#/me/favs' },
        { icon: '📝', name: '我的帖子', desc: (State.data.myPosts || []).length + ' 条', href: '#/me/posts' },
        { icon: '💬', name: '我的回复', desc: (State.data.myReplies || []).length + ' 条', href: '#/me/replies' }
      ]
    },
    {
      title: '我的数据', items: [
        { icon: '🏅', name: '积分明细', desc: '当前 ' + fmtNum(State.data.points) + ' 分', href: '#/me/points' },
        { icon: '📊', name: '使用报告', desc: '看看这学期的校园足迹', href: '#/me/report' },
        { icon: '🧮', name: '生活费账本', desc: '本月已记 ' + (State.data.ledger || []).length + ' 笔', href: '#/tool/ledger' },
        { icon: '📈', name: '我的成绩单', desc: (State.data.gpa || []).length + ' 门课程', href: '#/tool/gpa' }
      ]
    },
    {
      title: '更多', items: [
        { icon: '🏆', name: '贡献排行榜', desc: '和同学一起建设校园', href: '#/rank' },
        { icon: '⚙️', name: '设置', desc: '深色模式 · 字号 · 数据', href: '#/me/settings' },
        { icon: 'ℹ️', name: '关于青大导航', desc: 'v1.14.0 · 数据来源与致谢', href: '#/about' }
      ]
    }
  ];
  return navTopbar({
    right: '<button class="icon-btn" data-nav="#/me/settings" aria-label="设置">' + ico('settings', 19) + '</button>'
  }) +
    '<div class="page">' +
      '<div class="profile-card" style="margin-top:14px">' +
        '<div class="profile-avatar">' + (avatar ? '<img src="' + escAttr(avatar) + '" alt="">' : esc((TB.nick() || '青').slice(0, 1))) + '</div>' +
        '<div class="grow" style="min-width:0"><div class="profile-name">' + esc(TB.nick()) + '</div>' +
          '<div class="profile-sub">' + (uid ? '贴吧 UID · ' + esc(uid) : '在贴吧 App 内打开可同步昵称与头像') + '</div>' +
          '<div class="row" style="gap:6px;margin-top:7px;flex-wrap:wrap">' +
            '<span class="tag tag-accent">贡献 ' + fmtNum(State.data.points) + '</span>' +
            '<span class="tag">连续 ' + (State.data.streak || 0) + ' 天</span>' +
          '</div></div>' +
        '<button class="btn btn-sm ' + (signed ? '' : 'btn-primary') + '" id="me-sign" ' + (signed ? 'disabled' : '') + '>' +
          (signed ? '已签到' : '签到') + '</button>' +
      '</div>' +

      '<div class="card" style="margin-top:10px;display:grid;grid-template-columns:repeat(4,1fr);gap:2px;text-align:center;padding:14px 6px">' +
        [
          { n: (State.data.myCourses || []).length, l: '课程' },
          { n: (State.data.myPosts || []).length, l: '发帖' },
          { n: (State.data.myReplies || []).length, l: '回复' },
          { n: (State.data.ledger || []).length, l: '记账' }
        ].map((x) => '<button data-nav="' + (x.l === '课程' ? '#/timetable' : x.l === '记账' ? '#/tool/ledger' : '#/me/' + (x.l === '发帖' ? 'posts' : 'replies')) + '">' +
          '<div style="font-family:var(--serif);font-size:20px;font-weight:800;color:var(--brand)">' + x.n + '</div>' +
          '<div class="tiny muted">' + x.l + '</div></button>').join('') +
      '</div>' +

      '<div class="card" style="margin-top:10px" id="me-checkin-card">' +
        '<div class="row"><div style="font-size:13px;font-weight:700">本月签到</div>' +
          '<span class="tiny muted" style="margin-left:auto"><span id="me-checkin-count">' + monthSignedCount() + '</span> 天</span></div>' +
        '<div class="checkin-grid" id="me-checkin-grid" role="grid" aria-label="本月签到日历">' + checkinGridHtml() + '</div>' +
      '</div>' +

      '<div class="card" style="margin-top:10px;display:flex;align-items:center;gap:10px">' +
        '<div style="font-size:20px">☁️</div><div style="flex:1"><div style="font-size:12px;font-weight:700">数据同步</div>' +
        '<div class="tiny muted">' + esc(syncText) + '</div></div>' +
        '<button class="btn btn-sm btn-soft" id="me-sync">同步</button>' +
      '</div>' +

      menus.map((g) => (
        '<div class="section" style="margin-top:16px"><div class="section-head"><div class="section-title" style="font-size:15px">' + g.title + '</div></div>' +
          '<div class="menu">' + g.items.map((it) => (
            '<button class="menu-item" style="width:100%;text-align:left" data-nav="' + it.href + '">' +
              '<span class="menu-ico">' + it.icon + '</span>' +
              '<span style="flex:1;min-width:0"><span style="display:block;font-size:13px;font-weight:600">' + it.name + '</span>' +
              '<span class="tiny muted" style="display:block;margin-top:1px">' + esc(it.desc) + '</span></span>' +
              '<span class="menu-arrow">›</span></button>'
          )).join('') + '</div></div>'
      )).join('') +

      '<div class="row" style="gap:8px;margin-top:16px">' +
        '<button class="btn btn-sm btn-soft" style="flex:1" id="me-share">分享应用</button>' +
        '<button class="btn btn-sm btn-soft" style="flex:1" id="me-invite">邀请好友</button>' +
        '<button class="btn btn-sm" style="flex:0 0 58px" id="me-about" aria-label="关于">ℹ️</button>' +
      '</div>' +
      '<div class="tiny muted center" style="padding:20px 0 12px;line-height:1.8">青大导航 · 贴吧小应用 v1.14.0<br>' +
        '数据本地优先 · 云端仅保存你的个人设置与内容</div>' +
    '</div>';
}

function monthSignedCount() {
  const now = new Date();
  const ym = now.getFullYear() + '-' + pad2(now.getMonth() + 1);
  return Object.keys(State.data.checkinLog || {}).filter((d) => d.indexOf(ym) === 0).length;
}

function checkinGridHtml() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const lead = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const log = State.data.checkinLog || {};
  const today = todayKey();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<div class="checkin-cell empty" aria-hidden="true"></div>');
  for (let d = 1; d <= days; d++) {
    const key = y + '-' + pad2(m + 1) + '-' + pad2(d);
    const on = !!log[key];
    cells.push('<div class="checkin-cell' + (on ? ' on' : '') + (key === today ? ' today' : '') + '"' +
      ' role="gridcell" aria-label="' + key + (on ? ' 已签到' : ' 未签到') + '"' +
      (key === today ? ' aria-current="date"' : '') + '>' + d + '</div>');
  }
  return cells.join('');
}

function meMainAfter() {
  const sign = $('#me-sign');  if (sign && !sign.disabled) {
    sign.onclick = () => {
      const r = signInToday();
      if (r.already) { toast('今天已经签过啦'); return; }
      toast('签到成功 +' + r.gain + ' 积分 · 连续 ' + r.streak + ' 天');
      render();
    };
  }
  const cal = $('#me-checkin-grid');
  if (cal && TB.isInApp && Date.now() - checkinPulledAt > 60000) {
    checkinPulledAt = Date.now();
    pullCheckinLog().then((ok) => {
      if (!ok) return;
      const grid = $('#me-checkin-grid');
      const count = $('#me-checkin-count');
      if (grid) grid.innerHTML = checkinGridHtml();
      if (count) count.textContent = String(monthSignedCount());
    });
  }
  const sync = $('#me-sync');
  if (sync) sync.onclick = async () => {
    if (!TB.isInApp) { toast('请在贴吧 App 内使用云同步'); return; }
    sync.disabled = true; sync.textContent = '同步中…';
    try {
      await State.pullCloud();
      await State.pushCloud();
      toast('同步完成');
    } catch { toast('同步失败，稍后再试'); }
    sync.disabled = false; sync.textContent = '同步';
    render();
  };
  const share = $('#me-share');
  if (share) share.onclick = () => TB.share({
    title: '青大导航 · 一个贴吧小应用装下校园服务',
    desc: '课表、空教室、校园墙、记账、绩点…',
    img: 'https://iceoftea.github.io/QDU-Nav/logo.png',
    url_query: { target_page: 'home' }
  });
  const invite = $('#me-invite');
  if (invite) invite.onclick = () => {
    if (TB.has('inviteFriends')) TB.call('inviteFriends', { url_query: { target_page: 'home' } });
    else toast('请在贴吧 App 内邀请好友');
  };
  const about = $('#me-about');
  if (about) about.onclick = () => Router.go('#/about');
}

/* ---------- 我的收藏 ---------- */
function meFavsPage() {
  const favs = State.data.favs || [];
  const courses = [];
  const tools = [];
  for (const id of favs) {
    if (String(id).indexOf('course:') === 0) {
      const c = ROWS[Number(String(id).slice(7))];
      if (c) courses.push({ key: id, c });
    } else if (String(id).indexOf('tool:') === 0) {
      const a = appById(String(id).slice(5));
      if (a) tools.push(a);
    }
  }
  return toolTop('我的收藏', (courses.length + tools.length) + ' 个收藏',
      '<button class="icon-btn" data-nav="#/me" aria-label="我的">' + ico('user', 17) + '</button>') +
    '<div class="page" style="padding-top:4px">' +
      (tools.length ? '<div class="section" style="margin-top:8px"><div class="section-head"><div class="section-title" style="font-size:14px">工具</div></div>' +
        '<div class="tool-grid">' + tools.map(toolTileHtml).join('') + '</div></div>' : '') +
      (courses.length ? '<div class="section" style="margin-top:8px"><div class="section-head"><div class="section-title" style="font-size:14px">课程 · ' + courses.length + '</div></div>' +
        courses.map(({ key, c }) => (
          '<div style="position:relative">' + courseCard(c) +
            '<button class="btn btn-sm btn-ghost" style="position:absolute;right:6px;top:8px" data-fav-remove="' + escAttr(key) + '">取消收藏</button></div>'
        )).join('') + '</div>'
        : (!tools.length ? '<div class="card" style="margin-top:14px;text-align:center;padding:28px 18px">' +
          '<div style="font-size:38px">⭐</div><div style="font-size:14px;font-weight:700;margin-top:8px">收藏夹还是空的</div>' +
          '<div class="small muted" style="margin-top:4px">在课程详情点「收藏」，下次找课更快</div>' +
          '<button class="btn btn-primary" style="margin-top:14px" data-nav="#/timetable/all">去查课程</button></div>' : '')) +
      '<div class="tiny muted center" style="padding:18px 0">收藏保存在本机并同步到贴吧云空间</div>' +
    '</div>';
}

/* ---------- 我的帖子 ---------- */
function mePostsPage() {
  const list = (State.data.myPosts || []).slice().sort((a, b) => b.ts - a.ts);
  return toolTop('我的帖子', list.length + ' 条') +
    '<div class="page" style="padding-top:4px">' +
      (list.length ? '<div class="card card-flat" style="padding:2px 14px;margin-top:8px">' + list.map((p) => (
        '<button class="list-item" style="width:100%;text-align:left" data-my-post="' + escAttr(p.id) + '">' +
          '<div class="list-main"><div class="list-title" style="font-size:13px">' + esc(p.title || '无标题') + '</div>' +
          '<div class="list-desc">' + esc(String(p.text || '').slice(0, 60)) + '</div>' +
          '<div class="tiny muted" style="margin-top:4px">' + timeAgo(p.ts) + '</div></div>' +
          '<span class="menu-arrow">›</span></button>'
      )).join('') + '</div>' : '<div class="card" style="margin-top:14px;text-align:center;padding:28px 18px">' +
        '<div style="font-size:38px">📝</div><div style="font-size:14px;font-weight:700;margin-top:8px">还没有发过帖子</div>' +
        '<div class="small muted" style="margin-top:4px">求助、失物、二手、吐槽，都可以</div>' +
        '<button class="btn btn-primary" style="margin-top:14px" data-nav="#/wall">去校园墙</button></div>') +
      '<div class="tiny muted center" style="padding:18px 0">这里只记录本机发布过的帖子<br>完整帖子内容以校园墙为准</div>' +
    '</div>';
}

function bindMePosts() {
  $$('[data-my-post]').forEach((btn) => {
    btn.onclick = () => Router.go('#/wall/' + btn.getAttribute('data-my-post'));
  });
}

/* ---------- 我的回复 ---------- */
function meRepliesPage() {
  const list = (State.data.myReplies || []).slice().sort((a, b) => b.ts - a.ts);
  return toolTop('我的回复', list.length + ' 条') +
    '<div class="page" style="padding-top:4px">' +
      (list.length ? '<div class="card card-flat" style="padding:2px 14px;margin-top:8px">' + list.map((r) => (
        '<button class="list-item" style="width:100%;text-align:left" data-my-reply="' + escAttr(r.postId) + '">' +
          '<div class="list-main"><div class="list-title" style="font-size:12px;line-height:1.6">' + esc(String(r.text || '').slice(0, 80)) + '</div>' +
          '<div class="tiny muted" style="margin-top:4px">' + timeAgo(r.ts) + ' · 点击查看原帖</div></div>' +
          '<span class="menu-arrow">›</span></button>'
      )).join('') + '</div>' : '<div class="card" style="margin-top:14px;text-align:center;padding:28px 18px">' +
        '<div style="font-size:38px">💬</div><div style="font-size:14px;font-weight:700;margin-top:8px">还没有回复过</div>' +
        '<div class="small muted" style="margin-top:4px">去校园墙帮同学解答问题吧</div>' +
        '<button class="btn btn-primary" style="margin-top:14px" data-nav="#/wall">去逛逛</button></div>') +
      '<div class="tiny muted center" style="padding:18px 0">本机记录最近 50 条回复</div>' +
    '</div>';
}

function bindMeReplies() {
  $$('[data-my-reply]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-my-reply');
      if (id && id !== 'undefined') Router.go('#/wall/' + id);
      else Router.go('#/wall');
    };
  });
}

/* ---------- 积分明细 ---------- */
function mePointsPage() {
  const log = (State.data.pointLog || []).slice(0, 50);
  const rules = [
    ['每日签到', '+2', '连续 3/7/30 天额外加分'],
    ['发布校园墙', '+5', '每日上限 3 次'],
    ['回复帖子', '+2', '每日上限 5 次'],
    ['点赞 / 投票', '+1', '每日上限 5 次'],
    ['答题', '+1/题', '每日上限 5 分'],
    ['使用工具', '+1~2', '每日上限 5 次']
  ];
  return toolTop('积分明细', '当前 ' + fmtNum(State.data.points) + ' 分') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="card" style="background:linear-gradient(140deg,#6b4a12,#c08a1a);color:#fff;border:0;text-align:center;padding:20px">' +
        '<div class="tiny" style="opacity:.7;letter-spacing:.18em">MY CONTRIBUTION</div>' +
        '<div style="font-family:var(--serif);font-size:44px;font-weight:800;line-height:1.15">' + fmtNum(State.data.points) + '</div>' +
        '<div class="tiny" style="opacity:.72">连续签到 ' + (State.data.streak || 0) + ' 天 · 累计 ' + (log.length) + ' 条记录</div>' +
      '</div>' +
      '<div class="section" style="margin-top:16px"><div class="section-head"><div class="section-title" style="font-size:14px">最近明细</div></div>' +
        (log.length ? '<div class="card card-flat" style="padding:2px 14px">' + log.map((x) => (
          '<div class="ledger-row"><div class="l-ico">' + (x.n >= 5 ? '🌟' : x.n >= 2 ? '✨' : '·') + '</div>' +
            '<div class="l-main"><div class="l-name">' + esc(x.reason || '贡献') + '</div>' +
            '<div class="l-time">' + timeAgo(x.ts) + '</div></div>' +
            '<div class="l-amt in">+' + x.n + '</div></div>'
        )).join('') + '</div>' : '<div class="card card-flat" style="padding:24px;text-align:center"><div class="small muted">还没有积分记录，去签到开始吧</div>' +
          '<button class="btn btn-primary btn-sm" style="margin-top:10px" data-nav="#/home">回首页签到</button></div>') +
      '</div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">积分规则</div></div>' +
        '<div class="card card-flat" style="padding:6px 14px">' + rules.map((r) => (
          '<div class="row" style="padding:9px 0;border-bottom:1px solid var(--line)"><div style="flex:1"><div style="font-size:12px;font-weight:600">' + r[0] + '</div>' +
            '<div class="tiny muted">' + r[2] + '</div></div><b style="color:var(--brand);font-size:13px">' + r[1] + '</b></div>'
        )).join('') + '</div></div>' +
      '<div class="tiny muted center" style="padding:16px 0">积分用于贴吧排行榜展示，不可兑换现金或实物</div>' +
    '</div>';
}

/* ---------- 使用报告 ---------- */
function meReportPage() {
  const today = new Date();
  const first = State.data.firstSeen || todayKey();
  const firstDate = new Date(String(first) + 'T00:00:00');
  const days = Math.max(1, Math.floor((today.getTime() - firstDate.getTime()) / 86400000) + 1);
  const log = State.data.pointLog || [];
  const days7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const key = todayKey(d);
    const n = log.filter((x) => todayKey(new Date(Number(x.ts) || 0)) === key).reduce((a, x) => a + Number(x.n || 0), 0);
    days7.push({ label: (d.getMonth() + 1) + '/' + d.getDate(), n });
  }
  const maxN = Math.max.apply(null, days7.map((x) => x.n).concat([1]));
  const ledger = State.data.ledger || [];
  const totalOut = ledger.filter((x) => x.type !== 'in').reduce((a, x) => a + Number(x.amount || 0), 0);
  const ach = [
    { icon: '📅', name: '初次签到', got: !!State.data.lastSign, desc: '完成第一次签到' },
    { icon: '🔥', name: '连续 3 天', got: (State.data.streak || 0) >= 3, desc: '连续签到 3 天' },
    { icon: '📝', name: '第一帖', got: (State.data.myPosts || []).length > 0, desc: '在校园墙发过帖' },
    { icon: '💬', name: '热心回复', got: (State.data.myReplies || []).length >= 5, desc: '回复过 5 条帖子' },
    { icon: '🧮', name: '记账达人', got: ledger.length >= 20, desc: '记录 20 笔收支' },
    { icon: '🎯', name: '校史满分', got: (Number(State.data.quizBest) || 0) >= 10, desc: '答题拿到 10 分' },
    { icon: '📈', name: '绩点选手', got: (State.data.gpa || []).length >= 5, desc: '录入 5 门成绩' },
    { icon: '⭐', name: '收藏夹', got: (State.data.favs || []).length >= 3, desc: '收藏 3 个课程或工具' },
    { icon: '🏅', name: '百积分', got: (State.data.points || 0) >= 100, desc: '累计贡献 100 分' }
  ];
  const got = ach.filter((x) => x.got).length;
  return toolTop('使用报告', '在青大的第 ' + days + ' 天') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="card" style="background:linear-gradient(140deg,#0c3b56,#1b7f86);color:#fff;border:0;padding:20px">' +
        '<div class="tiny" style="opacity:.7;letter-spacing:.18em">SEMESTER REPORT</div>' +
        '<div style="font-size:20px;font-weight:800;margin-top:5px">' + esc(DATA.semester || '') + '</div>' +
        '<div class="tiny" style="opacity:.72;margin-top:4px">' + days + ' 天校园足迹 · ' + fmtNum(State.data.points) + ' 贡献积分</div>' +
        '<div class="hero-mini" style="margin-top:14px">' +
          '<div class="m"><b>' + (State.data.myCourses || []).length + '</b><span>收藏课程</span></div>' +
          '<div class="m"><b>' + (State.data.myPosts || []).length + '</b><span>发帖</span></div>' +
          '<div class="m"><b>' + (State.data.myReplies || []).length + '</b><span>回复</span></div>' +
          '<div class="m"><b>' + (Number(State.data.quizBest) || 0) + '</b><span>答题最佳</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="section" style="margin-top:16px"><div class="section-head"><div class="section-title" style="font-size:14px">最近 7 天积分</div>' +
        '<div class="section-sub">共 ' + days7.reduce((a, x) => a + x.n, 0) + ' 分</div></div>' +
        '<div class="card" style="padding:16px 12px 8px">' +
          '<div style="display:flex;align-items:flex-end;gap:8px;height:110px">' +
            days7.map((d) => '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%">' +
              '<div class="tiny" style="font-size:9px;color:var(--brand);font-weight:700;margin-bottom:3px">' + (d.n || '') + '</div>' +
              '<div style="width:100%;max-width:22px;border-radius:6px 6px 2px 2px;background:' + (d.n ? 'linear-gradient(180deg,var(--brand-2),var(--brand))' : 'var(--paper-3)') + ';height:' + Math.max(4, d.n / maxN * 78) + 'px"></div>' +
              '<div class="tiny muted" style="font-size:9px;margin-top:6px">' + d.label + '</div></div>').join('') +
          '</div>' +
        '</div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">校园足迹</div></div>' +
        '<div class="card card-flat" style="padding:6px 14px">' +
          [
            ['累计记账', ledger.length + ' 笔', '支出 ¥' + fmtNum(Math.round(totalOut))],
            ['答题最佳', (Number(State.data.quizBest) || 0) + ' 分', '共 ' + (DATA.quiz || []).length + ' 道题库'],
            ['收藏', (State.data.favs || []).length + ' 个', '课程与工具'],
            ['当前离线', TB.isInApp ? '贴吧 App 内' : '端外浏览器', '云同步' + (TB.isInApp ? '可用' : '不可用')]
          ].map((x) => '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">' +
            '<div style="flex:1"><div style="font-size:12px;font-weight:600">' + x[0] + '</div><div class="tiny muted">' + x[2] + '</div></div>' +
            '<b style="font-size:12px;color:var(--brand)">' + x[1] + '</b></div>').join('') +
        '</div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">成就徽章 · ' + got + '/' + ach.length + '</div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' +
          ach.map((a) => '<div class="card card-flat" style="padding:12px 8px;text-align:center;' + (a.got ? '' : 'opacity:.42;filter:grayscale(1)') + '">' +
            '<div style="font-size:24px">' + a.icon + '</div>' +
            '<div style="font-size:11px;font-weight:700;margin-top:4px">' + a.name + '</div>' +
            '<div class="tiny muted" style="font-size:9px;margin-top:2px;line-height:1.4">' + a.desc + '</div></div>').join('') +
        '</div></div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:14px" id="report-share">生成分享文案</button>' +
      '<div class="tiny muted center" style="padding:16px 0">统计来自本机数据，卸载或清空后不可恢复</div>' +
    '</div>';
}

function bindMeReport() {
  const share = $('#report-share');
  if (share) share.onclick = () => {
    const text = '我在青大导航的第 ' + (State.data.points || 0) + ' 分贡献：\n' +
      '课程 ' + (State.data.myCourses || []).length + ' 条 · 发帖 ' + (State.data.myPosts || []).length +
      ' · 回复 ' + (State.data.myReplies || []).length + ' · 答题最佳 ' + (Number(State.data.quizBest) || 0) + ' 分\n' +
      '—— 青大导航 · 贴吧小应用';
    copyText(text);
  };
}

/* ---------- 设置 ---------- */
function meSettingsPage() {
  const s = State.data.settings || { dark: false, font: 15 };
  return toolTop('设置', '偏好 · 数据 · 同步') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="section" style="margin-top:8px"><div class="section-head"><div class="section-title" style="font-size:14px">阅读偏好</div></div>' +
        '<div class="card" style="padding:4px 14px">' +
          '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line)">' +
            '<div style="flex:1"><div style="font-size:13px;font-weight:600">深色模式</div><div class="tiny muted">夜间浏览更护眼</div></div>' +
            '<button class="btn btn-sm ' + (s.dark ? 'btn-primary' : 'btn-soft') + '" id="set-dark">' + (s.dark ? '已开启' : '已关闭') + '</button></div>' +
          '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line)">' +
            '<div style="flex:1"><div style="font-size:13px;font-weight:600">正文字号</div><div class="tiny muted">课程与帖子正文大小</div></div>' +
            '<button class="btn btn-sm" id="set-font-minus">A－</button>' +
            '<span style="width:40px;text-align:center;font-weight:700">' + (s.font || 15) + '</span>' +
            '<button class="btn btn-sm" id="set-font-plus">A＋</button></div>' +
          '<div class="row" style="padding:12px 0">' +
            '<div style="flex:1"><div style="font-size:13px;font-weight:600">签到提醒</div><div class="tiny muted">每天打开应用提醒签到</div></div>' +
            '<button class="btn btn-sm ' + (State.data.settings.remind !== false ? 'btn-primary' : 'btn-soft') + '" id="set-remind">' +
            (State.data.settings.remind !== false ? '已开启' : '已关闭') + '</button></div>' +
        '</div></div>' +

      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">数据与同步</div></div>' +
        '<div class="card" style="padding:4px 14px">' +
          '<button class="menu-item" style="width:100%;text-align:left;border:0" id="set-sync">' +
            '<span class="menu-ico">☁️</span><span style="flex:1"><span style="display:block;font-size:13px;font-weight:600">立即同步</span>' +
            '<span class="tiny muted">' + (TB.isInApp ? '与贴吧云空间双向同步' : '端外不可用，请在贴吧 App 内打开') + '</span></span><span class="menu-arrow">›</span></button>' +
          '<button class="menu-item" style="width:100%;text-align:left;border:0" id="set-export">' +
            '<span class="menu-ico">📤</span><span style="flex:1"><span style="display:block;font-size:13px;font-weight:600">导出我的数据</span>' +
            '<span class="tiny muted">复制 JSON，可自行备份</span></span><span class="menu-arrow">›</span></button>' +
          '<button class="menu-item" style="width:100%;text-align:left;border:0" id="set-import">' +
            '<span class="menu-ico">📥</span><span style="flex:1"><span style="display:block;font-size:13px;font-weight:600">导入我的数据</span>' +
            '<span class="tiny muted">粘贴备份 JSON，恢复课表与记录</span></span><span class="menu-arrow">›</span></button>' +
          '<button class="menu-item" style="width:100%;text-align:left;border:0" id="set-clear">' +
            '<span class="menu-ico">🧹</span><span style="flex:1"><span style="display:block;font-size:13px;font-weight:600;color:var(--danger)">清空本机数据</span>' +
            '<span class="tiny muted">课表、收藏、账本、积分等</span></span><span class="menu-arrow">›</span></button>' +
        '</div></div>' +

      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">关于</div></div>' +
        '<div class="menu">' +
          '<button class="menu-item" style="width:100%;text-align:left" data-nav="#/about"><span class="menu-ico">ℹ️</span><span style="flex:1">关于青大导航</span><span class="menu-arrow">›</span></button>' +
          '<button class="menu-item" style="width:100%;text-align:left" data-nav="#/tool/faq"><span class="menu-ico">💬</span><span style="flex:1">校园问答</span><span class="menu-arrow">›</span></button>' +
        '</div></div>' +

      '<div class="card card-flat" style="margin-top:16px"><div class="tiny muted" style="line-height:1.9">' +
        '· 收藏、账本、成绩、体测记录默认只保存在本机；登录贴吧后自动同步到你的贴吧云空间。<br>' +
        '· 校园墙内容会公开显示，请勿发布隐私信息。<br>' +
        '· 清空本机数据不会删除已发布的校园墙帖子。' +
      '</div></div>' +
      '<div class="tiny muted center" style="padding:18px 0">青大导航 v1.14.0 · Build ' + String(DATA.gen || '').replace(/-/g, '') + '</div>' +
    '</div>';
}

function meSettingsAfter() {
  const s = () => State.data.settings = State.data.settings || { dark: false, font: 15 };
  const dark = $('#set-dark');
  if (dark) dark.onclick = () => {
    s().dark = !s().dark;
    State.applyTheme();
    State.save();
    toast(s().dark ? '已切换深色模式' : '已切换浅色模式');
    render();
  };
  const minus = $('#set-font-minus');
  if (minus) minus.onclick = () => {
    s().font = clamp((s().font || 15) - 1, 12, 20);
    State.applyTheme();
    State.save();
    render();
  };
  const plus = $('#set-font-plus');
  if (plus) plus.onclick = () => {
    s().font = clamp((s().font || 15) + 1, 12, 20);
    State.applyTheme();
    State.save();
    render();
  };
  const remind = $('#set-remind');
  if (remind) remind.onclick = () => {
    s().remind = !(s().remind !== false);
    State.save();
    toast(s().remind ? '已开启签到提醒' : '已关闭签到提醒');
    render();
  };
  const sync = $('#set-sync');
  if (sync) sync.onclick = async () => {
    if (!TB.isInApp) { toast('请在贴吧 App 内同步'); return; }
    sync.disabled = true;
    try {
      const pulled = await State.pullCloud();
      await State.pushCloud();
      toast(pulled ? '已从云端恢复并同步' : '已上传到云端');
      render();
    } catch { toast('同步失败，稍后再试'); }
    sync.disabled = false;
  };
  const exp = $('#set-export');
  if (exp) exp.onclick = async () => {
    const text = JSON.stringify(State.data, null, 1);
    if (await confirmBox('导出数据', '将把个人数据 JSON 复制到剪贴板，请勿分享给他人。', '复制')) {
      copyText(text);
    }
  };
  const imp = $('#set-import');
  if (imp) imp.onclick = async () => {
    const text = await promptBox('导入数据', '粘贴之前导出的 JSON。导入会覆盖本机数据，并在贴吧内同步到云端。', '', '{"v":1,...}', true);
    if (!text) return;
    try {
      const obj = JSON.parse(text);
      if (!obj || typeof obj !== 'object' || !obj.v) throw new Error('不是有效的备份文件');
      const ok = await confirmBox('确认导入', '将覆盖本机课表、收藏、账本、积分等数据。确定吗？', '导入');
      if (!ok) return;
      State.data = Object.assign({}, DEFAULT_STATE, obj);
      State.data.noticeRead = obj.noticeRead || {};
      State.data.recentTools = obj.recentTools || [];
      State.save();
      State.applyTheme();
      toast('导入成功');
      render();
    } catch (e) {
      toast('导入失败：' + (e.message || 'JSON 格式错误'));
    }
  };
  const clear = $('#set-clear');
  if (clear) clear.onclick = async () => {
    if (await confirmBox('清空本机数据', '课表、收藏、账本、积分、成绩等本机数据将全部删除，且无法恢复。云端已同步的数据不会被删除。确定吗？', '清空')) {
      try { localStorage.removeItem(STATE_KEY); } catch { /* noop */ }
      toast('已清空，正在重启');
      setTimeout(() => { location.reload(); }, 600);
    }
  };
}
