// 梅花易数深度引擎（时间/报数起卦 + 月令卦气旺衰 + 体用生克 + 互变克应 + 万物类象）
import { getHexagram, linesToHexagram, getMutualHexagram } from './yijing-data.js';
import { BRANCHES, BRANCH_ELEMENT, getCalendarSnapshot, elementRelation, mod } from './calendar.js';
import { LINE_POSITIONS } from './zhouyi.js';

function numToTrigramNum(n) {
  const r = Math.abs(Math.trunc(n)) % 8;
  return r === 0 ? 8 : r;
}

function numToMovingLine(n) {
  const r = Math.abs(Math.trunc(n)) % 6;
  return r === 0 ? 6 : r; // 1..6
}

/**
 * 计算五行在当月月建下的旺相休囚死
 */
function getSeasonStrength(element, monthBranch) {
  const monthElem = BRANCH_ELEMENT[monthBranch] || '土';
  const rel = elementRelation(element, monthElem); // 卦五行对月令五行
  // 与月令同为旺，月令生卦为相，卦生月令为休，卦克月令为囚，月令克卦为死
  const map = {
    比和: { status: '旺（得令）', level: 'strong', note: '得月令当权之气，能量最足，吉则大吉、逢克亦能自保。' },
    被生: { status: '相（受生）', level: 'strong', note: '得月令相生滋养，后劲充沛，呈稳步上升之态。' },
    生: { status: '休（退气）', level: 'mid', note: '生助月令略有耗泄，宜守中庸，不宜过度透支。' },
    克: { status: '囚（受制）', level: 'weak', note: '力量偏弱，施展受限，需借外力或待时而动。' },
    被克: { status: '死（失令）', level: 'weak', note: '受月令克制，气机偏弱，切忌硬闯，宜借生扶之气化解。' },
  };
  return { monthBranch, monthElem, ...(map[rel] || map['比和']) };
}

function analyzeTiYong(tiElement, yongElement) {
  const rel = elementRelation(yongElement, tiElement); // 用对体
  const map = {
    生: {
      verdict: '用生体 · 大吉',
      luck: '大吉',
      detail: `用卦（${yongElement}）生体卦（${tiElement}），外部环境与贵人助力主动来扶，进益之喜、事半功倍。`,
    },
    比和: {
      verdict: '体用比和 · 吉',
      luck: '吉',
      detail: `体卦（${tiElement}）与用卦（${yongElement}）五行相同，气场契合，合作融洽、百事顺遂。`,
    },
    被克: {
      verdict: '体克用 · 小吉',
      luck: '中吉',
      detail: `体卦（${tiElement}）克用卦（${yongElement}），主导权在我，虽需亲力亲为付出心力，但最终可成。`,
    },
    被生: {
      verdict: '体生用 · 耗泄',
      luck: '中平',
      detail: `体卦（${tiElement}）生用卦（${yongElement}），主付出较多、精力或财力外泄，宜控制投入节奏。`,
    },
    克: {
      verdict: '用克体 · 谨慎',
      luck: '下',
      detail: `用卦（${yongElement}）克体卦（${tiElement}），外部压力与阻力偏大，宜以守代攻、避其锋芒。`,
    },
  };
  return map[rel] || map['比和'];
}

