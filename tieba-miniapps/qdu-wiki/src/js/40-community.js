/* ============================================================
   40 · 社区：讨论 / 投稿 / 贴吧帖子 / 排行榜
   ============================================================ */

const COMMUNITY_TABS = [
  { id: 'feed', name: '讨论' },
  { id: 'subs', name: '投稿' },
  { id: 'tieba', name: '贴吧' },
  { id: 'rank', name: '排行榜' }
];

Pages.community = function (route) {
  const tab = route.query.tab || 'feed';
  return (
    topbarHtml() +
    '<div class="page">' +
      '<div class="section-head" style="margin-top:14px"><div class="section-title">百科社区</div>' +
        '<div class="section-sub">一起把校园写清楚</div></div>' +
      '<div class="seg">' + COMMUNITY_TABS.map((t) =>
        '<button class="' + (tab === t.id ? 'active' : '') + '" data-nav="#/community?tab=' + t.id + '">' + t.name + '</button>'
      ).join('') + '</div>' +
      '<div id="community-body"><div class="sk" style="height:90px;margin-bottom:8px"></div><div class="sk" style="height:90px"></div></div>' +
    '</div>'
  );
};

Pages.community.after = function (route) {
  const tab = route.query.tab || 'feed';
  const body = $('#community-body');
  if (!body) return;
  if (tab === 'feed') loadCommunityFeed(body);
  else if (tab === 'subs') loadCommunitySubs(body);
  else if (tab === 'tieba') loadCommunityTieba(body);
  else if (tab === 'rank') loadCommunityRank(body);
};

async function loadCommunityFeed(body) {
  try {
    const list = await WikiCloud.feed(30);
    if (!list.length) {
      body.innerHTML = emptyBox('💬', '还没有讨论。去词条页写下第一条经验吧');
      return;
    }
    body.innerHTML = '<div class="card card-flat" style="padding:2px 14px">' + list.map((x) => {
      const t = x.thread || {};
      const pageId = t.resource && t.resource.page;
      const title = (t.title || '').replace(/^【百科讨论】/, '');
      return '<div class="feed-item">' +
        '<div class="feed-head"><span class="tag">' + esc(title || '百科讨论') + '</span>' +
          '<span class="tiny muted" style="margin-left:auto">' + timeAgo(x.comment.created_at) + '</span></div>' +
        '<div class="feed-body">' + esc(plainText(x.comment.content).slice(0, 180)) + '</div>' +
        '<div class="feed-meta"><span>' + esc(x.comment.author || '同学') + '</span>' +
          (pageId != null ? '<button style="color:var(--brand)" data-nav="#/page/' + pageId + '">查看词条 →</button>' : '') +
        '</div>' +
      '</div>';
    }).join('') + '</div>';
  } catch (e) {
    body.innerHTML = emptyBox('📡', '社区连接失败，请稍后重试');
  }
}

let SUB_SORT = 'new';
let SUB_CACHE = [];

function contributorsFrom(list) {
  const map = new Map();
  for (const x of list) {
    if (x.anonymous) continue;
    const name = String(x.author || '').trim();
    if (!name || name === '匿名同学') continue;
    const cur = map.get(name) || { name, count: 0, likes: 0 };
    cur.count += 1;
    cur.likes += Number(x.likes || 0);
    map.set(name, cur);
  }
  return Array.from(map.values())
    .sort((a, b) => b.likes - a.likes || b.count - a.count)
    .slice(0, 5);
}

function contributorHtml(list) {
  const top = contributorsFrom(list);
  if (!top.length) return '';
  const medal = ['🥇', '🥈', '🥉', '4', '5'];
  return '<div class="card contrib-card" style="margin-bottom:12px">' +
    '<div class="row"><div style="font-size:13px;font-weight:800">本期贡献者</div>' +
    '<span class="tiny muted" style="margin-left:auto">按建议获赞排序</span></div>' +
    '<div class="contrib-list">' + top.map((x, i) => (
      '<div class="contrib-row"><span class="c-medal">' + medal[i] + '</span>' +
        '<span class="c-name">' + esc(x.name) + '</span>' +
        '<span class="c-meta">' + x.count + ' 条建议 · 👍 ' + x.likes + '</span></div>'
    )).join('') + '</div>' +
    '<div class="tiny muted" style="margin-top:8px">匿名投稿不计入榜单 · 每一条建议都会被看到</div>' +
  '</div>';
}

