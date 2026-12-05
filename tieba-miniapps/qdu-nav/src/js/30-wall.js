/* ============================================================
   30 · 校园墙：列表 / 详情 / 发帖 / 回复 / 投票
   ============================================================ */

const WALL = { tag: 'all', sort: 'hot', q: '', cache: new Map() };

function wallPart(id) { return WALL_PARTS.find((x) => x.id === id) || WALL_PARTS[WALL_PARTS.length - 1]; }

Pages.wall = function (route) {
  if (route.args[0] && route.args[0] !== 'mine') return wallDetailPage(route);
  return wallListPage();
};

function wallListPage() {
  return navTopbar() +
    '<div class="page">' +
      '<div class="section-head" style="margin-top:14px"><div class="section-title">校园墙</div>' +
        '<div class="section-sub">求助 · 失物 · 美食 · 二手</div>' +
        '<button class="section-more" id="wall-compose">＋ 发帖</button></div>' +
      '<div class="search-input-wrap">' +
        '<span class="icon">' + ico('search', 17) + '</span>' +
        '<input class="input search-input" id="wall-search" placeholder="搜帖子标题或内容…" value="' + escAttr(WALL.q) + '">' +
      '</div>' +
      '<div class="chips" style="margin-top:10px">' + WALL_PARTS.map((p) =>
        '<button class="chip ' + (WALL.tag === p.id ? 'active' : '') + '" data-wall-tag="' + p.id + '">' + p.icon + ' ' + p.name + '</button>').join('') + '</div>' +
      '<div class="seg" style="margin-top:6px">' +
        '<button class="' + (WALL.sort === 'new' ? 'active' : '') + '" data-wall-sort="new">最新</button>' +
        '<button class="' + (WALL.sort === 'hot' ? 'active' : '') + '" data-wall-sort="hot">最热</button>' +
      '</div>' +
      '<div id="wall-list" style="margin-top:10px"><div class="sk" style="height:110px;margin-bottom:8px"></div><div class="sk" style="height:110px"></div></div>' +
      '<div class="tiny muted center" style="padding:14px 0">校园墙由 QDU 公共社区提供 · 请文明发言，谨防诈骗</div>' +
    '</div>';
}

Pages.wall.after = function (route) {
  if (route.args[0] && route.args[0] !== 'mine') return wallDetailAfter(route);
  const compose = $('#wall-compose');
  if (compose) compose.onclick = openComposer;
  const search = $('#wall-search');
  if (search) {
    search.addEventListener('input', debounce(() => {
      WALL.q = search.value.trim();
      loadWallList();
    }, 300));
  }
  $$('[data-wall-tag]').forEach((btn) => {
    btn.onclick = () => { WALL.tag = btn.getAttribute('data-wall-tag'); render(); };
  });
  $$('[data-wall-sort]').forEach((btn) => {
    btn.onclick = () => { WALL.sort = btn.getAttribute('data-wall-sort'); render(); };
  });
  const list = $('#wall-list');
  if (list) {
    list.onclick = (e) => {
      const like = e.target.closest('[data-like]');
      if (like) {
        e.preventDefault(); e.stopPropagation();
        const post = WALL.cache.get(String(like.getAttribute('data-like')));
        if (post) toggleWallLike(post, like);
        return;
      }
      const share = e.target.closest('[data-share-post]');
      if (share) {
        e.preventDefault(); e.stopPropagation();
        const post = WALL.cache.get(String(share.getAttribute('data-share-post')));
        if (post) TB.discussPost(post);
        return;
      }
      const card = e.target.closest('[data-post]');
      if (card) Router.go('#/wall/' + card.getAttribute('data-post'));
    };
  }
  loadWallList();
};

const WALL_CACHE_KEY = 'qdu_nav_wall_cache_v2';

