/* ============================================================
   20 · 课程表：我的课表 / 全校课表 / 空教室 / 校历
   ============================================================ */

const TT = {
  week: teachingWeek(),
  day: dayIndex(),
  q: '',
  mode: 'all',
  roomDay: dayIndex(),
  roomPeriod: currentPeriod(),
  roomCampus: 'all',
  roomBuilding: 'all',
  pendingRoom: null,
  calIdx: 0
};

function ttSeg(active) {
  return '<div class="seg" style="margin-top:10px">' +
    '<button class="' + (active === 'my' ? 'active' : '') + '" data-nav="#/timetable">我的课表</button>' +
    '<button class="' + (active === 'all' ? 'active' : '') + '" data-nav="#/timetable/all">全校课表</button>' +
    '<button class="' + (active === 'rooms' ? 'active' : '') + '" data-nav="#/timetable/rooms">空教室</button>' +
    '<button class="' + (active === 'calendar' ? 'active' : '') + '" data-nav="#/timetable/calendar">校历</button>' +
  '</div>';
}

function ttWeekStrip() {
  const now = teachingWeek();
  const arr = [];
  for (let w = 1; w <= 20; w++) arr.push(w);
  return '<div class="week-strip" style="margin-top:12px">' + arr.map((w) => (
    '<button class="week-day ' + (w === TT.week ? 'active' : '') + ' ' + (w === now ? 'today' : '') + '" data-tt-week="' + w + '">' +
      '第' + w + '周<small>' + dateLabel(weekDate(w, 1)).replace('月', '/').replace('日', '') + '</small></button>'
  )).join('') + '</div>';
}

function ttDayStrip() {
  const today = dayIndex();
  return '<div class="week-strip" style="margin-top:2px">' + [1, 2, 3, 4, 5, 6, 7].map((d) => (
    '<button class="week-day ' + (d === TT.day ? 'active' : '') + ' ' + (d === today ? 'today' : '') + '" data-tt-day="' + d + '">' +
      weekdayName(d).replace('周', '') + '<small>' + dateLabel(weekDate(TT.week, d)) + '</small></button>'
  )).join('') + '</div>';
}

function courseWeekOverlap(a, b) {
  const wa = weekSet(a.w), wb = weekSet(b.w);
  for (const w of wa) if (wb.has(w)) return w;
  return 0;
}

function courseConflicts(c) {
  const out = [];
  for (const id of (State.data.myCourses || [])) {
    const x = ROWS[Number(id)];
    if (!x || x.i === c.i) continue;
    if (x.d !== c.d) continue;
    if (x.c === c.c && x.t === c.t && x.cls === c.cls) continue;
    if (!(x.s <= c.e && x.e >= c.s)) continue;
    const w = courseWeekOverlap(c, x);
    if (w) out.push({ c: x, week: w });
  }
  return out;
}

function myConflictPairs() {
  const rows = myCourseRows();
  const seen = new Set();
  const pairs = [];
  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i], b = rows[j];
      if (a.d !== b.d) continue;
      if (a.c === b.c && a.t === b.t && a.cls === b.cls) continue;
      if (!(a.s <= b.e && a.e >= b.s)) continue;
      const w = courseWeekOverlap(a, b);
      if (!w) continue;
      const key = Math.min(a.i, b.i) + '-' + Math.max(a.i, b.i);
      if (seen.has(key)) continue;
      seen.add(key);
      pairs.push({ a, b, week: w });
    }
  }
  return pairs;
}

function courseCard(c, extra) {
  const times = periodTimes();
  const t1 = times[c.s - 1] || ['', ''];
  const t2 = times[c.e - 1] || ['', ''];
  const mine = (State.data.myCourses || []).indexOf(c.i) >= 0;
  const conflict = courseConflicts(c)[0];
  return '<button class="course-card" data-course="' + c.i + '" style="width:100%;text-align:left;--cc:' + courseColor(c) + '">' +
    '<div class="course-row">' +
      '<div class="course-time">' + t1[0] + '<br>' + t2[1] + '</div>' +
      '<div class="course-main">' +
        '<div class="course-name">' + esc(c.c) + '</div>' +
        '<div class="course-meta">' + esc(c.t || '教师待定') + ' · ' + esc(c.r || '教室待定') + '</div>' +
        '<div class="course-meta">' + esc(c.cls || '') + '</div>' +
        '<div class="course-actions">' +
          '<span class="mini">' + weekLabel(c.w) + '</span>' +
          '<span class="mini">' + (c.credit ? c.credit + ' 学分' : esc(c.cat || c.kind || '')) + '</span>' +
          (conflict ? '<span class="mini danger">与《' + esc(conflict.c.c) + '》冲突</span>' : '') +
          (mine ? '<span class="mini primary">已在我的课表</span>' : (extra && extra.addable ? '<span class="mini primary">+ 加入课表</span>' : '')) +
        '</div>' +
      '</div>' +
    '</div>' +
  '</button>';
}

/* ---------- 我的课表 ---------- */
Pages.timetable = function (route) {
  const sub = route.args[0] || 'my';
  if (sub === 'all') return ttAllPage();
  if (sub === 'rooms') return ttRoomsPage();
  if (sub === 'calendar') return ttCalendarPage();
  if (sub === 'buildings') return ttBuildingsPage();
  return ttMyPage();
};

