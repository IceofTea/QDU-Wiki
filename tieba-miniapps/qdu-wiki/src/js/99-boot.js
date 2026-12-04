/* ============================================================
   99 · 启动（必须最后加载）
   ============================================================ */

(async function boot() {
  TB.init();
  State.load();

  // 从分享进入：?target_page=wiki&page=N
  try {
    const sp = new URLSearchParams(location.search);
    if (sp.get('target_page') === 'wiki' && sp.get('page')) {
      const idx = Number(sp.get('page'));
      if (PAGE_BY_ID.has(idx)) {
        history.replaceState(null, '', '#/page/' + idx);
      }
    }
  } catch { /* noop */ }

  try {
    render();
  } catch (e) {
    console.error('[boot] render failed', e);
    const el = $('#screen');
    if (el) {
      el.innerHTML = '<div style="padding:80px 24px;text-align:center">' +
        '<div style="font-size:36px">🛠️</div>' +
        '<div style="font-size:15px;font-weight:700;margin-top:8px">页面加载失败</div>' +
        '<div class="small muted" style="margin-top:6px">请稍后重试，或重新打开小应用</div>' +
        '<button class="btn btn-primary" style="margin-top:14px" onclick="location.reload()">重新加载</button></div>';
    }
  }

  // 异步拉云端状态
  if (TB.isInApp && TB.userId()) {
    State.pullCloud().then((ok) => {
      if (ok) {
        render();
        toast('已同步你的云端收藏与进度');
      }
      Rank.sync(true);
    });
  }

  // 预取计数（首页数据条会用到缓存）
  Counter.getStats();

  // 监听详情页滚动
  window.addEventListener('scroll', () => {
    const top = $('.detail-top');
    if (top) top.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // 键盘快捷键（桌面预览）
  document.addEventListener('keydown', (e) => {
    const modal = $('#modal');
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeModal();
    if (e.key === '/' && !/input|textarea/i.test((document.activeElement && document.activeElement.tagName) || '')) {
      e.preventDefault(); Router.go('#/search');
    }
  });

  // 全局错误只记录，不打断用户
  window.addEventListener('error', (e) => {
    if (e && e.message) console.warn('[global]', e.message);
  });
  window.addEventListener('unhandledrejection', (e) => {
    if (e && e.reason) console.warn('[promise]', e.reason && e.reason.message ? e.reason.message : e.reason);
  });
})();