async function loadWallList() {
  const box = $('#wall-list');
  if (!box) return;
  const cacheKey = WALL.tag + '|' + WALL.sort;
  let slowTimer = null;
  // 先展示上次缓存，弱网时也能秒开
  if (!WALL.q) {
    const cached = Store.get(WALL_CACHE_KEY, null);
    if (cached && cached.key === cacheKey && Array.isArray(cached.list) && cached.list.length) {
      const clist = cached.list;
      WALL.cache = new Map(clist.map((p) => [String(p.id), p]));
      box.innerHTML = clist.map(wallCardHtml).join('');
    }
  }
  slowTimer = setTimeout(() => {
    if (!box.querySelector('.post-card')) {
      box.innerHTML = '<div class="card" style="text-align:center;padding:24px 18px">' +
        '<div style="font-size:30px">📡</div><div style="font-size:13px;font-weight:700;margin-top:6px">校园墙连接较慢</div>' +
        '<div class="small muted" style="margin-top:4px">首次连接需要几秒，也可以稍后重试</div>' +
        '<div class="row" style="gap:8px;justify-content:center;margin-top:12px">' +
        '<button class="btn btn-sm btn-primary" id="wall-retry">重新加载</button>' +
        '<button class="btn btn-sm btn-soft" data-nav="#/wall">稍后再看</button></div></div>';
      const retry = $('#wall-retry');
      if (retry) retry.onclick = loadWallList;
    }
  }, 6500);
  try {
    let list = await Wall.list({ tag: WALL.tag, sort: WALL.sort, limit: 40, withReplies: false });
    clearTimeout(slowTimer);
    if (WALL.q) {
      const q = WALL.q.toLowerCase();
      list = list.filter((p) => (p.title + ' ' + p.content).toLowerCase().indexOf(q) >= 0);
    }
    WALL.cache = new Map(list.map((p) => [String(p.id), p]));
    if (!list.length) {
      box.innerHTML = '<div class="card" style="text-align:center;padding:28px 18px">' +
        '<div style="font-size:34px">🧱</div><div style="font-size:14px;font-weight:700;margin-top:8px">这里还没有帖子</div>' +
        '<div class="small muted" style="margin-top:4px">来发第一条，问问同学、出个二手、找找失物</div>' +
        '<button class="btn btn-primary" style="margin-top:12px" id="wall-empty-compose">发第一条</button></div>';
      const btn = $('#wall-empty-compose');
      if (btn) btn.onclick = openComposer;
      return;
    }
    list.forEach((p) => { p.replyCount = (p.replies || []).length; });
    box.innerHTML = list.map(wallCardHtml).join('');
    saveWallCache(cacheKey, list);
    // 回复数延后加载，不阻塞首屏
    Wall.loadReplies(list).then((map) => {
      for (const p of list) p.replies = map[p.id] || [];
      WALL.cache = new Map(list.map((p) => [String(p.id), p]));
      for (const p of list) {
        const cnt = box.querySelector('[data-reply-count="' + p.id + '"]');
        if (cnt) cnt.innerHTML = '💬 ' + p.replies.length;
      }
      saveWallCache(cacheKey, list);
    });
  } catch (e) {
    clearTimeout(slowTimer);
    box.innerHTML = '<div class="card" style="text-align:center;padding:24px 18px">' +
      '<div style="font-size:30px">📡</div><div class="small muted" style="margin-top:8px">校园墙连接失败，请稍后重试</div>' +
      '<button class="btn btn-sm btn-soft" style="margin-top:10px" id="wall-retry">重新加载</button></div>';
    const retry = $('#wall-retry');
    if (retry) retry.onclick = loadWallList;
  }
}

function saveWallCache(key, list) {
  try {
    Store.set(WALL_CACHE_KEY, {
      key,
      ts: Date.now(),
      list: list.slice(0, 40).map((p) => Object.assign({}, p, {
        replies: [],
        replyCount: (p.replies || []).length || p.replyCount || 0
      }))
    });
  } catch { /* noop */ }
}

function wallCardHtml(p) {
  const part = wallPart(p.tag);
  const liked = !!(State.data.wallLikes && State.data.wallLikes[String(p.id)]);
  const replyCount = (p.replies || []).length || p.replyCount || 0;
  return '<div class="post-card" data-post="' + p.id + '" style="cursor:pointer">' +
    '<div class="row"><span class="post-tag">' + part.icon + ' ' + esc(part.name) + '</span>' +
      (p.ptype === 'vote' ? '<span class="tag tag-accent">投票</span>' : '') +
      (p.anonymous ? '<span class="tag">匿名</span>' : '') +
      '<span class="tiny muted" style="margin-left:auto">' + timeAgo(p.created_at) + '</span></div>' +
    '<div class="post-title" style="margin-top:7px">' + esc(p.title || '无标题') + '</div>' +
    '<div class="post-text">' + esc(plainText(p.content).slice(0, 160)) + '</div>' +
    '<div class="post-meta"><span>' + esc(p.author || '匿名同学') + '</span>' +
      '<span>' + (p.views || 0) + ' 浏览</span>' +
      (replyCount ? '<span>' + replyCount + ' 回复</span>' : '') + '</div>' +
    '<div class="post-actions">' +
      '<button data-like="' + p.id + '" class="' + (liked ? 'on' : '') + '">👍 ' + (p.likes || 0) + '</button>' +
      '<button data-post="' + p.id + '" data-reply-count="' + p.id + '">💬 ' + replyCount + '</button>' +
      '<button data-share-post="' + p.id + '">↗ 分享到贴吧</button>' +
    '</div>' +
  '</div>';
}

