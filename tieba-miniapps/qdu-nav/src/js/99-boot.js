/* ============================================================
   99 · 启动
   ============================================================ */

(function boot() {
  function safe(fn) {
    try { fn(); } catch (e) { console.error('[boot]', e); }
  }

  safe(() => TB.init());
  safe(() => State.load());

  if (!State.data.firstSeen) State.data.firstSeen = todayKey();
  if (!State.data.settings) State.data.settings = { dark: false, font: 15 };
  safe(() => State.applyTheme());

  // 处理贴吧场景值 / 外链参数
  safe(() => {
    const params = {};
    const search = (location.search || '').replace(/^\?/, '');
    search.split('&').forEach((kv) => {
      if (!kv) return;
      const [k, v] = kv.split('=');
      params[decodeURIComponent(k)] = decodeURIComponent(v || '');
    });
    if (!location.hash && params.target_page) {
      const page = String(params.target_page).replace(/[^a-z]/gi, '');
      let target = '#/home';
      if (page === 'wall' && params.post) target = '#/wall/' + encodeURIComponent(params.post);
      else if (['home', 'timetable', 'wall', 'tools', 'me'].indexOf(page) >= 0) target = '#/' + page;
      else if (page === 'eat') target = '#/tool/eat';
      else if (page === 'gpa') target = '#/tool/gpa';
      else if (page === 'ledger') target = '#/tool/ledger';
      else if (page === 'notices') target = '#/notices';
      else if (page === 'quiz') target = '#/tool/quiz';
      else if (page === 'faq') target = '#/tool/faq';
      else if (page === 'rank') target = '#/rank';
      else if (page === 'about') target = '#/about';
      try { history.replaceState(null, '', target); } catch { location.hash = target; }
    }
  });

  if (!location.hash) {
    try { history.replaceState(null, '', '#/home'); } catch { location.hash = '#/home'; }
  }

  try { render(); }
  catch (e) {
    console.error('[boot] render failed', e);
    const el = screenEl();
    if (el) el.innerHTML = '<div style="padding:80px 24px;text-align:center"><div style="font-size:36px">🛠️</div>' +
      '<div style="font-size:14px;font-weight:700;margin-top:8px">页面加载失败</div>' +
      '<div class="small muted" style="margin-top:6px">请稍后重试，或重新打开小应用</div>' +
      '<button class="btn btn-primary" style="margin-top:14px" onclick="location.reload()">重新加载</button></div>';
  }

  // 访问统计（失败静默）
  try { Counter.hit('qdu-nav'); } catch { /* noop */ }

  // 校园墙连接预热：首次访问 Supabase 可能较慢，提前建立连接
  setTimeout(() => { try { Wall.warmup(); } catch { /* noop */ } }, 1500);

  // 端内拉取云端状态
  if (TB.isInApp) {
    State.pullCloud().then((ok) => {
      if (ok) {
        if (!State.data.firstSeen) State.data.firstSeen = todayKey();
        State.applyTheme();
        render();
        toast('已同步你的云端数据');
      }
    }).catch(() => {});
  }

  // 签到提醒（每天首次打开提醒一次）
  if (State.data.settings.remind !== false && State.data.lastSign !== todayKey()) {
    const key = 'qdu_nav_sign_tip_' + todayKey();
    if (!Store.get(key, false)) {
      Store.set(key, true);
      setTimeout(() => {
        if (Router.parse().name === 'home') toast('今天还没签到，去「我的」签到 +2 积分');
      }, 1800);
    }
  }

  // 页面重新可见时刷新首页广场数据
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      const route = Router.parse();
      if (route.name === 'home' && Pages.home.after) {
        try { Pages.home.after(route); } catch { /* noop */ }
      }
    }
  });

  window.addEventListener('error', (e) => {
    if (e && e.message) console.warn('[global]', e.message);
  });
  window.addEventListener('unhandledrejection', (e) => {
    if (e && e.reason) console.warn('[promise]', e.reason && e.reason.message ? e.reason.message : e.reason);
  });

  // 标记就绪，便于端内检测
  window.__QDU_READY__ = true;
  document.body.classList.add('ready');
})();
