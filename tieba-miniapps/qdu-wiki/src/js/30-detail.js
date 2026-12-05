/* ============================================================
   30 · 词条详情：正文、点赞、评论、投稿、海报、AI
   ============================================================ */

function relatedPages(page, n) {
  return PAGES.filter((p) => p.c === page.c && p.i !== page.i).slice(0, n || 4);
}

function renderChunks(page, focusChunk) {
  const list = chunksOfPage(page).slice().sort((a, b) => a.i - b.i);
  if (!list.length) return emptyBox('📄', wikiLang() === 'en' ? 'This page has no content yet' : '这个页面还没有内容');
  return list.map((c, idx) => {
    const sameTitle = (c.t || '') === (page.t || '') || idx === 0 && /详情|简介/.test(c.t || '');
    return (
      '<section class="chunk" id="chunk-' + c.i + '" data-chunk="' + c.i + '">' +
        (!sameTitle ? '<h3>' + esc(c.t) + '</h3>' : '') +
        mdBlock(c.s) +
        '<div class="chunk-foot"><button class="chunk-feedback" data-feedback-chunk="' + c.i + '">' + wt('chunkFix') + '</button></div>' +
      '</section>'
    );
  }).join('');
}

Pages.page = function (route) {
  const idx = Number(route.args[0]);
  const page = PAGE_BY_ID.get(idx);
  if (!page) {
    return '<div class="page" style="padding-top:60px">' + emptyBox('📕', wt('notFound')) +
      '<div class="center" style="margin-top:14px"><button class="btn btn-primary" data-nav="#/home">返回首页</button></div></div>';
  }
  const chunks = chunksOfPage(page).slice().sort((a, b) => a.i - b.i);
  const fav = State.isFav(page.i);
  const liked = isLiked('wiki_p' + page.i);
  const note = State.noteOf(page.i);
  const rel = relatedPages(page, 4);
  const catIdx = CATS.findIndex((c) => c.n === page.c);
  const toc = chunks.length > 2 ? (
    '<details class="card card-flat" style="margin:12px 0;padding:12px 14px">' +
      '<summary style="font-size:13px;font-weight:700;cursor:pointer">' + wt('toc') + ' · ' + chunks.length + wt('tocUnit') + '</summary>' +
      '<div style="margin-top:8px;display:flex;flex-direction:column;gap:7px">' +
      chunks.map((c) => '<button style="text-align:left;font-size:12px;color:var(--ink-2)" data-scroll="chunk-' + c.i + '">§ ' + esc(c.t) + '</button>').join('') +
      '</div></details>'
  ) : '';

  return (
    '<div class="detail-top">' +
      '<button class="icon-btn" data-nav="back" aria-label="返回">' + ico('back', 18) + '</button>' +
      '<div class="grow"><div class="detail-top-title">' + esc(page.t) + '</div></div>' +
      '<button class="icon-btn" id="page-fav-top" aria-label="收藏" style="' + (fav ? 'color:var(--accent);border-color:var(--accent)' : '') + '">' +
        ico(fav ? 'star' : 'bookmark', 16) + '</button>' +
      '<button class="icon-btn" id="page-share-top" aria-label="分享">' + ico('share', 16) + '</button>' +
    '</div>' +
    '<article class="article">' +
      '<div class="article-cat">' + esc(catDisplayName({ n: page.c })) + '</div>' +
      '<h1 class="article-title">' + esc(page.t) + '</h1>' +
      '<div class="article-meta">' +
        '<span>' + chunks.length + ' ' + wt('sections') + '</span>' +
        '<span>·</span><span id="page-views">' + wt('views') + '</span>' +
        '<span>·</span><span id="page-likes">' + wt('likes') + '</span>' +
        '<span>·</span><span id="page-revs">' + wt('revs') + '</span>' +
        (note ? '<span class="tag tag-gold">' + wt('hasNote') + '</span>' : '') +
      '</div>' +
      toc +
      '<div class="article-body" id="article-body">' + renderChunks(page, route.query.c) + '</div>' +

      '<div class="article-actions">' +
        '<button class="act ' + (liked ? 'on' : '') + '" id="act-like">' +
          '<span class="a-ico">' + (liked ? '❤️' : '🤍') + '</span><span id="act-like-label">' + wt('like') + '</span></button>' +
        '<button class="act ' + (fav ? 'on' : '') + '" id="act-fav">' +
          '<span class="a-ico">' + (fav ? '⭐' : '☆') + '</span><span>' + wt('fav') + '</span></button>' +
        '<button class="act" id="act-comment">' +
          '<span class="a-ico">💬</span><span>' + wt('comment') + '</span></button>' +
        '<button class="act" id="act-submit">' +
          '<span class="a-ico">✍️</span><span>' + wt('fix') + '</span></button>' +
        '<button class="act" id="act-poster">' +
          '<span class="a-ico">🖼️</span><span>' + wt('poster') + '</span></button>' +
      '</div>' +

      '<div class="row wrap" style="gap:7px;padding:2px 0 10px">' +
        '<button class="chip" id="act-ai">' + wt('askAi') + '</button>' +
        '<button class="chip" id="act-note">' + (note ? wt('noteEdit') : wt('noteWrite')) + '</button>' +
        '<button class="chip" id="act-tieba">' + wt('tieba') + '</button>' +
        '<button class="chip" id="act-copy">' + wt('copyLink') + '</button>' +
      '</div>' +

      (note ? '<div class="card" style="background:var(--gold-soft);border-color:transparent"><div class="tiny" style="color:var(--gold);font-weight:700;letter-spacing:.1em">' + wt('myNote') + '</div>' +
        '<div class="small" style="margin-top:4px;white-space:pre-wrap">' + esc(note) + '</div></div>' : '') +

      '<div class="src-link">' +
        '<span>' + wt('source') + '</span>' +
        '<button class="btn btn-sm btn-ghost" id="act-origin" style="margin-left:auto">' + wt('origin') + '</button>' +
      '</div>' +

      '<div class="rev-box" id="page-revisions"><div class="sk" style="height:52px"></div></div>' +

      '<div class="comments" id="comments">' +
        '<div class="section-head"><div class="section-title" style="font-size:16px">' + wt('discuss') + '</div>' +
          '<span class="section-sub" id="comment-count"></span>' +
          '<button class="section-more" id="comments-refresh">' + wt('refresh') + '</button></div>' +
        '<div id="comment-list"><div class="sk" style="height:56px;margin-bottom:8px"></div><div class="sk" style="height:56px"></div></div>' +
        '<div class="comment-form">' +
          '<textarea class="textarea" id="comment-input" maxlength="1000" placeholder="' + escAttr(wt('commentPh')) + '"></textarea>' +
          '<button class="btn btn-primary" id="comment-send">' + wt('send') + '</button>' +
        '</div>' +
        '<div class="tiny muted center" style="padding:8px 0">' + wt('commentTip') + '</div>' +
      '</div>' +

      (rel.length ? '<div class="section"><div class="section-head"><div class="section-title" style="font-size:16px">' + wt('related') + '</div>' +
        '<button class="section-more" data-nav="#/category/' + (catIdx >= 0 ? catIdx : 0) + '">' + wt('moreCat') + '</button></div>' +
        '<div class="related">' + rel.map((p) => (
          '<button class="related-item" data-nav="#/page/' + p.i + '" style="width:100%;text-align:left">' +
            '<span class="r-ico">' + ico('book', 16) + '</span>' +
            '<span class="r-main"><span class="r-name">' + esc(p.t) + '</span>' +
            '<span class="r-meta">' + esc(catDisplayName({ n: p.c })) + ' · ' + (p.n || 1) + wt('sectionWord') + '</span></span>' +
            ico('chevron', 14) +
          '</button>'
        )).join('') + '</div></div>' : '') +

      '<div class="article-foot center">' +
        '<button class="btn btn-sm" data-nav="#/home">' + ico('home', 14) + wt('backHome') + '</button>' +
      '</div>' +
    '</article>'
  );
};