async function toggleWallLike(post, btn) {
  const id = String(post.id);
  if (State.data.wallLikes[id]) { toast('已经赞过这条帖子'); return; }
  State.data.wallLikes[id] = 1;
  State.save();
  const n = earn(1, '点赞校园墙', 'like', 5);
  if (btn) { btn.classList.add('on'); btn.textContent = '👍 ' + (Number(post.likes || 0) + 1); }
  post.likes = Number(post.likes || 0) + 1;
  try { await Wall.like(post); } catch { /* 本地已生效 */ }
  if (n) addPointsToast(n, '点赞');
}

/* ---------- 详情 ---------- */
function wallDetailPage(route) {
  return '<div class="detail-top">' +
    '<button class="icon-btn" data-nav="back" aria-label="返回">' + ico('back', 18) + '</button>' +
    '<div class="grow"><div class="detail-top-title" style="opacity:1">校园墙</div></div>' +
    '<button class="icon-btn" id="wall-detail-share" aria-label="分享">' + ico('share', 16) + '</button>' +
  '</div>' +
  '<div class="page" id="wall-detail" style="padding-top:6px">' +
    '<div class="sk" style="height:120px;margin-bottom:8px"></div><div class="sk" style="height:80px"></div>' +
  '</div>';
}

function wallDetailAfter(route) {
  const id = Number(route.args[0]);
  const box = $('#wall-detail');
  if (!box) return;
  Wall.getPost(id).then((post) => {
    if (!post) {
      box.innerHTML = emptyBox('🧱', '帖子不存在或已被删除') +
        '<div class="center" style="margin-top:12px"><button class="btn btn-primary" data-nav="#/wall">返回校园墙</button></div>';
      return;
    }
    post.replies = [];
    post.repliesLoading = true;
    renderWallDetail(post);
    if (!State.data.wallViews[String(id)]) {
      State.data.wallViews[String(id)] = 1;
      State.save();
      Wall.view(post).catch(() => {});
    }
    Wall.getReplies(id).then((replies) => {
      post.replies = replies;
      post.repliesLoading = false;
      const cur = Router.parse();
      if (cur.name === 'wall' && String(cur.args[0]) === String(id)) renderWallDetail(post);
    });
  }).catch(() => {
    box.innerHTML = emptyBox('📡', '帖子加载失败，请稍后重试') +
      '<div class="center" style="margin-top:12px"><button class="btn btn-soft" id="wall-detail-retry">重试</button></div>';
    const retry = $('#wall-detail-retry');
    if (retry) retry.onclick = () => wallDetailAfter(route);
  });
}

