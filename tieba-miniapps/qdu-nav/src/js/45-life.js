/* ============================================================
   45 · 生活工具：体测 / 吃什么 / 食堂 / 官网 / 校区 / 校车
        + 答题 / FAQ / 排行榜 / 关于
   ============================================================ */

/* ---------- 体测 ---------- */
const PHY_ITEMS = [
  { id: 'bmi', name: 'BMI', unit: '', hint: '身高体重自动计算' },
  { id: 'vitalCapacity', name: '肺活量', unit: 'ml', hint: '如 4200' },
  { id: 'sprint50', name: '50 米跑', unit: '秒', hint: '如 7.2' },
  { id: 'sitReach', name: '坐位体前屈', unit: 'cm', hint: '如 18.5' },
  { id: 'longJump', name: '立定跳远', unit: 'cm', hint: '如 240' },
  { id: 'strength', name: '力量项目', unit: '', hint: '男生引体向上 / 女生仰卧起坐' },
  { id: 'endurance', name: '耐力跑', unit: '', hint: '男生 1000 米 / 女生 800 米' }
];
const PHY_STORE_KEY = 'qdu_nav_phy_v1';

function phyStandard(gender, item) {
  const p = DATA.physical || {};
  return (p.standards || {})[gender] && (p.standards || {})[gender][item];
}
function phyItemScore(gender, item, value) {
  const st = phyStandard(gender, item);
  if (!st || !st.table) return null;
  if (value == null || value === '' || isNaN(value)) return null;
  const v = Number(value);
  if (st.higher) {
    for (const [min, s] of st.table) if (v >= min) return s;
    return 0;
  }
  for (const [max, s] of st.table) if (v <= max) return s;
  return 0;
}
function phyBmiScore(gender, bmi) {
  const st = phyStandard(gender, 'bmi');
  if (!st || !isFinite(bmi)) return null;
  if (bmi >= st.normal[0] && bmi <= st.normal[1]) return 100;
  if (bmi >= st.obese) return 60;
  if (bmi >= st.overweight || bmi < st.low) return 80;
  return 60;
}
function phyGrade(total) {
  if (total == null) return { label: '—', color: 'var(--ink-3)' };
  if (total >= 90) return { label: '优秀', color: 'var(--accent)' };
  if (total >= 80) return { label: '良好', color: 'var(--brand)' };
  if (total >= 60) return { label: '及格', color: 'var(--gold)' };
  return { label: '不及格', color: 'var(--danger)' };
}
function parseMinSec(v) {
  const s = String(v == null ? '' : v).trim();
  if (!s) return null;
  if (s.indexOf(':') >= 0) {
    const parts = s.split(':');
    const m = Number(parts[0]) || 0;
    const sec = Number(parts[1]) || 0;
    return m * 60 + sec;
  }
  return Number(s) || null;
}

function physicalPage() {
  const history = Store.get(PHY_STORE_KEY, []);
  const last = history[0] || null;
  return toolTop('体测成绩计算器', '按《国家学生体质健康标准》估算') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="card" style="background:linear-gradient(140deg,#0f4d3f,#1d8a6e);color:#fff;border:0">' +
        '<div class="tiny" style="opacity:.72;letter-spacing:.16em">BODY TEST</div>' +
        '<div style="font-size:20px;font-weight:800;margin-top:4px">算一算，这次能拿多少分</div>' +
        '<div class="tiny" style="opacity:.7;margin-top:5px">7 项加权 · 满分 100 · 数据仅存本机</div>' +
        (last ? '<div style="margin-top:12px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:9px 12px" class="row">' +
          '<div style="flex:1"><div style="font-size:11px;opacity:.72">上次成绩</div><div style="font-weight:700">' + last.total.toFixed(1) + ' 分 · ' + phyGrade(last.total).label + '</div></div>' +
          '<button class="btn btn-sm" style="background:rgba(255,255,255,.18);border-color:transparent;color:#fff" id="phy-again">查看</button></div>' : '') +
      '</div>' +

      '<div class="seg" style="margin-top:12px" id="phy-gender">' +
        '<button class="' + (PHY_GENDER === 'male' ? 'active' : '') + '" data-gender="male">男生</button>' +
        '<button class="' + (PHY_GENDER === 'female' ? 'active' : '') + '" data-gender="female">女生</button>' +
      '</div>' +

      '<div class="card" style="margin-top:10px">' +
        '<div class="row" style="gap:10px">' +
          '<div class="field" style="flex:1;margin:0"><label class="field-label">身高（cm）</label>' +
            '<input class="input" id="phy-height" type="number" inputmode="decimal" placeholder="170" value="' + (PHY_FORM.height || '') + '"></div>' +
          '<div class="field" style="flex:1;margin:0"><label class="field-label">体重（kg）</label>' +
            '<input class="input" id="phy-weight" type="number" inputmode="decimal" placeholder="60" value="' + (PHY_FORM.weight || '') + '"></div>' +
        '</div>' +
        '<div class="tiny muted" style="margin-top:6px">BMI 自动计算，正常范围：男 17.9–23.9 / 女 17.2–23.9</div>' +
      '</div>' +

      '<div class="card" style="margin-top:10px">' +
        PHY_ITEMS.slice(1, 5).map((it) => (
          '<div class="field" style="margin:10px 0"><label class="field-label">' + it.name + '（' + it.unit + '）</label>' +
          '<input class="input" id="phy-' + it.id + '" type="number" inputmode="decimal" placeholder="' + escAttr(it.hint) + '" value="' + (PHY_FORM[it.id] || '') + '"></div>'
        )).join('') +
        '<div class="field" style="margin:10px 0"><label class="field-label">' + (PHY_GENDER === 'male' ? '引体向上（个）' : '仰卧起坐（个/分钟）') + '</label>' +
          '<input class="input" id="phy-strength" type="number" inputmode="numeric" placeholder="' + (PHY_GENDER === 'male' ? '12' : '40') + '" value="' + (PHY_FORM.strength || '') + '"></div>' +
        '<div class="field" style="margin:10px 0"><label class="field-label">' + (PHY_GENDER === 'male' ? '1000 米（分:秒）' : '800 米（分:秒）') + '</label>' +
          '<input class="input" id="phy-endurance" placeholder="如 4:20" value="' + escAttr(PHY_FORM.endurance || '') + '"></div>' +
      '</div>' +

      '<button class="btn btn-primary btn-block" style="margin-top:12px" id="phy-calc">计算体测总分</button>' +
      '<div id="phy-result" style="margin-top:12px">' + physicalResultHtml() + '</div>' +

      (history.length > 1 ? '<div class="section" style="margin-top:16px"><div class="section-head"><div class="section-title" style="font-size:14px">历史成绩</div>' +
        '<button class="section-more" id="phy-clear">清空</button></div>' +
        history.slice(1, 6).map((h) => '<div class="ledger-row"><div class="l-ico">💪</div>' +
          '<div class="l-main"><div class="l-name">' + h.total.toFixed(1) + ' 分 · ' + phyGrade(h.total).label + '</div>' +
          '<div class="l-time">' + new Date(h.ts).toLocaleDateString('zh-CN') + '</div></div>' +
          '<div class="l-amt in">' + h.items.length + ' 项</div></div>').join('') + '</div>' : '') +

      '<div class="card card-flat" style="margin-top:14px">' +
        '<div class="tiny muted" style="line-height:1.8">评分依据公开的《国家学生体质健康标准》估算，权重：BMI 15%、肺活量 15%、50 米 20%、坐位体前屈 10%、立定跳远 10%、力量 10%、耐力跑 20%。<br>' +
        '各校执行细则可能不同，最终成绩以体育学院测试结果为准。</div>' +
      '</div>' +
      '<div class="tiny muted center" style="padding:16px 0">本工具不联网，不会上传你的身体数据</div>' +
    '</div>';
}

let PHY_GENDER = 'male';
let PHY_FORM = {};
let PHY_LAST = null;

function physicalResultHtml() {
  if (!PHY_LAST) return '';
  const g = phyGrade(PHY_LAST.total);
  return '<div class="card" style="text-align:center;padding:18px">' +
    '<div class="tiny muted">加权总分</div>' +
    '<div style="font-family:var(--serif);font-size:48px;font-weight:800;line-height:1.1;color:' + g.color + '">' + PHY_LAST.total.toFixed(1) + '</div>' +
    '<div style="display:inline-block;margin-top:6px;padding:3px 12px;border-radius:999px;background:var(--paper-3);font-size:12px;font-weight:700;color:' + g.color + '">' + g.label + '</div>' +
    '<div class="divider"></div>' +
    PHY_ITEMS.map((it) => {
      const r = PHY_LAST.items.find((x) => x.id === it.id);
      if (!r) return '';
      return '<div class="bar-row"><div class="bar-label"><span>' + esc(it.name) + (r.value != null ? ' · ' + esc(String(r.value)) + ' ' + it.unit : '') + '</span>' +
        '<span>' + (r.score == null ? '—' : r.score) + ' 分</span></div>' +
        '<div class="bar-track"><i style="width:' + (r.score || 0) + '%;' + ((r.score || 0) < 60 ? 'background:var(--danger)' : '') + '"></i></div></div>';
    }).join('') +
    '<div class="row" style="gap:8px;margin-top:12px">' +
      '<button class="btn btn-sm btn-soft" style="flex:1" id="phy-save">保存成绩</button>' +
      '<button class="btn btn-sm" style="flex:1" id="phy-share">复制结果</button>' +
    '</div>' +
  '</div>';
}

