// 周易六十四卦 - 铜钱起卦与朱熹《易学启蒙》变占深度断卦引擎
import { linesToHexagram, getMutualHexagram } from './yijing-data.js';

export const LINE_POSITIONS = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

const LINE_STAGE_INFO = [
  { stage: '萌芽潜伏位', meaning: '事态刚起步，根基尚浅，宜谨慎观察、打牢基础，切忌急躁冒进。' },
  { stage: '内卦中正位（臣位）', meaning: '处下卦之中，务实稳健，往往多誉少咎，宜踏实履职、争取认可。' },
  { stage: '内外转折位（多凶）', meaning: '处下卦之极、将入上卦，压力与变数交汇，最忌刚愎自用，宜慎防闪失。' },
  { stage: '近君审慎位（多惧）', meaning: '初入外卦、贴近核心决策层，进退皆需拿捏分寸，谦恭守礼可化险为夷。' },
  { stage: '外卦尊中位（多功）', meaning: '居全卦核心主导之位，格局开阔、资源汇聚，最利统筹担当与成大事。' },
  { stage: '物极反终位', meaning: '事态发展至顶点或尾声，盛极易折、穷极思变，宜见好就收、平稳交接。' },
];

/**
 * 投掷三枚铜钱一次
 * 每枚铜钱：字(阴)=2, 背(阳)=3
 * 总和：6=老阴(变阳), 7=少阳(静), 8=少阴(静), 9=老阳(变阴)
 */
export function tossThreeCoins() {
  const coins = [0, 1, 2].map(() => (Math.random() < 0.5 ? 2 : 3));
  const sum = coins[0] + coins[1] + coins[2];
  return parseCoinSum(sum, coins);
}

export function parseCoinSum(sum, coins = null) {
  const map = {
    6: { sum: 6, label: '老阴', bit: 0, changedBit: 1, moving: true, symbol: '⚋ ×' },
    7: { sum: 7, label: '少阳', bit: 1, changedBit: 1, moving: false, symbol: '⚊' },
    8: { sum: 8, label: '少阴', bit: 0, changedBit: 0, moving: false, symbol: '⚋' },
    9: { sum: 9, label: '老阳', bit: 1, changedBit: 0, moving: true, symbol: '⚊ ○' },
  };
  const info = map[sum] || map[7];
  return {
    ...info,
    coins: coins || (sum === 6 ? [2, 2, 2] : sum === 9 ? [3, 3, 3] : sum === 7 ? [2, 2, 3] : [3, 3, 2]),
  };
}

/**
 * 朱熹《易学启蒙》传统变占取断规则 + 动爻爻位解析
 */