function conflictTipHtml(pairs) {
  if (!pairs.length) return '';
  return '<div class="card" style="margin-top:10px;background:rgba(179,58,58,.06);border-color:rgba(179,58,58,.22)">' +
    '<div class="row"><div style="font-size:13px;font-weight:800;color:var(--danger)">⚠️ 发现 ' + pairs.length + ' 处课程时间重叠</div>' +
    '<button class="section-more" data-nav="#/timetable/all">去核对 →</button></div>' +
    pairs.slice(0, 2).map((p) => '<div class="tiny" style="color:var(--ink-2);margin-top:5px">《' +
      esc(p.a.c) + '》×《' + esc(p.b.c) + '》· 第 ' + p.week + ' 周 ' + weekdayName(p.a.d) +
      ' 第 ' + Math.max(p.a.s, p.b.s) + '-' + Math.min(p.a.e, p.b.e) + ' 节</div>').join('') +
    (pairs.length > 2 ? '<div class="tiny muted" style="margin-top:5px">还有 ' + (pairs.length - 2) + ' 处，建议尽快核对</div>' : '') +
  '</div>';
}

function ttMyPage() {
  const week = TT.week;
  const day = TT.day;
  const rows = myCourseRows().filter((c) => c.d === day && courseActive(c, week)).sort((a, b) => a.s - b.s);
  const isToday = week === teachingWeek() && day === dayIndex();
  const hasMine = (State.data.myCourses || []).length > 0;
  let body = '';
  if (hasMine) {
    body = ttWeekStrip() + ttDayStrip() +
      '<div class="card" style="margin-top:10px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:38px;height:38px;border-radius:12px;background:var(--brand-soft);display:grid;place-items:center;color:var(--brand)">' + ico('calendar', 18) + '</div>' +
        '<div style="flex:1"><div style="font-size:13px;font-weight:700">' +
          (isToday ? '今天 · ' : '') + dateLabel(weekDate(week, day)) + ' ' + weekdayName(day) +
        '</div><div class="tiny muted">第 ' + week + ' 教学周 · ' + (State.data.myCourses.length) + ' 条课程记录</div></div>' +
        '<button class="btn btn-sm btn-soft" data-nav="#/timetable/rooms">找空教室</button>' +
      '</div>' +
      conflictTipHtml(myConflictPairs()) +
      '<div class="section" style="margin-top:12px">' +
        (rows.length ? rows.map((c) => courseCard(c)).join('') :
          '<div class="empty"><span class="big">🌿</span>这一天没有课，去空教室自习或逛逛校园墙吧' +
          '<div style="margin-top:12px"><button class="btn btn-sm btn-soft" data-nav="#/timetable/rooms">查看空教室</button></div></div>') +
      '</div>' +
      '<div class="row wrap" style="gap:8px;margin-top:8px">' +
        '<button class="btn btn-sm btn-primary" id="tt-share">📤 分享我的课表</button>' +
        '<button class="btn btn-sm" id="tt-clear">清空我的课表</button>' +
        '<button class="btn btn-sm btn-soft" data-nav="#/timetable/all">去全校课表添加课程</button>' +
      '</div>';
  } else {
    body = '<div class="card" style="margin-top:14px;text-align:center;padding:24px 18px">' +
        '<div style="font-size:36px">🗓️</div>' +
        '<div style="font-size:15px;font-weight:800;margin-top:8px">先导入你的班级课表</div>' +
        '<div class="small muted" style="margin-top:5px;line-height:1.7">选择班级后自动载入本学期课程，<br>之后每天打开就能看到今日课程与下一节课。</div>' +
        '<button class="btn btn-primary" style="margin-top:14px" id="tt-import-empty">按班级导入</button>' +
        '<div class="tiny muted" style="margin-top:10px">也可以从「全校课表」逐门添加</div>' +
      '</div>' +
      '<div class="card" style="margin-top:10px;display:flex;gap:10px;align-items:center">' +
        '<div style="font-size:22px">🧭</div><div style="flex:1"><div style="font-size:13px;font-weight:700">不导入也能用</div>' +
        '<div class="tiny muted">空教室、校历、校园墙、记账等工具无需课表</div></div>' +
        '<button class="btn btn-sm" data-nav="#/timetable/rooms">空教室</button>' +
      '</div>';
  }
  return navTopbar() +
    '<div class="page">' +
      '<div class="section-head" style="margin-top:14px"><div class="section-title">课程表</div>' +
        '<div class="section-sub">' + esc(DATA.semester) + '</div>' +
        '<button class="section-more" id="tt-import">' + (hasMine ? '重新导入' : '导入班级') + '</button></div>' +
      ttSeg('my') +
      body +
    '</div>';
}

/* ---------- 课表分享卡片 ---------- */
function myWeekCourses(week) {
  const map = new Map();
  for (const c of myCourseRows()) {
    if (!courseActive(c, week)) continue;
    const key = [c.c, c.t, c.cls, c.d, c.s, c.e, c.r].join('|');
    if (!map.has(key)) map.set(key, c);
  }
  return Array.from(map.values()).sort((a, b) => a.d - b.d || a.s - b.s);
}

function ttRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ttClipText(ctx, text, maxWidth) {
  const s = String(text || '');
  if (ctx.measureText(s).width <= maxWidth) return s;
  let out = s;
  while (out.length > 1 && ctx.measureText(out + '…').width > maxWidth) out = out.slice(0, -1);
  return out + '…';
}

