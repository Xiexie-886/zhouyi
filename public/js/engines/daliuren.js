// 大六壬深度排盘与离线断课引擎（天地盘、四课、九宗门三传、十二天将、六亲、旬空、主客生克、分项详断）
import {
  STEMS,
  BRANCHES,
  STEM_ELEMENT,
  BRANCH_ELEMENT,
  STEM_YINYANG,
  BRANCH_YINYANG,
  YUEJIANG_INFO,
  getCalendarSnapshot,
  doesControl,
  elementRelation,
  mod,
} from './calendar.js';

// 十干寄宫
const STEM_JI_GONG = {
  甲: '寅', 乙: '辰', 丙: '巳', 丁: '未', 戊: '巳',
  己: '未', 庚: '申', 辛: '戌', 壬: '亥', 癸: '丑',
};

// 十二天将详表
export const TWELVE_GENERALS = [
  { name: '贵人', short: '贵', luck: '大吉', note: '尊贵助力、统筹全局', detail: '百神之主，主贵人提携、权威认可、大事可成、逢凶化吉。' },
  { name: '螣蛇', short: '蛇', luck: '中下', note: '虚惊怪异、思虑繁杂', detail: '主心神不安、变化多端、虚惊疑虑，宜稳心定神、以事实为据。' },
  { name: '朱雀', short: '雀', luck: '中平', note: '文书信息、口舌沟通', detail: '主消息邮件、文书合同、言语辩论，吉则佳音文喜，凶则口舌是非。' },
  { name: '六合', short: '合', luck: '吉', note: '和合交易、人脉合作', detail: '主撮合媒介、谈判签约、婚姻人脉、合作共赢，最利协同办事。' },
  { name: '勾陈', short: '勾', luck: '中下', note: '迟滞牵绊、田土争执', detail: '主进度拖沓、反复拉扯、边界争议，须耐心厘清权责、忌意气斗狠。' },
  { name: '青龙', short: '龙', luck: '大吉', note: '喜庆财禄、生机进益', detail: '主财帛进益、升迁喜庆、生机勃勃，是谋事求财之上吉天将。' },
  { name: '天空', short: '空', luck: '中下', note: '虚耗落空、文墨构想', detail: '主计划虚浮、口惠而实不至，却利于创意构想、策划与思想沉淀。' },
  { name: '白虎', short: '虎', luck: '凶', note: '急迫肃杀、压力变动', detail: '主雷厉风行、压力突袭、防争执磕碰，宜谨慎稳妥、切忌鲁莽。' },
  { name: '太常', short: '常', luck: '吉', note: '衣食宴乐、平稳循礼', detail: '主安稳顺常、宴请馈赠、衣食丰足、按章办事则稳中得利。' },
  { name: '玄武', short: '玄', luck: '中下', note: '暗昧隐秘、谨防失察', detail: '主幕后隐情、信息不透明、谨防疏漏或小人暗算，宜核查底细。' },
  { name: '太阴', short: '阴', luck: '吉', note: '阴佑潜藏、暗中贵人', detail: '主暗中相助、沉静谋划、女性贵人扶持，宜低调推进、密谋成事。' },
  { name: '天后', short: '后', luck: '吉', note: '柔和庇护、女性助力', detail: '主温柔包容、后盾安稳、家庭和顺，以柔克刚最为得力。' },
];

