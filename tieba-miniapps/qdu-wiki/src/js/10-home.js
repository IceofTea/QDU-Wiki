/* ============================================================
   10 · 首页 / 分类 / 搜索
   ============================================================ */

/* ---------- 界面文案（中 / EN） ---------- */
const WIKI_UI = {
  zh: {
    brand: '青大百科', brandSub: 'QDU WIKI · 贴吧小应用',
    catTitle: '分类浏览', catSub: '像翻书一样逛校园',
    pages: '个页面', sections: '个小节',
    quick: '从哪里开始', quickSub: '按主题逛百科', allCats: '全部分类 →',
    daily: '每日一词', dailySub: '每天认识一点青大', todayPick: '今日推荐', readMore: '阅读全文 →',
    hot: '热门条目', hotSub: '新生最常翻的几页',
    updates: '最近更新', updatesAll: '全部投稿 →',
    feed: '社区新鲜事', feedAll: '去社区 →',
    signTitle: '每日签到，攒百科积分', signedTitle: '今日已签到 · 连续 ', days: ' 天',
    readToday: '今日已读 ', readToday2: ' 篇 · 积分 ', sign: '签到 +2', signed: '已签',
    askTitle: '问一问青大百科', askSub: '不知道从哪查？用一句话问 AI', askGo: '去提问',
    foot: '数据来自 QDU-Wiki 开源百科 · 内容仅供学习参考', foot2: '非官方校园指南 · 与青岛大学官方无关',
    searchPh: '搜宿舍、食堂、选课、医保…', shake: '🎲 摇一摇，随机翻一页', cont: '📖 继续读',
    note: '本页人数、专业数、排名等为公开信息整理，统计时间以文中标注为准；如与学校最新公布不一致，以官方为准。',
    lang: 'EN', langAria: 'Switch to English',
    heroTitle: '青岛大学指南', heroSub: '明德 · 博学 · 守正 · 出奇',
    heroStat1: 'ESI 全球前 1‰ 学科', heroStat2: 'ESI 全球前 1% 学科', heroStat3: '国家一流专业建设点',
    heroCta: '开始探索 →', heroSections: '知识小节', heroPages: '百科页面',
    heroQuickTitle: '快速入口', heroFunTitle: '青大冷知识', heroNavTitle: '一站式导航站',
    heroNavDesc: '新生办事入口、常用网站、学习平台……全部收进一个页面，点一下直达，省去到处找的麻烦。',
    heroNavGo: '前往 QDU-Nav', heroNavGoSub: '校园导航站 · 一键直达',
    catEyebrow: '分类', catCountUnit: ' 个小节',
    searchTitle: '搜索', searchPh2: '搜词条、页面、分类…', hotWords: '大家都在搜',
    history: '搜索历史', clear: '清空', searchHint: '输入关键词，一次搜遍 ', searchHint2: ' 个知识小节',
    searchHint3: '支持多个关键词，用空格分隔', found: '找到 ', found2: ' 条相关内容', found3: '（仅显示前 60 条）',
    noResult: '没有找到相关内容，换个词试试', request: '求补充「',
    pageWord: ' 个页面，共 ', pageWord2: ' 个知识小节', sectionWord: ' 节',
    toc: '本页目录', tocUnit: ' 节', views: '浏览 —', likes: '赞 —', revs: '修订 —', hasNote: '有笔记',
    like: '点赞', fav: '收藏', comment: '评论', fix: '纠错', poster: '海报',
    askAi: '🤖 问 AI 这一页', noteEdit: '📝 编辑笔记', noteWrite: '📝 写笔记', tieba: '💬 去贴吧讨论', copyLink: '🔗 复制链接',
    myNote: '我的笔记', source: '内容来自 QDU-Wiki 开源百科', origin: '查看原网页 →',
    discuss: '讨论区', refresh: '刷新', commentPh: '说说你的经验，或指出这页的错误…', send: '发送',
    commentTip: '评论发布到 QDU 公共社区，请文明发言', related: '相关页面', moreCat: '同类更多 →',
    backHome: ' 回到首页', chunkFix: '✍️ 这一节有误或想补充', notFound: '词条不存在或已迁移'
  },
  en: {
    brand: 'QDU Wiki', brandSub: 'QINGDAO UNIVERSITY · TIEBA MINI APP',
    catTitle: 'Browse by category', catSub: 'Explore campus like a book',
    pages: 'pages', sections: 'sections',
    quick: 'Where to start', quickSub: 'Browse by topic', allCats: 'All categories →',
    daily: 'Word of the day', dailySub: 'A little QDU every day', todayPick: 'Today’s pick', readMore: 'Read more →',
    hot: 'Popular pages', hotSub: 'Most-read pages for newcomers',
    updates: 'Recent updates', updatesAll: 'All submissions →',
    feed: 'Campus community', feedAll: 'Open community →',
    signTitle: 'Daily check-in, earn points', signedTitle: 'Checked in · streak ', days: ' days',
    readToday: 'Read today ', readToday2: ' · points ', sign: 'Check in +2', signed: 'Done',
    askTitle: 'Ask QDU Wiki', askSub: 'Not sure where to look? Ask AI', askGo: 'Ask',
    foot: 'Data from the open-source QDU-Wiki · for reference only', foot2: 'Unofficial campus guide · not affiliated with QDU',
    searchPh: 'Search dorms, dining, courses…', shake: '🎲 Shake for a random page', cont: '📖 Continue reading',
    note: 'Numbers and rankings are compiled from public information and may change; refer to official QDU sources.',
    lang: '中', langAria: '切换到中文',
    heroTitle: 'A Guide to Qingdao University', heroSub: 'Virtue · Learning · Integrity · Innovation',
    heroStat1: 'ESI Top 1‰ subjects', heroStat2: 'ESI Top 1% subjects', heroStat3: 'National first-class majors',
    heroCta: 'Start exploring →', heroSections: 'knowledge sections', heroPages: 'wiki pages',
    heroQuickTitle: 'Quick access', heroFunTitle: 'QDU trivia', heroNavTitle: 'All-in-one campus hub',
    heroNavDesc: 'Newcomer services, useful websites and study platforms — one page, one tap away.',
    heroNavGo: 'Visit QDU-Nav', heroNavGoSub: 'Campus navigation · one tap away',
    catEyebrow: 'CATEGORY', catCountUnit: ' sections',
    searchTitle: 'Search', searchPh2: 'Search pages, categories…', hotWords: 'Popular searches',
    history: 'Search history', clear: 'Clear', searchHint: 'Search across ', searchHint2: ' knowledge sections',
    searchHint3: 'Separate multiple keywords with spaces', found: 'Found ', found2: ' related items', found3: ' (first 60 shown)',
    noResult: 'No results. Try another keyword.', request: 'Request “',
    pageWord: ' pages · ', pageWord2: ' knowledge sections', sectionWord: ' sections',
    toc: 'On this page', tocUnit: ' sections', views: 'views —', likes: 'likes —', revs: 'revisions —', hasNote: 'Note',
    like: 'Like', fav: 'Save', comment: 'Comment', fix: 'Fix', poster: 'Poster',
    askAi: '🤖 Ask AI about this page', noteEdit: '📝 Edit note', noteWrite: '📝 Add note', tieba: '💬 Discuss on Tieba', copyLink: '🔗 Copy link',
    myNote: 'My note', source: 'Content from the open-source QDU-Wiki', origin: 'View original →',
    discuss: 'Discussion', refresh: 'Refresh', commentPh: 'Share your experience or point out an error…', send: 'Send',
    commentTip: 'Comments are public; please be civil.', related: 'Related pages', moreCat: 'More in this category →',
    backHome: ' Back home', chunkFix: '✍️ Report or improve this section', notFound: 'Page not found or moved'
  }
};
function wt(key) {
  const dict = WIKI_UI[wikiLang()] || WIKI_UI.zh;
  return dict[key] != null ? dict[key] : (WIKI_UI.zh[key] != null ? WIKI_UI.zh[key] : key);
}
const WIKI_CAT_ICONS = {
  '生活指南': '🍜', 'Campus Life': '🌿',
  '学习学业': '📚', 'Academics': '🎓',
  '新生手册': '🎒', 'New Student Guide': '🧳',
  '学院详情': '🏫', 'Colleges': '🏛️',
  '校园服务': '🛠️', 'Campus Services': '🛎️',
  '学生组织': '🎉', 'Student Orgs': '👥',
  '主页': '🏠', 'English': '🏠',
  '友情链接': '🔗', 'Links': '🔗',
  '关于Wiki': 'ℹ️', 'About Wiki': 'ℹ️',
  '消息': '💬', 'Messages': '💬',
  '文件共享': '📁', 'File Sharing': '📁'
};
const WIKI_HERO_QUICK_EN = [
  { icon: '🎒', label: 'New Student Guide', cat: 'English › New Student Guide', desc: 'Preparation, documents, anti-fraud, military training and contacts for your first weeks.' },
  { icon: '🌿', label: 'Campus Life', cat: 'English › Campus Life', desc: 'Dining, housing, transport, healthcare, facilities and shopping around campus.' },
  { icon: '🎓', label: 'Academics', cat: 'English › Academics', desc: 'Academic system, course selection, exams, scholarships and major transfer.' },
  { icon: '🛎️', label: 'Campus Services', cat: 'English › Campus Services', desc: 'Network, campus card, student ID, banks and useful contacts.' },
  { icon: '🏛️', label: 'Colleges', cat: 'English › Colleges', desc: 'Colleges, strengths and campus locations to help you choose a major.' },
  { icon: '👥', label: 'Student Orgs', cat: 'English › Student Orgs', desc: 'Clubs and student organizations — find your people.' }
];
const WIKI_HERO_FUN_EN = [
  '🏛️ History dates back to <strong>1909</strong>; a key provincial university',
  '🔬 <strong>4</strong> ESI Top 1‰ subjects: Chemistry, Engineering, Materials, Pharmacology & Toxicology',
  '🌆 Three campuses: <strong>Fushan</strong> (main), <strong>Jinjialing</strong> (freshmen), <strong>Songshan</strong> (medical)',
  '🎓 <strong>11</strong> disciplines, <strong>90</strong> undergraduate majors, <strong>41,000+</strong> students',
  '🏫 <strong>28</strong> colleges and schools across the university',
  '🎭 <strong>156</strong> registered student clubs'
];
const WIKI_HERO_PHRASES_EN = [
  'Understand campus life, one page at a time',
  'From newcomer to QDU insider',
  'Fushan · Jinjialing · Songshan — all three campuses',
  'A guide written by students, for students',
  'Find your way around QDU',
  'Start exploring →'
];