function drawTimetablePoster(canvas) {
  const W = 1080, H = 1440;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const week = teachingWeek();
  const list = myWeekCourses(week);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0a2740');
  g.addColorStop(.58, '#145c86');
  g.addColorStop(1, '#1a7f83');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalAlpha = .065;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 520px "Microsoft YaHei", sans-serif';
  ctx.fillText('课', 590, 900);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,.6)';
  ctx.font = '24px "Microsoft YaHei", sans-serif';
  ctx.fillText('QDU NAV · 贴吧小应用', 70, 96);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 58px "Microsoft YaHei", sans-serif';
  ctx.fillText('我的课表', 70, 180);

  ctx.fillStyle = 'rgba(255,255,255,.74)';
  ctx.font = '27px "Microsoft YaHei", sans-serif';
  ctx.fillText('第 ' + week + ' 教学周 · ' + (DATA.semester || ''), 70, 232);

  ctx.fillStyle = 'rgba(255,255,255,.12)';
  ttRoundRect(ctx, 70, 274, 940, 96, 22);
  ctx.fill();
  const credits = list.reduce((n, c) => n + (Number(c.credit) || 0), 0);
  const stats = [
    { v: String(list.length), l: '门课程' },
    { v: credits ? String(Math.round(credits * 10) / 10) : '—', l: '总学分' },
    { v: String(new Set(list.map((c) => c.d)).size), l: '上课日' }
  ];
  stats.forEach((s, i) => {
    const x = 116 + i * 300;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 38px "Microsoft YaHei", sans-serif';
    ctx.fillText(s.v, x, 330);
    ctx.fillStyle = 'rgba(255,255,255,.58)';
    ctx.font = '20px "Microsoft YaHei", sans-serif';
    ctx.fillText(s.l, x, 356);
  });

  const byDay = {};
  for (const c of list) {
    if (!byDay[c.d]) byDay[c.d] = [];
    byDay[c.d].push(c);
  }
  const days = Object.keys(byDay).map(Number).sort();
  if (!days.length) {
    ctx.fillStyle = 'rgba(255,255,255,.72)';
    ctx.font = '30px "Microsoft YaHei", sans-serif';
    ctx.fillText('本周没有课程，去空教室自习或逛逛校园墙吧', 70, 470);
  } else {
    let y = 424;
    const maxY = 1210;
    const perDay = Math.max(1, Math.min(4, Math.floor(((maxY - 400) / days.length - 52) / 38)));
    for (const d of days) {
      const arr = byDay[d];
      ctx.fillStyle = '#7ee0c8';
      ctx.font = 'bold 28px "Microsoft YaHei", sans-serif';
      ctx.fillText(weekdayName(d), 70, y);
      ctx.fillStyle = 'rgba(255,255,255,.42)';
      ctx.font = '19px "Microsoft YaHei", sans-serif';
      ctx.fillText(dateLabel(weekDate(week, d)), 158, y);
      y += 38;
      for (const c of arr.slice(0, perDay)) {
        const t1 = (periodTimes()[c.s - 1] || [''])[0];
        const t2 = (periodTimes()[c.e - 1] || ['', ''])[1];
        const line = (t1 || '') + (t2 ? '-' + t2 : '') + '  ' + c.c + (c.r ? ' · ' + c.r : '');
        ctx.fillStyle = 'rgba(255,255,255,.88)';
        ctx.font = '23px "Microsoft YaHei", sans-serif';
        ctx.fillText(ttClipText(ctx, line, 910), 92, y);
        y += 36;
      }
      if (arr.length > perDay) {
        ctx.fillStyle = 'rgba(255,255,255,.44)';
        ctx.font = '19px "Microsoft YaHei", sans-serif';
        ctx.fillText('还有 ' + (arr.length - perDay) + ' 门课程…', 92, y);
        y += 28;
      }
      y += 14;
      if (y > maxY) break;
    }
  }

  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.fillRect(0, H - 190, W, 1);
  ctx.fillStyle = 'rgba(255,255,255,.88)';
  ctx.font = 'bold 28px "Microsoft YaHei", sans-serif';
  ctx.fillText('在百度贴吧搜索「青大导航」', 70, H - 118);
  ctx.fillStyle = 'rgba(255,255,255,.52)';
  ctx.font = '21px "Microsoft YaHei", sans-serif';
  ctx.fillText('课表 · 空教室 · 校园墙 · 记账 · 绩点', 70, H - 76);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,.4)';
  ctx.font = '20px "Microsoft YaHei", sans-serif';
  ctx.fillText('QDU NAV · ' + new Date().getFullYear(), W - 70, H - 76);
  ctx.textAlign = 'left';
}

function openTimetablePoster() {
  openModal(modalShell('分享我的课表',
    '<canvas id="tt-poster" style="width:100%;border-radius:16px;display:block;background:#0a2740"></canvas>' +
    '<div class="tiny muted center" style="margin-top:8px">3:4 竖版卡片 · 1080×1440 · 第 ' + teachingWeek() + ' 周</div>',
    '<button class="btn" id="tt-poster-save">保存图片</button>' +
    '<button class="btn btn-primary" id="tt-poster-pub">分享到贴吧</button>'
  ), {
    onMount(card) {
      const canvas = card.querySelector('#tt-poster');
      if (!canvas) return;
      drawTimetablePoster(canvas);
      const save = card.querySelector('#tt-poster-save');
      if (save) save.onclick = async () => {
        await TB.saveImage(canvas.toDataURL('image/jpeg', 0.9));
      };
      const pub = card.querySelector('#tt-poster-pub');
      if (pub) pub.onclick = async () => {
        if (!TB.has('publishCanvasPost')) { toast('请在贴吧 App 内使用'); return; }
        try {
          await TB.callAsync('publishCanvasPost', {
            canvas,
            title: '【青大导航】我的第 ' + teachingWeek() + ' 周课表',
            content: '这周课表排好了。在「青大导航」贴吧小应用里可以查课表、找空教室、逛校园墙。',
            url_query: { target_page: 'timetable' }
          });
          toast('已打开贴吧发帖页');
          closeModal();
        } catch (e) { toast('分享失败：' + (e.message || '请重试')); }
      };
    }
  });
}

