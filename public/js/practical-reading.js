import { TOPICS } from './reading-topics.js';
import { hexagramGuide, practiceNotes } from './reading-guide.js';
import { YAO_TEXT } from './yao-text.js';
import { YAO_GUIDE } from './yao-guide.js';
import { linesToHexagram } from './engines/yijing-data.js';

const POSITIONS = ['初','二','三','四','五','上'];
const lineName = (bit, i) => i === 0 || i === 5 ? POSITIONS[i] + (bit ? '九' : '六') : (bit ? '九' : '六') + POSITIONS[i];

export function hexagramPerspectives(hex) {
  return [
    ['错卦', linesToHexagram(hex.lines.map(bit => 1 - bit))],
    ['综卦', linesToHexagram([...hex.lines].reverse())],
  ];
}

function lineStructure(hex, i) {
  const bit = hex.lines[i];
  const counterpart = (i + 3) % 6;
  const position = bit === (i % 2 === 0 ? 1 : 0) ? '得位' : '失位';
  const center = i === 1 || i === 4 ? '、得中' : '';
  const response = bit === hex.lines[counterpart] ? '同阴阳，俗称无应' : '一阴一阳，传统上称相应';
  const neighbors = [i - 1, i + 1].filter(j => j >= 0 && j < 6).map(j => {
    const relation = bit === hex.lines[j] ? '相邻同阴阳' : '相邻一阴一阳';
    return `与${lineName(hex.lines[j], j)}${relation}`;
  });
  const rides = bit === 0 && i > 0 && hex.lines[i - 1] === 1;
  const supports = bit === 0 && i < 5 && hex.lines[i + 1] === 1;
  return `${position}${center}。对应${lineName(hex.lines[counterpart], counterpart)}，${response}。${neighbors.join('，')}。${rides ? '本爻以阴居阳之上，称为乘刚。' : ''}${supports ? '本爻以阴承阳，称为柔承刚。' : ''}`;
}

export function zhouyiFocus(reading) {
  const {primary, changed, movingIndexes: moving} = reading;
  const n = moving.length;
  const details = new Set(moving);
  const line = (hex, i, tag) => [
    `${tag} · ${lineName(hex.lines[i], i)}`,
    YAO_TEXT[hex.index][i],
    YAO_GUIDE[hex.index][i],
    lineStructure(hex, i),
  ];
  if (n === 0) return { label: '六爻皆静', summary: '本卦卦辞为主，可合读大象传。互卦作为过程的补充观察。', rows: [['本卦卦辞', primary.guaCi, primary.summary]], auxiliary: [] };
  let label = '', summary = '', rows = [];
  if (n <= 2) {
    label = n === 1 ? '一爻独动' : '两爻合参';
    summary = n === 1 ? '取本卦动爻的爻辞，结合卦象看主要变化。' : '取本卦两条动爻的爻辞，以上面的动爻为主。';
    rows = [...moving].reverse().map((i, j) => line(primary, i, j ? '本卦辅助动爻' : '本卦主爻'));
    details.clear();
  } else if (n === 3) {
    label = '三爻动 · 本变合读';
    summary = '本卦为贞，变卦为悔，两卦卦辞一起读。动爻原句附于后，便于看出变化位置。';
    rows = [['本卦卦辞', primary.guaCi, primary.summary], ['变卦卦辞', changed.guaCi, changed.summary]];
  } else if (n < 6) {
    label = `${n} 爻动 · 取变卦静爻`;
    summary = n === 4 ? '取变卦中未变的两爻，以下面的静爻为主。' : '取变卦中唯一未变的一爻。';
    rows = primary.lines.flatMap((_, i) => details.has(i) ? [] : [line(changed, i, '变卦静爻')]);
  } else {
    const special = primary.index <= 2;
    label = special ? (primary.index === 1 ? '乾卦 · 用九' : '坤卦 · 用六') : '六爻全动 · 取变卦';
    summary = special ? '乾坤六爻全动采用专有用辞。' : '取变卦卦辞，观察旧条件全面改变后的方向。';
    rows = special
      ? [[label, YAO_TEXT[primary.index][6], primary.index === 1 ? '各自有能力时也能协力，不必人人争做领头者。' : '在较长时间中保持原则，以持续承担落实信任。']]
      : [['变卦卦辞', changed.guaCi, changed.summary]];
  }
  return { label, summary, rows, auxiliary: [...details].map(i => line(primary, i, '本卦动爻')) };
}