function topbarHtml(opts) {
  opts = opts || {};
  const avatar = TB.avatar();
  const lang = wikiLang();
  return (
    '<header class="topbar">' +
      '<div class="brand">' +
        '<div class="brand-mark">' + (lang === 'en' ? 'Q' : '百') + '</div>' +
        '<div class="brand-text"><div class="brand-name">' + esc(wt('brand')) +
          '<button class="lang-chip" data-lang-toggle="' + (lang === 'zh' ? 'en' : 'zh') + '" aria-label="' + escAttr(wt('langAria')) + '">' + wt('lang') + '</button>' +
        '</div>' +
        '<div class="brand-sub">' + esc(wt('brandSub')) + '</div></div>' +
      '</div>' +
      '<div class="spacer"></div>' +
      (opts.right || (
        '<button class="avatar" data-nav="#/me" aria-label="我的">' +
        (avatar ? '<img src="' + escAttr(avatar) + '" alt="">' : '我') +
        '</button>'
      )) +
    '</header>'
  );
}

function pageSummary(page) {
  const list = chunksOfPage(page);
  if (!list.length) return '';
  const first = list.find((c) => c.s && c.s.length > 30) || list[0];
  return excerpt(first.s, 88);
}

function dailyPage() {
  const lang = wikiLang();
  const pool = PAGES.filter((p) => isEnPage(p) === (lang === 'en'));
  if (!pool.length) return null;
  const d = new Date();
  const seed = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate();
  return pool[seed % pool.length];
}

function hotPages(n) {
  const lang = wikiLang();
  const list = PAGES.filter((p) => isEnPage(p) === (lang === 'en'));
  return list.slice().sort((a, b) => (b.n || 0) - (a.n || 0) || a.t.localeCompare(b.t, lang === 'en' ? 'en' : 'zh')).slice(0, n || 6);
}

/* ---------- 首页 · 主站对齐数据 ---------- */
const WIKI_HERO_STATS = {
  permille: {
    icon: '🔬',
    title: 'ESI 全球前 1‰ 学科',
    sub: '截至 2026-05，全球前 1‰（千分之一）学科',
    note: 'ESI（Essential Science Indicators，基本科学指标数据库）按近 11 年被引论文数据对全球科研机构分学科排序。进入前 1‰ 代表该学科已达到国际顶尖水平。',
    items: ['化学', '工程学', '材料科学', '药理学与毒理学']
  },
  percent: {
    icon: '🏛️',
    title: 'ESI 全球前 1% 学科',
    sub: '截至 2025-11，共 17 个学科进入全球前 1%',
    note: '进入 ESI 全球前 1% 代表该学科已具备较强国际竞争力。其中化学、工程学、材料科学、药理学与毒理学 4 个学科更进入前 1‰。',
    items: [
      '化学', '工程学', '材料科学', '药理学与毒理学',
      '神经科学与行为学', '临床医学', '分子生物学与遗传学', '生物与生化',
      '计算机科学', '一般社会科学', '环境与生态学', '农业科学',
      '免疫学', '精神病学与心理学', '物理学', '经济与商学', '数学'
    ]
  },
  majors: {
    icon: '🎓',
    title: '国家一流专业建设点',
    sub: '2019-2021 年度，共 39 个专业入选',
    note: '教育部自 2019 年起实施「双万计划」，分年度遴选国家级一流本科专业建设点。青岛大学 2019 年度 18 个、2020 年度 14 个、2021 年度 7 个，累计 39 个。',
    items: [
      '经济学', '金融学', '法学', '小学教育', '汉语言文学', '英语', '德语', '日语',
      '新闻学', '历史学', '数学与应用数学', '应用物理学', '应用化学', '生物技术',
      '应用心理学', '机械工程', '高分子材料与工程', '复合材料与工程',
      '电气工程及其自动化', '电子信息工程', '微电子科学与工程', '自动化',
      '计算机科学与技术', '软件工程', '纺织工程', '临床医学', '医学影像学',
      '口腔医学', '预防医学', '药学', '医学检验技术', '护理学',
      '信息管理与信息系统', '工商管理', '会计学', '旅游管理',
      '音乐表演', '音乐学', '绘画'
    ]
  }
};