Pages.page.after = function (route) {
  const idx = Number(route.args[0]);
  const page = PAGE_BY_ID.get(idx);
  if (!page) return;
  markReadPage(page);
  bindPageActions(page);
  loadPageStats(page);
  loadPageRevisions(page);
  loadComments(page);
  if (route.query.c) {
    setTimeout(() => {
      const el = document.getElementById('chunk-' + route.query.c);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
  }
};

function bindPageActions(page) {
  const fav = () => {
    const on = State.isFav(page.i);
    $('#act-fav').classList.toggle('on', on);
    $('#act-fav .a-ico').textContent = on ? '⭐' : '☆';
    const top = $('#page-fav-top');
    if (top) {
      top.style.color = on ? 'var(--accent)' : '';
      top.style.borderColor = on ? 'var(--accent)' : '';
    }
  };
  const likeBtn = $('#act-like');
  if (likeBtn) {
    likeBtn.onclick = async () => {
      const key = 'wiki_p' + page.i;
      const liked = !isLiked(key);
      likeBtn.classList.toggle('on', liked);
      likeBtn.querySelector('.a-ico').textContent = liked ? '❤️' : '🤍';
      const res = await togglePageLike(page);
      const el = $('#page-likes');
      if (el && res) el.textContent = (wikiLang() === 'en' ? 'likes ' : '赞 ') + fmtNum(res.likes);
      if (liked) toast('已点赞');
    };
  }
  const favBtn = $('#act-fav');
  if (favBtn) favBtn.onclick = () => { toggleFavPage(page); fav(); };
  const favTop = $('#page-fav-top');
  if (favTop) favTop.onclick = () => { toggleFavPage(page); fav(); };

  const commentBtn = $('#act-comment');
  if (commentBtn) commentBtn.onclick = () => {
    const box = $('#comment-input');
    if (box) { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => box.focus(), 300); }
  };
  const submitBtn = $('#act-submit');
  if (submitBtn) submitBtn.onclick = () => openSubmitModal(page);
  const posterBtn = $('#act-poster');
  if (posterBtn) posterBtn.onclick = () => openPosterModal(page);
  const aiBtn = $('#act-ai');
  if (aiBtn) aiBtn.onclick = () => Router.go('#/ai?page=' + page.i);
  const noteBtn = $('#act-note');
  if (noteBtn) noteBtn.onclick = async () => {
    const v = await promptBox('我的笔记', '仅自己可见，会随账号同步', State.noteOf(page.i), '记下重点、疑问或自己的经历…', true);
    if (v == null) return;
    State.setNote(page.i, v);
    toast('笔记已保存');
    render();
  };
  const tiebaBtn = $('#act-tieba');
  if (tiebaBtn) tiebaBtn.onclick = () => discussOnTieba(page);
  const copyBtn = $('#act-copy');
  if (copyBtn) copyBtn.onclick = () => {
    copyText((DATA.site || 'https://iceoftea.github.io/QDU-Wiki/') + (page.u || ''));
  };
  const originBtn = $('#act-origin');
  if (originBtn) originBtn.onclick = () => {
    const url = (DATA.site || 'https://iceoftea.github.io/QDU-Wiki/') + (page.u || '');
    openExternal(url);
  };
  const shareTop = $('#page-share-top');
  if (shareTop) shareTop.onclick = () => sharePage(page);
  const refresh = $('#comments-refresh');
  if (refresh) refresh.onclick = () => loadComments(page, true);
  const send = $('#comment-send');
  if (send) send.onclick = () => sendComment(page);
  const input = $('#comment-input');
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sendComment(page); }
    });
  }
  $$('[data-scroll]').forEach((btn) => {
    btn.onclick = () => {
      const el = document.getElementById(btn.getAttribute('data-scroll'));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  });
  $$('[data-feedback-chunk]').forEach((btn) => {
    btn.onclick = () => {
      const id = Number(btn.getAttribute('data-feedback-chunk'));
      const chunk = chunksOfPage(page).find((c) => c.i === id);
      openSubmitModal(page, { chunk, type: 'correct' });
    };
  });
}