function subCardHtml(x) {
  const r = x.resource || {};
  const liked = !!Store.str('qdu_wiki_sub_like_' + x.id, '');
  const status = r.status === 'accepted' ? '已采纳' : '待整理';
  return '<div class="sub-card">' +
    '<div class="row"><span class="tag tag-accent">' + esc(updateTypeName(r.type)) + '</span>' +
      (r.chunkTitle ? '<span class="rev-chunk">' + esc(r.chunkTitle) + '</span>' : '') +
      (r.pageTitle ? '<span class="tiny muted">' + esc(r.pageTitle) + '</span>' : '') +
      '<span class="tiny muted" style="margin-left:auto">' + timeAgo(x.created_at) + '</span></div>' +
    '<div class="s-text">' + esc(plainText(x.content).slice(0, 220)) + '</div>' +
    '<div class="s-meta">' + esc(x.author || '匿名同学') + ' · ' + status +
      (r.ref ? ' · 附来源' : '') + '</div>' +
    '<div class="sub-foot">' +
      '<button class="sub-like ' + (liked ? 'on' : '') + '" data-sub-like="' + x.id + '" data-likes="' + (x.likes || 0) + '">' +
        '👍 有用 ' + (x.likes || 0) + '</button>' +
    '</div>' +
  '</div>';
}

function renderSubList() {
  const box = $('#subs-list');
  if (!box) return;
  if (!SUB_CACHE.length) {
    box.innerHTML = emptyBox('📮', '还没有投稿，来做第一个贡献者');
    return;
  }
  const list = SUB_CACHE.slice();
  if (SUB_SORT === 'useful') {
    list.sort((a, b) => Number(b.likes || 0) - Number(a.likes || 0) ||
      new Date(b.created_at || 0) - new Date(a.created_at || 0));
  }
  box.innerHTML = list.map(subCardHtml).join('');
  bindSubLikes(box);
}

function bindSubLikes(root) {
  $$('[data-sub-like]', root).forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.getAttribute('data-sub-like');
      const key = 'qdu_wiki_sub_like_' + id;
      if (Store.str(key, '')) { toast('已经标记过这条建议'); return; }
      Store.setStr(key, '1');
      const cur = Number(btn.getAttribute('data-likes') || 0);
      btn.textContent = '👍 有用 ' + (cur + 1);
      btn.classList.add('on');
      try { await WikiCloud.likeSubmission(id, cur); } catch { /* 本地已生效 */ }
      toast('已标记为有用');
    };
  });
}

async function loadCommunitySubs(body) {
  body.innerHTML =
    '<div class="card" style="margin-bottom:12px;display:flex;align-items:center;gap:10px">' +
      '<div style="flex:1"><div style="font-size:13px;font-weight:700">发现错误或想补充？</div>' +
      '<div class="tiny muted">可以整页反馈，也可以在词条里点「这一节有误」</div></div>' +
      '<button class="btn btn-sm btn-primary" id="subs-new">我要投稿</button>' +
    '</div>' +
    '<div class="seg" style="margin-bottom:10px">' +
      '<button class="' + (SUB_SORT === 'new' ? 'active' : '') + '" data-sub-sort="new">最新</button>' +
      '<button class="' + (SUB_SORT === 'useful' ? 'active' : '') + '" data-sub-sort="useful">最有用</button>' +
    '</div>' +
    '<div id="subs-contrib"></div>' +
    '<div id="subs-list"><div class="sk" style="height:80px"></div></div>';
  const newBtn = $('#subs-new');
  if (newBtn) newBtn.onclick = () => openSubmitModal({ i: '', t: '未指定页面' });
  $$('[data-sub-sort]').forEach((btn) => {
    btn.onclick = () => {
      SUB_SORT = btn.getAttribute('data-sub-sort');
      $$('[data-sub-sort]').forEach((x) => x.classList.toggle('active', x === btn));
      renderSubList();
    };
  });
  try {
    SUB_CACHE = await WikiCloud.submissions(50);
    const contrib = $('#subs-contrib');
    if (contrib) contrib.innerHTML = contributorHtml(SUB_CACHE);
    renderSubList();
  } catch (e) {
    const box = $('#subs-list');
    if (box) box.innerHTML = emptyBox('📡', '投稿区连接失败，请稍后重试');
  }
}

const TIEBA_STATE = { list: [], pn: 0, hasMore: 0, total: 0, loading: false };

