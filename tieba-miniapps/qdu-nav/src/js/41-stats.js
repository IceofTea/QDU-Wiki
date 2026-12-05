/* ============================================================
   41 · 数据洞察（对齐 QDU-Nav 主站 CourseStats.vue）
   数据源：DATA.courseStats（教务处公开课程总表统计快照）
   ============================================================ */

const STATS_COLORS = {
  term: 'linear-gradient(90deg,#1b66c9,#3b82f6)',
  room: 'linear-gradient(90deg,#0f766e,#14b8a6)',
  teacher: 'linear-gradient(90deg,#b63a46,#e76f51)',
  course: 'linear-gradient(90deg,#7c3aed,#a78bfa)',
  day: 'linear-gradient(90deg,#d97706,#f59e0b)',
  period: 'linear-gradient(90deg,#4d7c0f,#84cc16)',
  kind: 'linear-gradient(90deg,#0d9488,#2dd4bf)',
  campus: 'linear-gradient(90deg,#2563eb,#60a5fa)',
  col: 'linear-gradient(90deg,#be185d,#ec4899)'
};

function statShare(v, total) {
  return total ? Math.round((v / total) * 1000) / 10 : 0;
}

/* 统计页展示完整数字（不缩写为「万」），与主站 CourseStats 一致 */
function statNum(n) { return String(Number(n) || 0); }

function statLabeled(arr) {
  return (arr || []).filter((x) => x && x.name !== '未标注');
}

function statPanel(title, rows, opt) {
  opt = opt || {};
  if (!rows.length) return '';
  const max = rows.reduce((m, r) => Math.max(m, Number(r.value) || 0), 1);
  return '<div class="stat-panel">' +
    '<div class="stat-panel-title">' + esc(title) + '</div>' +
    rows.map((r) => {
      const w = Math.max(3, Math.round((Number(r.value) || 0) / max * 100));
      const jump = opt.clickable && r.room;
      return '<div class="stat-bar-row' + (jump ? ' clickable' : '') + '"' +
        (jump ? ' data-room-jump="' + escAttr(r.room) + '" role="button" tabindex="0"' : '') + '>' +
        '<div class="sbr-head">' +
          '<span class="sbr-label" title="' + escAttr(r.label) + '">' + esc(r.label) + '</span>' +
          '<span class="sbr-val">' + esc(r.text) + '</span>' +
        '</div>' +
        '<span class="sbr-track"><i style="width:' + w + '%;background:' + (opt.color || STATS_COLORS.term) + '"></i></span>' +
      '</div>';
    }).join('') +
    (opt.note ? '<div class="stat-note">' + esc(opt.note) + '</div>' : '') +
  '</div>';
}