async function loadPageStats(page) {
  const key = 'wiki_p' + page.i;
  try {
    const stats = await Counter.hit(key);
    if (!stats) return;
    const views = Counter.countOf(stats, key);
    const viewEl = $('#page-views');
    if (viewEl && views != null) viewEl.textContent = (wikiLang() === 'en' ? 'views ' : '浏览 ') + fmtNum(views);
    const likes = (stats.likes || []).find((x) => x.name === key);
    const likeEl = $('#page-likes');
    if (likeEl) likeEl.textContent = (wikiLang() === 'en' ? 'likes ' : '赞 ') + fmtNum(likes ? likes.v : 0);
  } catch { /* noop */ }
}

/* ---------- 本页修订记录 ---------- */
const REV_TYPE_NAME = { correct: '纠错', add: '补充', new: '新词条', other: '建议' };

async function loadPageRevisions(page) {
  const box = $('#page-revisions');
  if (!box) return;
  try {
    const list = await WikiCloud.pageSubmissions(page.i, 3);
    const cnt = $('#page-revs');
    const en = wikiLang() === 'en';
    if (cnt) cnt.textContent = list.length ? (en ? 'revisions ' : '修订 ') + list.length + (list.length >= 3 ? '+' : '') : (en ? 'none yet' : '待你修订');
    if (!list.length) {
      box.innerHTML = '<div class="rev-empty"><span>' + (en ? 'No revisions yet.' : '这一页还没有修订记录') + '</span>' +
        '<button id="rev-first">' + (en ? 'Found an error? Report it →' : '发现错误？点这里反馈 →') + '</button></div>';
      const first = $('#rev-first');
      if (first) first.onclick = () => openSubmitModal(page);
      return;
    }
    box.innerHTML = '<div class="rev-head"><div class="rev-title">' + (en ? 'Revisions · ' + list.length : '本页修订 · ' + list.length + ' 条') + '</div>' +
      '<div class="tiny muted">' + (en ? 'Editors review these suggestions.' : '编辑会参考这些建议') + '</div></div>' +
      list.map((r) => {
        const res = r.resource || {};
        const type = REV_TYPE_NAME[res.type] || '建议';
        const chunk = res.chunkTitle ? '「' + res.chunkTitle + '」' : '';
        return '<div class="rev-item">' +
          '<div class="rev-top"><span class="tag tag-accent">' + esc(type) + '</span>' +
          (chunk ? '<span class="rev-chunk">' + esc(chunk) + '</span>' : '') +
          '<span class="rev-time">' + timeAgo(r.created_at) + '</span></div>' +
          '<div class="rev-text">' + esc(plainText(r.content).slice(0, 120)) + '</div>' +
          '<div class="rev-foot"><span>' + esc(r.anonymous ? '匿名同学' : (r.author || '同学')) + '</span>' +
          '<button class="rev-like" data-rev-like="' + r.id + '" data-rev-likes="' + (r.likes || 0) + '">👍 有用 ' + (r.likes || 0) + '</button></div>' +
        '</div>';
      }).join('');
    bindRevisionLikes(box);
  } catch {
    box.innerHTML = '';
    const cnt = $('#page-revs');
    if (cnt) cnt.textContent = '';
  }
}