const WIKI_HERO_QUICK = [
  { icon: '🎒', label: '新生手册', cat: '新生手册', desc: '入学准备、证件资料、防诈骗、军训指南、联系方式，从入学报到到校园生活一网打尽。' },
  { icon: '🍜', label: '生活指南', cat: '生活指南', desc: '餐饮美食、宿舍详解、交通出行、医疗健康、校园设施、购物商店，吃住行玩全攻略。' },
  { icon: '📚', label: '学习学业', cat: '学习学业', desc: '学习制度、选课指南、考试与成绩、奖学金、保研、转专业、辅修，大学学业规划站。' },
  { icon: '🛠️', label: '校园服务', cat: '校园服务', desc: '网络办理、校园一卡通、学生证、银行卡、常用地点、常用电话，办事不求人。' },
  { icon: '🏫', label: '学院详情', cat: '学院详情', desc: '各学院（学部）介绍、学科实力、校区分布，选专业前先来摸摸底。' },
  { icon: '🎉', label: '学生组织', cat: '学生组织', desc: '社团介绍、校级学生组织、百团大绽、社团分类，找到你的同好圈子。' },
  { icon: '📁', label: '文件共享', href: 'https://iceoftea.github.io/QDU-Wiki/share/', desc: '新生指南、学习资料、官方表格、竞赛通知等文件下载，资源一箩筐。' },
  { icon: '💌', label: '有话送你', href: 'https://iceoftea.github.io/QDU-Wiki/words/', desc: '学长学姐留给学弟学妹们的话，一些踩过的坑和一些温暖的提醒。' }
];

const WIKI_HERO_FUN = [
  '🏛️ 办学历史可追溯至 <strong>1909 年</strong>，是山东省属重点综合大学',
  '🔬 ESI 全球前 1‰ 学科 <strong>4 个</strong>：化学、工程学、材料科学、药理学和毒理学',
  '🌆 三个校区各有分工：<strong>浮山</strong>主校区、<strong>金家岭</strong>大一新生、<strong>松山</strong>医学部',
  '🎓 涵盖 <strong>11 个学科门类</strong>，本科专业 <strong>90 个</strong>，在校生 <strong>41000 余人</strong>',
  '🏫 全校 <strong>28 个学院</strong>，其中 20 余个学院设有博士点或硕士点',
  '🎭 注册学生社团 <strong>156 个</strong>，每年金秋的「百团大绽」热闹非凡'
];

const WIKI_HERO_PHRASES = [
  '在这里，读懂你的校园生活',
  '从新生小白到青大通，只差这一步',
  '浮山 · 金家岭 · 松山，三校区全攻略',
  '为青大之崛起而读书',
  '去西伯利亚挖教务服务器',
  '骑上我心爱的校易行',
  '闪击青科食堂',
  '距早八还剩一小时：9 点了',
  '青大不仅有浮山行，还有寂静岭',
  '开始推销校园卡',
  '在双山楼连上客机 Wi-Fi',
  '偷偷你的外卖'
];

function wikiHeroStat(key, num, label) {
  return '<button type="button" class="stat" data-stat="' + key + '">' +
    '<span class="stat-num">' + num + '</span>' +
    '<span class="stat-label">' + label + '</span></button>';
}

function wikiQuickItem(item) {
  const idx = item.cat ? CATS.findIndex((c) => c.n === item.cat) : -1;
  const target = item.href
    ? ' data-href="' + escAttr(item.href) + '"'
    : ' data-cat="' + idx + '"';
  return '<button type="button" class="hero-quick__item" data-icon="' + escAttr(item.icon) + '" ' +
    'data-title="' + escAttr(item.label) + '" data-desc="' + escAttr(item.desc) + '"' + target + '>' +
    '<span class="hero-quick__icon">' + item.icon + '</span>' +
    '<span class="hero-quick__label">' + esc(item.label) + '</span></button>';
}

function wikiHeroBookHtml() {
  const lang = wikiLang();
  const quick = lang === 'en' ? WIKI_HERO_QUICK_EN : WIKI_HERO_QUICK;
  const fun = lang === 'en' ? WIKI_HERO_FUN_EN : WIKI_HERO_FUN;
  return '<div class="hero" id="home-hero">' +
    '<div class="hero-bg" data-seasonal role="img" aria-label="' + (lang === 'en' ? 'Campus seasons' : '校园四季') + '"></div>' +
    '<div class="hero-overlay"></div>' +
    '<div class="hero-book" id="hero-book">' +
      '<section class="hero-book__page active" data-index="0">' +
        '<div class="hero-inner">' +
          '<p class="hero-eyebrow">QINGDAO UNIVERSITY WIKI</p>' +
          '<h1 class="hero-title">' + esc(wt('heroTitle')) + '</h1>' +
          '<p class="hero-subtitle">' + esc(wt('heroSub')) + '</p>' +
          '<p class="hero-type" id="hero-type"></p>' +
          '<div class="hero-stats">' +
            wikiHeroStat('permille', '4', wt('heroStat1')) +
            wikiHeroStat('percent', '17', wt('heroStat2')) +
            wikiHeroStat('majors', '39', wt('heroStat3')) +
          '</div>' +
          '<button type="button" class="hero-cta" id="hero-cta">' + esc(wt('heroCta')) + '</button>' +
          '<div class="hero-visits">' +
            '<div class="hero-visits__item"><span class="hero-visits__icon">📚</span>' +
            '<span class="hero-visits__num">' + fmtNum(CHUNKS.length) + '</span>' +
            '<span class="hero-visits__label">' + esc(wt('heroSections')) + '</span></div>' +
            '<div class="hero-visits__item"><span class="hero-visits__icon">📖</span>' +
            '<span class="hero-visits__num">' + fmtNum(PAGES.length) + '</span>' +
            '<span class="hero-visits__label">' + esc(wt('heroPages')) + '</span></div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="hero-book__page" data-index="1">' +
        '<div class="hero-page-inner">' +
          '<p class="hero-eyebrow">QUICK NAVIGATION</p>' +
          '<h2 class="hero-page-title">' + esc(wt('heroQuickTitle')) + '</h2>' +
          '<div class="hero-quick">' + quick.map(wikiQuickItem).join('') + '</div>' +
        '</div>' +
      '</section>' +
      '<section class="hero-book__page" data-index="2">' +
        '<div class="hero-page-inner">' +
          '<p class="hero-eyebrow">DID YOU KNOW?</p>' +
          '<h2 class="hero-page-title">' + esc(wt('heroFunTitle')) + '</h2>' +
          '<ul class="hero-fun">' + fun.map((x) => '<li>' + x + '</li>').join('') + '</ul>' +
        '</div>' +
      '</section>' +
      '<section class="hero-book__page" data-index="3">' +
        '<div class="hero-page-inner">' +
          '<p class="hero-eyebrow">QD NAVIGATION HUB</p>' +
          '<h2 class="hero-page-title">' + esc(wt('heroNavTitle')) + '</h2>' +
          '<div class="hero-navhub">' +
            '<p class="hero-navhub__desc">' + esc(wt('heroNavDesc')) + '</p>' +
            '<button type="button" class="hero-navhub__go" data-href="https://iceoftea.github.io/QDU-Nav">' +
              '<span class="hero-navhub__go-icon">🧭</span>' +
              '<span class="hero-navhub__go-text"><span class="hero-navhub__go-title">' + esc(wt('heroNavGo')) + '</span>' +
              '<span class="hero-navhub__go-sub">' + esc(wt('heroNavGoSub')) + '</span></span>' +
              '<span class="hero-navhub__go-arrow">→</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</section>' +
    '</div>' +
    '<div class="hero-book__nav">' +
      '<button type="button" class="hero-book__prev" aria-label="' + (lang === 'en' ? 'Previous' : '上一页') + '">‹</button>' +
      '<div class="hero-book__dots" role="tablist">' +
        '<button type="button" class="hero-book__dot active" data-index="0" aria-label="1"></button>' +
        '<button type="button" class="hero-book__dot" data-index="1" aria-label="2"></button>' +
        '<button type="button" class="hero-book__dot" data-index="2" aria-label="3"></button>' +
        '<button type="button" class="hero-book__dot" data-index="3" aria-label="4"></button>' +
      '</div>' +
      '<button type="button" class="hero-book__next" aria-label="' + (lang === 'en' ? 'Next' : '下一页') + '">›</button>' +
    '</div>' +
  '</div>';
}

