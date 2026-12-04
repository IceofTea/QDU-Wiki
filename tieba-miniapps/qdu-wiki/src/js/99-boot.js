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

  render();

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
})();
