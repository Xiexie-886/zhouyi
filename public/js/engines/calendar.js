// 传统历法、干支、节气与月将计算模块

export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

export const STEM_ELEMENT = {
  甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土',
  己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
};

export const BRANCH_ELEMENT = {
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
  午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
};

export const STEM_YINYANG = {
  甲: '阳', 乙: '阴', 丙: '阳', 丁: '阴', 戊: '阳',
  己: '阴', 庚: '阳', 辛: '阴', 壬: '阳', 癸: '阴',
};

export const BRANCH_YINYANG = {
  子: '阳', 丑: '阴', 寅: '阳', 卯: '阴', 辰: '阳', 巳: '阴',
  午: '阳', 未: '阴', 申: '阳', 酉: '阴', 戌: '阳', 亥: '阴',
};

export const SHICHEN_NAMES = [
  '子时 (23:00-01:00)', '丑时 (01:00-03:00)', '寅时 (03:00-05:00)', '卯时 (05:00-07:00)',
  '辰时 (07:00-09:00)', '巳时 (09:00-11:00)', '午时 (11:00-13:00)', '未时 (13:00-15:00)',
  '申时 (15:00-17:00)', '酉时 (17:00-19:00)', '戌时 (19:00-21:00)', '亥时 (21:00-23:00)',
];

// 十二月将（中气换将）
export const YUEJIANG_INFO = [
  { branch: '子', name: '神后', term: '大寒', approxMonth: 1, approxDay: 20 },
  { branch: '亥', name: '登明', term: '雨水', approxMonth: 2, approxDay: 19 },
  { branch: '戌', name: '河魁', term: '春分', approxMonth: 3, approxDay: 21 },
  { branch: '酉', name: '从魁', term: '谷雨', approxMonth: 4, approxDay: 20 },
  { branch: '申', name: '传送', term: '小满', approxMonth: 5, approxDay: 21 },
  { branch: '未', name: '小吉', term: '夏至', approxMonth: 6, approxDay: 21 },
  { branch: '午', name: '胜光', term: '大暑', approxMonth: 7, approxDay: 23 },
  { branch: '巳', name: '太乙', term: '处暑', approxMonth: 8, approxDay: 23 },
  { branch: '辰', name: '天罡', term: '秋分', approxMonth: 9, approxDay: 23 },
  { branch: '卯', name: '太冲', term: '霜降', approxMonth: 10, approxDay: 23 },
  { branch: '寅', name: '功曹', term: '小雪', approxMonth: 11, approxDay: 22 },
  { branch: '丑', name: '大吉', term: '冬至', approxMonth: 12, approxDay: 22 },
];

const LUNAR_MONTH_NAMES = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
const LUNAR_DAY_NAMES = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];

export function mod(n, m) {
  return ((n % m) + m) % m;
}

/**
 * 判断五行关系：a 对 b 的生克关系
 */
export function elementRelation(a, b) {
  if (a === b) return '比和';
  const gen = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
  const ctrl = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
  if (gen[a] === b) return '生';
  if (gen[b] === a) return '被生';
  if (ctrl[a] === b) return '克';
  if (ctrl[b] === a) return '被克';
  return '比和';
}

export function doesControl(attacker, target) {
  const ctrl = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
  return ctrl[attacker] === target;
}

/**
 * 获取当日干支（基准：2000-01-01 为 戊午日，干4 支6）
 */
export function getDayGanZhi(date) {
  const utcDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const baseUtc = Date.UTC(2000, 0, 1);
  const diffDays = Math.round((utcDay - baseUtc) / 86400000);
  const stemIdx = mod(4 + diffDays, 10);
  const branchIdx = mod(6 + diffDays, 12);
  return {
    stemIdx,
    branchIdx,
    stem: STEMS[stemIdx],
    branch: BRANCHES[branchIdx],
    text: STEMS[stemIdx] + BRANCHES[branchIdx],
  };
}

/**
 * 获取时辰（0=子, 1=丑 ... 11=亥）与时干支
 */
export function getHourGanZhi(date, dayStemIdx) {
  const hour = date.getHours();
  // 23:00-00:59 为子时
  const branchIdx = Math.floor(((hour + 1) % 24) / 2);
  // 五鼠遁：甲己起甲子(0), 乙庚起丙子(2), 丙辛起戊子(4), 丁壬起庚子(6), 戊癸起壬子(8)
  const startStem = (dayStemIdx % 5) * 2;
  const stemIdx = mod(startStem + branchIdx, 10);
  return {
    branchIdx,
    stemIdx,
    stem: STEMS[stemIdx],
    branch: BRANCHES[branchIdx],
    text: STEMS[stemIdx] + BRANCHES[branchIdx],
    label: SHICHEN_NAMES[branchIdx],
    isDaytime: branchIdx >= 3 && branchIdx <= 8, // 卯至申为昼
  };
}

/**
 * 使用 Intl 农历引擎获取精准农历年月日与年干支
 */
