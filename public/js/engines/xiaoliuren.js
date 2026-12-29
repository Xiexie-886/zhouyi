// 小六壬（传统六神掌诀起课 + 三宫五行生克流转 + 六维详断引擎）
import { getCalendarSnapshot, elementRelation, mod } from './calendar.js';

export const XIAOLIUREN_GODS = [
  {
    index: 0,
    name: '大安',
    luck: '大吉',
    element: '木',
    direction: '正东',
    color: '青色、翠绿',
    finger: '食指下节',
    alias: '青龙木 · 身不动时',
    verse: '大安事事昌，求财在坤方，失物去不远，宅舍保安康。行人身未动，病者主无妨，将军回田野，仔细更推详。',
    meaning: '身不动时，安静平稳、顺遂安康之象。凡事稳中求进，主安泰、有贵人暗助，利守成、按既有节奏推进，最忌无事生非、盲目折腾。',
    tips: '宜守静笃行、保持稳健节奏；有利方位正东/西南，多穿青绿色或与温和务实之人共事。',
    domains: {
      career: '工作稳定顺心，按部就班即有扎实收获，利于考评、签约与长期项目推进。',
      love: '感情温和安稳、彼此信任，单身者多在熟悉圈层或平静场合结缘。',
      wealth: '正财稳健，适合保守理财、稳健经营与长期布局，忌贪快。',
      lost: '失物未走远，多在静处、家中室内或西南、正东方向，细心回想即见。',
      travel: '出行平安顺遂，或行人暂未启程、安居原地，无须过虑。',
      health: '气血平和，小恙易愈，注意规律作息与舒缓情绪即可。',
    },
  },
  {
    index: 1,
    name: '留连',
    luck: '中平偏缓',
    element: '土',
    direction: '西南/东北',
    color: '暖黄、赭褐',
    finger: '食指上节',
    alias: '玄武土 · 卒未归时',
    verse: '留连事难成，求谋日未明，官事凡宜缓，去者未回程。失物南方见，急讨方心称，更须防口舌，人口且平平。',
    meaning: '卒未归时，拖延纠缠、进度偏慢之象。事情尚未完全明朗，容易反复沟通、审批卡壳或内心犹豫，最考验耐心与定力。',
    tips: '宜放慢预期、留足时间缓冲，把大目标拆成小节点反复确认，切忌因焦躁而做草率承诺。',
    domains: {
      career: '项目易有延误、反复修改或反馈偏慢，需主动礼貌跟进并保留书面记录。',
      love: '关系容易陷入拉扯、试探或旧事牵绊，宜坦诚沟通、避免冷处理。',
      wealth: '回款或变现节奏偏慢，不宜急进投资或借贷，防资金被长期占用。',
      lost: '失物多被遮挡、遗忘在角落或暂在他人手中，需仔细翻找并及时询问。',
      travel: '行程易有改期、堵车或临时耽搁，出发前预留充足余量。',
      health: '易感疲倦、思虑过重或慢性小毛病反复，宜早睡减压、少钻牛角尖。',
    },
  },
  {
    index: 2,
    name: '速喜',
    luck: '大吉',
    element: '火',
    direction: '正南',
    color: '红、橙、暖紫',
    finger: '中指上节',
    alias: '朱雀火 · 人便至时',
    verse: '速喜喜来临，求财向南行，失物申未午，逢人路上寻。官事有福德，病者无祸侵，田宅六畜吉，行人有信音。',
    meaning: '人便至时，喜讯速来、立见成效之象。时机恰到好处、行动力与反馈俱佳，主好消息、贵人快助与快速突破，贵在趁热打铁。',
    tips: '宜果断出击、抓住窗口期，今日适合表达、提案、约见与推进关键决定；有利方位正南。',
    domains: {
      career: '好消息将至，面试、谈判、竞标或推进新计划皆易快速打开局面。',
      love: '升温迅速，表白、约会、破冰或联系心仪之人皆易获热烈积极回应。',
      wealth: '财运灵动，合作收益、订单成交或阶段性进账较快，见好即收。',
      lost: '失物很快有音讯，多在南方、明亮处或向路人/同事打听即得。',
      travel: '出行畅通轻快，所盼之人很快抵达或传来明确佳音。',
      health: '精力充沛、恢复较快，注意适度补水降火、避免熬夜兴奋过度。',
    },
  },
  {
    index: 3,
    name: '赤口',
    luck: '下',
    element: '金',
    direction: '正西',
    color: '白、银灰',
    finger: '无名指上节',
    alias: '白虎金 · 官事凶时',
    verse: '赤口主口舌，官非切宜防，失物速速讨，行人有惊慌。六畜多作怪，病者出西方，更须防咀咒，诚恐染瘟皇。',
    meaning: '官事凶时，主口舌是非、言语冲撞、情绪急躁或突发小摩擦。并非大事不可为，而是提醒今日重在“管住嘴、稳住心、核对细则”。',
    tips: '遇分歧先停三秒再开口，重要事务尽量白纸黑字确认；少参与八卦争论，可有效化解大半锋芒。',
    domains: {
      career: '易因表达太直、立场冲突或信息误差引发争执，沟通宜柔中带刚、留好凭证。',
      love: '注意语气与情绪管理，忌因小事拌嘴或说气话伤人，退一步海阔天空。',
      wealth: '防冲动消费、合同细节疏漏、罚款或突发小破财，大额决策宜暂缓。',
      lost: '须尽快寻找，拖久难寻，留意金属物品旁、西方或曾发生匆忙移动之处。',
      travel: '出行注意交通安全与证件随身，防小磕碰或行程小惊慌。',
      health: '防上火、咽喉口腔不适、利器小划伤或情绪焦躁引发的失眠。',
    },
  },
  {
    index: 4,
    name: '小吉',
    luck: '吉',
    element: '水',
    direction: '正北/西南',
    color: '深蓝、水墨、浅灰',
    finger: '无名指下节',
    alias: '六合水 · 人来喜时',
    verse: '小吉最吉昌，路上好商量，阴人来报喜，失物在坤方。行人即便至，交关甚是强，凡事皆和合，病者叩穹苍。',
    meaning: '人来喜时，和合吉利、贵人相助、小步快跑成大事之象。特别利于合作、协商、交易、出行与人际往来，往往借他人之力而水到渠成。',
    tips: '宜多走动交流、主动寻求协作，女性贵人或温和伙伴易带来好消息；积小胜即为大胜。',
    domains: {
      career: '合作洽谈顺畅，团队配合默契，适合商务拜访、跨部门沟通与资源整合。',
      love: '氛围甜蜜融洽，易有愉快约会、朋友撮合或关系更进一步的好契机。',
      wealth: '细水长流，买卖交易、合作分成与副业皆有小利汇聚，切忌贪大求全。',
      lost: '多半能寻回，不妨向身边人打听，方位偏西南或水边/日常往来路径。',
      travel: '出行顺心如意，一路好商量，远行或约定之人很快到达。',
      health: '整体向好，适合轻运动、散步与清淡饮食调养。',
    },
  },
  {
    index: 5,
    name: '空亡',
    luck: '下',
    element: '土',
    direction: '中宫',
    color: '素白、淡灰、米色',
    finger: '中指下节',
    alias: '勾陈土 · 音信稀时',
    verse: '空亡事不祥，阴人多乖张，求财无利益，行人有灾殃。失物寻不见，官事有刑伤，病人逢暗鬼，解禳保安康。',
    meaning: '音信稀时，落空虚耗、时机未熟之象。所求之事容易雷声大雨点小、承诺落空或暂时没有下文，宜放下执念、以静制动。',
    tips: '“空”亦主清空与留白：今日适合复盘、整理、做减法、学习独处，不宜强求结果或盲目押注，先做好备选方案。',
    domains: {
      career: '计划易生变数、推进落空或对方反馈杳无音信，宜留好 Plan B、先夯实自身。',
      love: '易感疏离、期待落差或联系变少，先照顾好自己的节奏，给彼此适当空间。',
      wealth: '忌投机、借贷与高风险支出，今天不亏就是赚，守住现金流最为明智。',
      lost: '较难寻回，或遗落在极隐蔽、易忽略之处，放宽心态不必过度内耗。',
      travel: '行程易临时取消或扑空，出发前务必提前电话确认对方是否在场。',
      health: '易感精力透支、心神不宁或睡眠浅，宜静养放空、减少无谓社交消耗。',
    },
  },
];