function tiebaPostHtml(p) {
  const comments = p.comments || [];
  return '<div class="card" style="margin-bottom:10px;padding:14px">' +
    '<div style="font-size:14px;font-weight:700;line-height:1.45">' + esc(p.title || '无标题') + '</div>' +
    '<div class="tiny muted" style="margin-top:4px">' + esc(p.author_name || '吧友') + ' · ' +
      timeAgo((p.create_time || 0) * 1000) + ' · 👍 ' + (p.agree_num || 0) + ' · 💬 ' + (p.post_num || 0) + '</div>' +
    '<div class="small" style="margin-top:7px;color:var(--ink-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' +
      esc(plainText(p.content).slice(0, 140)) + '</div>' +
    (comments.length ? '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)">' +
      comments.slice(0, 3).map((c) => '<div class="tiny" style="color:var(--ink-2);margin:3px 0"><b>' +
        esc(c.author_name || '吧友') + '：</b>' + esc(plainText(c.content).slice(0, 80)) + '</div>').join('') + '</div>' : '') +
    '<div class="row" style="margin-top:9px;gap:8px;flex-wrap:wrap">' +
      '<button class="btn btn-sm btn-soft" data-open="' + escAttr(p.thread_url || '') + '">查看帖子</button>' +
      '<button class="btn btn-sm" data-tieba-comments="' + p.thread_id + '">全部评论' +
        (p.post_num ? ' ' + p.post_num : '') + '</button>' +
      '<button class="btn btn-sm btn-ghost" data-copy="' + escAttr(p.thread_url || '') + '">复制链接</button>' +
    '</div>' +
  '</div>';
}

async function loadCommunityTieba(body) {
  if (!TB.has('getAppPosts')) {
    body.innerHTML = '<div class="card" style="text-align:center;padding:26px 18px">' +
      '<div style="font-size:30px">🧩</div>' +
      '<div class="small" style="margin-top:8px;color:var(--ink-2)">在百度贴吧 App 内打开小应用，即可看到与本应用相关的帖子与评论</div></div>';
    return;
  }
  body.innerHTML =
    '<div class="row" style="padding:0 0 8px"><div class="tiny muted" id="tieba-total">加载中…</div>' +
      '<button class="section-more" id="tieba-refresh" style="margin-left:auto">刷新</button></div>' +
    '<div id="tieba-list"></div>' +
    '<div id="tieba-more" class="center" style="padding:8px 0"></div>';
  const refresh = $('#tieba-refresh');
  if (refresh) refresh.onclick = () => {
    TIEBA_STATE.list = [];
    TIEBA_STATE.pn = 0;
    TIEBA_STATE.hasMore = 0;
    TIEBA_STATE.total = 0;
    loadTiebaPage(false);
  };
  if (TIEBA_STATE.list.length) renderTiebaList();
  else await loadTiebaPage(false);
}

async function loadTiebaPage(append) {
  const listBox = $('#tieba-list');
  const more = $('#tieba-more');
  if (!listBox || TIEBA_STATE.loading) return;
  TIEBA_STATE.loading = true;
  if (more) more.innerHTML = '<div class="sk" style="height:40px"></div>';
  try {
    const pn = append ? TIEBA_STATE.pn + 1 : 1;
    const res = await TB.callAsync('getAppPosts', { pn, rn: 10 });
    const list = (res && res.info) || [];
    TIEBA_STATE.pn = pn;
    TIEBA_STATE.total = (res && res.total_num) || TIEBA_STATE.total;
    TIEBA_STATE.hasMore = res && res.has_more === 1;
    TIEBA_STATE.list = append ? TIEBA_STATE.list.concat(list) : list;
    renderTiebaList();
  } catch (e) {
    if (more) {
      more.innerHTML = '<div class="small" style="color:var(--danger)">帖子加载失败：' + esc(e.message || '请稍后重试') + '</div>' +
        '<button class="btn btn-sm btn-soft" id="tieba-retry" style="margin-top:8px">重试</button>';
      const r = $('#tieba-retry');
      if (r) r.onclick = () => loadTiebaPage(false);
    }
  } finally {
    TIEBA_STATE.loading = false;
  }
}