function renderWallDetail(post) {
  const box = $('#wall-detail');
  if (!box) return;
  const part = wallPart(post.tag);
  const liked = !!(State.data.wallLikes && State.data.wallLikes[String(post.id)]);
  const replies = post.replies || [];
  const vote = post.vote;
  const voted = hasVoted(post.id);
  const voteHtml = vote && Array.isArray(vote.options) ? (
    '<div class="card" style="margin-top:12px;background:var(--brand-soft);border-color:transparent">' +
      '<div style="font-size:13px;font-weight:800">🗳️ ' + esc(vote.question || post.title) + '</div>' +
      '<div style="margin-top:9px">' + vote.options.map((opt, i) => {
        const total = (vote.tallies || []).reduce((a, b) => a + (Number(b) || 0), 0) || 1;
        const n = Number((vote.tallies || [])[i] || 0);
        const pct = Math.round(n / total * 100);
        return '<button class="quiz-option" data-vote="' + i + '" ' + (voted ? 'disabled' : '') + ' style="padding:9px 12px;margin-bottom:6px" >' +
          '<div class="row"><span style="flex:1;text-align:left">' + esc(opt) + '</span><b style="font-size:11px">' + pct + '% · ' + n + ' 票</b></div>' +
          '<div class="bar-track" style="margin-top:6px"><i style="width:' + pct + '%"></i></div></button>';
      }).join('') + '</div>' +
      '<div class="tiny muted" style="margin-top:6px">' + (voted ? '你已投票' : '每人一票，投票后不可更改') + '</div>' +
    '</div>'
  ) : '';

  box.innerHTML =
    '<div class="card" style="padding:16px">' +
      '<div class="row"><span class="post-tag">' + part.icon + ' ' + esc(part.name) + '</span>' +
        (post.ptype === 'vote' ? '<span class="tag tag-accent">投票</span>' : '') +
        '<span class="tiny muted" style="margin-left:auto">' + timeAgo(post.created_at) + '</span></div>' +
      '<div style="font-size:20px;font-weight:800;line-height:1.4;margin:9px 0 6px">' + esc(post.title || '无标题') + '</div>' +
      '<div class="row" style="gap:8px;margin-bottom:10px">' +
        '<div class="c-avatar" style="width:28px;height:28px;font-size:11px">' + esc((post.author || '同').slice(0, 1)) + '</div>' +
        '<span class="small">' + esc(post.author || '匿名同学') + '</span>' +
        '<span class="tiny muted">' + (post.views || 0) + ' 浏览</span></div>' +
      '<div style="font-size:14px;line-height:1.9;white-space:pre-wrap;word-break:break-word">' + esc(plainText(post.content)) + '</div>' +
      voteHtml +
      '<div class="post-actions" style="margin-top:14px">' +
        '<button data-detail-like class="' + (liked ? 'on' : '') + '">👍 ' + (post.likes || 0) + '</button>' +
        '<button data-detail-reply>💬 ' + (post.repliesLoading ? '加载中' : replies.length + ' 回复') + '</button>' +
        '<button data-detail-card>🖼 卡片</button>' +
        '<button data-detail-tieba>↗ 分享到贴吧</button>' +
        '<button data-detail-report>⚑ 举报</button>' +
      '</div>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div class="section-title" style="font-size:15px">回复 · ' + (post.repliesLoading ? '…' : replies.length) + '</div></div>' +
      (post.repliesLoading ? '<div class="sk" style="height:64px;margin-bottom:8px"></div><div class="sk" style="height:52px"></div>' :
        (replies.length ? replies.map((r) => (
          '<div class="comment">' +
            '<div class="c-avatar">' + esc((r.author || '同').slice(0, 1)) + '</div>' +
            '<div class="c-body"><div class="c-head"><span class="c-name">' + esc(r.author || '匿名同学') + '</span>' +
              '<span class="c-time">' + timeAgo(r.created_at) + '</span></div>' +
              '<div class="c-text">' + esc(plainText(r.content)) + '</div></div>' +
          '</div>'
        )).join('') : '<div class="card card-flat" style="text-align:center;padding:18px"><div class="small muted">还没有回复，来帮帮这位同学</div></div>')) +
    '</div>' +

    '<div class="card" style="margin-top:10px">' +
      '<div class="field-label">写回复</div>' +
      '<textarea class="textarea" id="wall-reply-input" maxlength="1000" placeholder="友善交流，给出具体建议…"></textarea>' +
      '<button class="btn btn-primary btn-block" style="margin-top:9px" id="wall-reply-send">发送回复</button>' +
      '<div class="tiny muted center" style="margin-top:6px">回复会公开显示在校园墙</div>' +
    '</div>' +

    '<div class="center" style="padding:16px 0"><button class="btn btn-sm" data-nav="#/wall">← 返回校园墙</button></div>';

  const likeBtn = box.querySelector('[data-detail-like]');
  if (likeBtn) likeBtn.onclick = () => toggleWallLike(post, likeBtn);
  const tieba = box.querySelector('[data-detail-tieba]');
  if (tieba) tieba.onclick = () => TB.discussPost(post);
  const cardBtn = box.querySelector('[data-detail-card]');
  if (cardBtn) cardBtn.onclick = () => openWallPoster(post);
  const report = box.querySelector('[data-detail-report]');
  if (report) report.onclick = async () => {
    const ok = await confirmBox('举报帖子', '确认这条帖子存在违规或广告？管理员会收到记录。', '举报');
    if (ok) toast('已记录举报，感谢你维护社区');
  };
  const replyBtn = box.querySelector('[data-detail-reply]');
  if (replyBtn) replyBtn.onclick = () => {
    const input = box.querySelector('#wall-reply-input');
    if (input) { input.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => input.focus(), 250); }
  };
  const send = box.querySelector('#wall-reply-send');
  if (send) send.onclick = () => sendWallReply(post);
  const input = box.querySelector('#wall-reply-input');
  if (input) input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sendWallReply(post); }
  });
  $$('[data-vote]', box).forEach((btn) => {
    btn.onclick = () => castWallVote(post, Number(btn.getAttribute('data-vote')));
  });
  const shareTop = $('#wall-detail-share');
  if (shareTop) shareTop.onclick = () => TB.discussPost(post);
}

