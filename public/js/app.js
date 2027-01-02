import { buildPracticalReading, hexagramPerspectives, zhouyiFocus } from './practical-reading.js';
import { TOPICS } from './reading-topics.js';
import {
  STEMS,
  BRANCHES,
  YUEJIANG_INFO,
  getCalendarSnapshot,
} from './engines/calendar.js';
import {
  LINE_POSITIONS,
  tossThreeCoins,
  buildZhouYiReading,
  castZhouYiQuick,
} from './engines/zhouyi.js';
import {
  castMeihuaByTime,
  castMeihuaByNumbers,
} from './engines/meihua.js';
import {
  castXiaoLiuRenByTime,
  castXiaoLiuRenByNumbers,
} from './engines/xiaoliuren.js';
import { castDaLiuRen } from './engines/daliuren.js';
import { drawFortuneStick } from './engines/lingqian.js';
import { drawTarot } from './engines/tarot.js';
import {
  loadPrefs,
  savePrefs,
  triggerHaptic,
  syncStatusBar,
  initShakeListener,
  requestMotionPermissionIfNeeded,
  registerOfflinePwa,
} from './mobile-bridge.js';

const HISTORY_KEY = 'suangua_history_v2';

const SYSTEM_LABELS = {
  zhouyi: '周易六十四卦',
  meihua: '梅花易数',
  xiaoliuren: '小六壬',
  daliuren: '大六壬',
  lingqian: '每日灵签',
  tarot: '塔罗占卜',
};

const state = {
  activeTab: 'today',
  activeSystem: 'zhouyi',
  zhouyiThrows: [],
  currentReading: null,
  history: loadHistory(),
  prefs: loadPrefs(),
};

const els = {
  heroSolar: document.getElementById('hero-solar'),
  heroHour: document.getElementById('hero-hour'),
  heroLunar: document.getElementById('hero-lunar'),
  heroGanZhi: document.getElementById('hero-ganzhi'),
  heroYueJiang: document.getElementById('hero-yuejiang'),
  todaySummaryCard: document.getElementById('today-summary-card'),
  todaySummaryBody: document.getElementById('today-summary-body'),
  btnViewTodayDetail: document.getElementById('btn-view-today-detail'),
  ritualPanel: document.getElementById('ritual-panel'),
  resultPanel: document.getElementById('result-panel'),
  historySummaryText: document.getElementById('history-summary-text'),
  historyList: document.getElementById('history-list'),
  btnClearHistory: document.getElementById('btn-clear-history'),
  toggleHaptics: document.getElementById('toggle-haptics'),
  toggleShake: document.getElementById('toggle-shake'),
  themeLightBtn: document.getElementById('theme-light-btn'),
  themeDarkBtn: document.getElementById('theme-dark-btn'),
  toast: document.getElementById('toast'),
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function luckClass(luck = '') {
  if (luck.includes('大吉') || luck.includes('上上') || luck.includes('上吉')) return 'good';
  if (luck.includes('下') || luck.includes('凶') || luck.includes('慎')) return 'warn';
  return '';
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 1800);
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history.slice(0, 60)));
  } catch {
    // ignore
  }
  updateTodayDashboard();
  renderHistoryList();
}

function getTodayDateKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function extractReadingBrief(reading) {
  if (!reading) return { luck: '', brief: '' };
  if (reading.system === 'zhouyi') {
    return { luck: reading.primary?.luck || '中平', brief: reading.primary?.summary || '' };
  }
  if (reading.system === 'meihua') {
    return { luck: reading.primaryTiYong?.luck || '中平', brief: reading.primaryTiYong?.detail || '' };
  }
  if (reading.system === 'xiaoliuren') {
    return { luck: reading.finalGod?.luck || '中平', brief: reading.finalGod?.meaning || '' };
  }
  if (reading.system === 'daliuren') {
    return { luck: reading.tone || '中平', brief: reading.methodGuide?.meaning || reading.analysis || '' };
  }
  if (reading.system === 'lingqian') {
    return { luck: reading.stick?.level || '中平签', brief: reading.stick?.jieYue || reading.stick?.meaning || '' };
  }
  if (reading.system === 'tarot') {
    const first = reading.cards?.[0];
    return {
      luck: first ? `${first.orientation}` : '指引',
      brief: first?.interpretation || reading.synthesis || '',
    };
  }
  return { luck: '', brief: '' };
}

function pushHistory(reading) {
  const { luck, brief } = extractReadingBrief(reading);
  const entry = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    dateKey: getTodayDateKey(),
    time: new Date().toLocaleString('zh-CN', { hour12: false }),
    system: reading.system,
    title: reading.title,
    luck,
    brief,
    question: '',
    reading,
  };
  state.history.unshift(entry);
  state.history = state.history.slice(0, 60);
  saveHistory();
  return entry;
}

function updateCalendarUI() {
  const cal = getCalendarSnapshot(new Date());
  els.heroSolar.textContent = cal.solarText;
  els.heroLunar.textContent = cal.lunar.lunarText;
  els.heroGanZhi.textContent = cal.ganZhiLine;
  els.heroYueJiang.textContent = `月将 · ${cal.yueJiang.branch}（${cal.yueJiang.name}）`;
  els.heroHour.textContent = `${cal.timeText} · ${cal.hourGZ.label}`;
}

function updateTodayDashboard() {
  const todayKey = getTodayDateKey();
  const todayItems = state.history.filter((h) => h.dateKey === todayKey);

  if (todayItems.length > 0) {
    const latest = todayItems[0];
    els.todaySummaryCard.classList.remove('hidden');
    els.todaySummaryBody.innerHTML = `
      <div class="muted">${escapeHtml(SYSTEM_LABELS[latest.system] || latest.system)} · ${escapeHtml(latest.time)}</div>
      <div style="font-family:var(--font-serif);font-size:18px;font-weight:700;margin:4px 0;">${escapeHtml(latest.title)}</div>
      ${latest.question ? `<div class="muted">所问：${escapeHtml(latest.question)}</div>` : ''}
    `;
    els.btnViewTodayDetail.onclick = () => {
      triggerHaptic('light');
      openHistoryItem(latest);
    };
  } else {
    els.todaySummaryCard.classList.add('hidden');
  }
}

function applyTheme(theme) {
  const t = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', t);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'dark' ? '#0c1220' : '#edf3fa');
  els.themeLightBtn.classList.toggle('active', t === 'light');
  els.themeDarkBtn.classList.toggle('active', t === 'dark');
  els.themeLightBtn.setAttribute('aria-pressed', String(t === 'light'));
  els.themeDarkBtn.setAttribute('aria-pressed', String(t === 'dark'));
  syncStatusBar(t);
}

function switchTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.tab-view').forEach((v) => v.classList.remove('active'));
  const target = document.getElementById(`view-${tabName}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-item').forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle('active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  if (tabName === 'history') renderHistoryList();
  if (tabName === 'today') updateTodayDashboard();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function switchSystem(system, resetResult = true) {
  state.activeSystem = system;
  document.querySelectorAll('.sys-chip').forEach((btn) => {
    const active = btn.dataset.system === system;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
    if (active) btn.scrollIntoView({ block: 'nearest', inline: 'center' });
  });
  if (resetResult) {
    state.zhouyiThrows = [];
    clearReading();
  }
  renderRitualPanel();
}

function renderRitualPanel() {
  const sys = state.activeSystem;
  const cal = getCalendarSnapshot(new Date());

  els.ritualPanel.dataset.system = sys;
  const emblem = `<svg class="icon ritual-icon" aria-hidden="true"><use href="#i-${escapeHtml(sys)}"/></svg>`;

  if (sys === 'zhouyi') {
    const count = state.zhouyiThrows.length;
    const last = state.zhouyiThrows[count - 1];
    const coinsData = last
      ? last.coins.map((c) => ({
          isYang: c === 3,
          src: c === 3 ? './assets/coins/coin-back.png' : './assets/coins/coin-front.png',
          label: c === 3 ? '背 · 阳' : '字 · 阴',
        }))
      : [
          { isYang: false, src: './assets/coins/coin-front.png', label: '乾隆通宝' },
          { isYang: true, src: './assets/coins/coin-back.png', label: '满文铜背' },
          { isYang: false, src: './assets/coins/coin-front.png', label: '乾隆通宝' },
        ];

    els.ritualPanel.innerHTML = `
      <div class="ritual-header">
        ${emblem}
        <h2>周易六十四卦</h2>
        <p class="muted">${state.prefs.shake ? '点按按钮或轻摇手机' : '点按下方按钮'}，从初爻起，六次成卦。</p>
        <div class="controls-row">
          <button id="btn-toss-once" class="btn btn-primary" ${count >= 6 ? 'disabled' : ''}>
            ${count < 6 ? `摇第 ${count + 1} 爻` : '六爻已成'}
          </button>
          <button id="btn-toss-quick" class="btn btn-soft">一键起卦</button>
        </div>
      </div>
      <div class="coins-stage">
        ${coinsData
          .map(
            (coin, i) => `
          <div class="coin-slot">
            <img id="coin-${i}" class="coin-img" src="${coin.src}" alt="${coin.label}" />
            <span class="coin-caption ${coin.isYang ? 'is-yang' : ''}">${coin.label}</span>
          </div>
        `
          )
          .join('')}
      </div>
      <div class="progress-heading">
        <span>起卦进度 · ${count} / 6</span>
        <button id="btn-toss-reset" class="link-btn" ${count ? '' : 'disabled'}>重新开始</button>
      </div>
      <div class="throw-progress" aria-label="六爻进度">
        ${LINE_POSITIONS.map((pos, i) => {
          const t = state.zhouyiThrows[i];
          const status = t ? (t.moving ? 'moving' : 'done') : (i === count ? 'current' : '');
          return `<div class="throw-chip ${status}">
            <span>${pos}</span>
            <span class="yao-line ${t?.bit === 0 ? 'yin' : ''}" aria-hidden="true"></span>
            <span>${t ? t.label : i === count ? '待摇' : '—'}</span>
          </div>`;
        }).join('')}
      </div>
    `;

    document.getElementById('btn-toss-once').onclick = () => performZhouYiStep();
    document.getElementById('btn-toss-quick').onclick = () => {
      triggerHaptic('medium');
      const reading = castZhouYiQuick();
      state.zhouyiThrows = reading.throws;
      renderRitualPanel();
      animateCoins();
      showReading(reading, true);
      triggerHaptic('success');
    };
    document.getElementById('btn-toss-reset').onclick = () => {
      triggerHaptic('light');
      state.zhouyiThrows = [];
      clearReading();
      renderRitualPanel();
    };
  } else if (sys === 'meihua') {
    els.ritualPanel.innerHTML = `
      <div class="ritual-header">
        ${emblem}
        <div>
          <h2>梅花易数</h2>
          <p class="muted">结合当月月令卦气旺衰、互变体用生克与八卦万物类象综合断事。</p>
        </div>
        <div class="controls-row">
          <button id="btn-mh-time" class="btn btn-primary">当前时间起卦</button>
        </div>
      </div>
      <div class="controls-row">
        <input id="mh-n1" class="input-inline" type="number" min="1" max="9999" placeholder="上卦数" />
        <input id="mh-n2" class="input-inline" type="number" min="1" max="9999" placeholder="下卦数" />
        <input id="mh-n3" class="input-inline" type="number" min="1" max="9999" placeholder="动爻（选填）" />
        <button id="btn-mh-num" class="btn btn-soft">报数起卦</button>
      </div>
    `;

    document.getElementById('btn-mh-time').onclick = () => {
      triggerHaptic('success');
      showReading(castMeihuaByTime(new Date()), true);
    };
    document.getElementById('btn-mh-num').onclick = () => {
      triggerHaptic('success');
      const n1 = document.getElementById('mh-n1').value || Math.floor(Math.random() * 64) + 1;
      const n2 = document.getElementById('mh-n2').value || Math.floor(Math.random() * 64) + 1;
      const n3 = document.getElementById('mh-n3').value;
      document.getElementById('mh-n1').value = n1;
      document.getElementById('mh-n2').value = n2;
      showReading(castMeihuaByNumbers(n1, n2, n3), true);
    };
  } else if (sys === 'xiaoliuren') {
    els.ritualPanel.innerHTML = `
      <div class="ritual-header">
        ${emblem}
        <div>
          <h2>小六壬</h2>
          <p class="muted">大安、留连、速喜、赤口、小吉、空亡三宫流转，附五行生克与六维实断。</p>
        </div>
        <div class="controls-row">
          <button id="btn-xlr-time" class="btn btn-primary">农历月日时起课</button>
          <button id="btn-xlr-rand" class="btn btn-soft">随机三数</button>
        </div>
      </div>
      <div class="controls-row">
        <input id="xlr-n1" class="input-inline" type="number" min="1" max="999" placeholder="初宫" />
        <input id="xlr-n2" class="input-inline" type="number" min="1" max="999" placeholder="中宫" />
        <input id="xlr-n3" class="input-inline" type="number" min="1" max="999" placeholder="终宫" />
        <button id="btn-xlr-num" class="btn btn-outline">三数起课</button>
      </div>
    `;

    document.getElementById('btn-xlr-time').onclick = () => {
      triggerHaptic('success');
      showReading(castXiaoLiuRenByTime(new Date()), true);
    };
    document.getElementById('btn-xlr-num').onclick = () => {
      triggerHaptic('success');
      const a = document.getElementById('xlr-n1').value || 1;
      const b = document.getElementById('xlr-n2').value || 1;
      const c = document.getElementById('xlr-n3').value || 1;
      showReading(castXiaoLiuRenByNumbers(a, b, c, '自选三数起课'), true);
    };
    document.getElementById('btn-xlr-rand').onclick = () => {
      triggerHaptic('medium');
      const a = Math.floor(Math.random() * 36) + 1;
      const b = Math.floor(Math.random() * 36) + 1;
      const c = Math.floor(Math.random() * 36) + 1;
      document.getElementById('xlr-n1').value = a;
      document.getElementById('xlr-n2').value = b;
      document.getElementById('xlr-n3').value = c;
      showReading(castXiaoLiuRenByNumbers(a, b, c, '随机三数起课'), true);
    };
  } else if (sys === 'daliuren') {
    els.ritualPanel.innerHTML = `
      <div class="ritual-header">
        ${emblem}
        <div>
          <h2>大六壬</h2>
          <p class="muted">月将加时起天地盘，完整推演四课主客、九宗门三传与十二天将。</p>
        </div>
        <div class="controls-row">
          <button id="btn-dlr-now" class="btn btn-primary">当前正时排盘</button>
        </div>
      </div>
      <div class="controls-row">
        <select aria-label="日干" id="dlr-stem" class="input-inline">
          ${STEMS.map((s) => `<option value="${s}" ${s === cal.dayGZ.stem ? 'selected' : ''}>干${s}</option>`).join('')}
        </select>
        <select aria-label="日支" id="dlr-branch" class="input-inline">
          ${BRANCHES.map((b) => `<option value="${b}" ${b === cal.dayGZ.branch ? 'selected' : ''}>支${b}</option>`).join('')}
        </select>
        <select aria-label="时支" id="dlr-hour" class="input-inline">
          ${BRANCHES.map((b) => `<option value="${b}" ${b === cal.hourGZ.branch ? 'selected' : ''}>${b}时</option>`).join('')}
        </select>
        <select aria-label="月将" id="dlr-yj" class="input-inline">
          ${YUEJIANG_INFO.map((y) => `<option value="${y.branch}" ${y.branch === cal.yueJiang.branch ? 'selected' : ''}>${y.branch}将</option>`).join('')}
        </select>
        <select aria-label="昼夜贵人" id="dlr-daynight" class="input-inline">
          <option value="day" ${cal.hourGZ.isDaytime ? 'selected' : ''}>昼贵</option>
          <option value="night" ${!cal.hourGZ.isDaytime ? 'selected' : ''}>夜贵</option>
        </select>
        <button id="btn-dlr-custom" class="btn btn-soft">自定排盘</button>
      </div>
    `;

    document.getElementById('btn-dlr-now').onclick = () => {
      triggerHaptic('success');
      showReading(castDaLiuRen(), true);
    };
    document.getElementById('btn-dlr-custom').onclick = () => {
      triggerHaptic('success');
      showReading(
        castDaLiuRen({
          dayStem: document.getElementById('dlr-stem').value,
          dayBranch: document.getElementById('dlr-branch').value,
          hourBranch: document.getElementById('dlr-hour').value,
          yueJiangBranch: document.getElementById('dlr-yj').value,
          isDaytime: document.getElementById('dlr-daynight').value === 'day',
        }),
        true
      );
    };
  } else if (sys === 'lingqian') {
    els.ritualPanel.innerHTML = `
      <div class="ritual-header">
        <div id="stick-cup" class="stick-cup">${emblem}</div>
        <div>
          <h2>每日灵签</h2>
          <p class="muted">${state.prefs.shake ? '点按按钮或轻摇手机' : '点按下方按钮'}，抽一支签，读签诗与六断。</p>
        </div>
        <div class="controls-row">
          <button id="btn-draw-stick" class="btn btn-primary">摇筒求签</button>
        </div>
      </div>
    `;

    document.getElementById('btn-draw-stick').onclick = () => performDrawStick();
  } else if (sys === 'tarot') {
    els.ritualPanel.innerHTML = `
      <div class="ritual-header">
        ${emblem}
        <div>
          <h2>塔罗占卜</h2>
          <p class="muted">从 22 张大阿卡纳中抽取单牌或三牌，查看正逆位解读。</p>
        </div>
        <div class="controls-row">
          <button id="btn-tarot-1" class="btn btn-primary">抽每日单牌</button>
          <button id="btn-tarot-3" class="btn btn-soft">抽三牌阵</button>
        </div>
      </div>
    `;

    document.getElementById('btn-tarot-1').onclick = () => {
      triggerHaptic('success');
      showReading(drawTarot('single'), true);
    };
    document.getElementById('btn-tarot-3').onclick = () => {
      triggerHaptic('success');
      showReading(drawTarot('three'), true);
    };
  }
}

function performZhouYiStep() {
  if (state.zhouyiThrows.length >= 6) {
    state.zhouyiThrows = [];
  }
  triggerHaptic('medium');
  const result = tossThreeCoins();
  state.zhouyiThrows.push(result);
  renderRitualPanel();
  animateCoins();
  if (state.zhouyiThrows.length === 6) {
    showReading(buildZhouYiReading(state.zhouyiThrows), true);
    triggerHaptic('success');
  }
}

function performDrawStick() {
  triggerHaptic('heavy');
  const cup = document.getElementById('stick-cup');
  if (cup) {
    cup.classList.remove('shaking');
    void cup.offsetWidth;
    cup.classList.add('shaking');
  }
  setTimeout(() => {
    if (!cup?.isConnected || state.activeTab !== 'divine') return;
    showReading(drawFortuneStick(), true);
    triggerHaptic('success');
  }, 400);
}

function animateCoins() {
  for (let i = 0; i < 3; i++) {
    const el = document.getElementById(`coin-${i}`);
    if (!el) continue;
    el.classList.remove('spinning');
    void el.offsetWidth;
    el.classList.add('spinning');
  }
}

function getTraditionalYaoName(idx, bit) {
  const numChar = bit === 1 ? '九' : '六';
  const posNames = ['初', '二', '三', '四', '五', '上'];
  if (idx === 0 || idx === 5) return posNames[idx] + numChar;
  return numChar + posNames[idx];
}

function renderHexagramSvg(lines, movingSet) {
  // 6 爻从上(5)到下(0)绘制古典金石木刻风 SVG，带真实九/六爻名与朱砂动爻点
  const yPositions = [14, 30, 46, 68, 84, 100]; // 上三爻与下三爻自然呼吸留白，不画生硬灰线
  const rows = [5, 4, 3, 2, 1, 0].map((lineIdx, drawOrder) => {
    const bit = lines[lineIdx];
    const y = yPositions[drawOrder];
    const isMoving = movingSet.has(lineIdx);
    const fill = isMoving ? 'var(--warn)' : 'currentColor';
    const yaoName = getTraditionalYaoName(lineIdx, bit);

    // 微微收腰的古籍木刻笔触（用圆润带微弧的 SVG path）
    const barSvg =
      bit === 1
        ? `<path d="M 6 ${y + 1.2} Q 42 ${y - 0.5} 78 ${y + 1.2} Q 80 ${y + 3.5} 78 ${y + 5.8} Q 42 ${y + 7.2} 6 ${y + 5.8} Q 4 ${y + 3.5} 6 ${y + 1.2} Z" fill="${fill}" />`
        : `<path d="M 6 ${y + 1.2} Q 21 ${y - 0.3} 35 ${y + 1.2} Q 36.5 ${y + 3.5} 35 ${y + 5.8} Q 21 ${y + 7} 6 ${y + 5.8} Q 4 ${y + 3.5} 6 ${y + 1.2} Z" fill="${fill}" />
           <path d="M 49 ${y + 1.2} Q 63 ${y - 0.3} 78 ${y + 1.2} Q 80 ${y + 3.5} 78 ${y + 5.8} Q 63 ${y + 7} 49 ${y + 5.8} Q 47.5 ${y + 3.5} 49 ${y + 1.2} Z" fill="${fill}" />`;

    const movingMark = isMoving
      ? `<circle cx="110" cy="${y + 3.5}" r="3.2" fill="var(--warn)" />`
      : '';

    return `
      ${barSvg}
      <text x="95" y="${y + 6.5}" text-anchor="middle" font-size="9.5" fill="${isMoving ? 'var(--warn)' : 'var(--text-muted)'}" font-family="Songti SC, Noto Serif SC, serif" font-weight="${isMoving ? '700' : '500'}">${yaoName}</text>
      ${movingMark}
    `;
  });

  return `
    <svg class="hex-svg" viewBox="0 0 118 116" xmlns="http://www.w3.org/2000/svg" style="color:var(--text);">
      ${rows.join('')}
    </svg>
  `;
}

function renderHexCard(hex, subtitle, isPrimary = false, movingSet = new Set()) {
  if (!hex) {
    return `
      <div class="hex-card">
        <div class="muted">${escapeHtml(subtitle)}</div>
        <div class="hex-name" style="margin:2px 0;">无变卦（静卦）</div>
        <p class="muted" style="margin:0;">六爻皆静，局势相对稳定，以本卦卦辞与《大象传》为核心断事依据。</p>
      </div>
    `;
  }

  return `
    <div class="hex-card ${isPrimary ? 'primary' : ''}">
      <div class="hex-body-split">
        <div class="hex-glyph-box" aria-label="${escapeHtml(hex.fullName)}卦象">
          ${renderHexagramSvg(hex.lines, movingSet)}
          <div class="hex-trigram-foot">${escapeHtml(hex.upper.name + hex.upper.nature)} · ${escapeHtml(hex.lower.name + hex.lower.nature)}</div>
        </div>
        <div class="hex-meta-col">
          <div class="muted">${escapeHtml(subtitle)} · 第${hex.index}卦</div>
          <div class="hex-name">${escapeHtml(hex.fullName)}</div>
          <span class="luck-tag ${luckClass(hex.luck)}">${escapeHtml(hex.luck)}</span>
          <div class="hex-trigram-lines">
            <div>上${escapeHtml(hex.upper.name)}（${escapeHtml(hex.upper.nature)} · ${escapeHtml(hex.upper.element)}）</div>
            <div>下${escapeHtml(hex.lower.name)}（${escapeHtml(hex.lower.nature)} · ${escapeHtml(hex.lower.element)}）</div>
          </div>
        </div>
      </div>
      <div class="gua-ci">${escapeHtml(hex.guaCi)}</div>
      ${hex.xiangZhuan ? `<div class="xiang-zhuan">《大象》：${escapeHtml(hex.xiangZhuan)}</div>` : ''}
      <p style="margin:0;font-size:13px;">${escapeHtml(hex.summary)}</p>
      <p class="muted" style="margin:0;"><strong>指引：</strong>${escapeHtml(hex.advice)}</p>
    </div>
  `;
}

function renderNoteRows(rows) {
  return rows.map(([label, text]) => `
    <div class="guide-row">
      <strong>${escapeHtml(label)}</strong>
      <p>${escapeHtml(text)}</p>
    </div>`).join('');
}

function renderReadingPicture(reading) {
  const heading = `<div class="guide-kicker">${SYSTEM_LABELS[reading.system]}</div>
    <h2 id="reading-title">${escapeHtml(reading.title)}</h2>`;
  let picture = '';
  if (reading.primary) {
    const moving = new Set(reading.system === 'zhouyi' ? reading.movingIndexes : [reading.moveIdx]);
    picture = `<div class="reading-symbols">
      ${[['本卦', reading.primary], ['互卦', reading.mutual], ['变卦', reading.changed]].map(([label, hex], i) => `
        <div class="reading-symbol ${i === 0 ? 'is-primary' : ''}">
          <span class="muted">${!hex ? '无变卦' : label}</span>
          ${hex ? renderHexagramSvg(hex.lines, i === 0 ? moving : new Set()) : '<div class="still-glyph" aria-hidden="true">—</div>'}
          <strong>${escapeHtml(hex?.fullName ?? '六爻皆静')}</strong>
        </div>`).join('')}
    </div>`;
  } else if (reading.system === 'xiaoliuren' || reading.system === 'daliuren') {
    const stages = reading.stages?.map(s => [s.role.split('（')[0], s.god.name, s.god.element])
      ?? reading.threeChuan.map(t => [t.label.slice(0, 2), t.branch + ' · ' + t.general.name, t.isKong ? '旬空' : t.relation]);
    picture = `<div class="reading-symbols">${stages.map(([label, value, caption]) => `
      <div class="reading-symbol"><span class="muted">${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><span class="muted">${escapeHtml(caption)}</span></div>`).join('')}</div>`;
  } else if (reading.system === 'lingqian') {
    picture = `<div class="reading-lot"><span class="seal">第${reading.stick.id}签</span>
      <div>${reading.stick.poem.map(line => `<div>${escapeHtml(line).replace('，','，<wbr>')}</div>`).join('')}</div></div>`;
  } else {
    picture = `<div class="reading-symbols reading-cards ${reading.cards.length === 1 ? 'single-card' : ''}">${reading.cards.map(c => `
      <div class="reading-symbol"><span class="muted">${escapeHtml(c.position.split(' · ')[0])}</span>
        <img class="tarot-img ${c.isReversed ? 'reversed' : ''}" src="${escapeHtml(c.image || `./assets/tarot/ar${String(c.id).padStart(2, '0')}.svg`)}" alt="${escapeHtml(c.name + c.orientation)}" />
        <strong>${escapeHtml(c.name)} <small>${escapeHtml(c.orientation)}</small></strong>
      </div>`).join('')}</div>`;
  }
  return `<header class="reading-picture">${heading}${picture}</header>`;
}

function renderPracticalContent(reading, topic, scene) {
  const report = buildPracticalReading(reading, topic, scene);
  return `
    <div class="guide-kicker">${escapeHtml(report.scene)} · ${escapeHtml(report.touchstone)}</div>
    <h3>${escapeHtml(report.headline)}</h3>
    <p>${escapeHtml(report.direction)}</p>
    <p class="reading-reason muted">${escapeHtml(report.evidence)}</p>
    <div class="guide-question"><strong>现在可以做</strong><p>${escapeHtml(report.action)}</p></div>
    <details class="guide-more reading-body">
      <summary>展开完整解读</summary>
      ${renderNoteRows([[report.title, report.opening], ...report.factors])}
      <h4>${reading.system === 'lingqian' ? '从签诗到现实' : '各阶段怎么读'}</h4>
      <ol class="reading-stages">
        ${report.phases.map(([stage, name, text, suggestion]) => `<li>
          <span class="muted">${escapeHtml(stage)}</span>
          <strong>${escapeHtml(name)}</strong>
          <p>${escapeHtml(text)}</p>
          ${suggestion !== report.direction ? `<p>${escapeHtml(suggestion)}</p>` : ''}
        </li>`).join('')}
      </ol>
      ${renderNoteRows([
        ['自查', report.question],
        ['后续怎么验证', report.checkpoint],
        ['何时重新判断', `可以留意这个信号：${report.cue}。${report.review}`],
        ...report.details,
      ])}
    </details>
    <p class="reading-disclaimer muted">以上为文化体验与自我复盘提示。现实决定请依据可核实的信息。</p>`;
}

function renderPracticalPanel(reading) {
  return `<section class="reading-guide" aria-labelledby="practical-reading-title">
    <div class="reading-tools">
      <h3 id="practical-reading-title">白话解读</h3>
      <label class="reading-scene">具体事项
        <select id="reading-scene">${TOPICS[0][2].map((s, i) => `<option value="${i}">${escapeHtml(s.label)}</option>`).join('')}</select>
      </label>
    </div>
    <div class="reading-topics" role="group" aria-label="解读方向">
      ${TOPICS.map(([, label], i) => `<button type="button" data-reading-topic="${i}" aria-pressed="${i === 0}">${escapeHtml(label)}</button>`).join('')}
    </div>
    <div id="practical-content" aria-live="polite">${renderPracticalContent(reading, 0, 0)}</div>
  </section>`;
}

function bindPracticalPanel(reading) {
  const sceneControl = document.getElementById('reading-scene');
  const content = document.getElementById('practical-content');
  const buttons = els.resultPanel.querySelectorAll('[data-reading-topic]');
  let topic = 0;
  const update = () => {
    const wasOpen = content.querySelector('.reading-body').open;
    content.innerHTML = renderPracticalContent(reading, topic, Number(sceneControl.value));
    content.querySelector('.reading-body').open = wasOpen;
  };
  buttons.forEach(btn => btn.addEventListener('click', () => {
    const next = Number(btn.dataset.readingTopic);
    if (next === topic) return;
    topic = next;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    sceneControl.replaceChildren(...TOPICS[topic][2].map((s, i) => new Option(s.label, i)));
    update();
  }));
  sceneControl.addEventListener('change', update);
}

function renderTraditionFocus(reading) {
  const f = zhouyiFocus(reading);
  const quoteRows = rows => rows.map(([name, quote, gloss, position]) => `
    <div class="guide-row yao-quote">
      <strong>${escapeHtml(name)}</strong>
      <blockquote>${escapeHtml(quote)}</blockquote><p>${escapeHtml(gloss)}</p>
      ${position ? `<p class="muted">${escapeHtml(position)}</p>` : ''}
    </div>`).join('');
  return `<section class="highlight-banner">
    <strong>${escapeHtml(f.label)}</strong><p>${escapeHtml(f.summary)}</p>
    ${quoteRows(f.rows)}
    ${f.auxiliary.length ? `<details class="guide-more"><summary>本卦变动位置与爻辞</summary>${quoteRows(f.auxiliary)}</details>` : ''}
  </section>`;
}

function renderPerspectives(hex) {
  const notes = hexagramPerspectives(hex).map(([label, h], i) => [
    `${label} · ${h.fullName}`,
    `${i === 0 ? '把本卦每一爻的阴阳互换' : '把本卦自上而下倒过来排列'}所得。${h.summary}${h.advice}`,
  ]);
  return `<details class="guide-more"><summary>补充视角 · 错卦与综卦</summary>
    <p class="muted">从相反条件与另一观察位置补充思考，主断仍依据本次变占取法。</p>
    ${renderNoteRows(notes)}
  </details>`;
}

function renderReading(reading) {
  els.resultPanel.classList.remove('hidden');
  const intro = renderReadingPicture(reading) + renderPracticalPanel(reading);
  const traditional = (name) => `<details class="guide-more reading-traditional"><summary>${name}</summary>`;

  if (reading.system === 'zhouyi') {
    const movingSet = new Set(reading.movingIndexes);
    const d = reading.primary.domains;
    els.resultPanel.innerHTML = `
      <div class="glass-card">
        ${intro}
        ${traditional('卦象介绍与传统推演')}
        ${renderTraditionFocus(reading)}
        <div class="hex-grid">
          ${renderHexCard(reading.primary, '本卦', true, movingSet)}
          ${renderHexCard(reading.mutual, '互卦', false)}
          ${renderHexCard(reading.changed, '变卦', false)}
        </div>
        ${renderPerspectives(reading.primary)}
        <div class="section-block">
          <h3 class="section-title">本 · 互 · 变 三阶段推演</h3>
          <div class="stage-grid">
            ${reading.stageFlow
              .map(
                (st) => `
              <div class="stage-card">
                <div class="muted">${escapeHtml(st.label)}</div>
                <div class="stage-card-title">${escapeHtml(st.title)}</div>
                <div>${escapeHtml(st.text)}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="section-block">
          <h3 class="section-title">分项详断</h3>
          <div class="domain-grid">
            <div class="domain-item"><strong>事业功名：</strong>${escapeHtml(d.career)}</div>
            <div class="domain-item"><strong>财富求谋：</strong>${escapeHtml(d.wealth)}</div>
            <div class="domain-item"><strong>情感人际：</strong>${escapeHtml(d.love)}</div>
            <div class="domain-item"><strong>行动决策：</strong>${escapeHtml(d.decision)}</div>
          </div>
        </div>
        </details>
      </div>
    `;
  } else if (reading.system === 'meihua') {
    const movingSet = new Set([reading.moveIdx]);
    const s = reading.season;
    const m = reading.mutualAnalysis;
    els.resultPanel.innerHTML = `
      <div class="glass-card">
        ${intro}
        ${traditional('卦象介绍与传统推演')}
        <div class="tiyong-diagram">
          <div class="tiyong-node is-ti">
            <div class="muted">体卦（己）</div>
            <div style="font-family:var(--font-serif);font-size:20px;font-weight:700;color:var(--primary);">${reading.tiTrigram.symbol} ${reading.tiTrigram.name}</div>
            <div class="muted">${reading.tiTrigram.element} · ${s.tiStrength.status}</div>
          </div>
          <div class="tiyong-arrow">
            <div>${escapeHtml(reading.primaryTiYong.verdict.split('·')[0].trim())}</div>
            <span class="luck-tag ${luckClass(reading.primaryTiYong.luck)}" style="margin-top:4px;">${escapeHtml(reading.primaryTiYong.luck)}</span>
          </div>
          <div class="tiyong-node">
            <div class="muted">用卦（事）</div>
            <div style="font-family:var(--font-serif);font-size:20px;font-weight:700;">${reading.yongTrigram.symbol} ${reading.yongTrigram.name}</div>
            <div class="muted">${reading.yongTrigram.element} · ${s.yongStrength.status}</div>
          </div>
        </div>
        <div class="highlight-banner">
          <strong>${escapeHtml(reading.primaryTiYong.verdict)}</strong>
          <div class="muted" style="margin-top:3px;">${escapeHtml(reading.method)} · ${escapeHtml(reading.sourceDesc)}</div>
          <div style="margin-top:4px;font-size:13px;">${escapeHtml(reading.primaryTiYong.detail)}</div>
          <div style="margin-top:4px;font-size:13px;"><strong>变卦归宿（${escapeHtml(reading.changedTiYong.verdict)}）：</strong>${escapeHtml(reading.changedTiYong.detail)}</div>
        </div>
        <div class="hex-grid">
          ${renderHexCard(reading.primary, '本卦', true, movingSet)}
          ${renderHexCard(reading.mutual, '互卦', false)}
          ${renderHexCard(reading.changed, '变卦', false)}
        </div>
        <div class="section-block">
          <h3 class="section-title">月令旺衰与互卦分析</h3>
          <div class="domain-grid">
            <div class="domain-item"><strong>体卦（${escapeHtml(s.tiStrength.status)}）：</strong>${escapeHtml(s.tiStrength.note)}</div>
            <div class="domain-item"><strong>用卦（${escapeHtml(s.yongStrength.status)}）：</strong>${escapeHtml(s.yongStrength.note)}</div>
            <div class="domain-item"><strong>下互「${m.lower.trigram.name}·${m.lower.trigram.element}」对体：</strong>${escapeHtml(m.lower.relation.verdict)}</div>
            <div class="domain-item"><strong>上互「${m.upper.trigram.name}·${m.upper.trigram.element}」对体：</strong>${escapeHtml(m.upper.relation.verdict)}</div>
          </div>
        </div>
        <div class="section-block">
          <h3 class="section-title">万物类象与分项克应</h3>
          <div class="domain-grid">
            <div class="domain-item"><strong>谋事全观：</strong>${escapeHtml(reading.domains.affair)}</div>
            <div class="domain-item"><strong>求财交易：</strong>${escapeHtml(reading.domains.wealth)}</div>
            <div class="domain-item"><strong>人际情感：</strong>${escapeHtml(reading.domains.relation)}</div>
            <div class="domain-item"><strong>应期参考：</strong>${escapeHtml(reading.timingHint)}</div>
          </div>
          <div class="domain-item" style="margin-top:9px;">${escapeHtml(reading.domains.sign)}</div>
        </div>
        </details>
      </div>
    `;
  } else if (reading.system === 'xiaoliuren') {
    const g = reading.finalGod;
    const fa = reading.flowAnalysis;
    els.resultPanel.innerHTML = `
      <div class="glass-card">
        ${intro}
        ${traditional('三宫介绍与传统断法')}
        <div class="highlight-banner">
          <strong>${escapeHtml(reading.title)}</strong>
          <div class="muted" style="margin-top:2px;">${escapeHtml(reading.sourceLabel)}</div>
          <div style="margin-top:4px;font-size:13px;">${escapeHtml(reading.flowNote)}</div>
        </div>
        <div class="xlr-flow">
          ${reading.stages
            .map(
              (s, idx) => `
            <div class="xlr-card ${idx === 2 ? 'final' : ''}">
              <div class="muted">${escapeHtml(s.role).replace('（', '<br>（')}</div>
              <div class="xlr-god-name">${escapeHtml(s.god.name)}</div>
              <span class="luck-tag ${luckClass(s.god.luck)}">${escapeHtml(s.god.luck)}</span>
              <div class="muted">数 ${s.num}<br>${escapeHtml(s.god.finger)}<br>${escapeHtml(s.god.direction)}</div>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="poem-box" style="font-size:15px;">${escapeHtml(g.verse)}</div>
        <p style="margin:6px 0;font-size:13.5px;"><strong>终宫总断：</strong>${escapeHtml(g.meaning)}</p>
        <div class="xiang-zhuan">行动与化解锦囊：${escapeHtml(g.tips)}</div>
        <div class="section-block">
          <h3 class="section-title">三宫五行生克脉络</h3>
          <div class="stage-grid">
            <div class="stage-card"><div class="muted">初宫 → 中宫</div><div style="margin-top:4px;">${escapeHtml(fa.rel12Text)}</div></div>
            <div class="stage-card"><div class="muted">中宫 → 终宫</div><div style="margin-top:4px;">${escapeHtml(fa.rel23Text)}</div></div>
            <div class="stage-card"><div class="muted">初宫 → 终宫</div><div style="margin-top:4px;">${escapeHtml(fa.rel13Text)}</div></div>
          </div>
        </div>
        <div class="section-block">
          <h3 class="section-title">六维生活实断</h3>
          <div class="domain-grid">
            <div class="domain-item"><strong>事业学业：</strong>${escapeHtml(g.domains.career)}</div>
            <div class="domain-item"><strong>情感婚姻：</strong>${escapeHtml(g.domains.love)}</div>
            <div class="domain-item"><strong>求财交易：</strong>${escapeHtml(g.domains.wealth)}</div>
            <div class="domain-item"><strong>寻物失窃：</strong>${escapeHtml(g.domains.lost)}</div>
            <div class="domain-item"><strong>出行行人：</strong>${escapeHtml(g.domains.travel)}</div>
            <div class="domain-item"><strong>健康身心：</strong>${escapeHtml(g.domains.health)}</div>
          </div>
        </div>
        </details>
      </div>
    `;
  } else if (reading.system === 'daliuren') {
    const byEarth = Object.fromEntries(reading.board.map((c) => [c.earth, c]));
    const cellHtml = (earth) => {
      const c = byEarth[earth];
      return `
        <div class="dlr-cell">
          <div class="dlr-gen">${escapeHtml(c.general.name)}${c.isKong ? '·空' : ''}</div>
          <div class="dlr-heaven">${escapeHtml(c.heaven)}</div>
          <div class="dlr-earth">地${escapeHtml(c.earth)}</div>
        </div>
      `;
    };
    els.resultPanel.innerHTML = `
      <div class="glass-card">
        ${intro}
        ${traditional('专业课盘与传统断法')}
        <div class="highlight-banner">
          <strong>${escapeHtml(reading.methodName)}</strong>
          <span class="luck-tag ${luckClass(reading.tone)}" style="margin-left:8px;">${escapeHtml(reading.tone)}</span>
          <div style="margin-top:5px;font-size:13px;">${escapeHtml(reading.analysis)}</div>
        </div>
        <div class="dlr-layout">
          <div>
            <h3 class="section-title">天地盘与十二天将</h3>
            <div class="dlr-board">
              ${cellHtml('巳')}${cellHtml('午')}${cellHtml('未')}${cellHtml('申')}
              ${cellHtml('辰')}
              <div class="dlr-cell center">
                <div style="font-family:var(--font-serif);font-size:16px;font-weight:700;color:var(--primary);">${escapeHtml(reading.dayStem + reading.dayBranch)}日 ${escapeHtml(reading.hourBranch)}时</div>
                <div class="muted">${escapeHtml(reading.yueJiang.branch)}将(${escapeHtml(reading.yueJiang.name)})</div>
                <div class="muted">旬空：${escapeHtml(reading.xunKong.join('、'))}</div>
              </div>
              ${cellHtml('酉')}
              ${cellHtml('卯')}${cellHtml('戌')}
              ${cellHtml('寅')}${cellHtml('丑')}${cellHtml('子')}${cellHtml('亥')}
            </div>
          </div>
          <div>
            <h3 class="section-title">四课</h3>
            <div class="sike-grid">
              ${reading.fourLessons
                .slice()
                .reverse()
                .map(
                  (l) => `
                <div class="sike-item">
                  <div class="dlr-gen">${escapeHtml(l.general.short)}</div>
                  <div class="sike-top">${escapeHtml(l.top)}</div>
                  <div class="sike-bot">${escapeHtml(l.bottom)}</div>
                  <div class="muted" style="font-size:10.5px;">${escapeHtml(l.name.slice(0, 2))}</div>
                </div>
              `
                )
                .join('')}
            </div>
            <h3 class="section-title">三传详断</h3>
            <div class="sanchuan-list">
              ${reading.threeChuan
                .map(
                  (c) => `
                <div class="chuan-row">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <div>
                      <span class="muted">${escapeHtml(c.label)}</span>
                      <strong style="margin-left:8px;font-family:var(--font-serif);font-size:18px;color:var(--primary);">${escapeHtml(c.branch)}</strong>
                      <span style="margin-left:6px;font-size:12.5px;">${escapeHtml(c.relation)}·${escapeHtml(c.element)}</span>
                      ${c.isKong ? '<span class="luck-tag warn" style="margin-left:4px;">空</span>' : ''}
                    </div>
                    <div style="font-weight:700;color:var(--accent);font-size:13px;">${escapeHtml(c.general.name)}</div>
                  </div>
                  <div class="chuan-detail">${escapeHtml(c.commentary)}</div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
        <div class="section-block">
          <h3 class="section-title">课体心法与主客生克</h3>
          <div class="domain-grid">
            <div class="domain-item"><strong>课体心法：</strong>${escapeHtml(reading.methodGuide.motto)} ${escapeHtml(reading.methodGuide.meaning)}</div>
            <div class="domain-item"><strong>主客生克：</strong>${escapeHtml(reading.hostGuest)}</div>
          </div>
        </div>
        <div class="section-block">
          <h3 class="section-title">分项事类参考</h3>
          <div class="domain-grid">
            <div class="domain-item"><strong>谋事格局：</strong>${escapeHtml(reading.domains.affair)}</div>
            <div class="domain-item"><strong>求财交易：</strong>${escapeHtml(reading.domains.wealth)}</div>
            <div class="domain-item"><strong>合作人际：</strong>${escapeHtml(reading.domains.relation)}</div>
            <div class="domain-item"><strong>行动策略：</strong>${escapeHtml(reading.domains.action)}</div>
          </div>
        </div>
        </details>
      </div>
    `;
  } else if (reading.system === 'lingqian') {
    const s = reading.stick;
    const xj = s.xianJi;
    els.resultPanel.innerHTML = `
      <div class="glass-card">
        ${intro}
        ${traditional('签诗典故与传统解曰')}
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div>
            <h2 style="margin:0;font-family:var(--font-serif);font-size:20px;">第 ${s.id} 签 · ${escapeHtml(s.title)}</h2>
            <div class="muted" style="margin-top:2px;">典故意象：${escapeHtml(s.story)}</div>
          </div>
          <span class="luck-tag ${luckClass(s.level)}">${escapeHtml(s.level)}</span>
        </div>
        <div class="poem-box">${s.poem.map((line) => `<div>${escapeHtml(line).replace('，', '，<wbr>')}</div>`).join('')}</div>
        <div class="xiang-zhuan">【解曰】${escapeHtml(s.jieYue)}</div>
        <p style="margin:8px 0;font-size:13.5px;"><strong>签意白话：</strong>${escapeHtml(s.meaning)}</p>
        <div class="yiji-row">
          <div class="yiji-box"><strong style="color:var(--good);">✦ 今日宜</strong><div style="margin-top:4px;">${escapeHtml(s.yi.join(' · '))}</div></div>
          <div class="yiji-box"><strong style="color:var(--warn);">✕ 今日忌</strong><div style="margin-top:4px;">${escapeHtml(s.ji.join(' · '))}</div></div>
        </div>
        <div class="section-block">
          <h3 class="section-title">仙机六项分断</h3>
          <div class="domain-grid">
            <div class="domain-item"><strong>家宅自身：</strong>${escapeHtml(xj.home)}</div>
            <div class="domain-item"><strong>事业功名：</strong>${escapeHtml(xj.career)}</div>
            <div class="domain-item"><strong>求财交易：</strong>${escapeHtml(xj.wealth)}</div>
            <div class="domain-item"><strong>感情婚姻：</strong>${escapeHtml(xj.love)}</div>
            <div class="domain-item"><strong>行人音信：</strong>${escapeHtml(xj.message)}</div>
            <div class="domain-item"><strong>健康心态：</strong>${escapeHtml(xj.health)}</div>
          </div>
        </div>
        </details>
      </div>
    `;
  } else if (reading.system === 'tarot') {
    els.resultPanel.innerHTML = `
      <div class="glass-card">
        ${intro}
        ${traditional('牌面介绍与牌阵详解')}
        <div class="highlight-banner">
          <strong>牌阵综合能量总评</strong>
          <div style="margin-top:4px;font-size:13px;">${escapeHtml(reading.synthesis)}</div>
        </div>
        <div class="tarot-grid">
          ${reading.cards
            .map(
              (c) => `
            <div class="tarot-card">
              <div class="tarot-top-split">
                <div class="tarot-img-wrap">
                  <img class="tarot-img ${c.isReversed ? 'reversed' : ''}" src="${escapeHtml(c.image || `./assets/tarot/ar${String(c.id).padStart(2, '0')}.svg`)}" alt="${escapeHtml(c.name)}" />
                </div>
                <div class="tarot-meta">
                  <div class="tarot-pos">${escapeHtml(c.position)}</div>
                  <div class="tarot-name">${escapeHtml(c.roman)} · ${escapeHtml(c.name)}</div>
                  <div><span class="luck-tag ${c.isReversed ? 'warn' : 'good'}">${escapeHtml(c.orientation)}</span></div>
                  <div class="tarot-en">${escapeHtml(c.en)}</div>
                  <div class="tarot-en">${escapeHtml(c.element)}元素 · ${escapeHtml(c.astro)}</div>
                  <div class="tarot-en">${escapeHtml(c.keywords.join(' / '))}</div>
                </div>
              </div>
              <div class="tarot-meaning">${escapeHtml(c.interpretation)}</div>
              <div class="tarot-sub-grid">
                <div><strong>事业学业：</strong>${escapeHtml(c.domains.career)}</div>
                <div><strong>感情人际：</strong>${escapeHtml(c.domains.love)}</div>
                <div><strong>财富行动：</strong>${escapeHtml(c.domains.wealth)}</div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        </details>
      </div>
    `;
  }
  bindPracticalPanel(reading);
}

function showReading(reading, recordToHistory = false) {
  state.currentReading = reading;
  renderReading(reading);
  if (recordToHistory) {
    pushHistory(reading);
  }
  const smooth = recordToHistory && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  els.resultPanel.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'start' });
}

function clearReading() {
  state.currentReading = null;
  els.resultPanel.classList.add('hidden');
}

function openHistoryItem(item) {
  switchTab('divine');
  state.zhouyiThrows = item.reading.throws || [];
  switchSystem(item.system, false);
  showReading(item.reading, false);
}

function renderHistoryList() {
  els.historySummaryText.textContent = `共 ${state.history.length} 条占卜记录`;
  els.btnClearHistory.hidden = !state.history.length;
  if (!state.history.length) {
    els.historyList.innerHTML = `
      <div class="glass-card empty-history">
        <svg class="icon ritual-icon" aria-hidden="true"><use href="#i-history"/></svg>
        <h2>还没有占卜记录</h2>
        <p class="muted">起占后，可在这里回看详断、补记所问。</p>
        <button class="btn btn-soft">去占卜</button>
      </div>`;
    els.historyList.querySelector('button').onclick = () => switchTab('divine');
    return;
  }
  els.historyList.innerHTML = state.history
    .map((item, idx) => {
      const fallback = extractReadingBrief(item.reading);
      const luck = item.luck || fallback.luck;
      const brief = item.brief || fallback.brief;
      const title = item.system === 'lingqian' ? item.title.replace(`（${luck}）`, '') : item.title;
      return `
    <div class="history-item" data-history-idx="${idx}">
      <div class="history-item-top">
        <span class="history-system"><svg class="icon" aria-hidden="true"><use href="#i-${escapeHtml(item.system)}"/></svg>${escapeHtml(SYSTEM_LABELS[item.system] || item.system)}</span>
        <span>${escapeHtml(item.time)}</span>
      </div>
      <div class="history-item-title-row">
        <div class="history-item-title">${escapeHtml(title)}</div>
        ${luck ? `<span class="luck-tag ${luckClass(luck)}">${escapeHtml(luck)}</span>` : ''}
      </div>
      ${brief ? `<div class="history-item-summary">${escapeHtml(brief)}</div>` : ''}
      <label class="history-note-box" data-stop-open>
        <span class="history-note-label">所问</span>
        <input
          class="history-note-input"
          type="text"
          maxlength="120"
          data-note-idx="${idx}"
          value="${escapeHtml(item.question || '')}"
          placeholder="记下所问之事或应验备忘"
        />
      </label>
    </div>
  `;
    })
    .join('');

  els.historyList.querySelectorAll('.history-note-input').forEach((input) => {
    input.oninput = (e) => {
      const idx = Number(e.target.dataset.noteIdx);
      if (state.history[idx]) {
        state.history[idx].question = e.target.value;
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history.slice(0, 60)));
        } catch {
          // ignore
        }
        updateTodayDashboard();
      }
    };
  });

  els.historyList.querySelectorAll('.history-item').forEach((node) => {
    node.onclick = (event) => {
      if (event.target.closest('[data-stop-open]')) return;
      triggerHaptic('light');
      const idx = Number(node.dataset.historyIdx);
      const item = state.history[idx];
      if (item) openHistoryItem(item);
    };
  });
}

function handleDeviceShake() {
  if (state.activeTab !== 'divine') return;
  if (state.activeSystem === 'zhouyi') {
    performZhouYiStep();
    showToast(`摇一摇：已摇第 ${state.zhouyiThrows.length} 爻`);
  } else if (state.activeSystem === 'lingqian') {
    performDrawStick();
    showToast('摇一摇：签筒出签');
  } else if (state.activeSystem === 'xiaoliuren') {
    triggerHaptic('medium');
    showReading(castXiaoLiuRenByTime(new Date()), true);
    showToast('摇一摇：小六壬已起课');
  } else if (state.activeSystem === 'meihua') {
    triggerHaptic('medium');
    showReading(castMeihuaByTime(new Date()), true);
    showToast('摇一摇：梅花易数已起卦');
  } else if (state.activeSystem === 'daliuren') {
    triggerHaptic('medium');
    showReading(castDaLiuRen(), true);
    showToast('摇一摇：大六壬已排盘');
  } else if (state.activeSystem === 'tarot') {
    triggerHaptic('medium');
    showReading(drawTarot('single'), true);
    showToast('摇一摇：已抽取每日塔罗');
  }
}

function bindEvents() {
  // 底部 4 栏导航
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.onclick = () => {
      triggerHaptic('light');
      switchTab(btn.dataset.tab);
    };
  });

  // 两种入口共用同一组卡片，自选模式只打开面板。
  const modeButtons = document.querySelectorAll('.quick-section [data-mode]');
  let quickCast = true;
  modeButtons.forEach((button) => {
    button.onclick = () => {
      quickCast = button.dataset.mode === 'quick';
      modeButtons.forEach((item) => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
    };
  });

  const quickActions = {
    zhouyi: 'btn-toss-quick',
    meihua: 'btn-mh-time',
    xiaoliuren: 'btn-xlr-time',
    daliuren: 'btn-dlr-now',
    lingqian: 'btn-draw-stick',
    tarot: 'btn-tarot-1',
  };
  document.querySelectorAll('[data-quick]').forEach((btn) => {
    btn.onclick = () => {
      const sys = btn.dataset.quick;
      switchTab('divine');
      switchSystem(sys);
      if (quickCast) document.getElementById(quickActions[sys]).click();
      else triggerHaptic('light');
    };
  });

  // 占卜页体系切换
  document.querySelectorAll('.sys-chip').forEach((btn) => {
    btn.onclick = () => {
      triggerHaptic('light');
      switchSystem(btn.dataset.system, true);
    };
  });

  els.btnClearHistory.onclick = () => {
    if (!state.history.length) return;
    triggerHaptic('medium');
    state.history = [];
    saveHistory();
    showToast('已清空占卜记录');
  };

  // 设置项
  els.toggleHaptics.checked = state.prefs.haptics;
  els.toggleShake.checked = state.prefs.shake;

  els.toggleHaptics.onchange = () => {
    state.prefs = savePrefs({ haptics: els.toggleHaptics.checked });
    if (state.prefs.haptics) triggerHaptic('light');
    showToast(state.prefs.haptics ? '已开启触感震动' : '已关闭触感震动');
  };

  els.toggleShake.onchange = async () => {
    state.prefs = savePrefs({ shake: els.toggleShake.checked });
    if (state.prefs.shake) await requestMotionPermissionIfNeeded();
    if (['zhouyi', 'lingqian'].includes(state.activeSystem)) renderRitualPanel();
    triggerHaptic('light');
    showToast(state.prefs.shake ? '已开启摇一摇起卦' : '已关闭摇一摇');
  };

  els.themeLightBtn.onclick = () => {
    triggerHaptic('light');
    state.prefs = savePrefs({ theme: 'light' });
    applyTheme('light');
  };

  els.themeDarkBtn.onclick = () => {
    triggerHaptic('light');
    state.prefs = savePrefs({ theme: 'dark' });
    applyTheme('dark');
  };

  initShakeListener(handleDeviceShake);
  registerOfflinePwa();
}

// 初始化
applyTheme(state.prefs.theme);
updateCalendarUI();
setInterval(updateCalendarUI, 30000);
updateTodayDashboard();
renderHistoryList();
renderRitualPanel();
bindEvents();