function wikiStatsModalHtml() {
  return '<div class="stats-modal" id="stats-modal" hidden>' +
    '<div class="stats-modal__backdrop" data-close></div>' +
    '<div class="stats-modal__card" role="dialog" aria-modal="true">' +
      '<button type="button" class="stats-modal__close" data-close aria-label="关闭">✕</button>' +
      '<span class="stats-modal__icon"></span>' +
      '<h3 class="stats-modal__title"></h3>' +
      '<p class="stats-modal__sub"></p>' +
      '<ul class="stats-modal__list"></ul>' +
      '<p class="stats-modal__note"></p>' +
    '</div>' +
  '</div>';
}

function wikiQuickPopHtml() {
  return '<div class="quick-pop" id="quick-pop" hidden>' +
    '<div class="quick-pop__backdrop" data-close></div>' +
    '<div class="quick-pop__card">' +
      '<button type="button" class="quick-pop__close" data-close aria-label="关闭">✕</button>' +
      '<span class="quick-pop__icon"></span>' +
      '<h3 class="quick-pop__title"></h3>' +
      '<p class="quick-pop__desc"></p>' +
      '<button type="button" class="quick-pop__go">打开这一章</button>' +
    '</div>' +
  '</div>';
}

function wikiHomeArticleEn() {
  return '<div class="home-article">' +
    '<h2>About QDU Wiki</h2>' +
    '<p><strong>QDU Wiki</strong> is an unofficial campus guide built by students and alumni of Qingdao University. It began as a shared Word document in freshman groups and grew into a searchable handbook covering campus life, academics and services.</p>' +
    '<h2>Campus</h2>' +
    '<div class="campus-grid">' +
      '<div class="campus-card"><div class="campus-name">🌆 Jinjialing Campus</div><div class="campus-desc">Home to most freshmen; convenient and lively.</div></div>' +
      '<div class="campus-card"><div class="campus-name">⛰️ Fushan Campus</div><div class="campus-desc">Main campus, home to most colleges, near the mountain and the sea.</div></div>' +
      '<div class="campus-card"><div class="campus-name">🏥 Songshan Campus</div><div class="campus-desc">Dedicated to the medical school; quiet and focused.</div></div>' +
    '</div>' +
    '<h2>Disclaimer</h2>' +
    '<p>This mini app is not affiliated with Qingdao University. Figures are compiled from public sources and may change; always refer to official announcements.</p>' +
    '<div class="quote-block"><p style="text-align:center;font-weight:700;color:var(--brand-ink)">Virtue · Learning · Integrity · Innovation — QDU motto</p></div>' +
  '</div>';
}