function buildZhuXiMethod(throws6, movingIndexes, primary, changed) {
  const n = movingIndexes.length;
  const staticIndexes = throws6.map((t, i) => (t.moving ? -1 : i)).filter((i) => i >= 0);

  let ruleTitle = '';
  let ruleDetail = '';
  let focusIndexes = [];

  if (n === 0) {
    ruleTitle = '六爻皆静 · 专断本卦';
    ruleDetail = `依据《易学启蒙》变占法，六爻不变时以本卦「${primary.fullName}」卦辞与《大象传》为核心，局势相对稳定，按既有节奏推进即可。`;
  } else if (n === 1) {
    const idx = movingIndexes[0];
    focusIndexes = [idx];
    ruleTitle = `一爻独动 · 专看${LINE_POSITIONS[idx]}`;
    ruleDetail = `独动在${LINE_POSITIONS[idx]}（${throws6[idx].label}），事态变化焦点高度集中于此位，由「${primary.fullName}」演进至「${changed.fullName}」。`;
  } else if (n === 2) {
    const upperIdx = movingIndexes[1];
    focusIndexes = [upperIdx, movingIndexes[0]];
    ruleTitle = `二爻俱动 · 以${LINE_POSITIONS[upperIdx]}为主`;
    ruleDetail = `两爻齐动（${movingIndexes.map((i) => LINE_POSITIONS[i]).join('、')}），古法以本卦两动爻合参，并以位置偏上的${LINE_POSITIONS[upperIdx]}为主要着力点。`;
  } else if (n === 3) {
    focusIndexes = movingIndexes;
    ruleTitle = '三爻变动 · 贞悔合参';
    ruleDetail = `三爻俱变，势在转折。古法以本卦「${primary.fullName}」为贞（当下起点），以变卦「${changed.fullName}」为悔（演进趋势），两卦卦辞合而观之。`;
  } else if (n === 4) {
    const lowerStatic = staticIndexes[0];
    focusIndexes = staticIndexes;
    ruleTitle = `四爻变动 · 看变卦静爻（${LINE_POSITIONS[lowerStatic]}为主）`;
    ruleDetail = `变多静少，大局已转向变卦「${changed.fullName}」。古法以变卦中未动的两静爻为眼，尤重偏下的${LINE_POSITIONS[lowerStatic]}。`;
  } else if (n === 5) {
    const onlyStatic = staticIndexes[0];
    focusIndexes = [onlyStatic];
    ruleTitle = `五爻变动 · 专看变卦${LINE_POSITIONS[onlyStatic]}`;
    ruleDetail = `五爻皆变，唯有${LINE_POSITIONS[onlyStatic]}守静不变。局势全面转入「${changed.fullName}」，此静爻即为全盘定海神针。`;
  } else {
    ruleTitle = '六爻全变 · 乾用九坤用六，余观变卦';
    ruleDetail =
      primary.index === 1
        ? '乾卦六爻全动为「用九：见群龙无首，吉」，贵在群策群力、不居首功。'
        : primary.index === 2
          ? '坤卦六爻全动为「用六：利永贞」，贵在长久坚守正道、柔顺致远。'
          : `六爻尽变，旧局彻底翻篇，直接以变卦「${changed.fullName}」卦辞与象意作为核心断语。`;
  }

  const lineNotes = focusIndexes.slice(0, 3).map((idx) => {
    const t = throws6[idx];
    const isYang = t.bit === 1;
    const isYangPos = idx % 2 === 0; // 初、三、五为阳位
    const dangWei = isYang === isYangPos;
    const stage = LINE_STAGE_INFO[idx];
    return {
      position: LINE_POSITIONS[idx],
      yaoLabel: t.label,
      stage: stage.stage,
      dangWeiText: dangWei ? '得位（刚柔合宜）' : '不当位（宜柔顺调和）',
      note: stage.meaning,
    };
  });

  return { ruleTitle, ruleDetail, lineNotes };
}

/**
 * 由 6 次铜钱结果生成完整周易卦象分析
 */
export function buildZhouYiReading(throws6) {
  const primaryBits = throws6.map((t) => t.bit);
  const changedBits = throws6.map((t) => t.changedBit);
  const movingIndexes = throws6
    .map((t, idx) => (t.moving ? idx : -1))
    .filter((idx) => idx >= 0);

  const primary = linesToHexagram(primaryBits);
  const mutual = getMutualHexagram(primaryBits);
  const changed = movingIndexes.length > 0 ? linesToHexagram(changedBits) : null;
  const zhuXi = buildZhuXiMethod(throws6, movingIndexes, primary, changed);

  const stageFlow = [
    {
      label: '一、当下根基（本卦）',
      title: `第${primary.index}卦 ${primary.fullName}（${primary.luck}）`,
      text: `${primary.summary} 《大象》曰：「${primary.xiangZhuan}」`,
    },
    {
      label: '二、过程暗流（互卦）',
      title: `第${mutual.index}卦 ${mutual.fullName}（${mutual.luck}）`,
      text: `事情推进途中会呈现出「${mutual.name}」的隐藏气象：${mutual.summary}`,
    },
    {
      label: '三、趋势归宿（变卦）',
      title: changed ? `第${changed.index}卦 ${changed.fullName}（${changed.luck}）` : '静卦无变',
      text: changed
        ? `动爻发力后将演进为「${changed.fullName}」：${changed.summary} 建议：${changed.advice}`
        : `六爻未动，事态无剧烈翻转，沿着「${primary.fullName}」的轨道稳步落实即可。`,
    },
  ];

  const movingDesc = zhuXi.ruleDetail;

  return {
    system: 'zhouyi',
    title: changed ? `${primary.fullName} 之 ${changed.fullName}` : `${primary.fullName}（静卦）`,
    throws: throws6,
    movingIndexes,
    movingDesc,
    zhuXi,
    stageFlow,
    primary,
    mutual,
    changed,
  };
}

export function castZhouYiQuick() {
  const throws6 = Array.from({ length: 6 }, () => tossThreeCoins());
  return buildZhouYiReading(throws6);
}