/* ---------- 帖子分享卡片 ---------- */
function wallRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wallWrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const chars = String(text || '').split('');
  let line = '';
  let lines = 0;
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = chars[i];
      y += lineHeight;
      lines++;
      if (maxLines && lines >= maxLines) {
        if (i < chars.length - 1) {
          ctx.fillText('…', x + ctx.measureText(line).width + 4, y - lineHeight);
        }
        return y - lineHeight;
      }
    } else {
      line = test;
    }
  }
  if (line) { ctx.fillText(line, x, y); y += lineHeight; }
  return y;
}

function drawWallPoster(canvas, post) {
  const W = 1080, H = 1440;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0b2238');
  g.addColorStop(.55, '#123f5e');
  g.addColorStop(1, '#0e6b70');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalAlpha = .055;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 560px "Microsoft YaHei", sans-serif';
  ctx.fillText('墙', 570, 960);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,.6)';
  ctx.font = '24px "Microsoft YaHei", sans-serif';
  ctx.fillText('QDU NAV · 校园墙', 70, 96);

  const part = wallPart(post.tag);
  const label = part.icon + ' ' + part.name;
  ctx.font = '24px "Microsoft YaHei", sans-serif';
  const tw = ctx.measureText(label).width + 38;
  ctx.fillStyle = 'rgba(126,224,200,.18)';
  wallRoundRect(ctx, 70, 138, tw, 50, 25);
  ctx.fill();
  ctx.fillStyle = '#9ff0dc';
  ctx.fillText(label, 89, 172);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 56px "Microsoft YaHei", sans-serif';
  let y = wallWrapText(ctx, post.title || '无标题', 70, 282, W - 140, 76, 3);

  y += 18;
  ctx.strokeStyle = 'rgba(255,255,255,.22)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(70, y); ctx.lineTo(W - 70, y); ctx.stroke();

  y += 58;
  ctx.fillStyle = 'rgba(255,255,255,.86)';
  ctx.font = '30px "Microsoft YaHei", sans-serif';
  y = wallWrapText(ctx, plainText(post.content).slice(0, 700), 70, y, W - 140, 50, 8);

  const vote = post.vote;
  if (vote && Array.isArray(vote.options) && y < 1060) {
    y += 20;
    ctx.fillStyle = 'rgba(255,255,255,.56)';
    ctx.font = '24px "Microsoft YaHei", sans-serif';
    ctx.fillText('投票 · ' + String(vote.question || post.title || '').slice(0, 26), 70, y);
    y += 34;
    const total = (vote.tallies || []).reduce((a, b) => a + (Number(b) || 0), 0) || 1;
    vote.options.slice(0, 3).forEach((opt, i) => {
      const n = Number((vote.tallies || [])[i] || 0);
      const pct = Math.round(n / total * 100);
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      wallRoundRect(ctx, 70, y - 22, 600, 36, 10); ctx.fill();
      ctx.fillStyle = 'rgba(126,224,200,.34)';
      wallRoundRect(ctx, 70, y - 22, Math.max(6, 600 * pct / 100), 36, 10); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '22px "Microsoft YaHei", sans-serif';
      ctx.fillText(String(opt).slice(0, 20) + '  ' + pct + '%', 86, y + 4);
      y += 46;
    });
  }

  const author = post.anonymous ? '匿名同学' : (post.author || '同学');
  ctx.fillStyle = 'rgba(255,255,255,.72)';
  ctx.font = '26px "Microsoft YaHei", sans-serif';
  ctx.fillText(author + ' · 👍 ' + (post.likes || 0) + ' · 💬 ' + ((post.replies || []).length || post.replyCount || 0), 70, H - 246);

  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.fillRect(0, H - 190, W, 1);
  ctx.fillStyle = 'rgba(255,255,255,.88)';
  ctx.font = 'bold 28px "Microsoft YaHei", sans-serif';
  ctx.fillText('在百度贴吧搜索「青大导航」', 70, H - 118);
  ctx.fillStyle = 'rgba(255,255,255,.52)';
  ctx.font = '21px "Microsoft YaHei", sans-serif';
  ctx.fillText('校园墙 · 求助 · 失物 · 二手 · 搭子', 70, H - 76);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,.4)';
  ctx.font = '20px "Microsoft YaHei", sans-serif';
  ctx.fillText('QDU NAV · ' + new Date().getFullYear(), W - 70, H - 76);
  ctx.textAlign = 'left';
}