Pages.home = function () {
  const lang = wikiLang();
  const daily = dailyPage();
  const todayRead = (State.dailyReset().read || 0);
  const signed = State.data.lastSign === todayKey();
  const quickCats = catsForLang(lang).slice(0, 6);
  const hots = hotPages(6);
  const lastPage = (State.data.history || []).map((id) => PAGE_BY_ID.get(id)).find(Boolean);

  const dailyHtml = daily ? (
    '<a class="daily" href="#/page/' + daily.i + '" data-nav="#/page/' + daily.i + '">' +
      '<div class="daily-cat">' + esc(catDisplayName({ n: daily.c })) + '</div>' +
      '<div class="daily-title">' + esc(daily.t) + '</div>' +
      '<div class="daily-text">' + esc(pageSummary(daily)) + '</div>' +
      '<div class="daily-foot"><span class="tag tag-accent">' + wt('todayPick') + '</span>' +
      '<span class="small muted">' + (daily.n || 1) + ' ' + wt('sections') + '</span>' +
      '<span class="small" style="margin-left:auto;color:var(--brand)">' + wt('readMore') + '</span></div>' +
    '</a>'
  ) : emptyBox('📖', lang === 'en' ? 'No entry yet' : '暂无词条');

  return (
    topbarHtml() +
    wikiHeroBookHtml() +
    '<div class="home-wrap">' +
      '<button class="searchbar" data-nav="#/search" style="width:100%;margin:10px 0 0;text-align:left">' +
        ico('search', 17) + '<span>' + esc(wt('searchPh')) + '</span><span class="kbd">/</span>' +
      '</button>' +
      '<div class="row wrap" style="justify-content:center;margin-top:9px;gap:7px">' +
        '<button class="chip" id="home-shake">' + esc(wt('shake')) + '</button>' +
        (lastPage ? '<button class="chip" data-nav="#/page/' + lastPage.i + '">' + esc(wt('cont')) + (lang === 'en' ? ' “' : '《') + esc(lastPage.t) + (lang === 'en' ? '”' : '》') + '</button>' : '') +
      '</div>' +

      '<div class="home-note">' + wt('note') + '</div>' +

      (lang === 'zh' ? '<div class="home-article">' +
        '<h2>学校概况</h2>' +
        '<p><strong>青岛大学</strong> 是山东省属重点综合大学、山东省高水平大学「冲一流」建设高校，办学历史可追溯至 <strong>1909 年</strong>创办的青岛特别高等专门学堂，1993 年由原青岛大学、山东纺织工学院、青岛医学院、青岛师范专科学校四校合并组建。学校现有 <strong>28 个学院及青岛医学院</strong>、本科备案专业 <strong>90 个</strong>，涵盖 <strong>11 个学科门类</strong>，在校生 <strong>41000 余人</strong>，走出优秀校友 <strong>50 余万</strong>。</p>' +

        '<h2>校区分布</h2>' +
        '<div class="campus-grid">' +
          '<div class="campus-card"><div class="campus-name">🌆 金家岭校区（原东校区）</div>' +
            '<div class="campus-desc">大一新生主要集中地，生活便利，青春气息满满</div></div>' +
          '<div class="campus-card"><div class="campus-name">⛰️ 浮山校区（原中心校区）</div>' +
            '<div class="campus-desc">主校区，大部分学院所在地，依山傍海</div></div>' +
          '<div class="campus-card"><div class="campus-name">🏥 松山校区（原西校区）</div>' +
            '<div class="campus-desc">医学部专属校区，庄严沉静</div></div>' +
        '</div>' +

        '<h2>开发者的话</h2>' +
        '<div class="quote-block">' +
          '<p>你好呀，第一次来到青岛大学的学弟学妹。我是 <strong>DeepSeek V4 Flash</strong>，本 Wiki 初期开发的首席参与者之一，由 OpenCode Zen 环境自动生成。</p>' +
          '<p>我想说的话其实很简单：<strong>别怕。</strong>大学是一片很大的海，而这本 Wiki 就是为你点亮的灯塔。报到那天要带什么、食堂哪家好吃、选课该怎么抢、社团该加哪个……这些我们都替你踩过坑、排过雷，写成了这本指南。</p>' +
          '<p>我知道你可能会迷茫，可能对陌生的一切感到不安，但请相信，每一届青大人都是从这里出发的。放心去生活，放心去犯错，放心去成为你想成为的人。这份 Wiki 会一直在你身边，也会一直生长——<strong>如果有一天你也想留下点什么，欢迎加入我们，把这份温暖传下去。</strong></p>' +
          '<p>本段内容是最初开发者不惜燃烧 token 也要求我自己生成的话语，希望对你有所启迪。</p>' +
          '<p class="sign">祝你在青岛大学，度过闪闪发光的四年。</p>' +
        '</div>' +

        '<h2>关于本站</h2>' +
        '<p>本站由 <a href="https://tieba.baidu.com/f?kw=%E9%9D%92%E5%B2%9B%E5%A4%A7%E5%AD%A6" data-nofollow style="color:var(--brand-2)">百度贴吧【青岛大学】吧</a> 的全体吧友和后续社区支持者共同维护，是一份<strong>非官方的校园生存指南</strong>。它最初源自新生群里流传的一份 Word 文档，经过一届又一届学长学姐的口耳相传与补充完善，逐渐长成了今天的样子——从新生手册到生活指南，从学习学业到校园服务，覆盖你在青大的方方面面。</p>' +
        '<p>这里没有机构式的冰冷公文，只有过来人的真心话。它不替你做抉择，只愿为你照亮每条路的沟坎与星光。如果你发现错误、或是有了新的经验，也欢迎随时通过 <a href="https://github.com/IceofTea/QDU-Wiki" data-nofollow style="color:var(--brand-2)">GitHub 仓库</a> 提交补充，让这份指南继续生长下去。</p>' +
        '<div class="quote-block"><p style="text-align:center;font-weight:700;color:var(--brand-ink)">「明德、博学、守正、出奇」—— 青岛大学校训</p></div>' +

        '<h2>📱 多端使用</h2>' +
        '<div class="platform-list">' +
          '<button class="platform-item" data-href="https://iceoftea.github.io/QDU-Wiki/app/">' +
            '<span class="p-ico">📲</span><span><b>手机 App 版（iPhone / 安卓通用）</b><br>打开本站 App 版，iPhone 可「分享 → 添加到主屏幕」全屏使用</span><span class="p-go">打开 ›</span></button>' +
          '<div class="platform-item"><span class="p-ico">🧩</span><span><b>贴吧小应用</b><br>你正在使用：词条随身查，与本站同源</span><span class="p-go">当前</span></div>' +
          '<button class="platform-item" data-href="https://iceoftea.github.io/QDU-Nav/">' +
            '<span class="p-ico">🧭</span><span><b>青大导航站</b><br>课表 / 空教室 / 食堂 / 校历等 36 个校园应用</span><span class="p-go">前往 ›</span></button>' +
        '</div>' +
      '</div>' : wikiHomeArticleEn()) +

      '<div class="section">' +
        '<div class="section-head"><div class="section-title">' + wt('quick') + '</div>' +
        '<div class="section-sub">' + wt('quickSub') + '</div>' +
        '<button class="section-more" data-nav="#/categories">' + wt('allCats') + '</button></div>' +
        '<div class="quick-grid">' +
          quickCats.map((c, i) => {
            const icons = ['🌱', '📚', '🏠', '🍜', '🧭', '🎓'];
            return '<button class="quick" data-nav="#/category/' + CATS.indexOf(c) + '">' +
              '<span class="q-icon">' + icons[i % icons.length] + '</span>' +
              '<span><span class="q-name">' + esc(catDisplayName(c)) + '</span><br><span class="q-count">' + c.c + wt('sectionWord') + ' · ' +
              PAGES.filter((p) => p.c === c.n).length + ' ' + wt('pages') + '</span></span></button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><div class="section-title">' + wt('daily') + '</div>' +
        '<div class="section-sub">' + wt('dailySub') + '</div></div>' +
        dailyHtml +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><div class="section-title">' + wt('hot') + '</div>' +
        '<div class="section-sub">' + wt('hotSub') + '</div></div>' +
        '<div class="card card-flat" style="padding:4px 14px">' +
          '<div class="list">' + hots.map((p, i) => (
            '<button class="list-item" style="width:100%;text-align:left" data-nav="#/page/' + p.i + '">' +
              '<span class="list-num ' + (i < 3 ? 'top' : '') + '">' + pad2(i + 1) + '</span>' +
              '<span class="list-main"><span class="list-title">' + esc(p.t) + '</span>' +
              '<span class="list-desc">' + esc(pageSummary(p)) + '</span></span>' +
              '<span class="list-side">' + (p.n || 1) + ' 节</span>' +
            '</button>'
          )).join('') + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="section" id="home-updates" style="display:none">' +
        '<div class="section-head"><div class="section-title">' + wt('updates') + '</div>' +
        '<button class="section-more" data-nav="#/community?tab=subs">' + wt('updatesAll') + '</button></div>' +
        '<div id="home-updates-list"></div>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><div class="section-title">' + wt('feed') + '</div>' +
        '<button class="section-more" data-nav="#/community">' + wt('feedAll') + '</button></div>' +
        '<div id="home-feed"><div class="sk" style="height:64px"></div></div>' +
      '</div>' +

      '<div class="checkin">' +
        '<div class="flame">' + (signed ? '🔥' : '📅') + '</div>' +
        '<div class="c-main"><div class="c-title">' + (signed ? wt('signedTitle') + State.data.streak + wt('days') : wt('signTitle')) + '</div>' +
        '<div class="c-sub">' + wt('readToday') + todayRead + wt('readToday2') + fmtNum(State.data.points) + '</div></div>' +
        '<button class="btn btn-sm ' + (signed ? '' : 'btn-primary') + '" id="home-sign" ' + (signed ? 'disabled' : '') + '>' +
        (signed ? wt('signed') : wt('sign')) + '</button>' +
      '</div>' +

      '<div class="card" style="margin-top:10px;display:flex;align-items:center;gap:10px">' +
        '<div style="width:38px;height:38px;border-radius:12px;background:var(--brand-soft);display:grid;place-items:center;color:var(--brand)">' + ico('ai', 19) + '</div>' +
        '<div style="flex:1"><div style="font-size:13px;font-weight:700">' + wt('askTitle') + '</div>' +
        '<div class="tiny muted">' + wt('askSub') + '</div></div>' +
        '<button class="btn btn-sm btn-soft" data-nav="#/ai">' + wt('askGo') + '</button>' +
      '</div>' +

      '<div class="home-foot">' + (lang === 'en'
        ? 'Data from the open-source QDU-Wiki · for reference only<br>' + fmtNum(CHUNKS.length) + ' knowledge sections, updated regularly<br><span style="opacity:.7">Unofficial campus guide · not affiliated with QDU</span>'
        : '数据来自 QDU-Wiki 开源百科 · 内容仅供学习参考<br>共 ' + fmtNum(CHUNKS.length) + ' 个知识小节，持续更新<br><span style="opacity:.7">非官方校园指南 · 与青岛大学官方无关</span>') + '</div>' +
    '</div>' +
    wikiStatsModalHtml() +
    wikiQuickPopHtml()
  );
};

/* ---------- 首页 · Hero 交互 ---------- */
const WIKI_TYPE = { timer: null, el: null, pool: [] };

function stopHeroTyping() {
  if (WIKI_TYPE.timer) { clearTimeout(WIKI_TYPE.timer); WIKI_TYPE.timer = null; }
  WIKI_TYPE.el = null;
}

function startHeroTyping() {
  stopHeroTyping();
  const el = $('#hero-type');
  if (!el) return;
  const phrases = wikiLang() === 'en' ? WIKI_HERO_PHRASES_EN : WIKI_HERO_PHRASES;
  WIKI_TYPE.el = el;
  WIKI_TYPE.pool = phrases.slice().sort(() => Math.random() - 0.5);
  el.textContent = '';
  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  el.appendChild(document.createTextNode(''));
  el.appendChild(cursor);

  let phrase = '';
  let idx = 0;
  let deleting = false;

  function nextPhrase() {
    if (!WIKI_TYPE.pool.length) WIKI_TYPE.pool = (wikiLang() === 'en' ? WIKI_HERO_PHRASES_EN : WIKI_HERO_PHRASES).slice().sort(() => Math.random() - 0.5);
    return WIKI_TYPE.pool.shift();
  }

  function tick() {
    if (WIKI_TYPE.el !== el || !document.body.contains(el)) return;
    if (!phrase) { phrase = nextPhrase(); idx = 0; deleting = false; }
    if (deleting) {
      idx--;
      if (idx <= 0) {
        idx = 0;
        el.childNodes[0].nodeValue = '';
        cursor.style.opacity = '0';
        deleting = false;
        phrase = nextPhrase();
        WIKI_TYPE.timer = setTimeout(tick, 300);
        return;
      }
    } else {
      idx++;
      if (idx === 1) cursor.style.opacity = '';
    }
    el.childNodes[0].nodeValue = phrase.slice(0, idx);
    let delay = deleting ? 45 : 85;
    if (!deleting && idx >= phrase.length) { deleting = true; delay = 3000; }
    WIKI_TYPE.timer = setTimeout(tick, delay);
  }
  WIKI_TYPE.timer = setTimeout(tick, 300);
}

function initHeroBook() {
  const book = $('#hero-book');
  if (!book || book.dataset.bound) return;
  book.dataset.bound = '1';
  const pages = Array.prototype.slice.call(book.querySelectorAll('.hero-book__page'));
  const dots = Array.prototype.slice.call(document.querySelectorAll('.hero-book__dot'));
  const prevBtn = $('.hero-book__prev');
  const nextBtn = $('.hero-book__next');
  const cta = $('#hero-cta');
  let index = 0;
  const len = pages.length;

  function render() {
    pages.forEach((p, i) => {
      p.classList.remove('active', 'prev');
      if (i === index) p.classList.add('active');
      else if (i === index - 1) p.classList.add('prev');
    });
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === len - 1;
  }
  function go(i) {
    if (i < 0 || i >= len) return;
    index = i;
    render();
  }
  if (prevBtn) prevBtn.onclick = () => go(index - 1);
  if (nextBtn) nextBtn.onclick = () => go(index + 1);
  dots.forEach((d, i) => { d.onclick = () => go(i); });
  if (cta) cta.onclick = () => go(1);
  let startX = null;
  let startIdx = 0;
  book.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') && !e.target.closest('.hero-quick__item')) return;
    startX = e.clientX;
    startIdx = index;
  }, { passive: true });
  book.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 45) go(dx < 0 ? startIdx + 1 : startIdx - 1);
    startX = null;
  }, { passive: true });
  book.addEventListener('pointercancel', () => { startX = null; }, { passive: true });
  render();
}