// 用不同的切入点理解同一事项。每个卦先确定切入点，再结合动爻与用户选择。
const lenses = {
  start: {
    title: '先验证能否起步', support: '手边已经具备、能小范围调用的条件', risk: '把兴致或一次顺利当成长期条件', stop: '缺少一个必要条件，或试做无法得到明确反馈', cue: '完成第一次小试，并知道下次该补什么',
    byTopic: ['把头一步定成当天能完成的动作。', '先让一项能力被别人看见，再谈更大的职责。', '先跑完一轮交付与结算，确认成本与回款。', '看对方是否愿意参与一次小而明确的互动。', '通过一轮练习找出水平起点。', '先找一个愿意共同参与的小目标。', '先确认第一段行程是否能走通。', '从最后一个确切线索出发。', '把任务降到精力允许的程度。', '用能撤回的小试验验证想法。'],
  },
  wait: {
    title: '等关键条件落地', support: '可以用于查证和准备的时间', risk: '在条件未明时先做难以撤回的承诺', stop: '到了期限，所等条件仍然没有可靠回复', cue: '关键条件得到回应，或者预定的等待期结束',
    byTopic: ['分开写哪些事能自己提前处理、哪些要等消息。', '保留当前安排，明确面试、书面录用或评审的回复节点。', '把口头承诺和实际到账分开。', '把等待说清楚，给对方空间，也为自己设一条界限。', '先按已确定的范围练习，等待正式通知。', '别催不同的人给同一个答案，先问谁能确认。', '给容易延误的环节准备替代安排。', '将等待中的回复与现有证据分开登记。', '用等待间隙恢复精力。', '提前写下何时停止等待和启用哪个备选。'],
  },
  clarify: {
    title: '面对分歧，先核对事实', support: '共同看过的事实和有权限作答的人', risk: '用猜测代替证据，或在信息不齐时表态', stop: '双方还没能复述同一个问题', cue: '关键分歧能用一个问题表述，责任人也确认了',
    byTopic: ['先找出真正会改变决定的一条信息。', '问清职位的日常工作和实际评价人，并与公开说明对照。', '把金额、日期和结算依据一起核对。', '直接问期待和界限，给对方更正理解的机会。', '区分不会做、读错题和没有核实要求。', '先确认彼此各掌握了哪一条事实。', '向能够负责的渠道确认预订和时间。', '隔开亲见的线索和转述。', '区分客观触发和对触发的理解。', '将不同方案放在同一标准下比较。'],
  },
  join: {
    title: '把关系和支持变成具体配合', support: '愿意回应的人、已形成的互信和可分担的责任', risk: '把好感或一致的口头表态当成已有分工', stop: '合作中只有单方面投入，或者各自说的目标不同', cue: '双方各自兑现了一个小约定',
    byTopic: ['主动向一个可靠的人说明你能提供什么、需要什么。', '请了解实际工作的人看一下你的准备，与推荐人的说法交叉核实。', '只有分工明确、交付有人确认，合作收益才有可查的依据。', '同时观察双方的表达、主动性与边界。', '找一个同伴交换讲题或互相校对材料。', '把见面的善意变成一项清楚的小约定。', '把行程、集合点和分工同步给同行人。', '请可能掌握消息的人帮忙核实一个具体时间或地点。', '请求别人承担一件边界很清楚的事情。', '先谈退出规则，再开始试合作。'],
  },
  protect: {
    title: '先守住还可用的条件', support: '现存的时间、权限、伙伴和可停止的选项', risk: '为了挽回已有投入而继续增加整体负担', stop: '代价碰到预先设定的止损界限', cue: '主要风险已移除，并重新拿回一个可选的方案',
    byTopic: ['先暂停可推迟的承诺，保留重要的人和事。', '先保护收入与交接安排，核对自己能接受的空档。', '先分清必要款项和可撤回的支出，别凭吉凶追加投入。', '先尊重明确表达的拒绝与现实安全，再谈后续。', '收回超过现有时间的学习任务，保留最能补短板的一项。', '把自己的边界说清，再问可否换一种合作方式。', '把安全、证件和可退改的安排优先确认。', '不要让传闻把查找范围带得太散。', '留出休息和求助的途径。', '把最大损失和停止条件写明。'],
  },
  revise: {
    title: '找出问题，再有条件地调整', support: '真实的失败反馈和已可替代的步骤', risk: '一遇阻就全部推倒，或者只改表面', stop: '新办法没有对照标准，或受影响的人未经沟通', cue: '改动后能与原先的反馈做对照',
    byTopic: ['回想最近两次卡住时，有没有重复的开始方式。', '区分是岗位本身不合适，还是当前分工有机会调整。', '找出拖欠或亏耗反复出现的具体环节。', '问清过去的难处现在有哪些看得见的变化。', '先纠正一种反复出现的错因，再试一组新题。', '改变分工前说清哪些约定还会保留。', '先改容易调整的路线，保留重要预约。', '发现旧线索已被排除时，及时缩小范围。', '换一次环境或节奏，比较实际感受。', '把新办法与旧办法放在同一个检验条件下。'],
  },
  sustain: {
    title: '按可持续的节奏积累', support: '可重复的经验、稳定资源与持续反馈', risk: '看见开始顺利便加码，透支后继', stop: '继续推进已影响核心责任或必要休息', cue: '按原节奏完成数次，成果能被其他人重复或验证',
    byTopic: ['保护一段稳定用来做重要事情的时间。', '先持续兑现一项职责，再用成果说明为什么值得加担。', '区分一次收益与长期可维持的收支。', '观察相处习惯是否能连续带来舒适，而非一次的浓烈感受。', '按真实用时订练习频率，稳定后再提高难度。', '让互助分布在能持续的安排中。', '采用熟悉而有余量的行程，再适当加入变化。', '保持逐条核实的节奏，记录排除依据。', '只保留能够持续的作息调整。', '想象最忙时能否仍按这套方案执行。'],
  },
  finish: {
    title: '把最后一环和后续责任确认清楚', support: '已经得到验证的成果与清晰的交接记录', risk: '把接近完成当作已经兑现', stop: '关键一步无人确认，或后续责任没有承接人', cue: '实际使用、交接或结算顺利完成一次',
    byTopic: ['列出仍待确认的事项，再对照最初目的检查。', '把书面条件和交接安排逐项过一遍，再对外作承诺。', '把实收、成本与未交付责任核对齐。', '重要讨论后留一次相互确认，不靠默契猜测。', '交卷、报名或提交前核对格式、时间和凭据。', '把共识发给参与者，商量谁做下一步。', '最后检查证件、订单和返程，留好联络信息。', '核实找回的是原件，并结束已经无用的查找线路。', '做完一轮事情后留出恢复时间。', '预留退出、维护和交接的成本。'],
  },
};
const hexLens = [
  null,
  'start','sustain','start','clarify','wait','clarify','join','join',
  'sustain','protect','join','protect','join','sustain','sustain','start',
  'join','revise','join','clarify','clarify','clarify','protect','revise',
  'clarify','sustain','sustain','protect','protect','clarify','join','sustain',
  'protect','protect','start','protect','sustain','clarify','protect','revise',
  'protect','join','finish','clarify','join','sustain','protect','sustain',
  'revise','finish','revise','protect','sustain','wait','finish','protect',
  'revise','join','join','sustain','join','protect','finish','finish',
];
const palaceLens = { 大安: 'sustain', 留连: 'wait', 速喜: 'start', 赤口: 'clarify', 小吉: 'join', 空亡: 'protect' };
const lotLens = [
  null, 'start','finish','clarify','sustain','join','sustain','protect','revise','join','clarify',
  'start','clarify','wait','sustain','revise','join','wait','clarify','revise','protect',
  'start','sustain','protect','join','join','wait','sustain','clarify','join','revise',
];
const cardLens = ['start','start','wait','sustain','clarify','sustain','join','start','sustain','clarify','revise','clarify','wait','revise','sustain','protect','revise','start','clarify','start','revise','finish'];
const reversedLens = ['protect','clarify','clarify','protect','revise','revise','clarify','protect','wait','join','sustain','clarify','start','revise','revise','start','protect','wait','clarify','sustain','clarify','finish'];
const bodyLens = { 用生体: 'join', 体用比和: 'join', 体克用: 'start', 体生用: 'protect', 用克体: 'wait' };
const kinLens = { 父母: 'clarify', 官鬼: 'protect', 兄弟: 'join', 子孙: 'revise', 妻财: 'finish' };