function physicalAfter() {
  $$('[data-gender]').forEach((btn) => {
    btn.onclick = () => {
      PHY_GENDER = btn.getAttribute('data-gender');
      PHY_LAST = null;
      render();
    };
  });
  const calc = $('#phy-calc');
  if (calc) calc.onclick = () => {
    const h = Number(($('#phy-height') || {}).value);
    const w = Number(($('#phy-weight') || {}).value);
    const bmi = h > 0 && w > 0 ? w / Math.pow(h / 100, 2) : null;
    PHY_FORM = {
      height: h || '', weight: w || '',
      vitalCapacity: ($('#phy-vitalCapacity') || {}).value || '',
      sprint50: ($('#phy-sprint50') || {}).value || '',
      sitReach: ($('#phy-sitReach') || {}).value || '',
      longJump: ($('#phy-longJump') || {}).value || '',
      strength: ($('#phy-strength') || {}).value || '',
      endurance: ($('#phy-endurance') || {}).value || ''
    };
    if (!(h > 0 && w > 0)) { toast('请先填写身高和体重'); return; }
    const endurance = parseMinSec(PHY_FORM.endurance);
    const items = [];
    const push = (id, value, score) => items.push({ id, value, score });
    push('bmi', bmi ? bmi.toFixed(1) : null, phyBmiScore(PHY_GENDER, bmi));
    push('vitalCapacity', Number(PHY_FORM.vitalCapacity) || null, phyItemScore(PHY_GENDER, 'vitalCapacity', PHY_FORM.vitalCapacity));
    push('sprint50', Number(PHY_FORM.sprint50) || null, phyItemScore(PHY_GENDER, 'sprint50', PHY_FORM.sprint50));
    push('sitReach', Number(PHY_FORM.sitReach) || null, phyItemScore(PHY_GENDER, 'sitReach', PHY_FORM.sitReach));
    push('longJump', Number(PHY_FORM.longJump) || null, phyItemScore(PHY_GENDER, 'longJump', PHY_FORM.longJump));
    push('strength', Number(PHY_FORM.strength) || null, phyItemScore(PHY_GENDER, 'strength', PHY_FORM.strength));
    push('endurance', endurance, phyItemScore(PHY_GENDER, 'endurance', endurance));
    const weights = { bmi: .15, vitalCapacity: .15, sprint50: .2, sitReach: .1, longJump: .1, strength: .1, endurance: .2 };
    let total = 0;
    let filled = 0;
    for (const it of items) {
      if (it.score != null) { total += it.score * (weights[it.id] || 0); filled++; }
    }
    if (filled < 7) {
      toast('还有 ' + (7 - filled) + ' 项没填，结果仅供参考');
    }
    PHY_LAST = { total: Math.round(total * 10) / 10, items, ts: Date.now() };
    const box = $('#phy-result');
    if (box) box.innerHTML = physicalResultHtml();
    bindPhysicalResult();
    toast('已计算，共 ' + filled + ' 项');
    TB.haptic();
  };
  bindPhysicalResult();
  const again = $('#phy-again');
  if (again) again.onclick = () => {
    const history = Store.get(PHY_STORE_KEY, []);
    if (history[0]) {
      PHY_LAST = history[0];
      const box = $('#phy-result');
      if (box) box.innerHTML = physicalResultHtml();
      bindPhysicalResult();
    }
  };
  const clear = $('#phy-clear');
  if (clear) clear.onclick = async () => {
    if (await confirmBox('清空体测历史', '仅删除本机保存的历史成绩。', '清空')) {
      Store.set(PHY_STORE_KEY, []);
      toast('已清空');
      render();
    }
  };
}

function bindPhysicalResult() {
  const save = $('#phy-save');
  if (save) save.onclick = () => {
    if (!PHY_LAST) return;
    const history = Store.get(PHY_STORE_KEY, []).filter((x) => Math.abs(x.ts - PHY_LAST.ts) > 1000);
    history.unshift(PHY_LAST);
    Store.set(PHY_STORE_KEY, history.slice(0, 12));
    const n = earn(2, '完成体测计算', 'tool', 5);
    toast('成绩已保存' + (n ? ' +2 积分' : ''));
    render();
  };
  const share = $('#phy-share');
  if (share) share.onclick = () => {
    if (!PHY_LAST) return;
    const text = '我的体测估算：' + PHY_LAST.total.toFixed(1) + ' 分（' + phyGrade(PHY_LAST.total).label + '）\n' +
      PHY_ITEMS.map((it) => {
        const r = PHY_LAST.items.find((x) => x.id === it.id);
        return r && r.score != null ? it.name + ' ' + r.score + ' 分' : '';
      }).filter(Boolean).join(' · ') + '\n—— 青大导航 · 贴吧小应用';
    copyText(text);
  };
}

/* ---------- 今天吃什么 ---------- */
const EAT_HISTORY_KEY = 'qdu_nav_eat_history_v1';
let EAT_CAMPUS = 'all';
let EAT_RESULT = null;
let EAT_ROLLING = false;

function eatPool() {
  const f = (DATA.foods && DATA.foods.foods) || [];
  const clean = f.filter((x) => x && x.name && !/(窗口|档口|餐厅|食堂)$/.test(x.name));
  return EAT_CAMPUS === 'all' ? clean : clean.filter((x) => x.campus === EAT_CAMPUS);
}

function eatPage() {
  const pool = eatPool();
  const history = Store.get(EAT_HISTORY_KEY, []);
  return toolTop('今天吃什么', '选择困难症终结者') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="chips">' +
        ['all', '浮山校区', '金家岭校区', '松山校区'].map((c) =>
          '<button class="chip ' + (EAT_CAMPUS === c ? 'active' : '') + '" data-eat-campus="' + escAttr(c) + '">' + (c === 'all' ? '全部校区' : c) + '</button>').join('') +
      '</div>' +
      '<div class="card" style="margin-top:12px;text-align:center;padding:26px 18px;background:linear-gradient(160deg,var(--brand-soft),var(--paper-2));border-color:transparent">' +
        '<div style="font-size:52px;line-height:1">🍽️</div>' +
        '<div id="eat-name" style="font-family:var(--serif);font-size:26px;font-weight:800;margin-top:10px;min-height:36px">' +
          (EAT_RESULT ? esc(EAT_RESULT.name) : '点击下方按钮') + '</div>' +
        '<div id="eat-meta" class="small muted" style="margin-top:4px;min-height:20px">' +
          (EAT_RESULT ? esc(EAT_RESULT.hall + ' · ' + EAT_RESULT.zone + ' · ' + EAT_RESULT.tag) : '从 ' + pool.length + ' 种校园美食中随机') + '</div>' +
        '<button class="btn btn-primary btn-block" style="margin-top:16px" id="eat-roll">' + (EAT_RESULT ? '再摇一次' : '摇一摇，吃什么') + '</button>' +
        '<div class="tiny muted" style="margin-top:8px">' + (EAT_ROLLING ? '正在翻菜单…' : '结果来自青岛大学各食堂菜品') + '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:10px">' +
        '<div class="section-head" style="margin-bottom:4px"><div class="section-title" style="font-size:14px">备选方案</div>' +
          '<div class="section-sub">别纠结太久</div></div>' +
        '<div id="eat-alt">' + eatAltHtml() + '</div>' +
      '</div>' +
      (history.length ? '<div class="section" style="margin-top:16px"><div class="section-head"><div class="section-title" style="font-size:14px">最近吃过</div>' +
        '<button class="section-more" id="eat-clear-history">清空</button></div>' +
        history.slice(0, 5).map((h) => '<div class="ledger-row"><div class="l-ico">🍜</div>' +
          '<div class="l-main"><div class="l-name">' + esc(h.name) + '</div><div class="l-time">' + esc(h.hall) + ' · ' + timeAgo(h.ts) + '</div></div>' +
          '<button class="btn btn-sm btn-soft" data-eat-again="' + escAttr(h.name) + '">再吃</button></div>').join('') + '</div>' : '') +
      '<div class="row" style="gap:8px;margin-top:14px">' +
        '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/tool/canteen">看全部食堂</button>' +
        '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/ai">让 AI 推荐</button>' +
      '</div>' +
      '<div class="tiny muted center" style="padding:16px 0">菜品来自各食堂公开菜单，可能随季节调整</div>' +
    '</div>';
}

