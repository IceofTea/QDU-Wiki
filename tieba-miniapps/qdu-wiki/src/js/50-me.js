/* ============================================================
   50 · 我的：主页、收藏、历史、笔记、报告、设置、关于
   ============================================================ */

let checkinPulledAt = 0;

function meHeader(title) {
  return '<div class="detail-top">' +
    '<button class="icon-btn" data-nav="#/me" aria-label="返回">' + ico('back', 18) + '</button>' +
    '<div class="grow"><div class="detail-top-title" style="opacity:1">' + esc(title) + '</div></div>' +
  '</div>';
}

function readCountToday() {
  return Number((State.dailyReset().read) || 0);
}

Pages.me = function (route) {
  const sub = route.args[0] || '';
  if (sub === 'favs') return meFavs();
  if (sub === 'history') return meHistory();
  if (sub === 'notes') return meNotes();
  if (sub === 'comments') return meComments();
  if (sub === 'submissions') return meSubmissions();
  if (sub === 'report') return meReport();
  if (sub === 'settings') return meSettings();
  if (sub === 'about') return meAbout();
  return meHome();
};

function meHome() {
  const avatar = TB.avatar();
  const nick = TB.nick();
  const initials = (nick || '同').slice(0, 1).toUpperCase();
  const signed = State.data.lastSign === todayKey();
  const today = readCountToday();
  const goal = Number(State.data.goal || 5);
  const pct = clamp(Math.round(today / Math.max(1, goal) * 100), 0, 100);
  const synced = State.data.cloudError
    ? '上次同步失败，稍后重试'
    : (State.data.cloudSynced ? timeAgo(State.data.cloudSynced) : '未同步');

  return (
    topbarHtml({ right: '<button class="icon-btn" data-nav="#/me/settings" aria-label="设置">' + ico('settings', 17) + '</button>' }) +
    '<div class="page">' +
      '<div class="profile-card">' +
        '<div class="profile-avatar">' + (avatar ? '<img src="' + escAttr(avatar) + '" alt="">' : esc(initials)) + '</div>' +
        '<div style="min-width:0;flex:1">' +
          '<div class="profile-name">' + esc(nick) + '</div>' +
          '<div class="profile-sub">' + (TB.isInApp ? '贴吧用户 · ' + (TB.userId() ? TB.userId().slice(0, 18) + '…' : '已登录') : '端外预览模式 · 数据存本机') + '</div>' +
          '<div class="tiny" style="margin-top:5px;color:var(--ink-3)">云端同步：' + esc(synced) + '</div>' +
        '</div>' +
        '<div style="text-align:right"><div style="font-family:var(--serif);font-size:24px;font-weight:700;color:var(--brand)">' +
          fmtNum(State.data.points) + '</div><div class="tiny muted">百科积分</div></div>' +
      '</div>' +

      '<div class="points-card">' +
        '<div class="p"><b>' + fmtNum(State.data.points) + '</b><span>总积分</span></div>' +
        '<div class="p"><b>' + (State.data.streak || 0) + '</b><span>连续签到</span></div>' +
        '<div class="p"><b>' + fmtNum(State.data.readCount) + '</b><span>累计阅读</span></div>' +
      '</div>' +

      '<div class="checkin">' +
        '<div class="flame">' + (signed ? '✅' : '📅') + '</div>' +
        '<div class="c-main"><div class="c-title">' + (signed ? '今日已签到' : '签到领积分') + '</div>' +
        '<div class="c-sub">' + (signed ? '连续 ' + State.data.streak + ' 天，明天继续' : '每天 2 积分，连续 7 天有额外奖励') + '</div></div>' +
        '<button class="btn btn-sm ' + (signed ? '' : 'btn-primary') + '" id="me-sign" ' + (signed ? 'disabled' : '') + '>' +
        (signed ? '已签' : '签到') + '</button>' +
      '</div>' +

      '<div class="card" style="margin-top:10px" id="me-checkin-card">' +
        '<div class="row"><div style="font-size:13px;font-weight:700">本月签到</div>' +
          '<span class="tiny muted" style="margin-left:auto"><span id="me-checkin-count">' + monthSignedCount() + '</span> 天</span></div>' +
        '<div class="checkin-grid" id="me-checkin-grid" role="grid" aria-label="本月签到日历">' + checkinGridHtml() + '</div>' +
      '</div>' +

      '<div class="card" style="margin-top:10px">' +
        '<div class="row"><div style="font-size:13px;font-weight:700">今日阅读目标</div>' +
          '<span class="tiny muted" style="margin-left:auto">' + today + ' / ' + goal + ' 篇</span></div>' +
        '<div class="goal-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="tiny muted" style="margin-top:6px">' + (pct >= 100 ? '今日目标已完成，去社区分享一条经验吧' : '再读 ' + (goal - today) + ' 篇就完成今日目标') + '</div>' +
      '</div>' +

      '<div class="row" style="gap:8px;margin:12px 0">' +
        '<button class="btn btn-primary btn-block" data-nav="#/ai">' + ico('ai', 16) + ' 问 AI 百科</button>' +
        '<button class="btn btn-block" data-nav="#/search">' + ico('search', 16) + ' 搜词条</button>' +
      '</div>' +

      '<div class="menu">' +
        meMenuItem('⭐', '我的收藏', State.data.favs.length + ' 个页面', '#/me/favs') +
        meMenuItem('🕘', '浏览历史', State.data.history.length + ' 条记录', '#/me/history') +
        meMenuItem('📝', '我的笔记', Object.keys(State.data.notes || {}).length + ' 条', '#/me/notes') +
        meMenuItem('💬', '我的评论', (State.data.commentCount || 0) + ' 条', '#/me/comments') +
        meMenuItem('📮', '我的投稿', (State.data.submitCount || 0) + ' 条', '#/me/submissions') +
        meMenuItem('📊', '学习报告', '看看你的阅读足迹', '#/me/report') +
      '</div>' +
      '<div class="sp-12"></div>' +
      '<div class="menu">' +
        meMenuItem('⚙️', '设置', '主题 · 字号 · 目标', '#/me/settings') +
        meMenuItem('ℹ️', '关于青大百科', '数据来源与开源说明', '#/me/about') +
      '</div>' +

      '<div class="row wrap" style="gap:8px;margin-top:16px">' +
        '<button class="btn btn-sm btn-soft" id="me-share">' + ico('share', 14) + ' 分享应用</button>' +
        '<button class="btn btn-sm btn-soft" id="me-invite">' + ico('user', 14) + ' 邀请好友</button>' +
        '<button class="btn btn-sm" id="me-copy">' + ico('link', 14) + ' 复制链接</button>' +
        (TB.has('closePage') ? '<button class="btn btn-sm" id="me-close">关闭页面</button>' : '') +
      '</div>' +
      '<div class="tiny muted center" style="padding:22px 0 10px">青大百科贴吧小应用 · v1.3.0<br>内容来自 QDU-Wiki 开源社区</div>' +
    '</div>'
  );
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

function meMenuItem(icon, title, meta, href) {  return '<button class="menu-item" style="width:100%;text-align:left" data-nav="' + href + '">' +
    '<span class="menu-ico">' + icon + '</span><span>' + esc(title) + '</span>' +
    '<span class="menu-arrow">' + esc(meta || '') + ' ›</span></button>';
}

Pages.me.after = function (route) {
  const sub = route.args[0] || '';
  if (!sub) {
    const sign = $('#me-sign');
    if (sign && !sign.disabled) sign.onclick = () => {
      const r = signInToday();
      if (!r.already) { toast('签到成功 +' + r.gain + ' 积分'); render(); }
    };
    const share = $('#me-share');
    if (share) share.onclick = () => TB.share({
      title: '青大百科 · 青岛大学校园生活百科全书',
      desc: '在贴吧就能查宿舍、食堂、选课、医保…',
      img: 'https://iceoftea.github.io/QDU-Wiki/assets/logo-autumn.png',
      url_query: { target_page: 'home' }
    });
    const invite = $('#me-invite');
    if (invite) invite.onclick = () => {
      if (TB.has('inviteFriends')) TB.call('inviteFriends', { url_query: { target_page: 'home' } });
      else toast('请在贴吧 App 内邀请好友');
    };
    const copy = $('#me-copy');
    if (copy) copy.onclick = () => copyText('https://iceoftea.github.io/QDU-Wiki/');
    const close = $('#me-close');
    if (close) close.onclick = () => TB.call('closePage');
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
    return;
  }
  if (sub === 'settings') bindSettings();
  if (sub === 'favs' || sub === 'history') bindListActions();
  if (sub === 'notes') bindNoteActions();
  if (sub === 'report') bindReport();
  if (sub === 'about') bindAbout();
};

/* ---------- 收藏 / 历史 ---------- */
function pageRow(p, rightHtml) {
  return '<div class="card card-flat" style="padding:12px 14px;margin-bottom:8px">' +
    '<button style="width:100%;text-align:left" data-nav="#/page/' + p.i + '">' +
      '<div class="row"><span class="tag">' + esc(p.c) + '</span>' +
      '<span class="tiny muted" style="margin-left:auto">' + (p.n || 1) + ' 节</span></div>' +
      '<div style="font-family:var(--serif);font-size:16px;font-weight:700;margin:5px 0 3px">' + esc(p.t) + '</div>' +
      '<div class="tiny" style="color:var(--ink-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' +
      esc(pageSummary(p)) + '</div>' +
    '</button>' + (rightHtml || '') + '</div>';
}

function meFavs() {
  const list = (State.data.favs || []).map((id) => PAGE_BY_ID.get(Number(id))).filter(Boolean);
  return meHeader('我的收藏') + '<div class="page">' +
    (list.length ? list.map((p) => pageRow(p,
      '<div class="row" style="margin-top:8px;justify-content:flex-end">' +
      '<button class="btn btn-sm btn-ghost" data-unfav="' + p.i + '">取消收藏</button></div>'
    )).join('') : emptyBox('⭐', '还没有收藏。进入词条页点「收藏」即可')) +
    '</div>';
}

function meHistory() {
  const list = (State.data.history || []).map((id) => PAGE_BY_ID.get(Number(id))).filter(Boolean);
  return meHeader('浏览历史') + '<div class="page">' +
    (list.length ? '<div class="row" style="justify-content:flex-end;margin-bottom:8px">' +
      '<button class="btn btn-sm btn-ghost" id="clear-history">清空历史</button></div>' +
      list.map((p) => pageRow(p)).join('') : emptyBox('🕘', '还没有浏览记录')) +
    '</div>';
}

function bindListActions() {
  $$('[data-unfav]').forEach((btn) => {
    btn.onclick = () => {
      State.toggleFav(Number(btn.getAttribute('data-unfav')));
      toast('已取消收藏');
      render();
    };
  });
  const clear = $('#clear-history');
  if (clear) clear.onclick = async () => {
    if (await confirmBox('清空历史', '浏览历史会从本机和云端移除，确定吗？', '清空')) {
      State.data.history = [];
      State.save();
      render();
    }
  };
}

/* ---------- 笔记 ---------- */
function meNotes() {
  const keys = Object.keys(State.data.notes || {}).filter((k) => State.data.notes[k]);
  const list = keys.map((k) => ({ p: PAGE_BY_ID.get(Number(k)), text: State.data.notes[k] })).filter((x) => x.p);
  return meHeader('我的笔记') + '<div class="page">' +
    (list.length ? list.map((x) => (
      '<div class="card" style="margin-bottom:9px">' +
        '<div class="row"><span class="tag">' + esc(x.p.c) + '</span>' +
        '<span class="tiny muted" style="margin-left:auto">' + esc(x.p.t) + '</span></div>' +
        '<div class="small" style="margin-top:7px;white-space:pre-wrap">' + esc(x.text) + '</div>' +
        '<div class="row" style="margin-top:9px;gap:8px">' +
          '<button class="btn btn-sm btn-soft" data-nav="#/page/' + x.p.i + '">查看词条</button>' +
          '<button class="btn btn-sm btn-ghost" data-edit-note="' + x.p.i + '">编辑</button>' +
          '<button class="btn btn-sm btn-ghost" data-del-note="' + x.p.i + '">删除</button>' +
        '</div>' +
      '</div>'
    )).join('') : emptyBox('📝', '还没有笔记。在词条页点「写笔记」记录重点')) +
    '</div>';
}

function bindNoteActions() {
  $$('[data-edit-note]').forEach((btn) => {
    btn.onclick = async () => {
      const idx = Number(btn.getAttribute('data-edit-note'));
      const p = PAGE_BY_ID.get(idx);
      if (!p) return;
      const v = await promptBox('编辑笔记 · ' + p.t, '仅自己可见', State.noteOf(idx), '', true);
      if (v == null) return;
      State.setNote(idx, v);
      toast('已保存');
      render();
    };
  });
  $$('[data-del-note]').forEach((btn) => {
    btn.onclick = async () => {
      const idx = Number(btn.getAttribute('data-del-note'));
      if (await confirmBox('删除笔记', '删除后不可恢复，确定吗？', '删除')) {
        State.setNote(idx, '');
        toast('已删除');
        render();
      }
    };
  });
}

/* ---------- 我的评论 / 投稿 ---------- */
function meComments() {
  const list = State.data.myComments || [];
  return meHeader('我的评论') + '<div class="page">' +
    (list.length ? list.map((x) => {
      if (typeof x === 'string') {
        return '<div class="card" style="margin-bottom:8px"><div class="small muted">评论 #' + esc(x) + '</div></div>';
      }
      const p = PAGE_BY_ID.get(Number(x.page));
      return '<div class="card" style="margin-bottom:9px">' +
        '<div class="row"><span class="tag">' + esc(p ? p.t : '百科讨论') + '</span>' +
        '<span class="tiny muted" style="margin-left:auto">' + timeAgo(x.ts) + '</span></div>' +
        '<div class="small" style="margin-top:6px;white-space:pre-wrap">' + esc(x.text || '') + '</div>' +
        (p ? '<button class="btn btn-sm btn-ghost" style="margin-top:8px;padding-left:0" data-nav="#/page/' + p.i + '">回到词条 →</button>' : '') +
      '</div>';
    }).join('') : emptyBox('💬', '还没有发过评论。去词条页参与讨论吧')) +
    '</div>';
}

function meSubmissions() {
  const list = State.data.mySubmissions || [];
  const typeName = { correct: '纠错', add: '补充', new: '新词条', other: '建议' };
  return meHeader('我的投稿') + '<div class="page">' +
    (list.length ? list.map((x) => {
      if (typeof x === 'string') {
        return '<div class="card" style="margin-bottom:8px"><div class="small muted">投稿 #' + esc(x) + '</div></div>';
      }
      return '<div class="card" style="margin-bottom:9px">' +
        '<div class="row"><span class="tag tag-accent">' + esc(typeName[x.type] || '投稿') + '</span>' +
        (x.chunkTitle ? '<span class="rev-chunk">' + esc(x.chunkTitle) + '</span>' : '') +
        '<span class="tiny muted">' + esc(x.pageTitle || '') + '</span>' +
        '<span class="tiny muted" style="margin-left:auto">' + timeAgo(x.ts) + '</span></div>' +
        '<div class="small" style="margin-top:6px;white-space:pre-wrap">' + esc(x.text || '') + '</div>' +
        '<div class="rev-foot"><span class="tag ' + (x.status === 'accepted' ? 'tag-accent' : '') + '">' +
          (x.status === 'accepted' ? '已采纳' : '待整理') + '</span>' +
          '<span class="tiny muted">管理员核实后会更新词条</span></div>' +
      '</div>';
    }).join('') : emptyBox('📮', '还没有投稿。发现错误就告诉我们吧')) +
    '</div>';
}

/* ---------- 学习报告 ---------- */
function meReport() {
  const reads = State.data.read || [];
  const dist = {};
  for (const id of reads) {
    const p = PAGE_BY_ID.get(Number(id));
    if (p) dist[p.c] = (dist[p.c] || 0) + 1;
  }
  const top = Object.entries(dist).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const max = Math.max.apply(null, top.map((x) => x[1]).concat([1]));
  const week = [0, 0, 0, 0, 0, 0, 0];
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6).getTime();
  for (const log of State.data.pointLog || []) {
    if (log.reason === '阅读百科' && log.ts >= start) {
      const d = new Date(log.ts);
      const idx = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - start) / 86400000);
      if (idx >= 0 && idx < 7) week[idx]++;
    }
  }
  const maxWeek = Math.max.apply(null, week.concat([1]));
  return meHeader('学习报告') + '<div class="page">' +
    '<div class="points-card">' +
      '<div class="p"><b>' + fmtNum(State.data.readCount) + '</b><span>累计阅读</span></div>' +
      '<div class="p"><b>' + fmtNum(reads.length) + '</b><span>独立页面</span></div>' +
      '<div class="p"><b>' + (State.data.streak || 0) + '</b><span>连续签到</span></div>' +
    '</div>' +
    '<div class="card" style="margin-top:12px">' +
      '<div style="font-size:13px;font-weight:700;margin-bottom:10px">近 7 天阅读</div>' +
      '<div class="row" style="align-items:flex-end;gap:8px;height:90px">' +
        week.map((v, i) => {
          const d = new Date(start + i * 86400000);
          return '<div style="flex:1;text-align:center"><div style="height:56px;display:flex;align-items:flex-end;justify-content:center">' +
            '<div style="width:70%;height:' + Math.max(3, Math.round(v / maxWeek * 54)) + 'px;border-radius:5px 5px 2px 2px;background:' +
            (i === 6 ? 'var(--accent)' : 'var(--brand-2)') + '"></div></div>' +
            '<div class="tiny muted" style="margin-top:4px">' + ['一', '二', '三', '四', '五', '六', '日'][(d.getDay() + 6) % 7] + '</div></div>';
        }).join('') +
      '</div>' +
    '</div>' +
    '<div class="card" style="margin-top:10px">' +
      '<div style="font-size:13px;font-weight:700;margin-bottom:8px">常读分类</div>' +
      (top.length ? top.map(([name, n]) => (
        '<div style="margin:8px 0"><div class="row"><span class="small">' + esc(name) + '</span>' +
        '<span class="tiny muted" style="margin-left:auto">' + n + ' 页</span></div>' +
        '<div class="goal-bar" style="height:5px"><i style="width:' + Math.round(n / max * 100) + '%"></i></div></div>'
      )).join('') : '<div class="small muted">还没有阅读数据</div>') +
    '</div>' +
    '<div class="card" style="margin-top:10px">' +
      '<div style="font-size:13px;font-weight:700;margin-bottom:6px">积分记录</div>' +
      ((State.data.pointLog || []).length ? State.data.pointLog.slice(0, 12).map((x) => (
        '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">' +
          '<span class="small">' + esc(x.reason) + '</span>' +
          '<span class="tiny muted" style="margin-left:auto">' + timeAgo(x.ts) + '</span>' +
          '<span class="small strong" style="color:var(--brand);margin-left:10px">+' + x.n + '</span>' +
        '</div>'
      )).join('') : '<div class="small muted">暂无记录</div>') +
    '</div>' +
    '<button class="btn btn-block btn-primary" style="margin-top:14px" data-nav="#/community?tab=rank">看看学习榜 →</button>' +
    '</div>';
}