function renderTiebaList() {
  const box = $('#tieba-list');
  const total = $('#tieba-total');
  if (total) {
    total.textContent = '共 ' + (TIEBA_STATE.total || TIEBA_STATE.list.length) + ' 篇相关帖子' +
      (TIEBA_STATE.list.length < TIEBA_STATE.total ? ' · 已显示 ' + TIEBA_STATE.list.length : '');
  }
  if (!box) return;
  if (!TIEBA_STATE.list.length) {
    box.innerHTML = emptyBox('📭', '还没有与本应用相关的帖子。分享词条到贴吧，让更多人看到');
  } else {
    box.innerHTML = TIEBA_STATE.list.map(tiebaPostHtml).join('');
    $$('[data-open]', box).forEach((btn) => {
      btn.onclick = () => openExternal(btn.getAttribute('data-open'));
    });
    $$('[data-tieba-comments]', box).forEach((btn) => {
      btn.onclick = () => {
        const p = TIEBA_STATE.list.find((x) => String(x.thread_id) === btn.getAttribute('data-tieba-comments'));
        if (p) openTiebaComments(p);
      };
    });
    $$('[data-copy]', box).forEach((btn) => {
      btn.onclick = () => copyText(btn.getAttribute('data-copy'));
    });
  }
  const more = $('#tieba-more');
  if (more) {
    more.innerHTML = TIEBA_STATE.hasMore
      ? '<button class="btn btn-sm btn-soft" id="tieba-more-btn">加载更多帖子</button>'
      : (TIEBA_STATE.list.length ? '<div class="tiny muted">已经到底了 · 共 ' + TIEBA_STATE.list.length + ' 篇</div>' : '');
    const b = $('#tieba-more-btn');
    if (b) b.onclick = () => loadTiebaPage(true);
  }
}

function openTiebaComments(post) {
  const state = { pn: 0, list: [], hasMore: 0, total: 0, loading: false };
  const body =
    '<div class="tiny muted" id="tc-total">加载评论…</div>' +
    '<div id="tc-list" style="margin-top:8px"><div class="sk" style="height:50px"></div></div>' +
    '<div id="tc-more" class="center" style="padding:10px 0"></div>';
  openModal(modalShell('帖子评论', body,
    '<button class="btn" id="tc-open">查看原帖</button>' +
    '<button class="btn btn-primary" onclick="closeModal()">关闭</button>'
  ), {
    onMount(card) {
      const open = card.querySelector('#tc-open');
      if (open) open.onclick = () => openExternal(post.thread_url || '');
      const renderComments = () => {
        const listBox = card.querySelector('#tc-list');
        const total = card.querySelector('#tc-total');
        const more = card.querySelector('#tc-more');
        if (total) total.textContent = state.total + ' 条评论';
        if (listBox) {
          listBox.innerHTML = state.list.length ? state.list.map((c) => (
            '<div class="tc-item">' +
              '<div class="c-avatar" style="width:30px;height:30px;font-size:11px">' +
                (c.author_avatar ? '<img src="' + escAttr(c.author_avatar) + '" alt="">' : esc((c.author_name || '吧').slice(0, 1))) +
              '</div>' +
              '<div style="flex:1;min-width:0">' +
                '<div class="row"><span class="c-name">' + esc(c.author_name || '吧友') + '</span>' +
                '<span class="c-time" style="margin-left:auto">' + timeAgo((c.create_time || 0) * 1000) + '</span></div>' +
                '<div class="tc-text">' + esc(plainText(c.content)) + '</div>' +
                '<div class="tc-meta">👍 ' + (c.agree_num || 0) + (c.comment_num ? ' · 楼中楼 ' + c.comment_num : '') + '</div>' +
              '</div>' +
            '</div>'
          )).join('') : '<div class="small muted center" style="padding:18px 0">还没有评论</div>';
        }
        if (more) {
          more.innerHTML = state.hasMore
            ? '<button class="btn btn-sm btn-soft" id="tc-more-btn">加载更多评论</button>'
            : (state.list.length ? '<div class="tiny muted">已显示全部 ' + state.list.length + ' 条</div>' : '');
          const b = card.querySelector('#tc-more-btn');
          if (b) b.onclick = () => loadCommentsPage(true);
        }
      };
      const loadCommentsPage = async (append) => {
        if (state.loading) return;
        state.loading = true;
        const more = card.querySelector('#tc-more');
        if (more && !append) more.innerHTML = '<div class="sk" style="height:30px"></div>';
        try {
          const pn = append ? state.pn + 1 : 1;
          const res = await TB.callAsync('getPostComments', { thread_id: post.thread_id, pn, rn: 10 });
          state.pn = pn;
          state.total = (res && res.total_num) || 0;
          state.hasMore = res && res.has_more === 1;
          state.list = append ? state.list.concat((res && res.comments) || []) : ((res && res.comments) || []);
          renderComments();
        } catch (e) {
          if (more) {
            more.innerHTML = '<div class="small" style="color:var(--danger)">' + esc(e.message || '评论加载失败') + '</div>' +
              '<button class="btn btn-sm btn-soft" id="tc-retry" style="margin-top:8px">重试</button>';
            const r = card.querySelector('#tc-retry');
            if (r) r.onclick = () => loadCommentsPage(false);
          }
        } finally {
          state.loading = false;
        }
      };
      loadCommentsPage(false);
    }
  });
}