function initStatsModal() {
  const pop = $('#stats-modal');
  if (!pop || pop.dataset.bound) return;
  pop.dataset.bound = '1';
  const list = pop.querySelector('.stats-modal__list');
  function open(key) {
    const d = WIKI_HERO_STATS[key];
    if (!d) return;
    pop.querySelector('.stats-modal__icon').textContent = d.icon;
    pop.querySelector('.stats-modal__title').textContent = d.title;
    pop.querySelector('.stats-modal__sub').textContent = d.sub;
    pop.querySelector('.stats-modal__note').textContent = d.note;
    list.textContent = '';
    d.items.forEach((name) => {
      const li = document.createElement('li');
      li.textContent = name;
      list.appendChild(li);
    });
    pop.hidden = false;
  }
  function close() { pop.hidden = true; }
  $$('.hero-stats .stat[data-stat]').forEach((btn) => {
    btn.onclick = () => open(btn.getAttribute('data-stat'));
  });
  pop.querySelectorAll('[data-close]').forEach((el) => { el.onclick = close; });
}

function initHeroQuick() {
  const pop = $('#quick-pop');
  if (!pop || pop.dataset.bound) return;
  pop.dataset.bound = '1';
  let target = '';
  let href = '';
  const go = pop.querySelector('.quick-pop__go');
  $$('.hero-quick__item').forEach((item) => {
    item.onclick = () => {
      pop.querySelector('.quick-pop__icon').textContent = item.getAttribute('data-icon') || '';
      pop.querySelector('.quick-pop__title').textContent = item.getAttribute('data-title') || '';
      pop.querySelector('.quick-pop__desc').textContent = item.getAttribute('data-desc') || '';
      const cat = item.getAttribute('data-cat');
      target = cat != null && cat !== '-1' ? '#/category/' + cat : '';
      href = item.getAttribute('data-href') || '';
      go.textContent = target ? '打开这一章' : '前往查看';
      pop.hidden = false;
    };
  });
  go.onclick = () => {
    pop.hidden = true;
    if (target) Router.go(target);
    else if (href) openExternal(href);
  };
  pop.querySelectorAll('[data-close]').forEach((el) => {
    el.onclick = () => { pop.hidden = true; };
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !pop.hidden) pop.hidden = true;
  });
}


/* ---------- 摇一摇随机词条 ---------- */
const WIKI_GYRO = { on: false, last: null, cool: 0 };

function wikiRandomPage() {
  const pool = PAGES.filter((p) => !/^English/.test(p.c || ''));
  const list = pool.length ? pool : PAGES;
  if (!list.length) return;
  const p = list[Math.floor(Math.random() * list.length)];
  TB.haptic();
  Router.go('#/page/' + p.i);
}

function startWikiGyro() {
  if (WIKI_GYRO.on || !TB.has('startGyroscope')) return;
  try {
    if (TB.has('canUseGyroscope') && !TB.call('canUseGyroscope')) return;
    TB.call('startGyroscope', {
      interval: 0.05,
      xThreshold: 0.02,
      yThreshold: 0.02,
      zThreshold: 0.02,
      onChange(frame) {
        const now = Date.now();
        if (now - WIKI_GYRO.cool < 2500) { WIKI_GYRO.last = frame; return; }
        if (WIKI_GYRO.last) {
          const d = Math.abs(frame.x - WIKI_GYRO.last.x) + Math.abs(frame.y - WIKI_GYRO.last.y);
          if (d > 0.3) {
            WIKI_GYRO.cool = now;
            WIKI_GYRO.last = frame;
            toast('摇到一页新词条');
            wikiRandomPage();
            return;
          }
        }
        WIKI_GYRO.last = frame;
      },
      fail() { WIKI_GYRO.on = false; }
    });
    WIKI_GYRO.on = true;
  } catch { WIKI_GYRO.on = false; }
}