Pages.timetable.after = function (route) {
  const sub = route.args[0] || 'my';
  if (sub === 'all') return ttAllAfter();
  if (sub === 'rooms') return ttRoomsAfter();
  if (sub === 'calendar') return ttCalendarAfter();
  if (sub === 'buildings') return ttBuildingsAfter();
  // 我的课表
  const imp = $('#tt-import');
  if (imp) imp.onclick = openClassPicker;
  const imp2 = $('#tt-import-empty');
  if (imp2) imp2.onclick = openClassPicker;
  const shareTt = $('#tt-share');
  if (shareTt) shareTt.onclick = () => openTimetablePoster();
  const clear = $('#tt-clear');
  if (clear) clear.onclick = async () => {
    if (await confirmBox('清空我的课表', '不会影响云端其他数据，之后可重新导入。确定吗？', '清空')) {
      State.data.myCourses = [];
      State.save();
      toast('已清空');
      render();
    }
  };
  $$('[data-tt-week]').forEach((btn) => {
    btn.onclick = () => { TT.week = Number(btn.getAttribute('data-tt-week')); render(); };
  });
  $$('[data-tt-day]').forEach((btn) => {
    btn.onclick = () => { TT.day = Number(btn.getAttribute('data-tt-day')); render(); };
  });
  // 让周次条自动滚到当前选中周
  setTimeout(() => {
    const strip = $('.week-strip');
    const active = strip && strip.querySelector('.week-day.active');
    if (strip && active) {
      const left = active.offsetLeft - strip.clientWidth / 2 + active.clientWidth / 2;
      strip.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    }
  }, 120);
  bindCourseCards();
};

function bindCourseCards() {
  $$('[data-course]').forEach((btn) => {
    btn.onclick = () => {
      const c = ROWS[Number(btn.getAttribute('data-course'))];
      if (c) openCourseModal(c);
    };
  });
}

/* ---------- 班级选择 ---------- */
function openClassPicker() {
  const body = '<div class="field"><label class="field-label">搜索班级（如「计算机」「2024」「高材」）</label>' +
    '<input class="input" id="class-q" placeholder="输入班级关键词" autocomplete="off"></div>' +
    '<div id="class-list" style="max-height:46vh;overflow:auto"></div>' +
    '<div class="tiny muted" style="margin-top:8px">导入后可在「我的课表」按周查看；课程数据来自教务处课程总表。</div>';
  openModal(modalShell('按班级导入课表', body), {
    onMount(card) {
      const input = card.querySelector('#class-q');
      const list = card.querySelector('#class-list');
      const draw = (q) => {
        const kw = String(q || '').trim();
        let arr = kw ? CLASSES.filter((x) => x.indexOf(kw) >= 0) : CLASSES;
        if (!kw) {
          // 默认展示各学院常见班级，避免一次渲染 1700 个
          arr = CLASSES.slice(0, 40);
        }
        arr = arr.slice(0, 60);
        list.innerHTML = arr.map((cls) => {
          const rows = CLASS_MAP.get(cls) || [];
          return '<button class="menu-item" style="width:100%;text-align:left" data-class="' + escAttr(cls) + '">' +
            '<span class="menu-ico">🏫</span><span style="min-width:0"><span style="display:block">' + esc(cls) + '</span>' +
            '<span class="tiny muted">' + rows.length + ' 条课程记录</span></span>' +
            '<span class="menu-arrow">导入 ›</span></button>';
        }).join('') || emptyBox('🔍', '没有匹配的班级');
        $$('[data-class]', list).forEach((btn) => {
          btn.onclick = () => importClass(btn.getAttribute('data-class'));
        });
      };
      draw('');
      if (input) {
        input.addEventListener('input', debounce(() => draw(input.value), 180));
        setTimeout(() => { try { input.focus(); } catch { /* noop */ } }, 120);
      }
    }
  });
}

function importClass(cls) {
  const rows = CLASS_MAP.get(cls) || [];
  if (!rows.length) { toast('这个班级暂无课程数据'); return; }
  const idxs = Array.from(new Set(rows.map((c) => c.i))).slice(0, 300);
  State.data.myCourses = idxs;
  State.save();
  TT.week = teachingWeek();
  TT.day = dayIndex();
  earn(2, '导入课表', 'tool', 5);
  closeModal();
  toast('已导入「' + cls + '」' + idxs.length + ' 条课程');
  render();
}

/* ---------- 全校课表 ---------- */
function ttAllPage() {
  return navTopbar() +
    '<div class="page">' +
      '<div class="section-head" style="margin-top:14px"><div class="section-title">全校课表</div>' +
        '<div class="section-sub">' + fmtNum(ROWS.length) + ' 条排课 · ' + fmtNum(ROOMS.length) + ' 间教室</div></div>' +
      ttSeg('all') +
      '<div class="search-input-wrap" style="margin-top:12px">' +
        '<span class="icon">' + ico('search', 17) + '</span>' +
        '<input class="input search-input" id="tt-search" placeholder="班级 / 教师 / 教室 / 课程" value="' + escAttr(TT.q) + '">' +
      '</div>' +
      '<div id="tt-results" style="margin-top:12px">' + ttAllResultsHtml() + '</div>' +
    '</div>';
}

function ttAllResultsHtml() {
  if (!TT.q.trim()) {
    return '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">热门班级</div></div>' +
      '<div class="hotwords">' + CLASSES.slice(0, 12).map((x) =>
        '<button class="chip" data-tt-q="' + escAttr(x) + '">' + esc(x) + '</button>').join('') + '</div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">热门教室</div></div>' +
      '<div class="hotwords">' + ['博学楼', '博文楼', '博远楼', '德雅楼', '笃行楼', '静思楼'].filter((x) => ROOMS.some((r) => r.indexOf(x) === 0)).map((x) =>
        '<button class="chip" data-tt-q="' + escAttr(x) + '">' + esc(x) + '</button>').join('') + '</div></div>' +
      '<div class="card" style="text-align:center;padding:20px;margin-top:12px">' +
      '<div style="font-size:26px">🔎</div><div class="small muted" style="margin-top:6px">输入关键词，查询班级、教师、教室或课程</div></div>';
  }
  const rows = searchCourses(TT.q, 80);
  if (!rows.length) return emptyBox('🫥', '没有找到「' + TT.q + '」相关课程');
  return '<div class="tiny muted" style="margin-bottom:8px">找到 ' + rows.length + ' 条' + (rows.length >= 80 ? '（仅显示前 80 条，请继续输入缩小范围）' : '') + '</div>' +
    rows.slice(0, 60).map((c) => courseCard(c, { addable: true })).join('');
}