function hexContext(reading) {
  const {primary, mutual, changed} = reading;
  const guide = hexagramGuide(reading);
  const isPlum = reading.system === 'meihua';
  const startRelation = isPlum ? reading.primaryTiYong.verdict.split('·')[0].trim() : null;
  const endRelation = isPlum ? reading.changedTiYong.verdict.split('·')[0].trim() : null;
  const key = isPlum ? bodyLens[startRelation] : hexLens[primary.index];
  const focus = isPlum ? null : zhouyiFocus(reading);
  const touchstone = isPlum
    ? `${startRelation}，体卦${reading.season.tiStrength.status}`
    : focus.rows[0]?.[0] || focus.label;
  const phases = [
    ['当前', primary.fullName, primary.summary, hexLens[primary.index]],
    ['过程', mutual.fullName, mutual.summary, hexLens[mutual.index]],
    changed
      ? ['后续', changed.fullName, changed.summary, isPlum ? bodyLens[endRelation] : hexLens[changed.index]]
      : ['后续', '静卦', '此卦六爻皆静，可按本卦提示继续观察。实际条件变化时再复盘。', key],
  ];
  return {
    key, touchstone, title: guide.title, opening: guide.example, question: guide.question, phases,
    evidence: isPlum
      ? `${reading.primaryTiYong.detail} 变后为${endRelation}。把体用关系放回眼下的分工和可借的支持来理解。`
      : focus.rows[0]?.[2] || focus.summary,
    details: guide.details.concat(guide.lines),
    focus,
  };
}