function bindReport() { /* 静态 */ }

/* ---------- 设置 ---------- */
function meSettings() {
  const s = State.data.settings || {};
  return meHeader('设置') + '<div class="page">' +
    '<div class="menu">' +
      '<div class="menu-item"><span class="menu-ico">🌙</span><span>深色模式</span>' +
        '<button class="btn btn-sm" id="set-dark" style="margin-left:auto">' + (s.dark ? '已开启' : '关闭') + '</button></div>' +
      '<div class="menu-item" style="display:block"><div class="row"><span class="menu-ico">🔠</span><span>正文字号</span>' +
        '<span class="tiny muted" style="margin-left:auto">' + (s.font || 15) + 'px</span></div>' +
        '<div class="row" style="gap:8px;margin-top:10px">' +
          [15, 17, 19].map((n) => '<button class="btn btn-sm ' + ((s.font || 15) === n ? 'btn-primary' : '') + '" data-font="' + n + '" style="flex:1">' + n + 'px</button>').join('') +
        '</div></div>' +
      '<div class="menu-item" style="display:block"><div class="row"><span class="menu-ico">🎯</span><span>每日阅读目标</span>' +
        '<span class="tiny muted" style="margin-left:auto">' + State.data.goal + ' 篇</span></div>' +
        '<div class="row" style="gap:8px;margin-top:10px">' +
          [1, 3, 5, 10].map((n) => '<button class="btn btn-sm ' + (State.data.goal === n ? 'btn-primary' : '') + '" data-goal="' + n + '" style="flex:1">' + n + ' 篇</button>').join('') +
        '</div></div>' +
    '</div>' +
    '<div class="sp-12"></div>' +
    '<div class="menu">' +
      '<button class="menu-item" style="width:100%;text-align:left" id="set-sync"><span class="menu-ico">☁️</span>' +
        '<span>立即同步云端</span><span class="menu-arrow">' + (State.data.cloudSynced ? timeAgo(State.data.cloudSynced) : '未同步') + ' ›</span></button>' +
      '<button class="menu-item" style="width:100%;text-align:left" id="set-clear"><span class="menu-ico">🧹</span>' +
        '<span>清除本机数据</span><span class="menu-arrow">谨慎操作 ›</span></button>' +
    '</div>' +
    '<div class="tiny muted" style="padding:16px 6px;line-height:1.8">云端同步使用贴吧「通用云端存储」能力，数据按「小应用 + 用户」隔离，仅本人可读写。' +
      '端外预览时数据保存在浏览器本机。</div>' +
    '</div>';
}