function ttAllAfter() {
  const input = $('#tt-search');
  if (input) {
    if (!TT.q) setTimeout(() => { try { input.focus(); } catch { /* noop */ } }, 160);
    input.addEventListener('input', debounce(() => {
      TT.q = input.value;
      const box = $('#tt-results');
      if (box) box.innerHTML = ttAllResultsHtml();
      bindCourseCards();
      $$('[data-tt-q]').forEach((btn) => {
        btn.onclick = () => { TT.q = btn.getAttribute('data-tt-q'); render(); };
      });
    }, 200));
  }
  $$('[data-tt-q]').forEach((btn) => {
    btn.onclick = () => { TT.q = btn.getAttribute('data-tt-q'); render(); };
  });
  bindCourseCards();
}

/* ---------- 课程详情 ---------- */
async function addCourseToMine(c) {
  const same = ROWS.filter((x) => x.c === c.c && x.t === c.t && x.cls === c.cls);
  const ids = Array.from(new Set(same.map((x) => x.i)));
  const cur = new Set(State.data.myCourses || []);
  const existing = Array.from(cur).filter((i) => ids.indexOf(i) < 0);
  const conflicts = [];
  for (const id of ids) {
    const row = ROWS[id];
    if (!row) continue;
    for (const exId of existing) {
      const ex = ROWS[exId];
      if (!ex || ex.d !== row.d) continue;
      if (!(ex.s <= row.e && ex.e >= row.s)) continue;
      const w = courseWeekOverlap(row, ex);
      if (w) conflicts.push({ row, ex, week: w });
    }
  }
  if (conflicts.length) {
    const f = conflicts[0];
    const ok = await confirmBox('课程时间冲突',
      '《' + f.row.c + '》与《' + f.ex.c + '》在第 ' + f.week + ' 周' +
      weekdayName(f.row.d) + '第 ' + Math.max(f.row.s, f.ex.s) + '-' + Math.min(f.row.e, f.ex.e) +
      ' 节重叠。仍要加入我的课表吗？', '仍然加入');
    if (!ok) return;
  }
  const merged = new Set(cur);
  ids.forEach((i) => merged.add(i));
  State.data.myCourses = Array.from(merged).slice(0, 300);
  State.save();
  earn(1, '添加课程', 'tool', 5);
  toast(conflicts.length ? '已加入，注意课表冲突' : '已加入我的课表');
  closeModal();
  render();
}

function openCourseModal(c) {
  const times = periodTimes();
  const t1 = (times[c.s - 1] || ['', ''])[0];
  const t2 = (times[c.e - 1] || ['', ''])[1];
  const inMine = (State.data.myCourses || []).indexOf(c.i) >= 0;
  const body =
    '<div class="row" style="gap:8px;flex-wrap:wrap"><span class="tag">' + esc(c.kind || '课程') + '</span>' +
      '<span class="tag tag-accent">' + esc(weekLabel(c.w)) + '</span>' +
      (c.credit ? '<span class="tag tag-gold">' + esc(c.credit) + ' 学分</span>' : '') + '</div>' +
    '<div style="font-size:18px;font-weight:800;margin:10px 0 4px">' + esc(c.c) + '</div>' +
    '<div class="small muted">' + esc(c.col || '') + ' · ' + esc(c.campus || '') + '</div>' +
    '<div class="divider"></div>' +
    '<div class="row" style="justify-content:space-between;font-size:13px;padding:5px 0"><span class="muted">教师</span><b>' + esc(c.t || '待定') + '</b></div>' +
    '<div class="row" style="justify-content:space-between;font-size:13px;padding:5px 0"><span class="muted">班级</span><b style="text-align:right;max-width:70%">' + esc(c.cls || '—') + '</b></div>' +
    '<div class="row" style="justify-content:space-between;font-size:13px;padding:5px 0"><span class="muted">时间</span><b>' + weekdayName(c.d) + ' 第 ' + c.s + '-' + c.e + ' 节</b></div>' +
    '<div class="row" style="justify-content:space-between;font-size:13px;padding:5px 0"><span class="muted">节次时间</span><b>' + (t1 ? t1 + ' - ' + t2 : '—') + '</b></div>' +
    '<div class="row" style="justify-content:space-between;font-size:13px;padding:5px 0"><span class="muted">教室</span><b>' + esc(c.r || '待定') + '</b></div>' +
    '<div class="row" style="justify-content:space-between;font-size:13px;padding:5px 0"><span class="muted">周次</span><b>' + esc(c.w || '—') + '</b></div>' +
    '<div class="row" style="justify-content:space-between;font-size:13px;padding:5px 0"><span class="muted">课程类型</span><b>' + esc(c.cat || c.kind || '—') + '</b></div>' +
    (courseConflicts(c).length ? '<div class="divider"></div><div class="tiny" style="color:var(--danger);line-height:1.7">⚠️ 与我的课表冲突：' +
      courseConflicts(c).slice(0, 3).map((x) => '《' + esc(x.c.c) + '》第 ' + x.week + ' 周').join('、') + '</div>' : '') +
    '<div id="course-rate">' + courseRateHtml(c, null) + '</div>';
  openModal(modalShell('课程详情', body,
    '<button class="btn" id="cm-room">查看教室</button>' +
    '<button class="btn" id="cm-fav">' + (State.isFav('course:' + c.i) ? '已收藏' : '收藏') + '</button>' +
    (inMine ? '<button class="btn" disabled>已在我的课表</button>' :
      '<button class="btn btn-primary" id="cm-add">加入我的课表</button>')
  ), {
    onMount(card) {
      const add = card.querySelector('#cm-add');
      if (add) add.onclick = () => addCourseToMine(c);
      const room = card.querySelector('#cm-room');
      if (room) room.onclick = () => { closeModal(); openRoomModal(c.r); };
      const fav = card.querySelector('#cm-fav');
      if (fav) fav.onclick = () => {
        const on = State.toggleFav('course:' + c.i);
        fav.textContent = on ? '已收藏' : '收藏';
        toast(on ? '已收藏，可在「我的」查看' : '已取消收藏');
      };
      const rateBox = card.querySelector('#course-rate');
      if (rateBox) {
        let picked = CourseRate.myTags(c).slice();
        const renderRate = (stat) => {
          rateBox.innerHTML = courseRateHtml(c, stat);
          $$('[data-rate-tag]', rateBox).forEach((btn) => {
            const id = Number(btn.getAttribute('data-rate-tag'));
            btn.classList.toggle('on', picked.indexOf(id) >= 0);
            btn.onclick = () => {
              const i = picked.indexOf(id);
              if (i >= 0) picked.splice(i, 1); else picked.push(id);
              btn.classList.toggle('on', picked.indexOf(id) >= 0);
            };
          });
          const submit = rateBox.querySelector('#rate-submit');
          if (submit) submit.onclick = async () => {
            if (!picked.length) { toast('先选一个标签吧'); return; }
            submit.disabled = true;
            const res = await CourseRate.report(c, picked);
            if (res.tooSoon) { toast('这门课 30 天内已经评价过啦'); renderRate(stat); return; }
            if (res.empty) { toast('先选一个标签吧'); submit.disabled = false; return; }
            toast(res.ok ? '评价已提交，谢谢分享' : '网络不佳，评价已先记在本机');
            const fresh = await CourseRate.stats(true);
            renderRate(fresh[CourseRate.key(c)] || null);
          };
        };
        renderRate(null);
        CourseRate.stats().then((stats) => renderRate(stats[CourseRate.key(c)] || null));
      }
    }
  });
}