export function getLunarInfo(date = new Date()) {
  try {
    const fmt = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
    const parts = fmt.formatToParts(date);
    const yearNamePart = parts.find((p) => p.type === 'yearName')?.value || '';
    const monthRaw = parts.find((p) => p.type === 'month')?.value || '1';
    const dayRaw = parts.find((p) => p.type === 'day')?.value || '1';

    const isLeap = monthRaw.includes('闰');
    const monthMap = {
      正: 1, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6,
      七: 7, 八: 8, 九: 9, 十: 10, 冬: 11, 十一: 11, 腊: 12, 十二: 12,
    };
    const cleanedMonth = monthRaw.replace(/闰|月/g, '').trim();
    let lunarMonth = Number.parseInt(cleanedMonth, 10);
    if (!Number.isFinite(lunarMonth)) {
      lunarMonth = monthMap[cleanedMonth] || 1;
    }
    const lunarDay = Number.parseInt(dayRaw.replace(/\D/g, ''), 10) || 1;

    let yearStemIdx = mod(date.getFullYear() - 4, 10);
    let yearBranchIdx = mod(date.getFullYear() - 4, 12);
    if (yearNamePart && yearNamePart.length >= 2) {
      const s = STEMS.indexOf(yearNamePart[0]);
      const b = BRANCHES.indexOf(yearNamePart[1]);
      if (s >= 0 && b >= 0) {
        yearStemIdx = s;
        yearBranchIdx = b;
      }
    }

    return {
      yearGanZhi: STEMS[yearStemIdx] + BRANCHES[yearBranchIdx],
      yearStemIdx,
      yearBranchIdx,
      lunarMonth,
      lunarDay,
      isLeap,
      lunarText: `${isLeap ? '闰' : ''}${LUNAR_MONTH_NAMES[(lunarMonth - 1) % 12]}月${LUNAR_DAY_NAMES[(lunarDay - 1) % 30]}`,
    };
  } catch {
    const yearStemIdx = mod(date.getFullYear() - 4, 10);
    const yearBranchIdx = mod(date.getFullYear() - 4, 12);
    const lunarMonth = date.getMonth() + 1;
    const lunarDay = date.getDate();
    return {
      yearGanZhi: STEMS[yearStemIdx] + BRANCHES[yearBranchIdx],
      yearStemIdx,
      yearBranchIdx,
      lunarMonth,
      lunarDay,
      isLeap: false,
      lunarText: `${LUNAR_MONTH_NAMES[(lunarMonth - 1) % 12]}月${LUNAR_DAY_NAMES[(lunarDay - 1) % 30]}`,
    };
  }
}

/**
 * 获取当前月将（按中气换将）
 */
export function getYueJiang(date = new Date()) {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const md = m * 100 + d;

  // 从冬至(1222)开始到次年大寒(120)为丑将
  const checkpoints = [
    { md: 120, info: YUEJIANG_INFO[0] },  // 大寒 -> 子神后
    { md: 219, info: YUEJIANG_INFO[1] },  // 雨水 -> 亥登明
    { md: 321, info: YUEJIANG_INFO[2] },  // 春分 -> 戌河魁
    { md: 420, info: YUEJIANG_INFO[3] },  // 谷雨 -> 酉从魁
    { md: 521, info: YUEJIANG_INFO[4] },  // 小满 -> 申传送
    { md: 621, info: YUEJIANG_INFO[5] },  // 夏至 -> 未小吉
    { md: 723, info: YUEJIANG_INFO[6] },  // 大暑 -> 午胜光
    { md: 823, info: YUEJIANG_INFO[7] },  // 处暑 -> 巳太乙
    { md: 923, info: YUEJIANG_INFO[8] },  // 秋分 -> 辰天罡
    { md: 1023, info: YUEJIANG_INFO[9] }, // 霜降 -> 卯太冲
    { md: 1122, info: YUEJIANG_INFO[10] }, // 小雪 -> 寅功曹
    { md: 1222, info: YUEJIANG_INFO[11] }, // 冬至 -> 丑大吉
  ];

  let active = YUEJIANG_INFO[11]; // 默认冬至后丑将
  for (const cp of checkpoints) {
    if (md >= cp.md) {
      active = cp.info;
    }
  }
  return active;
}

/**
 * 获取月干支（按农历月近似五虎遁，用于展示）
 */
export function getMonthGanZhi(yearStemIdx, lunarMonth) {
  // 五虎遁：甲己之年丙作首(2)，乙庚之岁戊为头(4)...
  const startStem = mod((yearStemIdx % 5) * 2 + 2, 10);
  const stemIdx = mod(startStem + (lunarMonth - 1), 10);
  const branchIdx = mod(2 + (lunarMonth - 1), 12); // 正月建寅
  return {
    stemIdx,
    branchIdx,
    text: STEMS[stemIdx] + BRANCHES[branchIdx],
  };
}

/**
 * 综合历法快照
 */
export function getCalendarSnapshot(date = new Date()) {
  const lunar = getLunarInfo(date);
  const dayGZ = getDayGanZhi(date);
  const hourGZ = getHourGanZhi(date, dayGZ.stemIdx);
  const monthGZ = getMonthGanZhi(lunar.yearStemIdx, lunar.lunarMonth);
  const yueJiang = getYueJiang(date);

  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const y = date.getFullYear();
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  const da = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');

  return {
    date,
    solarText: `${y}年${mo}月${da}日 ${weekdays[date.getDay()]}`,
    timeText: `${hh}:${mm}`,
    lunar,
    yearGZ: lunar.yearGanZhi,
    monthGZ,
    dayGZ,
    hourGZ,
    yueJiang,
    ganZhiLine: `${lunar.yearGanZhi}年 ${monthGZ.text}月 ${dayGZ.text}日 ${hourGZ.text}时`,
  };
}