function bindSettings() {
  const dark = $('#set-dark');
  if (dark) dark.onclick = () => {
    State.data.settings.dark = !State.data.settings.dark;
    State.applyTheme(); State.save(); render();
  };
  $$('[data-font]').forEach((btn) => {
    btn.onclick = () => {
      State.data.settings.font = Number(btn.getAttribute('data-font'));
      State.applyTheme(); State.save(); render();
    };
  });
  $$('[data-goal]').forEach((btn) => {
    btn.onclick = () => {
      State.data.goal = Number(btn.getAttribute('data-goal'));
      State.save(); toast('目标已更新'); render();
    };
  });
  const sync = $('#set-sync');
  if (sync) sync.onclick = async () => {
    if (!TB.isInApp) { toast('请在贴吧 App 内使用云端同步'); return; }
    sync.disabled = true;
    try {
      await State.pushCloud();
      await State.pullCloud();
      toast('同步完成');
      render();
    } catch { toast('同步失败，请稍后重试'); }
    finally { sync.disabled = false; }
  };
  const clear = $('#set-clear');
  if (clear) clear.onclick = async () => {
    if (await confirmBox('清除本机数据', '本机的收藏、历史、笔记、积分会清空（云端保留）。确定吗？', '清除')) {
      Store.del(STATE_KEY);
      location.reload();
    }
  };
}