function otherContext(reading) {
  const notes = practiceNotes(reading);
  if (reading.system === 'xiaoliuren') {
    const [a, b, c] = reading.stages;
    return {
      key: palaceLens[c.god.name], touchstone: `终宫${c.god.name}`, title: `从${a.god.name}到${c.god.name}，过程看${b.god.name}`,
      opening: c.god.meaning, evidence: reading.flowAnalysis.rel23Text, question: c.god.tips,
      phases: reading.stages.map(({god}, i) => [['起因','转折','落点'][i], god.name, god.meaning, palaceLens[god.name]]),
      details: notes.concat(Object.entries(reading.flowAnalysis).map(([, text], i) => [['初宫与中宫', '中宫与终宫', '初宫与终宫'][i], text])),
    };
  }
  if (reading.system === 'daliuren') {
    const [a, , c] = reading.threeChuan;
    const key = c.isKong ? 'wait' : kinLens[c.relation];
    return {
      key, touchstone: `末传${c.branch} · ${c.relation}乘${c.general.name}${c.isKong ? ' · 旬空' : ''}`,
      title: `从${a.relation}起，末传看${c.relation}`, opening: reading.hostGuest,
      evidence: `${reading.methodGuide.meaning}${c.isKong ? ' 末传见旬空，先看所需条件能否落实。' : ''}`,
      question: notes[2][1], phases: reading.threeChuan.map(t => [
        t.label.slice(0, 2), `${t.branch} · ${t.relation}乘${t.general.name}`, t.commentary,
        t.isKong ? 'wait' : kinLens[t.relation],
      ]),
      details: [[reading.methodName, reading.analysis], ...notes],
    };
  }
  if (reading.system === 'lingqian') {
    const s = reading.stick;
    return {
      key: lotLens[s.id], touchstone: `第 ${s.id} 签 · ${s.title}`, title: s.title, opening: s.meaning, evidence: s.jieYue,
      question: notes[0][1], phases: [['诗中之象', s.story, s.poem.join(' '), lotLens[s.id]]],
      details: [['取意', s.jieYue], ['签中所宜', s.yi.join('、')], ['签中所忌', s.ji.join('、')], ...notes],
    };
  }
  const cards = reading.cards;
  const central = cards.length === 3 ? cards[1] : cards[0];
  const lensFor = c => (c.isReversed ? reversedLens : cardLens)[c.id];
  return {
    key: lensFor(central), touchstone: `${central.name} · ${central.orientation}`,
    title: cards.length === 3 ? `现状从${central.name}读起` : `${central.name}的今日提示`,
    opening: central.interpretation, evidence: central.keywords.join('、') + '是这张牌可用来观察的主题。',
    question: notes[cards.length === 3 ? 1 : 0][1],
    phases: cards.map((c, i) => [cards.length === 1 ? '今日' : ['过去','现在','后续'][i], `${c.name} · ${c.orientation}`, c.interpretation, lensFor(c)]),
    details: [['牌阵', reading.synthesis], ...notes],
  };
}

export function buildPracticalReading(reading, topicIndex = 0, sceneIndex = 0) {
  if (!TOPICS[topicIndex]) topicIndex = 0;
  const topic = TOPICS[topicIndex];
  const scene = topic[2][sceneIndex] || topic[2][0];
  const c = reading.primary ? hexContext(reading) : otherContext(reading);
  const lens = lenses[c.key];
  const subject = [];
  for (const [stage, symbol, text, key] of c.phases) {
    const phase = lenses[key];
    subject.push([stage, symbol, text, phase.byTopic[topicIndex]]);
  }
  const direction = lens.byTopic[topicIndex];
  return {
    ...c, scene: scene.label, direction, headline: lens.title, phases: subject,
    factors: [
      ['现实中先核实', `把这次关注点落到${scene.label}，可以核对${scene.check}。记录现有证据，并把仍待确认的部分单独留出来。`],
      ['可借的条件', `优先利用${lens.support}。${direction} 观察它是否真的让事情更容易推进，再决定要不要用到更大的范围。`],
      ['易遇到的阻碍', `留心${lens.risk}。如果${lens.stop}，先暂停加码，问清是信息没到、条件不足，还是原来的安排需要调整。`],
    ],
    action: scene.action,
    checkpoint: `${subject.at(-1)[1]}提示的复盘信号是${lenses[c.phases.at(-1)[3]].cue}。如果已经等到这个信号，做一次小调整并对比结果。若信号已出现但现实条件仍不具备，继续保留备选安排。`,
    review: scene.review,
    cue: lens.cue,
  };
}