// 九宗门课体详断库
const LESSON_METHOD_GUIDE = {
  元首: {
    motto: '上克下为元首，顺理成章、纲纪分明。',
    meaning: '天道顺施、秩序井然之课，主上级/大势引导明确，顺应规则与主流节奏最易成事。',
  },
  重审: {
    motto: '下贼上为重审，先难后易、反复斟酌。',
    meaning: '基层或内部有异动倒逼变革，谋事初段易遇波折或需二次审查，慎始而终可成。',
  },
  比用: {
    motto: '知一比用，择善而从、去杂存精。',
    meaning: '眼前选项或头绪不止一端，贵在筛选与自己志趣、立场最契合的那一条主线专注推进。',
  },
  涉害: {
    motto: '涉害历险，多经周折、历练方成。',
    meaning: '事情牵涉环节较多，需经历一番排查、协调与磨合，耐住性子逐一排雷即可破局。',
  },
  蒿矢: {
    motto: '遥克蒿矢，声势在前、虚惊多于实害。',
    meaning: '外在消息或压力看似来势汹汹，实则力度有限（如蓬蒿作箭），保持定力不必自乱阵脚。',
  },
  弹射: {
    motto: '遥克弹射，主动出击、远谋可图。',
    meaning: '由我方主动向外发起试探或争取，宜瞄准目标精准发力，切忌盲目撒网。',
  },
  昴星: {
    motto: '昴星隐伏，刚柔有别、暗藏机锋。',
    meaning: '四课表面平淡无克，实则暗流涌动。阳日宜防外部突发、主动迎击；阴日宜静守观察、后发制人。',
  },
  别责: {
    motto: '别责不全，借力他途、另辟蹊径。',
    meaning: '正面直接推进条件尚欠周全，宜通过中间人、合作伙伴或变通方案曲线达成。',
  },
  八专: {
    motto: '八专干支同位，气机单一、忌偏执独断。',
    meaning: '主客同处一宫，局面高度集中于自身状态，易因想法单一而受限，宜多听外部视角。',
  },
  伏吟: {
    motto: '伏吟不动，静守待时、宜内修忌强动。',
    meaning: '天地盘重叠不动，主进度迟滞、原地打转、旧事重提。最宜蓄力、复盘与收尾，不宜贸然开新局。',
  },
  返吟: {
    motto: '返吟对冲，动荡反复、快去快回。',
    meaning: '天地盘六冲，主事情易有翻转、奔波变动或来回拉扯。宜灵活应变、速战速决，留好退路。',
  },
};

const SIX_RELATION_GUIDE = {
  父母: '主文书、计划、长辈/上级庇护，亦主操心劳碌与前期筹备。',
  子孙: '主解忧化险、才华展现、生财之源与舒心顺遂，最利化解阻力。',
  妻财: '主财帛利禄、实际收益、资源到手，谋财与交易见之为喜。',
  官鬼: '主压力、考核、规则约束；对求职晋升有利，对日常琐事则提示谨防波折。',
  兄弟: '主同辈伙伴、合作助力，同时提示防竞争分夺或额外开销。',
};

// 昼贵人 / 夜贵人（按日干）
const DAY_GUIREN = {
  甲: '丑', 戊: '丑', 庚: '丑',
  乙: '子', 己: '子',
  丙: '亥', 丁: '亥',
  壬: '巳', 癸: '巳',
  辛: '午',
};
const NIGHT_GUIREN = {
  甲: '未', 戊: '未', 庚: '未',
  乙: '申', 己: '申',
  丙: '酉', 丁: '酉',
  壬: '卯', 癸: '卯',
  辛: '寅',
};

// 三刑映射（伏吟用）
const XING_MAP = {
  子: '卯', 卯: '子',
  寅: '巳', 巳: '申', 申: '寅',
  丑: '戌', 戌: '未', 未: '丑',
  辰: '辰', 午: '午', 酉: '酉', 亥: '亥',
};

// 五合天干（别责阳日用）
const STEM_HE_MAP = {
  甲: '己', 己: '甲', 乙: '庚', 庚: '乙',
  丙: '辛', 辛: '丙', 丁: '壬', 壬: '丁',
  戊: '癸', 癸: '戊',
};

// 三合前一位（别责阴日用）
const SANHE_NEXT = {
  申: '子', 子: '辰', 辰: '申',
  亥: '卯', 卯: '未', 未: '亥',
  寅: '午', 午: '戌', 戌: '寅',
  巳: '酉', 酉: '丑', 丑: '巳',
};

function getYiMa(branch) {
  if ('申子辰'.includes(branch)) return '寅';
  if ('寅午戌'.includes(branch)) return '申';
  if ('亥卯未'.includes(branch)) return '巳';
  return '亥';
}

function getChong(branch) {
  return BRANCHES[mod(BRANCHES.indexOf(branch) + 6, 12)];
}