function eatAltHtml() {
  const pool = eatPool();
  const picks = [];
  const used = new Set(EAT_RESULT ? [EAT_RESULT.name] : []);
  while (picks.length < 3 && picks.length < pool.length) {
    const x = pool[Math.floor(Math.random() * pool.length)];
    if (!x || used.has(x.name)) continue;
    used.add(x.name);
    picks.push(x);
  }
  return picks.map((x) => '<button class="list-item" style="width:100%;text-align:left" data-eat-pick="' + escAttr(x.name) + '">' +
    '<div class="list-main"><div class="list-title" style="font-size:13px">' + esc(x.name) + '</div>' +
    '<div class="list-desc">' + esc(x.hall) + ' · ' + esc(x.zone) + ' · ' + esc(x.tag) + '</div></div>' +
    '<span class="menu-arrow">吃这个 ›</span></button>').join('') || '<div class="small muted">当前筛选下没有菜品</div>';
}

function pickEat(name) {
  const pool = eatPool();
  if (name) {
    const found = pool.find((x) => x.name === name);
    if (found) {
      EAT_RESULT = found;
      const box = $('#eat-name');
      if (box) box.textContent = found.name;
      const meta = $('#eat-meta');
      if (meta) meta.textContent = found.hall + ' · ' + found.zone + ' · ' + found.tag;
      return;
    }
  }
  if (!pool.length) { toast('当前校区没有菜品'); return; }
  EAT_RESULT = pool[Math.floor(Math.random() * pool.length)];
}

function rollEat() {
  if (EAT_ROLLING) return;
  const pool = eatPool();
  if (!pool.length) { toast('没有可选的菜品'); return; }
  EAT_ROLLING = true;
  const nameEl = $('#eat-name');
  const metaEl = $('#eat-meta');
  const roll = $('#eat-roll');
  let ticks = 0;
  const timer = setInterval(() => {
    const x = pool[Math.floor(Math.random() * pool.length)];
    if (nameEl) nameEl.textContent = x.name;
    if (metaEl) metaEl.textContent = x.hall + ' · ' + x.zone + ' · ' + x.tag;
    ticks++;
    if (ticks >= 12) {
      clearInterval(timer);
      EAT_ROLLING = false;
      EAT_RESULT = pool[Math.floor(Math.random() * pool.length)];
      if (nameEl) nameEl.textContent = EAT_RESULT.name;
      if (metaEl) metaEl.textContent = EAT_RESULT.hall + ' · ' + EAT_RESULT.zone + ' · ' + EAT_RESULT.tag;
      const alt = $('#eat-alt');
      if (alt) alt.innerHTML = eatAltHtml();
      bindEatAlt();
      const history = Store.get(EAT_HISTORY_KEY, []).filter((h) => h.name !== EAT_RESULT.name);
      history.unshift({ name: EAT_RESULT.name, hall: EAT_RESULT.hall, ts: Date.now() });
      Store.set(EAT_HISTORY_KEY, history.slice(0, 10));
      earn(1, '决定吃什么', 'tool', 5);
      TB.haptic();
    }
  }, 70);
  if (roll) roll.textContent = '🎲 再摇一次';
}

/* ---------- 摇一摇决定吃什么 ---------- */
const EAT_GYRO = { on: false, last: null, cool: 0 };

function startEatGyro() {
  if (EAT_GYRO.on || !TB.has('startGyroscope')) return;
  try {
    if (TB.has('canUseGyroscope') && !TB.call('canUseGyroscope')) return;
    TB.call('startGyroscope', {
      interval: 0.05,
      xThreshold: 0.02,
      yThreshold: 0.02,
      zThreshold: 0.02,
      onChange(frame) {
        const now = Date.now();
        if (now - EAT_GYRO.cool < 1800) { EAT_GYRO.last = frame; return; }
        if (EAT_GYRO.last) {
          const d = Math.abs(frame.x - EAT_GYRO.last.x) + Math.abs(frame.y - EAT_GYRO.last.y);
          if (d > 0.3) {
            EAT_GYRO.cool = now;
            EAT_GYRO.last = frame;
            toast('摇到一道新菜');
            rollEat();
            return;
          }
        }
        EAT_GYRO.last = frame;
      },
      fail() { EAT_GYRO.on = false; }
    });
    EAT_GYRO.on = true;
  } catch { EAT_GYRO.on = false; }
}

function stopEatGyro() {
  if (EAT_GYRO.on && TB.has('stopGyroscope')) {
    try { TB.call('stopGyroscope'); } catch { /* noop */ }
  }
  EAT_GYRO.on = false;
  EAT_GYRO.last = null;
}

function eatAfter() {
  const roll = $('#eat-roll');
  if (roll) roll.onclick = () => rollEat();
  if (roll) setTimeout(() => {
    const r = Router.parse();
    if (r.name === 'tool' && r.args[0] === 'eat') {
      try { startEatGyro(); } catch { /* noop */ }
    }
  }, 900);
  $$('[data-eat-campus]').forEach((btn) => {
    btn.onclick = () => { EAT_CAMPUS = btn.getAttribute('data-eat-campus'); EAT_RESULT = null; render(); };
  });
  bindEatAlt();
  $$('[data-eat-again]').forEach((btn) => {
    btn.onclick = () => {
      pickEat(btn.getAttribute('data-eat-again'));
      toast('好，就它了');
    };
  });
  const clear = $('#eat-clear-history');
  if (clear) clear.onclick = () => { Store.set(EAT_HISTORY_KEY, []); toast('已清空'); render(); };
}

function bindEatAlt() {
  $$('[data-eat-pick]').forEach((btn) => {
    btn.onclick = () => {
      pickEat(btn.getAttribute('data-eat-pick'));
      toast('已选定，开吃');
    };
  });
}

/* ---------- 食堂 ---------- */
let CANTEEN_CAMPUS = 'all';
let CANTEEN_AREA = 'all';