function openRoomModal(room) {
  if (!room) { toast('这门课没有固定教室'); return; }
  const today = dayIndex();
  const week = teachingWeek();
  const list = roomSchedule(room, week);
  const todayList = list.filter((c) => c.d === today);
  const body = '<div style="font-size:18px;font-weight:800">' + esc(room) + '</div>' +
    '<div class="small muted" style="margin-top:3px">第 ' + week + ' 教学周 · ' + esc((ROOM_MAP.get(room) || [])[0] ? (ROOM_MAP.get(room) || [])[0].campus : '') + '</div>' +
    '<div class="divider"></div>' +
    '<div style="font-size:13px;font-weight:700;margin-bottom:6px">今天 · ' + weekdayName(today) + '</div>' +
    (todayList.length ? todayList.sort((a, b) => a.s - b.s).map((c) => (
      '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">' +
        '<span class="course-time" style="flex:0 0 74px">第 ' + c.s + '-' + c.e + ' 节</span>' +
        '<span style="flex:1;min-width:0"><b style="font-size:12px">' + esc(c.c) + '</b>' +
        '<span class="tiny muted" style="display:block">' + esc(c.t || '') + ' · ' + esc(c.cls || '') + '</span></span>' +
      '</div>'
    )).join('') : '<div class="small muted">今天没有排课</div>') +
    '<div style="font-size:13px;font-weight:700;margin:12px 0 6px">本周课程</div>' +
    (list.length ? list.map((c) => (
      '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line);align-items:flex-start">' +
      '<span class="tiny" style="flex:0 0 34px;color:var(--brand);font-weight:700;line-height:1.7">' + weekdayName(c.d).replace('周', '') + '</span>' +
      '<span style="flex:1;min-width:0">' +
        '<b class="small" style="display:block;line-height:1.5">第 ' + c.s + '-' + c.e + ' 节 · ' + esc(c.c) + '</b>' +
        (c.cls ? '<span class="tiny muted" style="display:block;margin-top:1px;line-height:1.55">' + esc(c.cls) + '</span>' : '') +
      '</span></div>'
    )).join('') : '<div class="small muted">本周没有课程</div>');
  openModal(modalShell('教室占用', body,
    '<button class="btn" id="rm-copy">复制教室名</button>' +
    '<button class="btn btn-primary" data-nav="#/timetable/rooms" onclick="closeModal()">查其他空教室</button>'
  ), {
    onMount(card) {
      const copy = card.querySelector('#rm-copy');
      if (copy) copy.onclick = () => copyText(room);
    }
  });
}

/* ---------- 空教室 ---------- */
function roomRecommendHtml() {
  const day = dayIndex();
  const period = currentPeriod();
  const week = teachingWeek();
  const occupied = occupiedRooms(day, period, week);
  const free = ROOMS.filter((r) => !occupied.has(r) &&
    !/篮球场|排球场|足球场|网球场|羽毛球馆|田径场|体操教室|训练基地|水上|操场|球场|基地/.test(r));
  const groups = {};
  for (const r of free) {
    const b = roomBuilding(r);
    if (!b) continue;
    if (!groups[b]) groups[b] = [];
    groups[b].push(r);
  }
  const top = Object.keys(groups).map((b) => ({ b, rooms: groups[b].sort() }))
    .sort((a, b) => b.rooms.length - a.rooms.length).slice(0, 3);
  if (!top.length) return '';
  return '<div class="card" style="margin-top:10px;background:linear-gradient(135deg,var(--brand-soft),var(--paper-2));border-color:transparent">' +
    '<div class="row"><div style="font-size:13px;font-weight:800">🪑 此刻去哪自习</div>' +
    '<span class="tiny muted" style="margin-left:auto">' + weekdayName(day) + '第 ' + period + ' 节</span></div>' +
    top.map((x) => '<div style="margin-top:9px"><div class="row"><span class="small" style="font-weight:700">' + esc(x.b) + '</span>' +
      '<span class="tiny muted" style="margin-left:auto">空闲 ' + x.rooms.length + ' 间</span></div>' +
      '<div class="hotwords" style="margin-top:5px">' + x.rooms.slice(0, 4).map((r) =>
        '<button class="chip" data-room="' + escAttr(r) + '" style="font-size:10px">' + esc(r) + '</button>').join('') +
      '</div></div>').join('') +
    '<div class="tiny muted" style="margin-top:8px">按当前节次统计，已排除体育场馆；临时调课以现场为准</div>' +
  '</div>';
}