function getSixRelation(dayStem, targetBranch) {
  const me = STEM_ELEMENT[dayStem];
  const other = BRANCH_ELEMENT[targetBranch];
  const rel = elementRelation(other, me);
  const map = {
    比和: '兄弟',
    生: '父母',
    被生: '子孙',
    克: '官鬼',
    被克: '妻财',
  };
  return map[rel] || '兄弟';
}

function getXunKong(dayStemIdx, dayBranchIdx) {
  const xunStartBranch = mod(dayBranchIdx - dayStemIdx, 12);
  const k1 = BRANCHES[mod(xunStartBranch + 10, 12)];
  const k2 = BRANCHES[mod(xunStartBranch + 11, 12)];
  return [k1, k2];
}

function calcSheHaiDepth(heavenBranch, earthBranch, isXiaZeiShang) {
  const start = BRANCHES.indexOf(heavenBranch);
  const end = BRANCHES.indexOf(earthBranch);
  const steps = mod(end - start, 12);
  let count = 0;
  const hElem = BRANCH_ELEMENT[heavenBranch];

  for (let s = 0; s <= steps; s++) {
    const curEarth = BRANCHES[mod(start + s, 12)];
    const eElem = BRANCH_ELEMENT[curEarth];
    if (isXiaZeiShang) {
      if (doesControl(eElem, hElem)) count++;
    } else {
      if (doesControl(hElem, eElem)) count++;
    }
  }
  return count;
}

function mengZhongJiRank(branch) {
  if ('寅申巳亥'.includes(branch)) return 3;
  if ('子午卯酉'.includes(branch)) return 2;
  return 1;
}

function lookupMethodGuide(methodName) {
  for (const key of Object.keys(LESSON_METHOD_GUIDE)) {
    if (methodName.includes(key)) return LESSON_METHOD_GUIDE[key];
  }
  return LESSON_METHOD_GUIDE['元首'];
}

function analyzeHostGuest(dayStem, k1Top, k3Top) {
  const ganTopElem = BRANCH_ELEMENT[k1Top];
  const zhiTopElem = BRANCH_ELEMENT[k3Top];
  const rel = elementRelation(ganTopElem, zhiTopElem); // 干上对支上
  const map = {
    比和: `干上（${k1Top}·${ganTopElem}）与支上（${k3Top}·${zhiTopElem}）比和，我方与外部环境/对方步调一致，沟通顺畅、易达成共识。`,
    生: `干上（${k1Top}·${ganTopElem}）生支上（${k3Top}·${zhiTopElem}），呈「我求彼、我让利」之势，主动付出较多方能促成合作。`,
    被生: `支上（${k3Top}·${zhiTopElem}）生干上（${k1Top}·${ganTopElem}），呈「彼就我、环境扶我」之势，对方或大局向我倾斜，极利谋事。`,
    克: `干上（${k1Top}·${ganTopElem}）克支上（${k3Top}·${zhiTopElem}），主导权在我方，虽需费力掌控但能驾驭局面。`,
    被克: `支上（${k3Top}·${zhiTopElem}）克干上（${k1Top}·${ganTopElem}），外部阻力或对方气势偏强，宜以柔克刚、避实击虚。`,
  };
  return map[rel] || map['比和'];
}

/**
 * 核心排盘函数
 */