function bindRevisionLikes(root) {
  $$('[data-rev-like]', root).forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.getAttribute('data-rev-like');
      const key = 'qdu_wiki_rev_like_' + id;
      if (Store.str(key, '')) { toast('已经标记过这条建议'); return; }
      Store.setStr(key, '1');
      const cur = Number(btn.getAttribute('data-rev-likes') || 0);
      btn.textContent = '👍 有用 ' + (cur + 1);
      btn.classList.add('on');
      try { await WikiCloud.likeSubmission(id, cur); } catch { /* 本地已生效 */ }
      toast('已标记为有用，感谢反馈');
    };
  });
}

async function loadComments(page, force) {
  const listEl = $('#comment-list');
  const countEl = $('#comment-count');
  if (!listEl) return;
  if (force) listEl.innerHTML = '<div class="sk" style="height:56px"></div>';
  try {
    const thread = await WikiCloud.threadFor(page, false);
    const en = wikiLang() === 'en';
    const emptyTip = en ? 'No comments yet. Be the first to share.' : '还没有讨论，来写第一条吧';
    if (!thread) {
      listEl.innerHTML = '<div class="card card-flat" style="text-align:center;padding:18px"><div class="small muted">' + emptyTip + '</div></div>';
      if (countEl) countEl.textContent = '';
      return;
    }
    WikiCloud.bumpView(thread);
    const comments = await WikiCloud.comments(thread.id);
    if (!Array.isArray(comments)) throw new Error('bad data');
    if (countEl) countEl.textContent = comments.length ? comments.length + (en ? ' comments' : ' 条') : '';
    if (!comments.length) {
      listEl.innerHTML = '<div class="card card-flat" style="text-align:center;padding:18px"><div class="small muted">' + emptyTip + '</div></div>';
      return;
    }
    listEl.innerHTML = comments.map((c) => commentHtml(c)).join('');
    $$('[data-like-comment]', listEl).forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-like-comment');
        const key = 'wiki_c_like_' + id;
        if (Store.str(key, '')) { toast('已经赞过这条评论'); return; }
        Store.setStr(key, '1');
        const cur = Number(btn.getAttribute('data-likes') || 0);
        btn.textContent = '👍 ' + (cur + 1);
        btn.style.color = 'var(--accent)';
        try { await WikiCloud.likeComment(id, cur); } catch { /* noop */ }
      };
    });
    $$('[data-reply-comment]', listEl).forEach((btn) => {
      btn.onclick = () => {
        const name = btn.getAttribute('data-reply-comment');
        const input = $('#comment-input');
        if (!input) return;
        input.value = '@' + name + ' ' + input.value.replace(/^@\S+\s*/, '');
        input.focus();
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
    });
  } catch (e) {
    listEl.innerHTML = '<div class="card card-flat" style="text-align:center;padding:18px">' +
      '<div class="small muted">' + (wikiLang() === 'en' ? 'Community is unavailable right now. Refresh later or discuss on Tieba.' : '社区暂时连不上，可以稍后刷新，或去贴吧发帖讨论') + '</div>' +
      '<button class="btn btn-sm btn-soft" style="margin-top:8px" id="comments-tieba">' + (wikiLang() === 'en' ? 'Discuss on Tieba' : '去贴吧讨论') + '</button></div>';
    const btn = $('#comments-tieba');
    if (btn) btn.onclick = () => discussOnTieba(page);
  }
}