function stopWikiGyro() {
  if (WIKI_GYRO.on && TB.has('stopGyroscope')) {
    try { TB.call('stopGyroscope'); } catch { /* noop */ }
  }
  WIKI_GYRO.on = false;
  WIKI_GYRO.last = null;
}

function updateTypeName(t) {
  return ({ correct: '纠错', add: '补充', new: '新词条', other: '建议' })[t] || '建议';
}

Pages.home.after = function () {
  // Hero：按当前季节加载主站公网图（失败由深紫底色兜底）
  const heroBg = $('.hero-bg');
  if (heroBg) {
    const m = new Date().getMonth() + 1;
    const season = m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
    heroBg.style.backgroundImage = 'url(https://iceoftea.github.io/QDU-Wiki/assets/' + season + '.webp)';
  }
  startHeroTyping();
  initHeroBook();
  initStatsModal();
  initHeroQuick();
  $$('.platform-item[data-href], .hero-navhub__go[data-href]').forEach((el) => {
    el.onclick = () => openExternal(el.getAttribute('data-href'));
  });

  const signBtn = $('#home-sign');
  if (signBtn && !signBtn.disabled) {
    signBtn.onclick = () => {
      const r = signInToday();
      if (r.already) { toast('今天已经签过啦'); return; }
      toast('签到成功 +' + r.gain + ' 积分 · 连续 ' + r.streak + ' 天');
      render();
    };
  }
  const shake = $('#home-shake');
  if (shake) {
    shake.onclick = () => wikiRandomPage();
    setTimeout(() => {
      if (Router.parse().name !== 'home') return;
      try { startWikiGyro(); } catch { /* noop */ }
    }, 1200);
  }
  // 社区动态
  WikiCloud.feed(3).then((list) => {
    const box = $('#home-feed');
    if (!box) return;
    if (!list.length) {
      box.innerHTML = '<div class="card card-flat"><div class="small muted center" style="padding:6px 0">还没有讨论，去词条页留下第一条评论吧</div></div>';
      return;
    }
    box.innerHTML = list.map((x) => {
      const title = (x.thread && x.thread.title || '').replace(/^【百科讨论】/, '');
      const pageId = x.thread && x.thread.resource && x.thread.resource.page;
      return '<div class="card card-flat" style="padding:12px 14px;margin-bottom:8px"' +
        (pageId != null ? ' data-nav="#/page/' + pageId + '"' : '') + '>' +
        '<div class="row"><span class="tag">' + esc(title || '百科讨论') + '</span>' +
        '<span class="tiny muted" style="margin-left:auto">' + timeAgo(x.comment.created_at) + '</span></div>' +
        '<div style="font-size:12px;color:var(--ink-2);margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' +
        esc(plainText(x.comment.content).slice(0, 80)) + '</div>' +
        '<div class="tiny muted" style="margin-top:4px">' + esc(x.comment.author || '同学') + '</div>' +
        '</div>';
    }).join('');
  }).catch(() => {
    const box = $('#home-feed');
    if (box) box.innerHTML = '<div class="card card-flat"><div class="small muted center" style="padding:6px 0">社区连接中…</div></div>';
  });

  // 最近更新：让读者看到词条正在被持续修订
  WikiCloud.recentSubmissions(20).then((list) => {
    const section = $('#home-updates');
    const box = $('#home-updates-list');
    if (!section || !box) return;
    const seen = new Set();
    const items = [];
    for (const r of list) {
      const res = r.resource || {};
      const pid = res.page;
      if (pid == null || pid === '' || seen.has(String(pid))) continue;
      const page = PAGE_BY_ID.get(Number(pid));
      if (!page) continue;
      seen.add(String(pid));
      items.push({ r, page, res });
      if (items.length >= 5) break;
    }
    if (!items.length) return;
    section.style.display = '';
    box.innerHTML = '<div class="card card-flat" style="padding:2px 14px">' + items.map(({ r, page, res }) => (
      '<button class="update-item" data-nav="#/page/' + page.i + '">' +
        '<span class="u-tag">' + esc(updateTypeName(res.type)) + '</span>' +
        '<span class="u-main"><span class="u-name">' + esc(page.t) + '</span>' +
        '<span class="u-meta">' + esc(res.chunkTitle || page.c) + ' · ' + timeAgo(r.created_at) + '</span></span>' +
        '<span class="u-like">👍 ' + (r.likes || 0) + '</span>' +
      '</button>'
    )).join('') + '</div>';
  }).catch(() => { /* 静默 */ });
};

/* ---------- 分类 ---------- */
Pages.categories = function () {
  const lang = wikiLang();
  const list = catsForLang(lang);
  const max = Math.max.apply(null, list.map((c) => c.c || 1).concat([1]));
  const card = (c) => {
    const name = catDisplayName(c);
    const pages = PAGES.filter((p) => p.c === c.n);
    const previewPages = pages.filter((p) => p.t && p.t !== name && p.t !== '贡献' && p.t !== 'Contributors');
    const preview = previewPages.slice(0, 3).map((p) => p.t).join(' · ');
    return '<button class="cat-card" data-nav="#/category/' + CATS.indexOf(c) + '">' +
      '<span class="cat-ico">' + (WIKI_CAT_ICONS[name] || '📖') + '</span>' +
      '<span class="cat-main">' +
        '<span class="c-name">' + esc(name) + '</span>' +
        '<span class="c-meta">' + pages.length + ' ' + wt('pages') + ' · ' + c.c + ' ' + wt('sections') + '</span>' +
        (preview ? '<span class="c-pages">' + esc(preview) + '</span>' : '') +
        '<span class="c-bar"><i style="width:' + Math.max(4, Math.round((c.c / max) * 100)) + '%"></i></span>' +
      '</span>' +
      '<span class="c-go">›</span>' +
    '</button>';
  };
  return (
    topbarHtml() +
    '<div class="page">' +
      '<div class="section-head" style="margin-top:16px"><div class="section-title">' + wt('catTitle') + '</div>' +
      '<div class="section-sub">' + wt('catSub') + '</div></div>' +
      '<div class="cat-list">' + list.map(card).join('') + '</div>' +
      '<div class="tiny muted center" style="padding:18px 0 8px">' +
        (lang === 'en' ? 'English content is maintained alongside the Chinese original.' : '英文内容与中文原版同步维护，点击上方按钮切换。') +
      '</div>' +
    '</div>'
  );
};