Pages.stats = function () {
  const s = (typeof DATA !== 'undefined' && DATA.courseStats) || {};
  const terms = s.terms || [];
  const total = s.periods || 1;
  const campuses = statLabeled(s.campusDist);
  const days = s.dayDist || [];
  const cols = statLabeled(s.colDist);
  const topCampus = campuses[0];
  const topDay = days.reduce((a, b) => (!a || (b.count || 0) > (a.count || 0) ? b : a), null);
  const topCol = cols[0];
  const campusTotal = campuses.reduce((a, b) => a + (b.count || 0), 0) || total;
  const colTotal = cols.reduce((a, b) => a + (b.count || 0), 0) || 1;

  if (!s.periods) {
    return '<div class="detail-top">' +
        '<button class="icon-btn" data-nav="back" aria-label="返回">' + ico('back', 18) + '</button>' +
        '<div class="grow"><div class="detail-top-title" style="opacity:1">数据洞察</div></div>' +
      '</div>' +
      '<div class="page">' + emptyBox('📊', '统计数据暂不可用') +
      '<div class="center" style="margin-top:14px"><button class="btn btn-primary" data-nav="#/home">返回首页</button></div></div>';
  }

  const insights = [];
  if (topCampus) {
    insights.push('开课最集中在 ' + topCampus.name + '，占已标注排课的 ' + statShare(topCampus.count, campusTotal) + '%');
  }
  if (topDay) {
    insights.push(topDay.day + '是全校排课最满的一天（' + statNum(topDay.count) + ' 节），图书馆/自习室会更紧张');
  }
  const busy = (s.periodDist || []).reduce((a, b) => (b.count > a.count ? b : a), (s.periodDist || [])[0] || null);
  if (busy) {
    insights.push('每天第 ' + busy.start + '–' + (busy.start + 1) + ' 节是排课高峰（' + statNum(busy.count) + ' 节次），想要抢空教室可以避开这些时段');
  }
  if (terms.length >= 2) {
    const d = (terms[0].count || 0) - (terms[1].count || 0);
    insights.push(d >= 0
      ? '本学期开课规模比上学期增加 ' + statNum(d) + ' 段，选课竞争略升'
      : '本学期开课规模比上学期减少 ' + statNum(-d) + ' 段');
  }

  const termRows = terms.map((t) => ({
    label: t.semester || '',
    value: t.count,
    text: statNum(t.count)
  }));

  const roomRows = (s.hotRooms || [])
    .filter((r) => r && r.name && !/不排教室|线上/.test(r.name))
    .map((r) => ({
      label: r.name,
      value: r.periods,
      text: r.periods + ' 节 · ' + statShare(r.periods, total) + '%',
      room: r.name
    }));

  const teacherRows = (s.hotTeachers || []).map((r) => ({
    label: r.name,
    value: r.periods,
    text: r.periods + ' 节'
  }));

  const courseRows = (s.topCourses || []).map((r) => ({
    label: r.name,
    value: r.sections,
    text: r.sections + ' 段'
  }));

  const dayRows = days.map((r) => ({
    label: r.day,
    value: r.count,
    text: statNum(r.count) + ' 节'
  }));

  const periodRows = (s.periodDist || []).map((r) => ({
    label: '第 ' + r.start + '–' + (r.start + 1) + ' 节',
    value: r.count,
    text: statNum(r.count) + ' 节 · ' + statShare(r.count, total) + '%'
  }));

  const kindRows = statLabeled(s.kindDist).map((r) => ({
    label: r.name,
    value: r.count,
    text: statNum(r.count) + ' 条 · ' + statShare(r.count, total) + '%'
  }));

  const campusRows = campuses.map((r) => ({
    label: r.name,
    value: r.count,
    text: statNum(r.count) + ' 条 · ' + statShare(r.count, campusTotal) + '%'
  }));

  const colRows = cols.map((r) => ({
    label: r.name,
    value: r.count,
    text: statNum(r.count) + ' 条 · ' + statShare(r.count, colTotal) + '%'
  }));

  const kpis = [
    { v: campuses.length || 3, l: '已标注校区', sub: campuses.map((c) => c.name.replace('校区', '')).join(' / ') },
    { v: topCampus ? topCampus.name : '—', l: '最忙校区', sub: topCampus ? statNum(topCampus.count) + ' 条 · ' + statShare(topCampus.count, campusTotal) + '%' : '—', txt: true },
    { v: topDay ? topDay.day : '—', l: '最忙星期', sub: topDay ? statNum(topDay.count) + ' 节' : '—', txt: true },
    { v: cols.length || '—', l: '开课学院', sub: topCol ? '开课最忙的是「' + topCol.name + '」' : '—' }
  ];

  return '<div class="detail-top">' +
      '<button class="icon-btn" data-nav="back" aria-label="返回">' + ico('back', 18) + '</button>' +
      '<div class="grow"><div class="detail-top-title" style="opacity:1">数据洞察</div></div>' +
    '</div>' +
    '<div class="page" style="padding-top:4px">' +
      '<div class="stats-head">' +
        '<div class="stats-title">数据洞察</div>' +
        '<div class="stats-sub">从近 ' + terms.length + ' 个学期课程总表（' + total + '条排课）看校园进度</div>' +
      '</div>' +

      '<div class="stat-kpis">' +
        kpis.map((k) => '<div class="stat-kpi">' +
          '<div class="stat-kpi-value' + (k.txt ? ' txt' : '') + '">' + esc(String(k.v)) + '</div>' +
          '<div class="stat-kpi-label">' + esc(k.l) + '</div>' +
          '<div class="stat-kpi-sub">' + esc(k.sub) + '</div>' +
        '</div>').join('') +
      '</div>' +

      (insights.length
        ? '<div class="stat-insight"><div class="stat-insight-title">一眼看懂这些数据</div>' +
          '<ul class="stat-insight-list">' + insights.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>'
        : '') +

      statPanel('学期趋势（' + terms.length + ' 个学期）', termRows, {
        color: STATS_COLORS.term,
        note: '课程总表每学期更新，可以看出开课规模的变化。'
      }) +

      statPanel('热门教室', roomRows, {
        color: STATS_COLORS.room,
        note: '排课最多的教室，点击可查看该教室本周课表；去自习可以避开这些时段。',
        clickable: true
      }) +

      statPanel('热门教师', teacherRows, {
        color: STATS_COLORS.teacher,
        note: '教学任务最重的教师，选课上遇到的概率也高。'
      }) +

      statPanel('热门课程（开课段次）', courseRows, {
        color: STATS_COLORS.course,
        note: '开课段次多的课程覆盖的班级面更广。'
      }) +

      statPanel('每周排课分布', dayRows, {
        color: STATS_COLORS.day,
        note: '周一至周五开课密集，周末最少。'
      }) +

      (periodRows.length ? statPanel('每天节次分布', periodRows, {
        color: STATS_COLORS.period,
        note: '每天第 3–4 节排课最多，想抢空教室可以避开这些时段。'
      }) : '') +

      (kindRows.length ? statPanel('课程性质分布', kindRows, {
        color: STATS_COLORS.kind,
        note: '按课程总表「课程性质」列统计。'
      }) : '') +

      (campusRows.length ? statPanel('校区分布', campusRows, {
        color: STATS_COLORS.campus,
        note: '跨校区上课的同学可以据此规划通勤。'
      }) : '') +

      (colRows.length ? statPanel('学院开课分布', colRows, {
        color: STATS_COLORS.col,
        note: '开课越多，通常意味着该学院的选课竞争越激烈。'
      }) : '') +

      '<button class="btn btn-primary btn-block stat-share" id="stats-share">分享这份数据</button>' +

      '<div class="tiny muted center" style="padding:6px 0 14px;line-height:1.7">' +
        '数据来自青岛大学教务处公开课程总表，仅供学习交流<br>以学校官网发布为准' +
      '</div>' +
    '</div>';
};

Pages.stats.after = function () {
  const btn = document.getElementById('stats-share');
  if (btn) {
    btn.onclick = () => TB.share({
      title: '青大课程数据洞察 · 近 8 学期 57750 条排课',
      desc: '最忙校区、最忙星期、热门教室与教师，一张图看懂青大排课',
      img: 'https://iceoftea.github.io/QDU-Nav/logo.png',
      url_query: { target_page: 'stats' }
    });
  }
  $$('[data-room-jump]').forEach((el) => {
    const go = () => {
      TT.pendingRoom = el.getAttribute('data-room-jump');
      location.hash = '#/timetable/rooms';
    };
    el.onclick = go;
    el.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
    };
  });
};
