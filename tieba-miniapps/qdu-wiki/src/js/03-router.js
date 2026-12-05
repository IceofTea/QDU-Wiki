/* ============================================================
   03 · 路由、底部导航、启动
   ============================================================ */

const Pages = {};
let afterRender = null;
const Router = {
  current: '',
  scroll: {},
  parse() {
    const raw = (location.hash || '#/home').replace(/^#\/?/, '');
    const [pathPart, queryPart] = raw.split('?');
    const parts = pathPart.split('/').filter(Boolean);
    const query = {};
    (queryPart || '').split('&').forEach((kv) => {
      if (!kv) return;
      const [k, v] = kv.split('=');
      query[decodeURIComponent(k)] = decodeURIComponent(v || '');
    });
    return { name: parts[0] || 'home', args: parts.slice(1), query, raw };
  },
  go(hash, replace) {
    const target = hash.indexOf('#') === 0 ? hash : '#/' + String(hash).replace(/^\/+/, '');
    if (replace) {
      try { history.replaceState(null, '', target); render(); } catch { location.hash = target; }
      return;
    }
    if (location.hash === target) { render(); return; }
    location.hash = target;
  },
  back() {
    const cur = this.parse().name;
    if (cur === 'page' || cur === 'ai') {
      if (history.length > 1) history.back();
      else this.go('#/home');
    } else {
      this.go('#/home');
    }
  }
};

const TABS = [
  { id: 'home', zh: '首页', en: 'Home', icon: 'home' },
  { id: 'categories', zh: '分类', en: 'Categories', icon: 'grid' },
  { id: 'search', zh: '搜索', en: 'Search', icon: 'search' },
  { id: 'community', zh: '社区', en: 'Community', icon: 'chat' },
  { id: 'me', zh: '我的', en: 'Me', icon: 'user' }
];

function renderTabbar(active) {
  const el = $('#tabbar');
  if (!el) return;
  if (active === 'page' || active === 'ai') {
    el.style.display = 'none';
    document.body.classList.add('no-tab');
    return;
  }
  el.style.display = 'flex';
  document.body.classList.remove('no-tab');
  const lang = wikiLang();
  el.innerHTML = TABS.map((t) => (
    '<button class="' + (active === t.id ? 'active' : '') + '" data-nav="#/' + t.id + '">' +
    '<span class="t-ico">' + ico(t.icon, 21) + '</span><span>' + (lang === 'en' ? t.en : t.zh) + '</span>' +
    '</button>'
  )).join('');
}

function render() {
  const route = Router.parse();
  if (route.name !== 'home' && typeof stopWikiGyro === 'function') {
    try { stopWikiGyro(); } catch { /* noop */ }
  }
  const prevName = Router.current;
  if (prevName && prevName !== route.name) {
    Router.scroll[prevName] = window.scrollY || 0;
  }
  Router.current = route.name;
  const pageFn = Pages[route.name] || Pages.home;
  let html = '';
  try {
    html = pageFn(route) || '';
  } catch (e) {
    console.error('页面渲染失败', e);
    html = '<div class="page" style="padding-top:40px">' + emptyBox('🛠️', '页面加载失败，请返回重试') +
      '<div class="center" style="margin-top:14px"><button class="btn btn-primary" data-nav="#/home">返回首页</button></div></div>';
  }
  screenEl().innerHTML = html;
  renderTabbar(route.name);
  window.scrollTo(0, Router.scroll[route.name] || 0);
  const pageObj = Pages[route.name] || Pages.home;
  const hook = (pageObj && pageObj.after) || afterRender;
  afterRender = null;
  if (hook) {
    try { hook(route); } catch (e) { console.error('页面初始化失败', e); }
  }
  Router.scroll[route.name] = 0;
  document.body.scrollTop = 0;
}

/* 全局事件委托：导航 */
document.addEventListener('click', (e) => {
  const langBtn = e.target.closest('[data-lang-toggle]');
  if (langBtn) {
    e.preventDefault();
    setWikiLang(langBtn.getAttribute('data-lang-toggle'));
    if (Router.parse().name === 'category') Router.go('#/categories');
    else render();
    return;
  }
  const nav = e.target.closest('[data-nav]');
  if (nav) {
    e.preventDefault();
    const href = nav.getAttribute('data-nav');
    if (href === 'back') Router.back();
    else Router.go(href);
    return;
  }
  const copyBtn = e.target.closest('[data-copy]');
  if (copyBtn) {
    e.preventDefault();
    copyText(copyBtn.getAttribute('data-copy'));
  }
});

window.addEventListener('hashchange', render);