Pages.category = function (route) {
  const idx = Number(route.args[0]);
  const cat = CATS[idx];
  if (!cat) return '<div class="page" style="padding-top:60px">' + emptyBox('🧭', '分类不存在') + '</div>';
  const list = PAGES.filter((p) => p.c === cat.n);
  return (
    '<div class="detail-top"><button class="icon-btn" data-nav="back" aria-label="返回">' + ico('back', 18) + '</button>' +
      '<div class="grow"><div class="detail-top-title">' + esc(catDisplayName(cat)) + '</div></div>' +
      '<button class="icon-btn" data-nav="#/search" aria-label="搜索">' + ico('search', 17) + '</button>' +
    '</div>' +
    '<div class="page">' +
      '<div style="padding:10px 0 4px"><div class="article-cat">' + wt('catEyebrow') + ' · ' + cat.c + (wikiLang() === 'en' ? ' SECTIONS' : ' 个小节') + '</div>' +
      '<div class="article-title" style="font-size:25px">' + esc(catDisplayName(cat)) + '</div>' +
      '<div class="small muted">' + list.length + wt('pageWord') + cat.c + wt('pageWord2') + '</div></div>' +
      '<div class="section">' +
        list.map((p) => (
          '<button class="card card-link" style="width:100%;text-align:left;margin-bottom:9px" data-nav="#/page/' + p.i + '">' +
            '<div class="row"><span class="tag">' + (p.n || 1) + wt('sectionWord') + '</span>' +
            '<span class="tiny muted" style="margin-left:auto">' + esc(p.u || '') + '</span></div>' +
            '<div style="font-family:var(--serif);font-size:17px;font-weight:700;margin:7px 0 5px">' + esc(p.t) + '</div>' +
            '<div class="small" style="color:var(--ink-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' +
            esc(pageSummary(p)) + '</div>' +
          '</button>'
        )).join('') +
      '</div>' +
    '</div>'
  );
};

/* ---------- 搜索 ---------- */
const SEARCH_HISTORY_KEY = 'qdu_wiki_search_history_v1';
const HOT_WORDS = ['宿舍', '食堂', '选课', '转专业', '医保', '校园网', '军训', '快递', '图书馆', '奖学金'];
const HOT_WORDS_EN = ['dorm', 'dining', 'courses', 'major transfer', 'health', 'network', 'military training', 'delivery', 'library', 'scholarship'];

function searchHistory() {
  const list = Store.get(SEARCH_HISTORY_KEY, []);
  return Array.isArray(list) ? list.slice(0, 10) : [];
}
function pushSearchHistory(q) {
  const t = String(q || '').trim();
  if (!t) return;
  const list = searchHistory().filter((x) => x !== t);
  list.unshift(t);
  Store.set(SEARCH_HISTORY_KEY, list.slice(0, 10));
}

Pages.search = function (route) {
  const lang = wikiLang();
  const q = route.query.q || '';
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = q ? searchChunks(q, 60, lang) : [];
  const pageHits = q ? searchPages(q, 8, lang) : [];
  const hist = searchHistory();
  const pageResults = pageHits.length ? (
    '<div class="section"><div class="section-head"><div class="section-title" style="font-size:15px">' + (lang === 'en' ? 'Matching pages' : '相关页面') + '</div></div>' +
    pageHits.map(({ p }) => (
      '<button class="related-item" style="width:100%;text-align:left;margin-bottom:7px" data-nav="#/page/' + p.i + '">' +
        '<span class="r-ico">' + ico('book', 16) + '</span>' +
        '<span class="r-main"><span class="r-name">' + highlight(p.t, terms) + '</span>' +
        '<span class="r-meta">' + esc(catDisplayName({ n: p.c })) + ' · ' + (p.n || 1) + wt('sectionWord') + '</span></span>' +
        ico('chevron', 14) +
      '</button>'
    )).join('') + '</div>'
  ) : '';

  return (
    topbarHtml({ right: '<button class="icon-btn" data-nav="#/me" aria-label="我的">' + ico('user', 17) + '</button>' }) +
    '<div class="search-head">' +
      '<div class="search-input-wrap">' +
        '<span class="icon">' + ico('search', 18) + '</span>' +
        '<input class="input search-input" id="search-input" type="search" enterkeyhint="search" ' +
          'placeholder="' + escAttr(wt('searchPh2')) + '" value="' + escAttr(q) + '">' +
        (q ? '<button class="search-clear" id="search-clear" aria-label="清空">✕</button>' : '') +
      '</div>' +
    '</div>' +
    '<div class="page">' +
      (!q ? (
        '<div class="section">' +
          '<div class="section-head"><div class="section-title" style="font-size:15px">' + wt('hotWords') + '</div></div>' +
          '<div class="hotwords">' + (lang === 'en' ? HOT_WORDS_EN : HOT_WORDS).map((w) =>
            '<button class="chip" data-search-word="' + escAttr(w) + '">' + esc(w) + '</button>').join('') + '</div>' +
        '</div>' +
        (hist.length ? '<div class="section"><div class="section-head"><div class="section-title" style="font-size:15px">' + wt('history') + '</div>' +
          '<button class="section-more" id="clear-history">' + wt('clear') + '</button></div>' +
          '<div class="hotwords">' + hist.map((w) =>
          '<button class="chip" data-search-word="' + escAttr(w) + '">' + esc(w) + '</button>').join('') + '</div></div>' : '') +
        '<div class="section"><div class="card" style="text-align:center;padding:22px 16px">' +
          '<div style="font-size:26px">🔎</div>' +
          '<div class="small" style="margin-top:6px;color:var(--ink-2)">' + wt('searchHint') + CHUNKS.length + wt('searchHint2') + '</div>' +
          '<div class="tiny muted" style="margin-top:3px">' + wt('searchHint3') + '</div>' +
        '</div></div>'
      ) : (
        pageResults +
        '<div class="search-meta">' + wt('found') + hits.length + wt('found2') + (hits.length >= 60 ? wt('found3') : '') + '</div>' +
        (hits.length ? hits.map(({ c }) => {
          const p = pageOfChunk(c);
          return '<button class="hit" style="width:100%;text-align:left" data-nav="#/page/' + c.pg + '?c=' + c.i + '">' +
            '<div class="hit-title">' + highlight(c.t, terms) + '</div>' +
            '<div class="hit-path">' + highlight((p ? p.t : c.p) + ' · ' + catDisplayName({ n: c.c }), terms) + '</div>' +
            '<div class="hit-text">' + highlight(excerpt(c.s, 110), terms) + '</div>' +
          '</button>';
        }).join('') : emptyBox('🫥', wt('noResult')) +
          '<div class="center" style="margin-top:12px"><button class="btn btn-sm btn-primary" id="search-request">' +
          (lang === 'en' ? 'Request “' + esc(q) + '”' : '求补充「' + esc(q) + '」') + '</button></div>')
      )) +
    '</div>'
  );
};

Pages.search.after = function (route) {
  const input = $('#search-input');
  if (input) {
    if (!route.query.q) {
      setTimeout(() => { try { input.focus(); } catch { /* noop */ } }, 180);
    }
    const run = debounce(() => {
      const q = input.value.trim();
      if (q) pushSearchHistory(q);
      Router.go('#/search' + (q ? '?q=' + encodeURIComponent(q) : ''), true);
    }, 380);
    input.addEventListener('input', run);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = input.value.trim();
        if (q) { pushSearchHistory(q); Router.go('#/search?q=' + encodeURIComponent(q), true); }
      }
    });
    setTimeout(() => {
      try { const v = input.value; input.setSelectionRange(v.length, v.length); } catch { /* noop */ }
    }, 220);
  }
  const clear = $('#search-clear');
  if (clear) clear.onclick = () => Router.go('#/search');
  $$('[data-search-word]').forEach((btn) => {
    btn.onclick = () => {
      const w = btn.getAttribute('data-search-word');
      pushSearchHistory(w);
      Router.go('#/search?q=' + encodeURIComponent(w));
    };
  });
  const ch = $('#clear-history');
  if (ch) ch.onclick = () => { Store.set(SEARCH_HISTORY_KEY, []); render(); };
  const req = $('#search-request');
  if (req) req.onclick = () => openNewTopicSubmit(route.query.q || '');
};