function canteenPage() {
  const data = DATA.canteens || {};
  const all = data.canteens || [];
  const list = all.filter((c) =>
    (CANTEEN_CAMPUS === 'all' || c.campus === CANTEEN_CAMPUS) &&
    (CANTEEN_AREA === 'all' || c.area === CANTEEN_AREA));
  const stats = data.canteenStats || {};
  const areas = Array.from(new Set(all.map((c) => c.area))).filter(Boolean);
  const now = nowMinutes();
  const isOpen = (c) => {
    if (c.type === 'flavor') return now >= minutesOf('06:30') && now <= minutesOf('21:30');
    return (now >= minutesOf('06:30') && now <= minutesOf('08:30')) ||
      (now >= minutesOf('10:30') && now <= minutesOf('13:00')) ||
      (now >= minutesOf('16:30') && now <= minutesOf('18:30'));
  };
  return toolTop('食堂指南', stats.total ? stats.total + ' 个食堂 · ' + all.length + ' 个已收录' : '青岛大学食堂') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="card" style="background:linear-gradient(140deg,#7a3f12,#c47a2c);color:#fff;border:0">' +
        '<div class="tiny" style="opacity:.72;letter-spacing:.16em">CANTEEN GUIDE</div>' +
        '<div style="font-size:19px;font-weight:800;margin-top:4px">今天去哪个食堂？</div>' +
        '<div class="tiny" style="opacity:.75;margin-top:5px">基本伙：6:30–8:30 / 10:30–13:00 / 16:30–18:30<br>风味餐厅：6:30–21:30 全天候</div>' +
        '<div class="row" style="gap:8px;margin-top:12px">' +
          '<div style="flex:1;background:rgba(255,255,255,.12);border-radius:10px;padding:7px 10px"><b>' + (stats.total || all.length) + '</b><span style="font-size:9px;opacity:.7;display:block">食堂总数</span></div>' +
          '<div style="flex:1;background:rgba(255,255,255,.12);border-radius:10px;padding:7px 10px"><b>' + (stats.basic || 12) + '</b><span style="font-size:9px;opacity:.7;display:block">基本伙</span></div>' +
          '<div style="flex:1;background:rgba(255,255,255,.12);border-radius:10px;padding:7px 10px"><b>' + (stats.flavor || 9) + '</b><span style="font-size:9px;opacity:.7;display:block">风味餐厅</span></div>' +
        '</div>' +
        (stats.hotline ? '<div class="tiny" style="opacity:.7;margin-top:10px">服务热线：' + esc(stats.hotline) + '</div>' : '') +
      '</div>' +
      '<div class="chips" style="margin-top:12px">' +
        ['all', '浮山校区', '金家岭校区', '松山校区'].map((c) =>
          '<button class="chip ' + (CANTEEN_CAMPUS === c ? 'active' : '') + '" data-canteen-campus="' + escAttr(c) + '">' + (c === 'all' ? '全部校区' : c) + '</button>').join('') +
      '</div>' +
      (areas.length > 1 ? '<div class="chips" style="margin-top:4px">' +
        '<button class="chip ' + (CANTEEN_AREA === 'all' ? 'active' : '') + '" data-canteen-area="all">全部区域</button>' +
        areas.map((a) => '<button class="chip ' + (CANTEEN_AREA === a ? 'active' : '') + '" data-canteen-area="' + escAttr(a) + '">' + esc(a) + '</button>').join('') +
        '</div>' : '') +
      (list.length ? list.map((c) => {
        const open = isOpen(c);
        return '<div class="card" style="margin-top:10px;padding:14px">' +
          '<div class="row"><div style="width:42px;height:42px;border-radius:13px;background:var(--gold-soft);display:grid;place-items:center;font-size:20px">🍚</div>' +
            '<div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:800">' + esc(c.name) + '</div>' +
              '<div class="tiny muted">' + esc(c.campus) + ' · ' + esc(c.area) + ' · ' + (c.type === 'flavor' ? '风味餐厅' : '基本伙') + '</div></div>' +
            '<span class="tag ' + (open ? 'tag-accent' : '') + '">' + (open ? '营业中' : '休息中') + '</span></div>' +
          '<div class="tiny muted" style="margin-top:8px;line-height:1.7">' + esc(c.note || '') + '</div>' +
          '<div class="row" style="gap:6px;margin-top:8px"><span class="tag">' + (c.seats ? esc(String(c.seats)) + ' 座位' : '座位待定') + '</span>' +
            '<span class="tag tag-gold">' + esc(c.dept || '') + '</span></div>' +
          '<div class="hotwords" style="margin-top:8px">' +
            (c.foods || []).slice(0, 7).map((f) => '<span class="chip" style="font-size:10px">' + esc(f) + '</span>').join('') +
            ((c.foods || []).length > 7 ? '<span class="chip" style="font-size:10px">+' + ((c.foods || []).length - 7) + '</span>' : '') +
          '</div>' +
          crowdLineHtml(c.name, null) +
          '<div class="row" style="gap:8px;margin-top:10px">' +
            '<button class="btn btn-sm btn-soft" style="flex:1" data-canteen-detail="' + escAttr(c.name) + '">查看详情</button>' +
            '<button class="btn btn-sm" style="flex:1" data-canteen-map="' + escAttr(c.name) + '">地图导航</button>' +
          '</div>' +
        '</div>';
      }).join('') : emptyBox('🍽️', '这个筛选下没有食堂')) +
      '<div class="tiny muted center" style="padding:18px 0">营业时间与座位数为公开信息，具体以现场为准<br>食堂菜品可能随季节调整</div>' +
    '</div>';
}

function bindCrowdVote(root, canteen, refresh) {
  $$('[data-crowd-vote]', root).forEach((btn) => {
    btn.onclick = async () => {
      if (btn.disabled) return;
      const level = Number(btn.getAttribute('data-crowd-vote'));
      btn.disabled = true;
      const res = await Crowd.report(canteen, level);
      if (res.tooSoon) { toast('你刚上报过，30 分钟后再来'); btn.disabled = false; return; }
      toast(res.ok ? '已记录：' + Crowd.label(level) + '，谢谢分享' : '网络不佳，已先记在本机');
      await refresh(true);
    };
  });
}