async function loadCommunityRank(body) {
  body.innerHTML = '<div id="rank-self"></div><div id="rank-list"><div class="sk" style="height:200px"></div></div>' +
    '<div class="tiny muted center" style="padding:14px 0">排行榜需在应用设置中开启；积分来自阅读、签到、评论与投稿</div>';
  if (!TB.has('getRankList')) {
    body.innerHTML = '<div class="card" style="text-align:center;padding:26px 18px">' +
      '<div style="font-size:30px">🏆</div>' +
      '<div class="small" style="margin-top:8px;color:var(--ink-2)">在贴吧 App 内打开，即可查看百科学习榜</div></div>';
    return;
  }
  try {
    const [listRes, self] = await Promise.all([
      Rank.list(4, 1, 30),
      Rank.self(4)
    ]);
    const list = (listRes && listRes.rank_list) || [];
    const selfBox = $('#rank-self');
    if (selfBox && self && self.in_rank) {
      selfBox.innerHTML = '<div class="card" style="background:var(--gold-soft);border-color:transparent;margin-bottom:12px">' +
        '<div class="row"><div><div class="tiny" style="color:var(--gold);font-weight:700">我的总榜排名</div>' +
        '<div style="font-family:var(--serif);font-size:26px;font-weight:700">第 ' + self.rank + ' 名</div></div>' +
        '<div style="margin-left:auto;text-align:right"><div style="font-family:var(--serif);font-size:22px;font-weight:700">' +
        fmtNum(self.score) + '</div><div class="tiny muted">百科积分</div></div></div></div>';
    }
    const listBox = $('#rank-list');
    if (!listBox) return;
    if (!list.length) {
      listBox.innerHTML = emptyBox('🏅', '榜单还没有数据，快去阅读赚积分');
      return;
    }
    listBox.innerHTML = '<div class="card card-flat" style="padding:2px 14px">' + list.map((r) => (
      '<div class="rank-item">' +
        '<div class="rank-no ' + (r.rank === 1 ? 'p1' : r.rank === 2 ? 'p2' : r.rank === 3 ? 'p3' : '') + '">' +
          (r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank) + '</div>' +
        '<button class="c-avatar" data-user="' + escAttr(r.user_id || '') + '" style="width:34px;height:34px">' +
          (r.user_avatar ? '<img src="' + escAttr(r.user_avatar) + '" alt="">' : esc((r.user_name || '同').slice(0, 1))) + '</button>' +
        '<div style="min-width:0;flex:1"><div class="rank-name">' + esc(r.user_name || '同学') + '</div>' +
          '<div class="rank-msg">' + esc(r.user_msg || '百科学习者') + '</div></div>' +
        '<div class="rank-score">' + fmtNum(r.score) + '<span> 分</span></div>' +
        (TB.has('openPersonChat') ? '<button class="btn btn-sm btn-ghost" data-chat="' + escAttr(r.user_id || '') + '" data-name="' + escAttr(r.user_name || '') + '">私信</button>' : '') +
      '</div>'
    )).join('') + '</div>';
    $$('[data-user]', listBox).forEach((btn) => {
      btn.onclick = () => {
        const uid = btn.getAttribute('data-user');
        if (uid && TB.has('goToPersonalCenter')) TB.call('goToPersonalCenter', { user_id: uid });
        else toast('请在贴吧 App 内查看主页');
      };
    });
    $$('[data-chat]', listBox).forEach((btn) => {
      btn.onclick = () => {
        const uid = btn.getAttribute('data-chat');
        const name = btn.getAttribute('data-name');
        if (!TB.has('openPersonChat')) return;
        TB.call('openPersonChat', {
          uid,
          user_id: uid,
          user_name: name,
          text: '同学你好，我也在用青大百科，一起完善校园词条吧～'
        });
      };
    });
  } catch (e) {
    body.innerHTML = emptyBox('🏆', '排行榜暂不可用：' + (e.message || '需在应用设置中开启'));
  }
}