function commentHtml(c) {
  const name = c.author || '匿名同学';
  const initial = (name || '同').slice(0, 1).toUpperCase();
  return (
    '<div class="comment">' +
      '<div class="c-avatar">' + esc(initial) + '</div>' +
      '<div class="c-body">' +
        '<div class="c-head"><span class="c-name">' + esc(name) + '</span>' +
          '<span class="c-time">' + timeAgo(c.created_at) + '</span></div>' +
        '<div class="c-text">' + esc(plainText(c.content)) + '</div>' +
        '<div class="c-foot">' +
          '<button data-like-comment="' + c.id + '" data-likes="' + (c.likes || 0) + '">👍 ' + (c.likes || 0) + '</button>' +
          '<button data-reply-comment="' + escAttr(name) + '">回复</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}

async function sendComment(page) {
  const input = $('#comment-input');
  const btn = $('#comment-send');
  if (!input || !btn) return;
  const text = input.value.trim();
  if (text.length < 2) { toast('再多写一点吧'); input.focus(); return; }
  if (text.length > 1000) { toast('评论最多 1000 字'); return; }
  btn.disabled = true; btn.textContent = '发送中';
  try {
    const thread = await WikiCloud.threadFor(page, true);
    if (!thread) throw new Error('无法创建讨论帖');
    const row = await WikiCloud.addComment(thread.id, text);
    input.value = '';
    State.data.commentCount = (State.data.commentCount || 0) + 1;
    State.data.myComments.unshift({
      id: (row && row.id) || uid(),
      page: page.i,
      text,
      ts: Date.now()
    });
    State.data.myComments = State.data.myComments.slice(0, 100);
    const n = earn(3, '参与讨论', 'comment', 5);
    State.save();
    if (n) addPointsToast(n, '参与讨论');
    toast('评论已发布');
    await loadComments(page, true);
  } catch (e) {
    toast('发送失败：' + (e.message || '网络错误'));
    const t = await confirmBox('社区连接失败', '可以改为去贴吧发帖讨论，是否现在去？', '去贴吧');
    if (t) discussOnTieba(page);
  } finally {
    btn.disabled = false; btn.textContent = '发送';
  }
}

/* ---------- 投稿 ---------- */
const SUB_DRAFT_KEY = 'qdu_wiki_sub_draft_v1';
const SUB_TYPE_OPTIONS = [
  { v: 'correct', t: '内容有误 / 需要更正' },
  { v: 'add', t: '补充信息 / 新增内容' },
  { v: 'new', t: '建议新增词条' },
  { v: 'other', t: '其他建议' }
];

function submitTypeHint(type) {
  return ({
    correct: '请写清：原文哪里不对、正确内容是什么；最好附上来源。',
    add: '请写清：补充什么信息、适合放在哪一节；有来源更好。',
    new: '请写清：想新增什么词条、为什么值得收录、你了解到的信息。',
    other: '请写清你的建议，越具体越容易被采纳。'
  })[type] || '';
}

function readSubmitDraft(pageId) {
  try {
    const d = Store.get(SUB_DRAFT_KEY, null);
    if (!d || String(d.page) !== String(pageId)) return null;
    return d;
  } catch { return null; }
}

function openSubmitModal(page, opts) {
  opts = opts || {};
  const chunk = opts.chunk || null;
  const pageId = page.i == null ? '' : page.i;
  const draft = readSubmitDraft(pageId);
  const initialType = (draft && draft.type) || opts.type || 'correct';
  const initialContent = (draft && draft.content) || opts.prefill ||
    (chunk ? '【针对小节：' + chunk.t + '】\n我的补充 / 更正：' : '');
  const initialSource = (draft && draft.source) || '';
  const initialContact = (draft && draft.contact) || '';
  const body =
    '<div class="field"><label class="field-label">投稿类型</label>' +
      '<select class="select" id="sub-type">' + SUB_TYPE_OPTIONS.map((o) =>
        '<option value="' + o.v + '"' + (o.v === initialType ? ' selected' : '') + '>' + o.t + '</option>').join('') + '</select>' +
      '<div class="tiny muted" id="sub-hint" style="margin-top:5px">' + esc(submitTypeHint(initialType)) + '</div></div>' +
    '<div class="field"><label class="field-label">相关页面</label>' +
      '<input class="input" id="sub-page" value="' + escAttr(page.t || '未指定页面') + '" readonly></div>' +
    (chunk ? '<div class="field"><label class="field-label">针对小节</label>' +
      '<input class="input" value="' + escAttr(chunk.t || '') + '" readonly></div>' : '') +
    '<div class="field"><label class="field-label">具体内容（至少 10 字）</label>' +
      '<textarea class="textarea" id="sub-content" maxlength="2000" placeholder="请说明哪里不对、应该是什么，或补充什么信息；最好附上来源…">' +
        esc(initialContent) + '</textarea>' +
      '<div class="tiny muted" style="text-align:right;margin-top:3px"><span id="sub-count">' +
        initialContent.length + '</span>/2000</div></div>' +
    '<div class="field"><label class="field-label">来源链接 / 出处（选填）</label>' +
      '<input class="input" id="sub-source" maxlength="300" placeholder="学校官网、通知链接、文件名称…" value="' +
        escAttr(initialSource) + '"></div>' +
    '<div class="field"><label class="field-label">联系方式（选填，便于核实）</label>' +
      '<input class="input" id="sub-contact" maxlength="60" placeholder="QQ / 微信 / 贴吧 ID" value="' +
        escAttr(initialContact) + '"></div>' +
    '<label class="row" style="gap:8px;font-size:12px;color:var(--ink-2)"><input type="checkbox" id="sub-anon"> 匿名提交</label>' +
    '<div class="tiny muted" style="margin-top:10px">投稿会进入公共社区待整理区，管理员核实后更新百科。优质投稿 +20 积分。' +
      (draft ? '<br><b style="color:var(--brand)">已恢复上次未提交的草稿</b>' : '') + '</div>';
  openModal(modalShell(chunk ? '反馈这一节' : '纠错 / 投稿', body,
    '<button class="btn" onclick="closeModal()">取消</button>' +
    '<button class="btn btn-primary" id="sub-send">提交投稿</button>'
  ), {
    onMount(card) {
      const typeEl = card.querySelector('#sub-type');
      const contentEl = card.querySelector('#sub-content');
      const sourceEl = card.querySelector('#sub-source');
      const contactEl = card.querySelector('#sub-contact');
      const hint = card.querySelector('#sub-hint');
      const count = card.querySelector('#sub-count');
      const btn = card.querySelector('#sub-send');
      const syncCount = () => { if (count && contentEl) count.textContent = contentEl.value.length; };
      const saveDraft = () => {
        if (!contentEl) return;
        try {
          Store.set(SUB_DRAFT_KEY, {
            page: String(pageId),
            type: typeEl ? typeEl.value : initialType,
            content: contentEl.value,
            source: sourceEl ? sourceEl.value : '',
            contact: contactEl ? contactEl.value : '',
            ts: Date.now()
          });
        } catch { /* noop */ }
      };
      syncCount();
      if (typeEl) typeEl.onchange = () => {
        if (hint) hint.textContent = submitTypeHint(typeEl.value);
        saveDraft();
      };
      [contentEl, sourceEl, contactEl].forEach((el) => {
        if (el) el.addEventListener('input', debounce(saveDraft, 500));
      });
      if (contentEl) contentEl.addEventListener('input', syncCount);
      if (!btn) return;
      btn.onclick = async () => {
        const content = (contentEl.value || '').trim();
        if (content.length < 10) { toast('请至少写 10 个字'); contentEl.focus(); return; }
        const type = typeEl.value;
        const chunkTitle = chunk ? (chunk.t || '') : '';
        const full = chunkTitle && content.indexOf('【针对小节') < 0
          ? '【小节：' + chunkTitle + '】\n' + content
          : content;
        btn.disabled = true; btn.textContent = '提交中…';
        try {
          const row = await WikiCloud.submit({
            type,
            page: String(pageId),
            pageTitle: page.t || '',
            chunkId: chunk ? chunk.i : '',
            chunkTitle,
            content: full,
            ref: (sourceEl.value || '').trim(),
            contact: (contactEl.value || '').trim(),
            anonymous: card.querySelector('#sub-anon').checked
          });
          try { Store.del(SUB_DRAFT_KEY); } catch { /* noop */ }
          State.data.submitCount = (State.data.submitCount || 0) + 1;
          State.data.mySubmissions.unshift({
            id: (row && row.id) || uid(),
            page: pageId,
            pageTitle: page.t || '',
            type,
            text: full,
            chunkTitle,
            status: 'pending',
            ts: Date.now()
          });
          State.data.mySubmissions = State.data.mySubmissions.slice(0, 100);
          const n = earn(20, '百科投稿', 'submit', 3);
          State.save();
          closeModal();
          toast('投稿已提交' + (n ? ' +' + n + ' 积分' : '') + '，感谢你让百科更准确');
          TB.haptic();
          if (Router.parse().name === 'page' && String(Router.parse().args[0]) === String(pageId)) {
            loadPageRevisions(page);
          }
        } catch (e) {
          btn.disabled = false; btn.textContent = '提交投稿';
          toast('提交失败：' + (e.message || '网络错误'));
          const go = await confirmBox('提交失败', '可以改为去贴吧发帖，是否现在去？', '去贴吧');
          if (go) { closeModal(); discussOnTieba(page); }
        }
      };
    }
  });
}

function openNewTopicSubmit(keyword) {
  const q = String(keyword || '').trim();
  if (!q) return;
  openSubmitModal({ i: '', t: '「' + q + '」相关词条' }, {
    type: 'new',
    prefill: '我想了解「' + q + '」：\n'
  });
}

function discussOnTieba(page) {
  const first = (chunksOfPage(page)[0] || {});
  const content = '我在青大百科看到《' + page.t + '》，想补充/讨论：\n\n' +
    excerpt(first.s, 90) + '\n\n——来自「青大百科」贴吧小应用';
  if (TB.has('publishPost')) {
    TB.call('publishPost', {
      title: '【青大百科讨论】' + page.t,
      content,
      url_query: { target_page: 'wiki', page: page.i }
    });
    toast('已打开贴吧发帖页');
  } else {
    copyText('【青大百科讨论】' + page.t + '\n\n' + content);
  }
}

/* ---------- 海报 ---------- */
function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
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
      if (maxLines && lines >= maxLines) return y;
    } else {
      line = test;
    }
  }
  if (line) { ctx.fillText(line, x, y); y += lineHeight; }
  return y;
}

