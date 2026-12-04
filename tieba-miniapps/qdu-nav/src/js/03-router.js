/* ============================================================
   03 · 路由与底部导航
   ============================================================ */

const Pages = {};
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
    if (history.length > 1) history.back();
    else this.go('#/home');
  }
};

const TABS = [
  { id: 'home', name: '首页', icon: 'home' },
  { id: 'timetable', name: '课表', icon: 'calendar' },
  { id: 'wall', name: '校园墙', icon: 'chat' },
  { id: 'tools', name: '工具', icon: 'wrench' },
  { id: 'me', name: '我的', icon: 'user' }
];
const TAB_PAGES = ['home', 'timetable', 'wall', 'tools', 'me'];

function renderTabbar(active, route) {
  const el = $('#tabbar');
  if (!el) return;
  const isDetail = route && route.args && route.args.length && (
    route.name === 'wall' || route.name === 'me' ||
    (route.name === 'timetable' && route.args[0] !== 'my')
  );
  if (TAB_PAGES.indexOf(active) < 0 || isDetail) {
    el.style.display = 'none';
    document.body.classList.add('no-tab');
    return;
  }
  el.style.display = 'flex';
  document.body.classList.remove('no-tab');
  el.innerHTML = TABS.map((t) => (
    '<button class="' + (active === t.id ? 'active' : '') + '" data-nav="#/' + t.id + '">' +
    '<span class="t-ico">' + ico(t.icon, 21) + '</span><span>' + t.name + '</span>' +
    '</button>'
  )).join('');
}

function render() {
  const route = Router.parse();
  if (typeof stopEatGyro === 'function' && !(route.name === 'tool' && route.args[0] === 'eat')) {
    try { stopEatGyro(); } catch { /* noop */ }
  }
  if (Router.current && Router.current !== route.name) {
    Router.scroll[Router.current] = window.scrollY || 0;
  }
  Router.current = route.name;
  const pageFn = Pages[route.name] || Pages.home;
  let html = '';
  try { html = pageFn(route) || ''; }
  catch (e) {
    console.error('页面渲染失败', e);
    html = '<div class="page" style="padding-top:40px">' + emptyBox('🛠️', '页面加载失败，请返回重试') +
      '<div class="center" style="margin-top:14px"><button class="btn btn-primary" data-nav="#/home">返回首页</button></div></div>';
  }
  screenEl().innerHTML = html;
  renderTabbar(route.name, route);
  window.scrollTo(0, Router.scroll[route.name] || 0);
  const pageObj = Pages[route.name] || Pages.home;
  const hook = pageObj && pageObj.after;
  if (hook) {
    try { hook(route); } catch (e) { console.error('页面初始化失败', e); }
  }
  Router.scroll[route.name] = 0;
}

document.addEventListener('click', (e) => {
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