function openWallPoster(post) {
  openModal(modalShell('生成分享卡片',
    '<canvas id="wall-poster" style="width:100%;border-radius:16px;display:block;background:#0b2238"></canvas>' +
    '<div class="tiny muted center" style="margin-top:8px">3:4 竖版卡片 · 1080×1440</div>',
    '<button class="btn" id="wall-poster-save">保存图片</button>' +
    '<button class="btn btn-primary" id="wall-poster-pub">分享到贴吧</button>'
  ), {
    onMount(card) {
      const canvas = card.querySelector('#wall-poster');
      if (!canvas) return;
      drawWallPoster(canvas, post);
      const save = card.querySelector('#wall-poster-save');
      if (save) save.onclick = async () => {
        await TB.saveImage(canvas.toDataURL('image/jpeg', 0.9));
      };
      const pub = card.querySelector('#wall-poster-pub');
      if (pub) pub.onclick = async () => {
        if (!TB.has('publishCanvasPost')) { toast('请在贴吧 App 内使用'); return; }
        try {
          await TB.callAsync('publishCanvasPost', {
            canvas,
            title: post.title || '校园墙分享',
            content: plainText(post.content).slice(0, 300) + '\n\n——来自「青大导航」校园墙',
            url_query: { target_page: 'wall', post: post.id }
          });
          toast('已打开贴吧发帖页');
          closeModal();
        } catch (e) { toast('分享失败：' + (e.message || '请重试')); }
      };
    }
  });
}

async function sendWallReply(post) {
  const input = $('#wall-reply-input');
  if (!input) return;
  const text = input.value.trim();
  if (text.length < 2) { toast('再多写一点吧'); input.focus(); return; }
  const btn = $('#wall-reply-send');
  if (btn) { btn.disabled = true; btn.textContent = '发送中…'; }
  try {
    const row = await Wall.reply(post.id, text);
    post.replies = post.replies || [];
    post.replies.push(row || { author: TB.nick(), content: text, created_at: new Date().toISOString() });
    post.repliesLoading = false;
    State.data.myReplies.unshift({ id: (row && row.id) || uid(), postId: post.id, text, ts: Date.now() });
    State.data.myReplies = State.data.myReplies.slice(0, 50);
    const n = earn(2, '回复校园墙', 'reply', 5);
    State.save();
    if (n) addPointsToast(n, '回复');
    toast('回复成功');
    renderWallDetail(post);
  } catch (e) {
    toast('回复失败：' + (e.message || '网络错误'));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '发送回复'; }
  }
}

async function castWallVote(post, index) {
  if (hasVoted(post.id)) { toast('你已经投过票了'); return; }
  const vote = post.vote || {};
  const tallies = Array.isArray(vote.tallies) ? vote.tallies.slice() : (vote.options || []).map(() => 0);
  tallies[index] = (tallies[index] || 0) + 1;
  vote.tallies = tallies;
  post.vote = vote;
  markVoted(post.id);
  const n = earn(1, '参与投票', 'like', 5);
  if (n) addPointsToast(n, '投票');
  renderWallDetail(post);
  try { await Wall.vote(post, index); } catch { /* 本地已生效 */ }
}