function ttRoomsPage() {
  const buildings = roomBuildings(TT.roomCampus);
  const list = emptyRooms(TT.roomDay, TT.roomPeriod, TT.roomCampus, TT.roomBuilding);
  return navTopbar() +
    '<div class="page">' +
      '<div class="section-head" style="margin-top:14px"><div class="section-title">空教室</div>' +
        '<div class="section-sub">按当前教学周排课计算</div></div>' +
      ttSeg('rooms') +
      roomRecommendHtml() +
      '<div class="chips" style="margin-top:12px">' +
        [1, 2, 3, 4, 5, 6, 7].map((d) => '<button class="chip ' + (TT.roomDay === d ? 'active' : '') + '" data-room-day="' + d + '">' + weekdayName(d) + '</button>').join('') +
      '</div>' +
      '<div class="chips" style="margin-top:4px">' +
        Array.from({ length: PERIOD_ROWS }, (_, i) => i + 1).map((p) =>
          '<button class="chip ' + (TT.roomPeriod === p ? 'active' : '') + '" data-room-period="' + p + '">第 ' + p + ' 节</button>').join('') +
      '</div>' +
      '<div class="chips" style="margin-top:4px">' +
        ['all', '浮山校区', '金家岭校区', '松山校区'].map((c) =>
          '<button class="chip ' + (TT.roomCampus === c ? 'active' : '') + '" data-room-campus="' + escAttr(c) + '">' + (c === 'all' ? '全部校区' : c) + '</button>').join('') +
      '</div>' +
      '<div class="chips" style="margin-top:4px">' +
        '<button class="chip ' + (TT.roomBuilding === 'all' ? 'active' : '') + '" data-room-building="all">全部楼栋</button>' +
        buildings.slice(0, 30).map((b) => '<button class="chip ' + (TT.roomBuilding === b ? 'active' : '') + '" data-room-building="' + escAttr(b) + '">' + esc(b) + '</button>').join('') +
      '</div>' +
      '<div class="card" style="margin-top:10px;padding:12px 14px;display:flex;align-items:center;gap:10px">' +
        '<div style="font-size:22px">🪑</div><div style="flex:1"><div style="font-size:13px;font-weight:700">' +
        weekdayName(TT.roomDay) + ' 第 ' + TT.roomPeriod + ' 节 · 空闲 ' + list.length + ' 间</div>' +
        '<div class="tiny muted">' + periodRange(TT.roomPeriod, TT.roomPeriod) + ' · 仅供参考，以现场为准</div></div></div>' +
      '<div id="room-results" style="margin-top:10px">' + roomResultsHtml(list) + '</div>' +
    '</div>';
}

function roomResultsHtml(list) {
  if (!list.length) return emptyBox('🚪', '这个时段没有空闲教室，换个节次试试');
  return '<div class="room-grid">' + list.slice(0, 120).map((r) => (
    '<button class="room-chip" data-room="' + escAttr(r) + '"><span>' + esc(r) + '</span><b>空闲</b></button>'
  )).join('') + '</div>' +
    (list.length > 120 ? '<div class="tiny muted center" style="padding:10px">仅显示前 120 间，请用楼栋筛选</div>' : '');
}

function ttRoomsAfter() {
  const redraw = () => {
    const list = emptyRooms(TT.roomDay, TT.roomPeriod, TT.roomCampus, TT.roomBuilding);
    const box = $('#room-results');
    if (box) box.innerHTML = roomResultsHtml(list);
    const info = $('.card[style*="padding:12px 14px"] .font-weight');
    render();
  };
  $$('[data-room-day]').forEach((btn) => {
    btn.onclick = () => { TT.roomDay = Number(btn.getAttribute('data-room-day')); render(); };
  });
  $$('[data-room-period]').forEach((btn) => {
    btn.onclick = () => { TT.roomPeriod = Number(btn.getAttribute('data-room-period')); render(); };
  });
  $$('[data-room-campus]').forEach((btn) => {
    btn.onclick = () => { TT.roomCampus = btn.getAttribute('data-room-campus'); TT.roomBuilding = 'all'; render(); };
  });
  $$('[data-room-building]').forEach((btn) => {
    btn.onclick = () => { TT.roomBuilding = btn.getAttribute('data-room-building'); render(); };
  });
  $$('[data-room]').forEach((btn) => {
    btn.onclick = () => openRoomModal(btn.getAttribute('data-room'));
  });
  if (TT.pendingRoom) {
    const room = TT.pendingRoom;
    TT.pendingRoom = null;
    openRoomModal(room);
  }
}