function drawWikiPoster(canvas, page) {
  const W = 1080, H = 1440;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#241d52'); g.addColorStop(.55, '#3f337b'); g.addColorStop(1, '#4a3f8f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // 纹理
  ctx.globalAlpha = .12;
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(Math.random() * W, Math.random() * H, Math.random() * 2 + .5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 装饰大字
  ctx.save();
  ctx.globalAlpha = .06;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 520px "Songti SC", "SimSun", serif';
  ctx.fillText('百', 620, 760);
  ctx.restore();

  // 顶部
  ctx.fillStyle = 'rgba(255,255,255,.62)';
  ctx.font = '24px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('QINGDAO UNIVERSITY · QDU WIKI', 70, 100);

  ctx.fillStyle = '#f8f4e9';
  ctx.font = 'bold 44px "Songti SC", "SimSun", serif';
  ctx.fillText('青大百科', 70, 168);

  // 分类
  ctx.fillStyle = '#e7b28d';
  ctx.font = '26px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(page.c || '校园百科', 70, 300);

  // 标题
  ctx.fillStyle = '#fffdf6';
  ctx.font = 'bold 72px "Songti SC", "SimSun", serif';
  let y = wrapCanvasText(ctx, page.t, 70, 392, W - 140, 96, 3);

  // 分隔线
  y += 24;
  ctx.strokeStyle = 'rgba(255,255,255,.28)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(70, y); ctx.lineTo(W - 70, y); ctx.stroke();

  // 摘要
  y += 58;
  ctx.fillStyle = 'rgba(248,244,233,.86)';
  ctx.font = '34px "PingFang SC", "Microsoft YaHei", sans-serif';
  y = wrapCanvasText(ctx, pageSummary(page), 70, y, W - 140, 58, 7);

  // 标签
  y += 24;
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  const tagW = 250;
  roundRect(ctx, 70, y, tagW, 52, 26); ctx.fill();
  ctx.fillStyle = '#f3e7cf';
  ctx.font = '24px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText((page.n || 1) + ' 个知识小节', 96, y + 34);

  // 底部
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  ctx.fillRect(0, H - 180, W, 1);
  ctx.fillStyle = 'rgba(248,244,233,.9)';
  ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('在百度贴吧搜索「青大百科」', 70, H - 110);
  ctx.fillStyle = 'rgba(248,244,233,.55)';
  ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('青岛大学校园生活百科全书 · 开源共建', 70, H - 66);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(248,244,233,.45)';
  ctx.font = '20px "PingFang SC", sans-serif';
  ctx.fillText('QDU-WIKI · 2026', W - 70, H - 66);
  ctx.textAlign = 'left';
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function openPosterModal(page) {
  openModal(modalShell('生成词条海报',
    '<canvas id="poster-canvas" style="width:100%;border-radius:16px;display:block;background:#241d52"></canvas>' +
    '<div class="tiny muted center" style="margin-top:8px">3:4 竖版海报 · 1080×1440</div>',
    '<button class="btn" id="poster-save">保存图片</button>' +
    '<button class="btn btn-primary" id="poster-publish">分享到贴吧</button>'
  ), {
    onMount(card) {
      const canvas = card.querySelector('#poster-canvas');
      if (!canvas) return;
      drawWikiPoster(canvas, page);
      const save = card.querySelector('#poster-save');
      if (save) save.onclick = async () => {
        const url = canvas.toDataURL('image/jpeg', 0.9);
        await TB.saveImage(url);
      };
      const pub = card.querySelector('#poster-publish');
      if (pub) pub.onclick = async () => {
        if (TB.has('publishCanvasPost')) {
          try {
            await TB.callAsync('publishCanvasPost', {
              canvas,
              title: '【青大百科】' + page.t,
              content: '在青大百科读到《' + page.t + '》，分享给你：\n' + pageSummary(page) +
                '\n\n——来自「青大百科」贴吧小应用',
              url_query: { target_page: 'wiki', page: page.i }
            });
            toast('已打开贴吧发帖页');
            closeModal();
          } catch (e) { toast('分享失败：' + (e.message || '请重试')); }
        } else {
          await TB.saveImage(canvas.toDataURL('image/jpeg', 0.9));
          toast('已保存海报，可在贴吧发帖时选用');
        }
      };
    }
  });
}