export function buildMeihuaReading({ method, sourceDesc, upperNum, lowerNum, movingLine, date = new Date() }) {
  const cal = getCalendarSnapshot(date);
  const monthBranch = BRANCHES[mod(2 + (cal.lunar.lunarMonth - 1), 12)];

  const primary = getHexagram(upperNum, lowerNum);
  const primaryBits = [...primary.lines];
  const mutual = getMutualHexagram(primaryBits);

  const changedBits = [...primaryBits];
  const moveIdx = movingLine - 1; // 0..5
  changedBits[moveIdx] = changedBits[moveIdx] === 1 ? 0 : 1;
  const changed = linesToHexagram(changedBits);

  // 动爻在上卦(4-6)则下卦为体、上卦为用；动爻在下卦(1-3)则上卦为体、下卦为用
  const tiIsUpper = movingLine <= 3;
  const tiTrigram = tiIsUpper ? primary.upper : primary.lower;
  const yongTrigram = tiIsUpper ? primary.lower : primary.upper;
  const changedYongTrigram = tiIsUpper ? changed.lower : changed.upper;

  const primaryTiYong = analyzeTiYong(tiTrigram.element, yongTrigram.element);
  const changedTiYong = analyzeTiYong(tiTrigram.element, changedYongTrigram.element);
  const mutualLowerRel = analyzeTiYong(tiTrigram.element, mutual.lower.element);
  const mutualUpperRel = analyzeTiYong(tiTrigram.element, mutual.upper.element);

  const tiStrength = getSeasonStrength(tiTrigram.element, monthBranch);
  const yongStrength = getSeasonStrength(yongTrigram.element, monthBranch);

  // 综合克应与应期节奏
  const timingNum = primary.upper.num + primary.lower.num;
  const timingHint =
    tiStrength.level === 'strong' && (primaryTiYong.luck.includes('吉') || changedTiYong.luck.includes('吉'))
      ? `体卦得月令旺相，应期偏快，可关注 ${Math.max(1, Math.round(timingNum / 2))}～${timingNum} 天（或对应时辰/周数）内的积极反馈。`
      : `气机尚在流转，应期宜看 ${timingNum} 个时间单位左右，或待生扶「${tiTrigram.element}」的日期/时段（如有利方位：${tiTrigram.direction}）迎来转机。`;

  const domains = {
    affair: `${primaryTiYong.detail} 过程中互卦见「${mutual.upper.name}(${mutual.upper.element})」「${mutual.lower.name}(${mutual.lower.element})」，终局落于${changedTiYong.verdict}。`,
    wealth:
      primaryTiYong.verdict.includes('用生体') || primaryTiYong.verdict.includes('比和') || primaryTiYong.verdict.includes('体克用')
        ? `求财有望，宜留意「${yongTrigram.direction}」方向或与「${yongTrigram.objects.split('、')[0]}」相关的事务机会。`
        : `求财偏耗或阻力较大，宜守财节流，避免盲目垫资与冲动决策。`,
    relation: `体为己（${tiTrigram.name}·${tiTrigram.trait.split('、')[0]}），用为彼（${yongTrigram.name}·${yongTrigram.trait.split('、')[0]}）；${
      changedTiYong.luck.includes('吉') ? '后期互动趋向融洽，主动释放善意可达共识。' : '彼此节奏略有差异，沟通宜留白并多换位思考。'
    }`,
    sign: `【克应外兆】体卦象：${tiTrigram.direction}方、${tiTrigram.color}色、${tiTrigram.person}；用卦象：${yongTrigram.direction}方、${yongTrigram.color}色、${yongTrigram.objects}。`,
  };

  return {
    system: 'meihua',
    title: `${primary.fullName} → ${changed.fullName}`,
    method,
    sourceDesc,
    movingLine,
    moveIdx,
    primary,
    mutual,
    changed,
    tiIsUpper,
    tiTrigram,
    yongTrigram,
    changedYongTrigram,
    primaryTiYong,
    changedTiYong,
    mutualAnalysis: {
      lower: { trigram: mutual.lower, relation: mutualLowerRel },
      upper: { trigram: mutual.upper, relation: mutualUpperRel },
    },
    season: {
      monthBranch,
      monthElem: tiStrength.monthElem,
      tiStrength,
      yongStrength,
    },
    timingHint,
    domains,
  };
}

/**
 * 时间起卦：年支数(1-12) + 农历月 + 农历日 = 上卦；再 + 时支数(1-12) = 下卦与动爻
 */
export function castMeihuaByTime(date = new Date()) {
  const cal = getCalendarSnapshot(date);
  const yearNum = cal.lunar.yearBranchIdx + 1;
  const monthNum = cal.lunar.lunarMonth;
  const dayNum = cal.lunar.lunarDay;
  const hourNum = cal.hourGZ.branchIdx + 1;

  const upperSum = yearNum + monthNum + dayNum;
  const lowerSum = upperSum + hourNum;

  return buildMeihuaReading({
    method: '时间起卦',
    sourceDesc: `${cal.yearGZ}年(${yearNum}) + 农历${monthNum}月 + ${dayNum}日 + ${cal.hourGZ.branch}时(${hourNum})`,
    upperNum: numToTrigramNum(upperSum),
    lowerNum: numToTrigramNum(lowerSum),
    movingLine: numToMovingLine(lowerSum),
    date,
  });
}

/**
 * 报数起卦：两数（第三数自动取两数之和）或三数
 */
export function castMeihuaByNumbers(n1, n2, n3 = null) {
  const a = Math.max(1, Math.abs(Math.trunc(Number(n1) || 1)));
  const b = Math.max(1, Math.abs(Math.trunc(Number(n2) || 1)));
  const hasThird = n3 !== null && n3 !== '' && Number.isFinite(Number(n3));
  const c = hasThird ? Math.max(1, Math.abs(Math.trunc(Number(n3)))) : a + b;

  return buildMeihuaReading({
    method: '报数起卦',
    sourceDesc: hasThird ? `报数 ${a}、${b}、${c}` : `报数 ${a}、${b}（动爻取和 ${c}）`,
    upperNum: numToTrigramNum(a),
    lowerNum: numToTrigramNum(b),
    movingLine: numToMovingLine(c),
  });
}
