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

async function loadCommunitySubs(body) {
  body.innerHTML =
    '<div class="card" style="margin-bottom:12px;display:flex;align-items:center;gap:10px">' +
      '<div style="flex:1"><div style="font-size:13px;font-weight:700">发现错误或想补充？</div>' +
      '<div class="tiny muted">投稿会进入待整理区，优质内容会被采纳</div></div>' +
      '<button class="btn btn-sm btn-primary" id="subs-new">我要投稿</button>' +
    '</div>' +
    '<div id="subs-list"><div class="sk" style="height:80px"></div></div>';
  const newBtn = $('#subs-new');
  if (newBtn) newBtn.onclick = () => openSubmitModal({ i: '', t: '未指定页面' });
  try {
    const list = await WikiCloud.submissions(30);
    const box = $('#subs-list');
    if (!box) return;
    if (!list.length) { box.innerHTML = emptyBox('📮', '还没有投稿，来做第一个贡献者'); return; }
    const typeName = { correct: '纠错', add: '补充', new: '新词条', other: '建议' };
    box.innerHTML = list.map((x) => {
      const r = x.resource || {};
      return '<div class="sub-card">' +
        '<div class="row"><span class="tag tag-accent">' + esc(typeName[r.type] || '投稿') + '</span>' +
          (r.pageTitle ? '<span class="tiny muted">' + esc(r.pageTitle) + '</span>' : '') +
          '<span class="tiny muted" style="margin-left:auto">' + timeAgo(x.created_at) + '</span></div>' +
        '<div class="s-text">' + esc(plainText(x.content).slice(0, 220)) + '</div>' +
        '<div class="s-meta">' + esc(x.author || '匿名同学') + ' · 待整理</div>' +
      '</div>';
    }).join('');
  } catch (e) {
    const box = $('#subs-list');
    if (box) box.innerHTML = emptyBox('📡', '投稿区连接失败，请稍后重试');
  }
}

async function loadCommunityTieba(body) {
  if (!TB.has('getAppPosts')) {
    body.innerHTML = '<div class="card" style="text-align:center;padding:26px 18px">' +
      '<div style="font-size:30px">🧩</div>' +
      '<div class="small" style="margin-top:8px;color:var(--ink-2)">在百度贴吧 App 内打开小应用，即可看到与本应用相关的帖子与评论</div></div>';
    return;
  }
  try {
    const res = await TB.callAsync('getAppPosts', { pn: 1, rn: 10 });
    const list = (res && res.info) || [];
    if (!list.length) {
      body.innerHTML = emptyBox('📭', '还没有与本应用相关的帖子。分享词条到贴吧，让更多人看到');
      return;
    }
    body.innerHTML = '<div class="tiny muted" style="padding:0 0 8px">共 ' + (res.total_num || list.length) + ' 篇相关帖子</div>' +
      list.map((p) => (
        '<div class="card" style="margin-bottom:10px;padding:14px">' +
          '<div style="font-size:14px;font-weight:700;line-height:1.45">' + esc(p.title || '无标题') + '</div>' +
          '<div class="tiny muted" style="margin-top:4px">' + esc(p.author_name || '吧友') + ' · ' +
            timeAgo((p.create_time || 0) * 1000) + ' · 👍 ' + (p.agree_num || 0) + ' · 💬 ' + (p.post_num || 0) + '</div>' +
          '<div class="small" style="margin-top:7px;color:var(--ink-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' +
            esc(plainText(p.content).slice(0, 140)) + '</div>' +
          ((p.comments || []).length ? '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)">' +
            p.comments.slice(0, 3).map((c) => '<div class="tiny" style="color:var(--ink-2);margin:3px 0"><b>' +
              esc(c.author_name || '吧友') + '：</b>' + esc(plainText(c.content).slice(0, 80)) + '</div>').join('') + '</div>' : '') +
          '<div class="row" style="margin-top:9px;gap:8px">' +
            '<button class="btn btn-sm btn-soft" data-open="' + escAttr(p.thread_url || '') + '">查看帖子</button>' +
            '<button class="btn btn-sm" data-copy="' + escAttr(p.thread_url || '') + '">复制链接</button>' +
          '</div>' +
        '</div>'
      )).join('');
    $$('[data-open]', body).forEach((btn) => {
      btn.onclick = () => openExternal(btn.getAttribute('data-open'));
    });
  } catch (e) {
    body.innerHTML = emptyBox('📡', '帖子加载失败：' + (e.message || '请稍后重试'));
  }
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