/* ---------- 发帖 ---------- */
function openComposer() {
  const parts = WALL_PARTS.filter((p) => p.id !== 'all');
  const body =
    '<div class="field"><label class="field-label">标题</label>' +
      '<input class="input" id="cp-title" maxlength="60" placeholder="一句话说清楚（最多 60 字）"></div>' +
    '<div class="field"><label class="field-label">正文</label>' +
      '<textarea class="textarea" id="cp-content" maxlength="2000" placeholder="补充细节：时间、地点、需求、预算…"></textarea></div>' +
    '<div class="row" style="gap:8px">' +
      '<div class="field" style="flex:1"><label class="field-label">分区</label>' +
        '<select class="select" id="cp-tag">' + parts.map((p) => '<option value="' + p.id + '">' + p.icon + ' ' + p.name + '</option>').join('') + '</select></div>' +
      '<div class="field" style="flex:1"><label class="field-label">身份</label>' +
        '<label class="row" style="gap:6px;height:42px;font-size:12px"><input type="checkbox" id="cp-anon"> 匿名发布</label></div>' +
    '</div>' +
    '<label class="row" style="gap:8px;font-size:12px;margin:2px 0 8px"><input type="checkbox" id="cp-vote"> 同时发起投票</label>' +
    '<div id="cp-vote-box" style="display:none">' +
      '<div class="field"><label class="field-label">投票选项（2-4 个）</label>' +
        '<input class="input" id="cp-opt-0" placeholder="选项 1" style="margin-bottom:6px">' +
        '<input class="input" id="cp-opt-1" placeholder="选项 2" style="margin-bottom:6px">' +
        '<input class="input" id="cp-opt-2" placeholder="选项 3（选填）" style="margin-bottom:6px">' +
        '<input class="input" id="cp-opt-3" placeholder="选项 4（选填）">' +
      '</div>' +
    '</div>' +
    '<div class="tiny muted" style="margin-top:8px">发布即表示同意社区规范；请勿发布广告、隐私或人身攻击内容。优质帖 +5 积分。</div>';
  openModal(modalShell('发一条校园墙', body,
    '<button class="btn" onclick="closeModal()">取消</button>' +
    '<button class="btn btn-primary" id="cp-send">发布</button>'
  ), {
    onMount(card) {
      const vote = card.querySelector('#cp-vote');
      const box = card.querySelector('#cp-vote-box');
      if (vote && box) vote.onchange = () => { box.style.display = vote.checked ? 'block' : 'none'; };
      const btn = card.querySelector('#cp-send');
      if (!btn) return;
      btn.onclick = async () => {
        const title = (card.querySelector('#cp-title').value || '').trim();
        const content = (card.querySelector('#cp-content').value || '').trim();
        if (title.length < 2) { toast('标题至少 2 个字'); return; }
        if (content.length < 5) { toast('正文至少 5 个字'); return; }
        let voteData = null;
        if (vote && vote.checked) {
          const opts = [0, 1, 2, 3].map((i) => (card.querySelector('#cp-opt-' + i).value || '').trim()).filter(Boolean);
          if (opts.length < 2) { toast('投票至少需要 2 个选项'); return; }
          voteData = { question: title, options: opts.slice(0, 4), tallies: opts.slice(0, 4).map(() => 0) };
        }
        btn.disabled = true; btn.textContent = '发布中…';
        try {
          const row = await Wall.create({
            title,
            content,
            tag: card.querySelector('#cp-tag').value,
            type: voteData ? 'vote' : 'normal',
            anonymous: card.querySelector('#cp-anon').checked,
            vote: voteData
          });
          State.data.myPosts.unshift({ id: (row && row.id) || uid(), title, text: content, ts: Date.now() });
          State.data.myPosts = State.data.myPosts.slice(0, 50);
          const n = earn(5, '发布校园墙', 'post', 3);
          State.save();
          closeModal();
          toast('发布成功' + (n ? ' +' + n + ' 积分' : ''));
          TB.haptic();
          if (row && row.id) Router.go('#/wall/' + row.id);
          else render();
        } catch (e) {
          btn.disabled = false; btn.textContent = '发布';
          toast('发布失败：' + (e.message || '网络错误'));
        }
      };
    }
  });
}