export function castDaLiuRen(options = {}) {
  const date = options.date ? new Date(options.date) : new Date();
  const cal = getCalendarSnapshot(date);

  const dayStem = options.dayStem || cal.dayGZ.stem;
  const dayBranch = options.dayBranch || cal.dayGZ.branch;
  const dayStemIdx = STEMS.indexOf(dayStem);
  const dayBranchIdx = BRANCHES.indexOf(dayBranch);
  const hourBranch = options.hourBranch || cal.hourGZ.branch;
  const hourBranchIdx = BRANCHES.indexOf(hourBranch);
  const yueJiangBranch = options.yueJiangBranch || cal.yueJiang.branch;
  const yueJiangIdx = BRANCHES.indexOf(yueJiangBranch);
  const yueJiangMeta = YUEJIANG_INFO.find((y) => y.branch === yueJiangBranch) || cal.yueJiang;
  const isDaytime = options.isDaytime !== undefined ? Boolean(options.isDaytime) : (hourBranchIdx >= 3 && hourBranchIdx <= 8);

  // 1. 天地盘映射
  const earthToHeaven = {};
  const heavenToEarth = {};
  for (let i = 0; i < 12; i++) {
    const earth = BRANCHES[i];
    const heaven = BRANCHES[mod(i - hourBranchIdx + yueJiangIdx, 12)];
    earthToHeaven[earth] = heaven;
    heavenToEarth[heaven] = earth;
  }

  const topOf = (b) => earthToHeaven[b];

  // 2. 十二天将排布
  const guiRenHeaven = isDaytime ? DAY_GUIREN[dayStem] : NIGHT_GUIREN[dayStem];
  const guiRenEarth = heavenToEarth[guiRenHeaven];
  const guiRenEarthIdx = BRANCHES.indexOf(guiRenEarth);
  const forward = [11, 0, 1, 2, 3, 4].includes(guiRenEarthIdx);
  const heavenToGeneral = {};
  for (let i = 0; i < 12; i++) {
    const eIdx = mod(guiRenEarthIdx + (forward ? i : -i), 12);
    const hBranch = earthToHeaven[BRANCHES[eIdx]];
    heavenToGeneral[hBranch] = TWELVE_GENERALS[i];
  }

  // 3. 四课
  const ganJi = STEM_JI_GONG[dayStem];
  const k1Top = topOf(ganJi);
  const k2Top = topOf(k1Top);
  const k3Top = topOf(dayBranch);
  const k4Top = topOf(k3Top);

  const fourLessons = [
    {
      index: 1, name: '一课（干阳）', top: k1Top, bottom: dayStem, bottomBranch: ganJi,
      topElem: BRANCH_ELEMENT[k1Top], bottomElem: STEM_ELEMENT[dayStem], general: heavenToGeneral[k1Top],
    },
    {
      index: 2, name: '二课（干阴）', top: k2Top, bottom: k1Top, bottomBranch: k1Top,
      topElem: BRANCH_ELEMENT[k2Top], bottomElem: BRANCH_ELEMENT[k1Top], general: heavenToGeneral[k2Top],
    },
    {
      index: 3, name: '三课（支阳）', top: k3Top, bottom: dayBranch, bottomBranch: dayBranch,
      topElem: BRANCH_ELEMENT[k3Top], bottomElem: BRANCH_ELEMENT[dayBranch], general: heavenToGeneral[k3Top],
    },
    {
      index: 4, name: '四课（支阴）', top: k4Top, bottom: k3Top, bottomBranch: k3Top,
      topElem: BRANCH_ELEMENT[k4Top], bottomElem: BRANCH_ELEMENT[k3Top], general: heavenToGeneral[k4Top],
    },
  ];

  // 4. 九宗门起三传
  const dayIsYang = STEM_YINYANG[dayStem] === '阳';
  const isFuYin = yueJiangBranch === hourBranch;
  const isFanYin = mod(yueJiangIdx - hourBranchIdx, 12) === 6;

  const uniqueLessonKeys = new Set(fourLessons.map((l) => `${l.top}-${l.bottomBranch}`));
  const isBaZhuan = ganJi === dayBranch;

  const xiaZeiShang = [];
  const shangKeXia = [];
  const seenZei = new Set();
  const seenKe = new Set();

  for (const lesson of fourLessons) {
    if (doesControl(lesson.bottomElem, lesson.topElem) && !seenZei.has(lesson.top)) {
      seenZei.add(lesson.top);
      xiaZeiShang.push(lesson);
    }
    if (doesControl(lesson.topElem, lesson.bottomElem) && !seenKe.has(lesson.top)) {
      seenKe.add(lesson.top);
      shangKeXia.push(lesson);
    }
  }

  let methodName = '';
  let chuan1 = '';
  let chuan2 = '';
  let chuan3 = '';

  const pickByBiYongOrSheHai = (list, isZei) => {
    const matched = list.filter((l) => (BRANCH_YINYANG[l.top] === '阳') === dayIsYang);
    if (matched.length === 1) {
      methodName = isZei ? '比用（知一·下贼）' : '比用（知一·上克）';
      return matched[0].top;
    }
    const pool = matched.length > 1 ? matched : list;
    let best = pool[0];
    let bestScore = -1;
    for (const item of pool) {
      const depth = calcSheHaiDepth(item.top, item.bottomBranch, isZei);
      const rank = mengZhongJiRank(item.bottomBranch);
      const score = depth * 10 + rank;
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }
    methodName = '涉害课';
    return best.top;
  };

  if (isFuYin) {
    if (xiaZeiShang.length === 1) {
      methodName = '伏吟（有克·不备）';
      chuan1 = xiaZeiShang[0].top;
    } else if (shangKeXia.length === 1) {
      methodName = '伏吟（有克）';
      chuan1 = shangKeXia[0].top;
    } else {
      methodName = dayIsYang ? '伏吟（自任）' : '伏吟（自信）';
      chuan1 = dayIsYang ? k1Top : k3Top;
    }
    const x1 = XING_MAP[chuan1];
    chuan2 = x1 === chuan1 ? (dayIsYang ? k3Top : k1Top) : x1;
    if (chuan2 === chuan1) chuan2 = getChong(chuan1);
    const x2 = XING_MAP[chuan2];
    chuan3 = x2 === chuan2 || x2 === chuan1 ? getChong(chuan2) : x2;
  } else if (xiaZeiShang.length > 0) {
    if (xiaZeiShang.length === 1) {
      methodName = isFanYin ? '返吟（重审）' : '贼克（重审课）';
      chuan1 = xiaZeiShang[0].top;
    } else {
      chuan1 = pickByBiYongOrSheHai(xiaZeiShang, true);
      if (isFanYin) methodName = `返吟（${methodName}）`;
    }
    chuan2 = topOf(chuan1);
    chuan3 = topOf(chuan2);
  } else if (shangKeXia.length > 0) {
    if (shangKeXia.length === 1) {
      methodName = isFanYin ? '返吟（元首）' : '贼克（元首课）';
      chuan1 = shangKeXia[0].top;
    } else {
      chuan1 = pickByBiYongOrSheHai(shangKeXia, false);
      if (isFanYin) methodName = `返吟（${methodName}）`;
    }
    chuan2 = topOf(chuan1);
    chuan3 = topOf(chuan2);
  } else if (isFanYin) {
    methodName = '返吟（无依·井栏射）';
    chuan1 = getYiMa(dayBranch);
    chuan2 = k3Top;
    chuan3 = k1Top;
  } else {
    const dayElem = STEM_ELEMENT[dayStem];
    const keDay = fourLessons.slice(1).filter((l) => doesControl(l.topElem, dayElem));
    const dayKe = fourLessons.slice(1).filter((l) => doesControl(dayElem, l.topElem));

    if (keDay.length > 0) {
      methodName = '遥克（蒿矢课）';
      chuan1 = keDay.length === 1 ? keDay[0].top : pickByBiYongOrSheHai(keDay, false);
      chuan2 = topOf(chuan1);
      chuan3 = topOf(chuan2);
    } else if (dayKe.length > 0) {
      methodName = '遥克（弹射课）';
      chuan1 = dayKe.length === 1 ? dayKe[0].top : pickByBiYongOrSheHai(dayKe, true);
      chuan2 = topOf(chuan1);
      chuan3 = topOf(chuan2);
    } else if (isBaZhuan) {
      methodName = '八专课';
      chuan1 = dayIsYang
        ? BRANCHES[mod(BRANCHES.indexOf(k1Top) + 2, 12)]
        : BRANCHES[mod(BRANCHES.indexOf(k4Top) - 2, 12)];
      chuan2 = k1Top;
      chuan3 = k1Top;
    } else if (uniqueLessonKeys.size < 4) {
      methodName = '别责课';
      if (dayIsYang) {
        const heStem = STEM_HE_MAP[dayStem];
        chuan1 = topOf(STEM_JI_GONG[heStem]);
      } else {
        chuan1 = SANHE_NEXT[dayBranch];
      }
      chuan2 = k1Top;
      chuan3 = k1Top;
    } else {
      methodName = dayIsYang ? '昴星（虎视）' : '昴星（冬蛇掩目）';
      if (dayIsYang) {
        chuan1 = topOf('酉');
        chuan2 = k3Top;
        chuan3 = k1Top;
      } else {
        chuan1 = heavenToEarth['酉'];
        chuan2 = k1Top;
        chuan3 = k3Top;
      }
    }
  }

  const xunKong = getXunKong(dayStemIdx, dayBranchIdx);

  const buildChuanItem = (label, branch) => {
    const relation = getSixRelation(dayStem, branch);
    const general = heavenToGeneral[branch];
    const isKong = xunKong.includes(branch);
    return {
      label,
      branch,
      element: BRANCH_ELEMENT[branch],
      relation,
      relationNote: SIX_RELATION_GUIDE[relation],
      general,
      isKong,
      commentary: `落「${branch}·${relation}」（${SIX_RELATION_GUIDE[relation]}），乘「${general.name}」（${general.detail}）${
        isKong ? '；此传逢旬空，事象偏虚或暂未坐实，宜待出空或留好后手。' : '。'
      }`,
    };
  };

  const threeChuan = [
    buildChuanItem('初传（发用）', chuan1),
    buildChuanItem('中传（过脉）', chuan2),
    buildChuanItem('末传（归宿）', chuan3),
  ];

  const board = BRANCHES.map((earth) => {
    const heaven = earthToHeaven[earth];
    return {
      earth,
      heaven,
      general: heavenToGeneral[heaven],
      isKong: xunKong.includes(heaven),
    };
  });

  const c1 = threeChuan[0];
  const c3 = threeChuan[2];
  const goodGenerals = ['贵人', '青龙', '六合', '太常', '太阴', '天后'];
  const c1Good = goodGenerals.includes(c1.general.name);
  const c3Good = goodGenerals.includes(c3.general.name);

  let tone = '中平';
  if (c1Good && c3Good) tone = '大吉';
  else if (c3Good) tone = '先难后易 · 吉';
  else if (c1Good) tone = '初顺终慎 · 中吉';
  else if (c1.general.name === '白虎' || c3.general.name === '白虎') tone = '宜稳慎防急';

  const methodGuide = lookupMethodGuide(methodName);
  const hostGuest = analyzeHostGuest(dayStem, k1Top, k3Top);

  const domains = {
    affair: `${methodGuide.meaning} 发用见「${c1.relation}·${c1.general.name}」，末传归于「${c3.relation}·${c3.general.name}」，${
      c3Good ? '终局有吉神护持，按部就班可得良果。' : '终局宜谨防细节松懈或突发干扰。'
    }`,
    wealth: threeChuan.some((c) => c.relation === '妻财' || c.general.name === '青龙')
      ? '三传见财星或青龙吉将，财气有象，宜把握务实收益机会；若逢旬空则防名义好看、实得打折。'
      : '三传未显强财星，今日以稳守正财、控制风险成本为主，不宜盲目追高。',
    relation: `${hostGuest}`,
    action: isFuYin
      ? '伏吟课利静不利动，适合整理、签约续约、复盘沉淀，不宜仓促变动岗位或远行。'
      : isFanYin
        ? '返吟课主变动反复，遇事多备一套预案，适合快速试探与灵活调整，不宜一条道走到黑。'
        : `贵人${forward ? '顺行' : '逆行'}（${isDaytime ? '昼贵' : '夜贵'}），宜多借「${c1.general.name}」「${c3.general.name}」所主之象顺势而为。`,
  };

  const analysis = `本课为【${methodName}】，${yueJiangMeta.branch}将（${yueJiangMeta.name}）加${hourBranch}时，${dayStem}${dayBranch}日，旬空：${xunKong.join('、')}。${methodGuide.motto} 整体局势倾向：${tone}。`;

  return {
    system: 'daliuren',
    title: `${dayStem}${dayBranch}日 · ${methodName}`,
    dayStem,
    dayBranch,
    hourBranch,
    yueJiang: yueJiangMeta,
    isDaytime,
    forward,
    xunKong,
    methodName,
    methodGuide,
    hostGuest,
    tone,
    board,
    fourLessons,
    threeChuan,
    domains,
    analysis,
  };
}