/* ---------- 关于 ---------- */
function meAbout() {
  return meHeader('关于') + '<div class="page">' +
    '<div class="card" style="text-align:center;padding:24px 18px">' +
      '<div class="brand-mark" style="width:56px;height:56px;font-size:28px;margin:0 auto 10px">百</div>' +
      '<div style="font-family:var(--serif);font-size:24px;font-weight:700">青大百科</div>' +
      '<div class="small muted" style="margin-top:3px">青岛大学校园生活百科全书 · 贴吧小应用</div>' +
      '<div class="tag" style="margin-top:10px">v1.3.0</div>' +
    '</div>' +
    '<div class="card" style="margin-top:10px">' +
      '<div style="font-size:13px;font-weight:700;margin-bottom:6px">我们在做什么</div>' +
      '<div class="small" style="color:var(--ink-2);line-height:1.8">把青岛大学的校园经验整理成一本随时能翻的书：新生入学、住宿餐饮、学习学业、办事流程、学院专业、校园服务。' +
      '所有词条来自 QDU-Wiki 开源社区，欢迎纠错与补充。</div>' +
    '</div>' +
    '<div class="card" style="margin-top:10px">' +
      '<div style="font-size:13px;font-weight:700;margin-bottom:6px">数据与隐私</div>' +
      '<div class="small" style="color:var(--ink-2);line-height:1.8">' +
        '· 百科内容：QDU-Wiki（GitHub / Gitee 开源）<br>' +
        '· 学校信息：青岛大学官网与教务处公开页面<br>' +
        '· 用户数据：贴吧云端存储，仅本人可读写<br>' +
        '· 评论与投稿：QDU 公共社区（Supabase）<br>' +
        '· 浏览与点赞：匿名计数服务，不含个人身份<br>' +
        '· 本应用非官方，内容仅供学习与生活参考' +
      '</div>' +
    '</div>' +
    '<div class="menu" style="margin-top:10px">' +
      '<button class="menu-item" style="width:100%;text-align:left" id="about-github"><span class="menu-ico">🐙</span><span>GitHub 仓库</span><span class="menu-arrow">IceofTea/QDU-Wiki ›</span></button>' +
      '<button class="menu-item" style="width:100%;text-align:left" id="about-gitee"><span class="menu-ico">🦊</span><span>Gitee 仓库</span><span class="menu-arrow">iceoftea/QDU-Wiki ›</span></button>' +
      '<button class="menu-item" style="width:100%;text-align:left" id="about-site"><span class="menu-ico">🌐</span><span>网页版百科</span><span class="menu-arrow">iceoftea.github.io ›</span></button>' +
    '</div>' +
    '<div class="tiny muted center" style="padding:20px 0 10px">Made with ❤️ by QDU-Wiki contributors<br>感谢每一位补充校园经验的同学</div>' +
    '</div>';
}

function bindAbout() {
  const gh = $('#about-github');
  if (gh) gh.onclick = () => openExternal('https://github.com/IceofTea/QDU-Wiki');
  const ge = $('#about-gitee');
  if (ge) ge.onclick = () => openExternal('https://gitee.com/iceoftea/QDU-Wiki');
  const site = $('#about-site');
  if (site) site.onclick = () => openExternal('https://iceoftea.github.io/QDU-Wiki/');
}