function analyzeThreeStages(g1, g2, g3) {
  const rel12 = elementRelation(g1.element, g2.element); // 初对中
  const rel23 = elementRelation(g2.element, g3.element); // 中对终
  const rel13 = elementRelation(g1.element, g3.element); // 初对终

  const descRel = (fromName, toName, rel) => {
    if (rel === '生') return `「${fromName}」生助「${toName}」，前势托举后势，顺水推舟。`;
    if (rel === '被生') return `「${toName}」反生「${fromName}」，略有回耗，宜防精力分散。`;
    if (rel === '比和') return `「${fromName}」与「${toName}」比和，气场一致、平稳承接。`;
    if (rel === '克') return `「${fromName}」克制「${toName}」，前段因素对后段形成牵制，需主动化解。`;
    return `「${toName}」反克「${fromName}」，后势盖过前局，格局将有明显转折。`;
  };

  return {
    rel12Text: descRel(g1.name, g2.name, rel12),
    rel23Text: descRel(g2.name, g3.name, rel23),
    rel13Text: descRel(g1.name, g3.name, rel13),
  };
}

/**
 * 按三个数字起小六壬（传统法：大安起1，第二数从第一落宫起1，第三数从第二落宫起1）
 */
export function castXiaoLiuRenByNumbers(n1, n2, n3, sourceLabel = '三数起课') {
  const a = Math.max(1, Math.trunc(Number(n1) || 1));
  const b = Math.max(1, Math.trunc(Number(n2) || 1));
  const c = Math.max(1, Math.trunc(Number(n3) || 1));

  const idx1 = mod(a - 1, 6);
  const idx2 = mod(idx1 + b - 1, 6);
  const idx3 = mod(idx2 + c - 1, 6);

  const g1 = XIAOLIUREN_GODS[idx1];
  const g2 = XIAOLIUREN_GODS[idx2];
  const g3 = XIAOLIUREN_GODS[idx3];

  const stages = [
    { role: '初宫（起因/背景）', num: a, god: g1 },
    { role: '中宫（过程/变数）', num: b, god: g2 },
    { role: '终宫（结果/落点）', num: c, god: g3 },
  ];

  const flowAnalysis = analyzeThreeStages(g1, g2, g3);

  const flowNote = `起于「${g1.name}」（${g1.luck}），经「${g2.name}」（${g2.luck}），最终落于「${g3.name}」（${g3.luck}）。${
    g3.luck.includes('吉')
      ? '终局向好，顺势推进可得满意结果。'
      : g3.name === '留连'
        ? '终局偏缓，宜多留耐心、切忌急躁。'
        : '终局提示谨慎行事，收敛锋芒、稳守为佳。'
  }`;

  return {
    system: 'xiaoliuren',
    title: `${g1.name} → ${g2.name} → ${g3.name}`,
    sourceLabel,
    numbers: [a, b, c],
    stages,
    finalGod: g3,
    flowNote,
    flowAnalysis,
  };
}

/**
 * 按当前农历月、日、时辰起小六壬
 */
export function castXiaoLiuRenByTime(date = new Date()) {
  const cal = getCalendarSnapshot(date);
  const m = cal.lunar.lunarMonth;
  const d = cal.lunar.lunarDay;
  const h = cal.hourGZ.branchIdx + 1; // 子=1..亥=12
  return castXiaoLiuRenByNumbers(
    m,
    d,
    h,
    `农历时间起课（${cal.lunar.lunarText} ${cal.hourGZ.branch}时）`
  );
}