/* ---------- 校历 ---------- */
function ttCalendarPage() {
  const idx = clamp(TT.calIdx, 0, CALENDAR.length - 1);
  const cal = CALENDAR[idx] || {};
  const events = (DATA.academicEvents || []).slice().sort((a, b) => daysUntil(a.start) - daysUntil(b.start));
  return navTopbar() +
    '<div class="page">' +
      '<div class="section-head" style="margin-top:14px"><div class="section-title">校历</div>' +
        '<div class="section-sub">青岛大学教务处</div></div>' +
      ttSeg('calendar') +
      '<div class="chips" style="margin-top:12px">' + CALENDAR.map((c, i) =>
        '<button class="chip ' + (i === idx ? 'active' : '') + '" data-cal="' + i + '">' + esc(c.label) + '</button>').join('') + '</div>' +
      '<div class="card" style="margin-top:10px;padding:10px">' +
        '<img class="calendar-img" src="' + escAttr(cal.image || '') + '" alt="' + escAttr(cal.label || '校历') + '" ' +
          'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'">' +
        '<div style="display:none;padding:30px 10px;text-align:center" class="small muted">图片加载失败，可前往教务处官网查看</div>' +
        '<div class="tiny muted center" style="padding:8px 0 2px">' + esc(cal.label || '') + ' · 点击下方按钮查看原图</div>' +
      '</div>' +
      '<div class="row" style="gap:8px;margin-top:8px">' +
        '<button class="btn btn-soft btn-block" id="cal-open">查看原图</button>' +
        '<button class="btn btn-block" id="cal-src">教务处原文</button>' +
      '</div>' +
      '<div class="section" style="margin-top:16px">' +
        '<div class="section-head"><div class="section-title" style="font-size:15px">假期倒计时</div></div>' +
        events.map((e) => {
          const d = daysUntil(e.start);
          return '<div class="card" style="margin-bottom:8px;display:flex;align-items:center;gap:12px">' +
            '<div style="font-size:24px">' + (e.kind === 'vacation' ? '🏖️' : '📌') + '</div>' +
            '<div style="flex:1"><div style="font-size:13px;font-weight:700">' + esc(e.name) + '</div>' +
            '<div class="tiny muted">' + e.start + ' → ' + e.end + '</div></div>' +
            '<div style="text-align:right"><div style="font-size:20px;font-weight:800;color:var(--brand)">' +
            (d >= 0 ? d : '已过') + '</div><div class="tiny muted">' + (d >= 0 ? '天后开始' : '') + '</div></div>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</div>';
}

function ttCalendarAfter() {
  $$('[data-cal]').forEach((btn) => {
    btn.onclick = () => { TT.calIdx = Number(btn.getAttribute('data-cal')); render(); };
  });
  const cal = CALENDAR[clamp(TT.calIdx, 0, CALENDAR.length - 1)] || {};
  const open = $('#cal-open');
  if (open) open.onclick = () => openExternal(cal.image || '');
  const src = $('#cal-src');
  if (src) src.onclick = () => openExternal(cal.sourceUrl || 'https://jwc.qdu.edu.cn/');
}

/* ---------- 楼宇图鉴 ---------- */
let TT_BUILDING = '';

function ttBuildingsPage() {
  const week = teachingWeek();
  const day = dayIndex();
  const period = currentPeriod();
  const occupied = occupiedRooms(day, period, week);
  const groups = {};
  for (const r of ROOMS) {
    const b = roomBuilding(r);
    if (!b) continue;
    if (/篮球场|排球场|足球场|网球场|羽毛球馆|田径场|体操教室|训练基地|水上|操场|球场|基地/.test(b)) continue;
    if (!groups[b]) groups[b] = [];
    groups[b].push(r);
  }
  const names = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length || a.localeCompare(b, 'zh'));
  if (!TT_BUILDING || !groups[TT_BUILDING]) TT_BUILDING = names[0] || '';
  const rooms = groups[TT_BUILDING] || [];
  const totalRooms = names.reduce((n, b) => n + groups[b].length, 0);
  const free = rooms.filter((r) => !occupied.has(r)).length;
  const pct = Math.round(free / (rooms.length || 1) * 100);
  return toolTop('楼宇图鉴', '第 ' + week + ' 周 · ' + weekdayName(day) + '第 ' + period + ' 节') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="card" style="display:flex;gap:12px;align-items:center;margin-top:8px">' +
        '<div style="width:44px;height:44px;border-radius:14px;background:var(--brand-soft);display:grid;place-items:center;font-size:22px">🏢</div>' +
        '<div style="flex:1"><div style="font-size:14px;font-weight:800">' + esc(TT_BUILDING || '暂无楼栋') + '</div>' +
        '<div class="tiny muted">共 ' + rooms.length + ' 间教室 · 当前空闲 ' + free + ' 间</div></div>' +
        '<span class="tag tag-accent">' + pct + '% 空闲</span>' +
      '</div>' +
      '<div class="chips" style="margin-top:10px">' +
        names.map((b) => '<button class="chip ' + (b === TT_BUILDING ? 'active' : '') + '" data-building="' + escAttr(b) + '">' + esc(b.replace('楼', '')) + '</button>').join('') +
      '</div>' +
      '<div class="tiny muted" style="padding:8px 2px">按教务处课程总表计算 · 第 ' + week + ' 教学周 · 仅供参考</div>' +
      '<div class="room-grid">' + rooms.map((r) => {
        const busy = occupied.has(r);
        return '<button class="room-chip" data-building-room="' + escAttr(r) + '">' +
          '<span>' + esc(r) + '</span><b style="' + (busy ? 'color:var(--danger)' : '') + '">' + (busy ? '上课' : '空闲') + '</b></button>';
      }).join('') + '</div>' +
      '<div class="card card-flat" style="margin-top:12px"><div class="tiny muted" style="line-height:1.8">' +
        '点击任意教室查看本周占用与今日课程。空闲状态按当前节次计算，临时调课、考试或活动可能占用教室。' +
      '</div></div>' +
      '<div class="row" style="gap:8px;margin-top:10px">' +
        '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/timetable/rooms">按节次查空教室</button>' +
        '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/timetable/all">搜课程</button>' +
      '</div>' +
      '<div class="tiny muted center" style="padding:16px 0">共 ' + names.length + ' 栋楼 · ' + totalRooms + ' 间教室</div>' +
    '</div>';
}

function ttBuildingsAfter() {
  $$('[data-building]').forEach((btn) => {
    btn.onclick = () => { TT_BUILDING = btn.getAttribute('data-building'); render(); };
  });
  $$('[data-building-room]').forEach((btn) => {
    btn.onclick = () => openRoomModal(btn.getAttribute('data-building-room'));
  });
}