function canteenAfter() {
  // 众包拥挤度：先渲染占位，再异步补真实数据（不阻塞首屏）
  Crowd.stats().then((map) => {
    $$('[data-crowd-line]').forEach((el) => {
      const name = el.getAttribute('data-crowd-line');
      if (name) el.outerHTML = crowdLineHtml(name, map[name]);
    });
  });
  $$('[data-canteen-campus]').forEach((btn) => {
    btn.onclick = () => { CANTEEN_CAMPUS = btn.getAttribute('data-canteen-campus'); CANTEEN_AREA = 'all'; render(); };
  });
  $$('[data-canteen-area]').forEach((btn) => {
    btn.onclick = () => { CANTEEN_AREA = btn.getAttribute('data-canteen-area'); render(); };
  });
  $$('[data-canteen-detail]').forEach((btn) => {
    btn.onclick = () => {
      const name = btn.getAttribute('data-canteen-detail');
      const c = ((DATA.canteens || {}).canteens || []).find((x) => x.name === name);
      if (!c) return;
      const body = '<div style="font-size:20px;font-weight:800">' + esc(c.name) + '</div>' +
        '<div class="small muted" style="margin-top:3px">' + esc(c.campus) + ' · ' + esc(c.area) + ' · ' + esc(c.dept) + '</div>' +
        '<div class="divider"></div>' +
        '<div class="row" style="gap:8px"><span class="tag">' + (c.type === 'flavor' ? '风味餐厅' : '基本伙') + '</span>' +
          '<span class="tag tag-gold">' + (c.seats ? esc(String(c.seats)) + ' 座位' : '座位待定') + '</span></div>' +
        '<div class="small muted" style="margin-top:10px;line-height:1.8">' + esc(c.note || '') + '</div>' +
        '<div class="field-label" style="margin-top:12px">招牌菜品</div>' +
        '<div class="hotwords">' + (c.foods || []).map((f) => '<span class="chip">' + esc(f) + '</span>').join('') + '</div>' +
        '<div class="tiny muted" style="margin-top:12px">营业时间：' + (c.type === 'flavor' ? '6:30–21:30' : '6:30–8:30 / 10:30–13:00 / 16:30–18:30') + '</div>' +
        '<div class="field-label" style="margin-top:14px">现在人多吗？<span class="tiny muted">（30 分钟内同学众包）</span></div>' +
        '<div id="crowd-box">' + crowdVoteHtml(c.name, null) + '</div>';
      openModal(modalShell('食堂详情', body,
        '<button class="btn" id="cn-copy">复制名称</button>' +
        '<button class="btn btn-primary" id="cn-map">地图导航</button>'
      ), {
        onMount(card) {
          const copy = card.querySelector('#cn-copy');
          if (copy) copy.onclick = () => copyText(c.name);
          const map = card.querySelector('#cn-map');
          if (map) map.onclick = () => openExternal('https://map.baidu.com/search/' + encodeURIComponent('青岛大学 ' + c.name));
          const box = card.querySelector('#crowd-box');
          const refresh = async (force) => {
            const stats = await Crowd.stats(force);
            if (box) {
              box.innerHTML = crowdVoteHtml(c.name, stats[c.name]);
              bindCrowdVote(card, c.name, refresh);
            }
            const line = document.querySelector('[data-crowd-line="' + (window.CSS && CSS.escape ? CSS.escape(c.name) : c.name.replace(/"/g, '\\"')) + '"]');
            if (line) line.outerHTML = crowdLineHtml(c.name, stats[c.name]);
          };
          bindCrowdVote(card, c.name, refresh);
          Crowd.stats().then((stats) => {
            if (!box) return;
            box.innerHTML = crowdVoteHtml(c.name, stats[c.name]);
            bindCrowdVote(card, c.name, refresh);
          });
        }
      });
    };
  });
  $$('[data-canteen-map]').forEach((btn) => {
    btn.onclick = () => openExternal('https://map.baidu.com/search/' + encodeURIComponent('青岛大学 ' + btn.getAttribute('data-canteen-map')));
  });
}

/* ---------- 官网大全 ---------- */
let SITE_Q = '';

function officialPage() {
  const data = DATA.official || {};
  const groups = data.officialGroups || [];
  const colleges = data.colleges || [];
  const emergency = data.emergency || {};
  const q = SITE_Q.trim().toLowerCase();
  const match = (s) => !q || (s.name + ' ' + (s.desc || '') + ' ' + (s.url || '')).toLowerCase().indexOf(q) >= 0;
  const filtGroups = groups.map((g) => ({ g, sites: (g.sites || []).filter(match) })).filter((x) => x.sites.length);
  const filtColleges = colleges.filter((c) => !q || (c.name + ' ' + (c.category || '')).toLowerCase().indexOf(q) >= 0);
  const em = [
    { label: '校园报警', value: emergency.campusPolice, icon: '🚨' },
    { label: '校医院', value: emergency.health, icon: '🏥' },
    { label: '总机', value: emergency.switchboard, icon: '☎️' },
    { label: '金家岭门卫', value: emergency.gatePhone, icon: '🚪' }
  ].filter((x) => x.value);
  return toolTop('学校官网大全', '官网 · 学院 · 服务入口') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="search-input-wrap">' +
        '<span class="icon">' + ico('search', 17) + '</span>' +
        '<input class="input search-input" id="site-search" placeholder="搜官网、学院或服务…" value="' + escAttr(SITE_Q) + '">' +
      '</div>' +
      '<div class="section" style="margin-top:14px">' +
        '<div class="section-head"><div class="section-title" style="font-size:14px">紧急电话</div>' +
          '<div class="section-sub">建议收藏</div></div>' +
        '<div class="card" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:12px">' +
          em.map((x) => '<button class="list-item" style="border:0;padding:7px 0;text-align:left" data-call="' + escAttr(x.value) + '">' +
            '<span class="menu-ico">' + x.icon + '</span><span class="list-main"><span class="list-title" style="font-size:11px">' + x.label + '</span>' +
            '<span class="list-desc">' + esc(String(x.value).replace(/^[^0-9]*/, '')) + '</span></span></button>').join('') +
        '</div>' +
      '</div>' +
      (filtGroups.length ? filtGroups.map(({ g, sites }) => (
        '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">' + esc(g.name) + '</div>' +
          '<div class="section-sub">' + sites.length + ' 个入口</div></div>' +
          '<div class="menu">' + sites.map((s) => (
            '<button class="menu-item" style="width:100%;text-align:left" data-site="' + escAttr(s.url) + '">' +
              '<span class="menu-ico">' + (s.featured ? '⭐' : '🔗') + '</span>' +
              '<span style="min-width:0;flex:1"><span style="display:block;font-size:13px;font-weight:600">' + esc(s.name) + '</span>' +
              '<span class="tiny muted" style="display:block;margin-top:2px;line-height:1.5">' + esc(s.desc || '') + '</span></span>' +
              '<span class="menu-arrow">↗</span></button>'
          )).join('') + '</div></div>'
      )).join('') : '') +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">学院官网 · ' + filtColleges.length + '</div>' +
        '<div class="section-sub">按学院查官网</div></div>' +
        '<div class="homewords" style="display:flex;flex-wrap:wrap;gap:7px">' +
          filtColleges.map((c) => '<button class="chip" data-site="' + escAttr(c.url) + '">' + esc(c.name.replace('学院', '')) + '</button>').join('') +
        '</div></div>' +
      (!filtGroups.length && !filtColleges.length ? emptyBox('🔍', '没有找到相关入口') : '') +
      '<div class="card card-flat" style="margin-top:14px"><div class="tiny muted" style="line-height:1.8">' +
        '所有链接均指向青岛大学及校内单位官方站点。若发现链接失效，欢迎在校园墙反馈。' +
      '</div></div>' +
      '<div class="tiny muted center" style="padding:16px 0">非官方聚合页 · 以学校官网为准</div>' +
    '</div>';
}

function officialAfter() {
  const input = $('#site-search');
  if (input) input.addEventListener('input', debounce(() => { SITE_Q = input.value; render(); }, 220));
  $$('[data-site]').forEach((btn) => {
    btn.onclick = () => openExternal(btn.getAttribute('data-site'));
  });
  $$('[data-call]').forEach((btn) => {
    btn.onclick = () => {
      const raw = String(btn.getAttribute('data-call')).replace(/[^0-9-]/g, '');
      if (TB.has('callPhone')) TB.call('callPhone', { phone: raw });
      else copyText(raw);
    };
  });
}

/* ---------- 校区 ---------- */
function campusPage() {
  const data = DATA.campus || {};
  const campuses = data.campuses || [];
  const landmarks = data.landmarks || [];
  const map = data.collegeCampusMap || [];
  return toolTop('校区指南', '浮山 · 金家岭 · 松山') +
    '<div class="page" style="padding-top:4px">' +
      campuses.map((c) => (
        '<div class="card" style="margin-bottom:10px">' +
          '<div class="row" style="gap:10px"><div style="width:44px;height:44px;border-radius:14px;background:var(--brand-soft);display:grid;place-items:center;font-size:22px">' + (c.emoji || '🏫') + '</div>' +
            '<div style="flex:1"><div style="font-size:16px;font-weight:800">' + esc(c.name) + ' <span class="tag" style="font-size:9px">' + esc(c.alias || '') + '</span></div>' +
            '<div class="tiny muted" style="margin-top:2px">' + esc(c.address) + ' · 邮编 ' + esc(c.postal || '—') + '</div></div></div>' +
          '<div class="small muted" style="margin-top:8px;line-height:1.75">' + esc(c.desc || '') + '</div>' +
          '<div class="hotwords">' + (c.colleges || []).slice(0, 10).map((x) => '<span class="chip" style="font-size:10px">' + esc(x.replace('学院', '')) + '</span>').join('') + '</div>' +
          '<div class="row" style="gap:8px;margin-top:10px">' +
            '<button class="btn btn-sm btn-soft" style="flex:1" data-campus-map="' + escAttr(c.name) + '">地图</button>' +
            '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/tool/canteen">食堂</button>' +
            '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/tool/life">校车</button>' +
          '</div>' +
        '</div>'
      )).join('') +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">校园地标</div></div>' +
        '<div class="card card-flat" style="padding:2px 14px">' + landmarks.map((l) => (
          '<div class="list-item"><span class="menu-ico">📍</span><div class="list-main"><div class="list-title" style="font-size:13px">' + esc(l.name) + '</div>' +
          '<div class="list-desc">' + esc(l.place) + '</div></div></div>'
        )).join('') + '</div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">学院分布 · ' + map.length + '</div>' +
        '<div class="section-sub">按学院查校区</div></div>' +
        '<div class="card card-flat" style="padding:10px 14px">' + map.map((x) => (
          '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">' +
            '<span class="small" style="flex:1">' + esc(x.college) + '</span>' +
            '<span class="tag">' + esc(x.campus) + '</span></div>'
        )).join('') + '</div></div>' +
      '<div class="tiny muted center" style="padding:18px 0">信息整理自学校官网与公开资料<br>学院分布可能随机构调整变化</div>' +
    '</div>';
}

function campusAfter() {
  $$('[data-campus-map]').forEach((btn) => {
    btn.onclick = () => openExternal('https://map.baidu.com/search/' + encodeURIComponent('青岛大学 ' + btn.getAttribute('data-campus-map')));
  });
}

/* ---------- 校园生活 ---------- */
function lifePage() {
  const life = DATA.life || {};
  const shuttles = life.SHUTTLE || [];
  const lib = life.LIBRARY || {};
  const express = life.EXPRESS || [];
  const now = new Date();
  const cur = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
  const nextOf = (times) => (times || []).slice().sort().find((t) => t > cur) || null;
  return toolTop('校园生活', '校车 · 图书馆 · 快递') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="section" style="margin-top:6px"><div class="section-head"><div class="section-title" style="font-size:15px">🚌 校车时刻</div>' +
        '<div class="section-sub">当前 ' + cur + '</div></div>' +
        (shuttles.length ? shuttles.map((s) => {
          const next = nextOf(s.times);
          return '<div class="card" style="margin-bottom:9px;padding:13px">' +
            '<div class="row"><div style="flex:1;font-size:13px;font-weight:700">' + esc(s.line) + '</div>' +
              (next ? '<span class="tag tag-accent">下一班 ' + next + '</span>' : '<span class="tag">今日已收班</span>') + '</div>' +
            '<div class="hotwords" style="margin-top:8px">' + (s.times || []).map((t) =>
              '<span class="chip" style="font-size:10px;' + (t === next ? 'background:var(--brand);color:#fff;border-color:var(--brand)' : '') + '">' + t + '</span>').join('') + '</div>' +
            (s.demo ? '<div class="tiny muted" style="margin-top:6px">示例时刻，以车队最新公告为准</div>' : '') +
          '</div>';
        }).join('') : emptyBox('🚌', '暂无校车时刻')) +
      '</div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:15px">📚 图书馆</div>' +
        '<div class="section-sub">' + esc(lib.name || '') + '</div></div>' +
        '<div class="card" style="padding:13px">' +
          '<div class="row"><div style="font-size:22px">🕖</div><div style="flex:1"><div style="font-size:13px;font-weight:700">总馆开放 ' + esc(lib.open || '—') + ' – ' + esc(lib.close || '—') + '</div>' +
            '<div class="tiny muted">考试周可能延长，以图书馆通知为准</div></div></div>' +
          '<div class="divider" style="margin:10px 0"></div>' +
          (lib.rooms || []).map((r) => '<div class="row" style="padding:5px 0"><span class="small" style="flex:1">' + esc(r.name) + '</span>' +
            '<span class="tiny muted">' + esc(r.open) + ' – ' + esc(r.close) + '</span></div>').join('') +
          '<div class="tiny muted" style="margin-top:6px">' + (lib.demo ? '示例数据，以图书馆公告为准' : '') + '</div>' +
        '</div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:15px">📦 快递点</div></div>' +
        (express.length ? express.map((e) => (
          '<div class="card" style="margin-bottom:8px;padding:12px 14px;display:flex;gap:10px;align-items:center">' +
            '<div style="font-size:20px">📮</div><div style="flex:1"><div style="font-size:13px;font-weight:700">' + esc(e.name) + '</div>' +
            '<div class="tiny muted" style="margin-top:2px">' + esc(e.place) + ' · ' + esc(e.hours) + '</div></div></div>'
        )).join('') : emptyBox('📦', '暂无快递点信息')) +
        '<div class="tiny muted" style="margin-top:6px">网点与营业时间可能调整，寄取前请电话确认</div></div>' +
      '<div class="row" style="gap:8px;margin-top:12px">' +
        '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/tool/campus">校区指南</button>' +
        '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/tool/official">官网大全</button>' +
      '</div>' +
      '<div class="tiny muted center" style="padding:18px 0">本页部分为示例数据 · 以学校最新公告为准</div>' +
    '</div>';
}

function lifeAfter() {}

/* ---------- 青大知多少 ---------- */
const QUIZ_STATE = { list: [], idx: 0, score: 0, picked: -1, wrong: [], done: false, best: 0 };

function quizStart() {
  const pool = DATA.quiz ? DATA.quiz.slice() : [];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
  }
  QUIZ_STATE.list = pool.slice(0, 10);
  QUIZ_STATE.idx = 0;
  QUIZ_STATE.score = 0;
  QUIZ_STATE.picked = -1;
  QUIZ_STATE.wrong = [];
  QUIZ_STATE.done = false;
  QUIZ_STATE.best = Number(State.data.quizBest) || 0;
  render();
}

function quizPage() {
  const total = DATA.quiz ? DATA.quiz.length : 0;
  if (!QUIZ_STATE.list.length && !QUIZ_STATE.done) {
    return toolTop('青大知多少', '校史 · 校园 · 冷知识') +
      '<div class="page" style="padding-top:4px">' +
        '<div class="card" style="text-align:center;padding:30px 20px;background:linear-gradient(160deg,var(--gold-soft),var(--paper-2));border-color:transparent">' +
          '<div style="font-size:52px">🎯</div>' +
          '<div style="font-family:var(--serif);font-size:24px;font-weight:800;margin-top:8px">青大知多少</div>' +
          '<div class="small muted" style="margin-top:6px;line-height:1.7">从 ' + total + ' 道题中随机抽 10 道<br>测测你对青大的了解</div>' +
          '<div class="row" style="gap:8px;justify-content:center;margin-top:14px">' +
            '<span class="tag">最佳 ' + (Number(State.data.quizBest) || 0) + ' 分</span>' +
            '<span class="tag tag-gold">每日可玩</span>' +
          '</div>' +
          '<button class="btn btn-primary btn-block" style="margin-top:18px" id="quiz-start">开始答题</button>' +
        '</div>' +
        '<div class="card" style="margin-top:10px"><div class="section-head" style="margin-bottom:4px"><div class="section-title" style="font-size:14px">玩法</div></div>' +
          '<div class="small muted" style="line-height:1.9">· 10 道单选题，答对 1 题 +1 积分（每日上限 5 分）<br>· 答完可提交贴吧排行榜<br>· 答错会显示解析，顺便涨知识</div></div>' +
        '<button class="btn btn-soft btn-block" style="margin-top:12px" data-nav="#/home">先逛逛首页</button>' +
      '</div>';
  }
  if (QUIZ_STATE.done) return quizResultPage();
  const q = QUIZ_STATE.list[QUIZ_STATE.idx];
  const picked = QUIZ_STATE.picked;
  const answered = picked >= 0;
  return toolTop('青大知多少', '第 ' + (QUIZ_STATE.idx + 1) + ' / ' + QUIZ_STATE.list.length + ' 题',
      '<button class="icon-btn" id="quiz-quit" aria-label="退出">✕</button>') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="bar-track" style="margin:6px 0 14px"><i style="width:' + Math.round((QUIZ_STATE.idx + (QUIZ_STATE.picked >= 0 ? 1 : 0)) / QUIZ_STATE.list.length * 100) + '%"></i></div>' +
      '<div class="card" style="padding:16px">' +
        '<div class="tiny muted">单选题 · ' + (QUIZ_STATE.idx + 1) + '/' + QUIZ_STATE.list.length + '</div>' +
        '<div style="font-size:16px;font-weight:800;line-height:1.6;margin-top:6px">' + esc(q.q) + '</div>' +
        '<div style="margin-top:12px">' + (q.o || []).map((o, i) => {
          let cls = '';
          if (answered) {
            if (i === q.a) cls = 'correct';
            else if (i === picked) cls = 'wrong';
          }
          return '<button class="quiz-option ' + cls + '" data-quiz-opt="' + i + '" ' + (answered ? 'disabled' : '') + '>' +
            String.fromCharCode(65 + i) + '. ' + esc(o) + '</button>';
        }).join('') + '</div>' +
        (answered ? '<div class="callout" style="margin-top:10px;background:var(--paper-3);border-left:3px solid ' +
          (picked === q.a ? 'var(--accent)' : 'var(--danger)') + ';padding:10px 12px;border-radius:8px">' +
          '<b style="font-size:12px">' + (picked === q.a ? '✅ 答对了' : '❌ 答错了，正确答案：' + String.fromCharCode(65 + q.a)) + '</b>' +
          '<div class="small muted" style="margin-top:5px;line-height:1.7">' + esc(q.e || '') + '</div></div>' : '') +
      '</div>' +
      (answered ? '<button class="btn btn-primary btn-block" style="margin-top:12px" id="quiz-next">' +
        (QUIZ_STATE.idx >= QUIZ_STATE.list.length - 1 ? '查看成绩' : '下一题') + '</button>' : '') +
      '<div class="tiny muted center" style="padding:16px 0">题目来自青大校史与校园常识</div>' +
    '</div>';
}

function quizResultPage() {
  const score = QUIZ_STATE.score;
  const total = QUIZ_STATE.list.length || 10;
  const pct = Math.round(score / total * 100);
  const grade = pct >= 90 ? '青大百事通' : pct >= 70 ? '校园老司机' : pct >= 50 ? '入门青大人' : '还需逛逛校园';
  const best = Math.max(Number(State.data.quizBest) || 0, score);
  return toolTop('答题结果', score + ' / ' + total) +
    '<div class="page" style="padding-top:4px">' +
      '<div class="card" style="text-align:center;padding:24px 18px;background:linear-gradient(160deg,var(--brand-soft),var(--paper-2));border-color:transparent">' +
        '<div style="font-size:44px">' + (pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : pct >= 50 ? '👍' : '📖') + '</div>' +
        '<div style="font-family:var(--serif);font-size:42px;font-weight:800;margin-top:6px">' + score + '<span style="font-size:18px;color:var(--ink-3)"> / ' + total + '</span></div>' +
        '<div style="font-size:14px;font-weight:700;margin-top:4px">' + grade + '</div>' +
        '<div class="tiny muted" style="margin-top:6px">最佳成绩 ' + best + ' 分 · 正确率 ' + pct + '%</div>' +
        '<button class="btn btn-primary btn-block" style="margin-top:16px" id="quiz-again">再来一局</button>' +
      '</div>' +
      (QUIZ_STATE.wrong.length ? '<div class="section" style="margin-top:14px"><div class="section-head"><div class="section-title" style="font-size:14px">错题回顾 · ' + QUIZ_STATE.wrong.length + '</div></div>' +
        QUIZ_STATE.wrong.map((w) => '<div class="card" style="margin-bottom:8px;padding:12px 14px">' +
          '<div style="font-size:13px;font-weight:700;line-height:1.6">' + esc(w.q) + '</div>' +
          '<div class="small" style="margin-top:5px;color:var(--accent)">正确答案：' + esc((w.o || [])[w.a] || '') + '</div>' +
          '<div class="tiny muted" style="margin-top:4px;line-height:1.7">' + esc(w.e || '') + '</div></div>').join('') + '</div>' : '') +
      '<div class="row" style="gap:8px;margin-top:12px">' +
        '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/rank">看排行榜</button>' +
        '<button class="btn btn-sm btn-soft" style="flex:1" data-nav="#/home">回首页</button>' +
      '</div>' +
      '<div class="tiny muted center" style="padding:16px 0">题目持续补充中 · 欢迎在校园墙投稿题目</div>' +
    '</div>';
}

function quizAfter() {
  const start = $('#quiz-start');
  if (start) start.onclick = quizStart;
  const quit = $('#quiz-quit');
  if (quit) quit.onclick = async () => {
    if (await confirmBox('退出答题', '当前进度不会保存，确定退出？', '退出')) {
      QUIZ_STATE.list = [];
      QUIZ_STATE.done = false;
      render();
    }
  };
  $$('[data-quiz-opt]').forEach((btn) => {
    btn.onclick = () => {
      if (QUIZ_STATE.picked >= 0) return;
      const i = Number(btn.getAttribute('data-quiz-opt'));
      const q = QUIZ_STATE.list[QUIZ_STATE.idx];
      QUIZ_STATE.picked = i;
      if (i === q.a) {
        QUIZ_STATE.score++;
        const n = earn(1, '答对校史题', 'quiz', 5);
        if (n) addPointsToast(n, '答题');
        TB.haptic();
      } else {
        QUIZ_STATE.wrong.push(q);
      }
      render();
    };
  });
  const next = $('#quiz-next');
  if (next) next.onclick = () => {
    if (QUIZ_STATE.idx >= QUIZ_STATE.list.length - 1) {
      QUIZ_STATE.done = true;
      const best = Math.max(Number(State.data.quizBest) || 0, QUIZ_STATE.score);
      State.data.quizBest = best;
      State.save();
      Rank.sync(true);
      render();
      return;
    }
    QUIZ_STATE.idx++;
    QUIZ_STATE.picked = -1;
    render();
  };
  const again = $('#quiz-again');
  if (again) again.onclick = quizStart;
}

/* ---------- FAQ ---------- */
let FAQ_Q = '';
let FAQ_OPEN = false;

function faqPage() {
  const q = FAQ_Q.trim().toLowerCase();
  let list = FAQ.filter((f) => !q || (f.q + ' ' + (f.a || '') + ' ' + (f.patterns || []).join(' ')).toLowerCase().indexOf(q) >= 0);
  if (!q && !FAQ_OPEN) list = list.slice(0, 10);
  return toolTop('校园问答', '30 个高频问题 · 随时问 AI') +
    '<div class="page" style="padding-top:4px">' +
      '<div class="search-input-wrap">' +
        '<span class="icon">' + ico('search', 17) + '</span>' +
        '<input class="input search-input" id="faq-search" placeholder="问点什么：熄灯 / VPN / 转专业…" value="' + escAttr(FAQ_Q) + '">' +
      '</div>' +
      '<div class="card" style="margin-top:10px;background:linear-gradient(120deg,var(--brand-soft),var(--paper-2));border-color:transparent">' +
        '<div class="row" style="gap:10px"><div style="font-size:22px">🤖</div>' +
        '<div style="flex:1"><div style="font-size:13px;font-weight:700">没找到答案？直接问助手</div>' +
        '<div class="tiny muted">支持课表、空教室、吃饭、通知、办事流程</div></div>' +
        '<button class="btn btn-sm btn-primary" data-nav="#/ai">去问</button></div>' +
      '</div>' +
      '<div class="section" style="margin-top:16px">' +
        '<div class="section-head"><div class="section-title" style="font-size:14px">' + (q ? '搜索结果' : '大家常问') + ' · ' + list.length + '</div>' +
          (!q && FAQ.length > 10 ? '<button class="section-more" id="faq-toggle">' + (FAQ_OPEN ? '收起' : '全部 ' + FAQ.length + ' 条') + '</button>' : '') + '</div>' +
        '<div class="card card-flat" style="padding:2px 14px" id="faq-list">' + faqListHtml(list) + '</div>' +
      '</div>' +
      '<div class="tiny muted center" style="padding:16px 0">答案整理自学校公开信息与 QDU-Wiki<br>如与最新规定不符，以学校通知为准</div>' +
    '</div>';
}

function faqListHtml(list) {
  if (!list.length) return emptyBox('🤔', '没有匹配的问题，试试问 AI');
  return list.map((f) => (
    '<button class="list-item" style="width:100%;text-align:left" data-faq="' + escAttr(f.id) + '">' +
      '<span class="menu-ico">💬</span><span class="list-main"><span class="list-title" style="font-size:13px">' + esc(f.q) + '</span>' +
      '<span class="list-desc">' + esc(String(f.a || '').slice(0, 64)) + '…</span></span>' +
      '<span class="menu-arrow">›</span></button>'
  )).join('');
}

function openFaqAnswer(idOrQuestion) {
  const f = FAQ.find((x) => x.id === idOrQuestion) || FAQ.find((x) => x.q === idOrQuestion);
  if (!f) { Router.go('#/tool/faq'); return; }
  const body = '<div style="font-size:17px;font-weight:800;line-height:1.5">' + esc(f.q) + '</div>' +
    '<div class="divider"></div>' +
    '<div class="small" style="line-height:1.95;white-space:pre-wrap">' + esc(f.a || '') + '</div>' +
    (f.source ? '<div class="source" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--line);font-size:10px;color:var(--ink-3)">来源：' + esc(f.source) + '</div>' : '');
  openModal(modalShell('校园问答', body,
    '<button class="btn" id="faq-copy">复制答案</button>' +
    '<button class="btn btn-primary" id="faq-ai">继续问 AI</button>'
  ), {
    onMount(card) {
      const copy = card.querySelector('#faq-copy');
      if (copy) copy.onclick = () => copyText(f.q + '\n' + (f.a || ''));
      const ai = card.querySelector('#faq-ai');
      if (ai) ai.onclick = () => { closeModal(); Router.go('#/ai?q=' + encodeURIComponent(f.q)); };
    }
  });
}

function faqAfter() {
  const input = $('#faq-search');
  if (input) {
    input.addEventListener('input', debounce(() => {
      FAQ_Q = input.value;
      const q = FAQ_Q.trim().toLowerCase();
      let list = FAQ.filter((f) => !q || (f.q + ' ' + (f.a || '') + ' ' + (f.patterns || []).join(' ')).toLowerCase().indexOf(q) >= 0);
      if (!q && !FAQ_OPEN) list = list.slice(0, 10);
      const box = $('#faq-list');
      if (box) box.innerHTML = faqListHtml(list);
      bindFaqItems();
    }, 200));
  }
  const toggle = $('#faq-toggle');
  if (toggle) toggle.onclick = () => { FAQ_OPEN = !FAQ_OPEN; render(); };
  bindFaqItems();
}

function bindFaqItems() {
  $$('[data-faq]').forEach((btn) => {
    btn.onclick = () => openFaqAnswer(btn.getAttribute('data-faq'));
  });
}

/* ---------- 排行榜 ---------- */
let RANK_DATA = null;
let RANK_SELF = null;
let RANK_BUSY = false;

function rankPage() {
  const inApp = TB.isInApp && TB.has('getRankList');
  const rows = (RANK_DATA && (RANK_DATA.rank_list || RANK_DATA.list)) || [];
  return '<div class="detail-top">' +
      '<button class="icon-btn" data-nav="back" aria-label="返回">' + ico('back', 18) + '</button>' +
      '<div class="grow"><div class="detail-top-title" style="opacity:1">贡献排行榜</div></div>' +
      '<button class="icon-btn" id="rank-refresh" aria-label="刷新">' + ico('refresh', 16) + '</button>' +
    '</div>' +
    '<div class="page" style="padding-top:4px">' +
      '<div class="card" style="background:linear-gradient(140deg,#6b4a12,#c08a1a);color:#fff;border:0">' +
        '<div class="row"><div><div class="tiny" style="opacity:.7;letter-spacing:.16em">CONTRIBUTION</div>' +
          '<div style="font-size:20px;font-weight:800;margin-top:3px">校园贡献榜</div>' +
          '<div class="tiny" style="opacity:.72;margin-top:4px">签到 · 发帖 · 回复 · 答题 · 记录</div></div>' +
          '<div style="margin-left:auto;text-align:right"><div style="font-family:var(--serif);font-size:34px;font-weight:800;line-height:1">' + fmtNum(State.data.points) + '</div>' +
          '<div class="tiny" style="opacity:.7">我的积分</div></div></div>' +
        (RANK_SELF ? '<div class="tiny" style="margin-top:10px;opacity:.8">当前排名：第 ' + (RANK_SELF.rank || '—') + ' 名' + (RANK_SELF.score != null ? ' · ' + RANK_SELF.score + ' 分' : '') + '</div>' : '') +
      '</div>' +
      (!inApp ? '<div class="card" style="margin-top:10px;text-align:center;padding:20px">' +
        '<div style="font-size:30px">🏆</div><div style="font-size:13px;font-weight:700;margin-top:6px">在贴吧 App 内查看完整排行榜</div>' +
        '<div class="small muted" style="margin-top:4px">端外只能查看自己的贡献分</div></div>' : '') +
      (inApp && RANK_BUSY ? '<div class="sk" style="height:120px;margin-top:10px"></div>' : '') +
      (inApp && !RANK_BUSY && !rows.length ? '<div class="card" style="margin-top:10px;text-align:center;padding:22px">' +
        '<div style="font-size:26px">🌱</div><div class="small muted" style="margin-top:6px">排行榜还没人，去签到抢第一</div></div>' : '') +
      (rows.length ? '<div class="card" style="margin-top:10px;padding:4px 14px">' +
        rows.slice(0, 30).map((r, i) => (
          '<div class="rank-item">' +
            '<div class="rank-no ' + (i < 3 ? 'p' + (i + 1) : '') + '">' + (r.rank || i + 1) + '</div>' +
            '<div class="c-avatar" style="width:30px;height:30px;font-size:11px">' + (r.user_avatar ? '<img src="' + escAttr(r.user_avatar) + '" alt="">' : esc(String(r.user_name || '同学').slice(0, 1))) + '</div>' +
            '<div><div class="rank-name">' + esc(r.user_name || '同学') + '</div>' +
            '<div class="rank-msg">' + (r.user_msg ? esc(r.user_msg) : '校园建设者') + '</div></div>' +
            '<div class="rank-score">' + fmtNum(r.score) + '<span> 分</span></div>' +
          '</div>'
        )).join('') + '</div>' : '') +
      '<div class="card card-flat" style="margin-top:12px"><div class="tiny muted" style="line-height:1.8">' +
        '积分获取：每日签到 +2、发帖 +5、回复 +2、点赞 +1、答题 +1、记账/工具 +1（均有每日上限）。<br>' +
        '排行榜需应用在贴吧开放平台开启后方可显示；数据由贴吧提供。' +
      '</div></div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:12px" data-nav="#/home">去签到赚积分</button>' +
    '</div>';
}

function rankAfter() {
  const refresh = $('#rank-refresh');
  if (refresh) refresh.onclick = () => { RANK_DATA = null; RANK_BUSY = false; loadRank(); };
  if (!RANK_DATA && !RANK_BUSY) loadRank();
}

async function loadRank() {
  if (!TB.isInApp || !TB.has('getRankList')) return;
  RANK_BUSY = true;
  try {
    const data = await Rank.list(4, 1, 30);
    RANK_DATA = data || null;
  } catch { RANK_DATA = null; }
  try { RANK_SELF = await Rank.self(4); } catch { RANK_SELF = null; }
  RANK_BUSY = false;
  if (Router.parse().name === 'rank') render();
}

/* ---------- 关于 ---------- */
function aboutPage() {
  return '<div class="detail-top">' +
      '<button class="icon-btn" data-nav="back" aria-label="返回">' + ico('back', 18) + '</button>' +
      '<div class="grow"><div class="detail-top-title" style="opacity:1">关于青大导航</div></div>' +
    '</div>' +
    '<div class="page" style="padding-top:4px">' +
      '<div class="card" style="text-align:center;padding:24px 18px">' +
        '<div style="width:64px;height:64px;border-radius:18px;margin:0 auto;background:var(--brand);color:#fff;display:grid;place-items:center;font-family:var(--serif);font-size:28px;font-weight:800">导</div>' +
        '<div style="font-family:var(--serif);font-size:22px;font-weight:800;margin-top:10px">青大导航</div>' +
        '<div class="tiny muted" style="margin-top:3px">贴吧小应用 · v1.12.0</div>' +
        '<div class="small muted" style="margin-top:8px;line-height:1.7">把课表、空教室、校园墙、记账、绩点<br>装进一个贴吧小应用</div>' +
        '<div class="row" style="gap:8px;justify-content:center;margin-top:12px">' +
          '<span class="tag">非官方</span><span class="tag tag-gold">公益开源</span><span class="tag tag-accent">数据本地优先</span>' +
        '</div>' +
      '</div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">功能一览</div></div>' +
        '<div class="card card-flat" style="padding:14px"><div class="small" style="line-height:2">' +
          '🗓️ 我的课表 / 全校课表 / 空教室 / 校历<br>' +
          '🧱 校园墙 / 发帖 / 回复 / 投票 / 点赞<br>' +
          '📈 绩点计算 / 目标反推<br>' +
          '🧮 生活费记账 / 预算 / 分类统计<br>' +
          '💪 体测成绩计算 / 历史记录<br>' +
          '🍜 今天吃什么 / 食堂指南<br>' +
          '🏛️ 官网大全 / 校区指南 / 校车 / 图书馆<br>' +
          '🎯 青大知多少 / 校园问答 / 智能助手<br>' +
          '🏆 贡献积分 / 排行榜 / 云同步' +
        '</div></div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">数据来源</div></div>' +
        '<div class="card card-flat" style="padding:14px"><div class="tiny muted" style="line-height:1.9">' +
          '· 课程与教室：青岛大学教务处课程总表（公开页面整理）<br>' +
          '· 通知与校历：青岛大学教务处官网<br>' +
          '· 食堂、官网、校区、校车：学校官网与公开资料<br>' +
          '· 问答与校史题：QDU-Wiki 百科与公开资料<br>' +
          '· 校园墙：QDU 公共社区（Supabase）<br>' +
          '· 访问统计与点赞：QDU Nav 计数服务（Deno KV）<br>' +
          '· 云同步与排行榜：百度贴吧开放能力' +
        '</div></div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">致谢</div></div>' +
        '<div class="card card-flat" style="padding:14px"><div class="tiny muted" style="line-height:1.9">' +
          '感谢青岛大学教务处公开课程与通知数据；<br>' +
          '感谢 QDU-Wiki、QDU-Nav 全体贡献者与测试同学；<br>' +
          '感谢百度贴吧小应用平台提供的开放能力；<br>' +
          '以及所有在校园墙认真回答问题的同学。' +
        '</div></div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">免责声明</div></div>' +
        '<div class="card card-flat" style="padding:14px"><div class="tiny muted" style="line-height:1.9">' +
          '本应用为在校学生自发制作的公益工具，与青岛大学官方无关。课程、通知、校历、食堂、校车等信息均来自公开渠道，可能存在延迟或误差，请以学校官方发布为准。' +
          '用户发布的校园墙内容仅代表发布者本人，管理员会处理违规内容。请勿在应用内填写身份证号、密码等敏感信息。' +
        '</div></div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title" style="font-size:14px">开源与反馈</div></div>' +
        '<div class="menu">' +
          '<button class="menu-item" style="width:100%;text-align:left" data-open="https://github.com/iceoftea/QDU-Nav"><span class="menu-ico">🐙</span><span style="flex:1">GitHub 仓库</span><span class="menu-arrow">↗</span></button>' +
          '<button class="menu-item" style="width:100%;text-align:left" data-open="https://github.com/iceoftea/QDU-Wiki"><span class="menu-ico">📖</span><span style="flex:1">QDU-Wiki 百科</span><span class="menu-arrow">↗</span></button>' +
          '<button class="menu-item" style="width:100%;text-align:left" data-open="https://tieba.baidu.com/f?kw=%E9%9D%92%E5%B2%9B%E5%A4%A7%E5%AD%A6"><span class="menu-ico">💬</span><span style="flex:1">去青大贴吧反馈</span><span class="menu-arrow">↗</span></button>' +
          '<button class="menu-item" style="width:100%;text-align:left" id="about-copy"><span class="menu-ico">🔗</span><span style="flex:1">复制应用链接</span><span class="menu-arrow">›</span></button>' +
          (TB.has('closePage') ? '<button class="menu-item" style="width:100%;text-align:left" id="about-close"><span class="menu-ico">👋</span><span style="flex:1">关闭小应用，返回贴吧</span><span class="menu-arrow">›</span></button>' : '') +
        '</div></div>' +
      '<div class="tiny muted center" style="padding:22px 0 12px">Made with ❤️ by QDU students<br>数据每日更新 · 课程 ' + fmtNum(DATA.stats.courses) + ' 条</div>' +
    '</div>';
}

function aboutAfter() {
  $$('[data-open]').forEach((btn) => {
    btn.onclick = () => openExternal(btn.getAttribute('data-open'));
  });
  const copy = $('#about-copy');
  if (copy) copy.onclick = () => copyText('https://iceoftea.github.io/QDU-Nav/');
  const close = $('#about-close');
  if (close) close.onclick = () => TB.call('closePage');
}

/* ---------- 页面注册 ---------- */
Pages.rank = rankPage;
Pages.rank.after = rankAfter;
Pages.about = aboutPage;
Pages.about.after = aboutAfter;
