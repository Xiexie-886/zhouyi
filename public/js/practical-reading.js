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

// 八种格局切入点 × 十大分类的详尽解读。
const lenses = {
  start: {
    title: '势起初萌，宜小步试水',
    support: '手边已经具备、能小范围调用的现成条件与初期势头',
    risk: '把一时兴致或开局顺风当成长期稳态，过早把盘子铺得太大',
    stop: '关键基础条件尚未闭环，或初次尝试后迟迟得不到有效反馈',
    cue: '第一轮小范围验证跑出清晰结果，且看清了下一步需要补足的短板',
    byTopic: [
      '整体运势正处在由静转动的起步期，局面已有松动和开启的契机，但底盘仍在打磨之中。此时重在顺势破冰、把念头落到现实里试探回响，而不必急于求成或一口气拉高预期，稳住开局的节奏往往比冲刺速度更决定后劲。',
      '事业上迎来适合亮出长板、开辟新局面的窗口，无论是接手新项目、尝试新岗位还是拓展业务，都带着破局的生气。不过初期外界对你的信任仍在建立阶段，靠扎实可见的首轮表现站稳脚跟，比空谈宏大蓝图更能赢得支持。',
      '财运呈现开源起步之象，新的收入渠道、副业念头或生意方向具备尝试价值，但前期现金流和成本核算还不够厚实。宜以小额试水摸清真实的投入产出与回款周期，切忌因为开局有起色就盲目加码或透支本金。',
      '感情上带着新鲜感与主动靠近的动力，适合打破僵局或开启一段更直接的互动。关系尚在试探彼此心意与相处频率的阶段，真诚自然地表达好感更容易赢得回响，但也不必过早定性，留出观察对方持续回应的空间。',
      '学业进入重新起势、打开思路的阶段，适合着手攻克新板块或开启新一轮备考节奏。开局时的手感往往不错，关键在于借助初期的新鲜劲摸清自己的真实水平起点与薄弱环节，避免停留在泛泛浏览而缺乏深入沉淀。',
      '人际往来出现结识新伙伴、打破原有圈层沉闷的契机，主动释出善意容易获得积极回应。初交之际彼此都带着新鲜与客气，重在通过具体小事建立初步默契，不必急于交浅言深或过早托付重大期待。',
      '出行运势偏向说走就走的轻快格局，适合开启新的路程、短途探访或奔赴新环境。前半程的顺畅度取决于出发前的衔接是否清晰，只要头一段交通与落脚点稳妥，整体行程便容易顺势展开、少生波折。',
      '寻物寻人方面已有重新打开局面的线索苗头，说明此事并非全无头绪，只是线索尚处在刚露头的阶段。顺着最近一次确切痕迹逐层向外推演，往往比漫无目的地四处打听更容易捕捉到有效突破口。',
      '身心状态正从低谷或停滞中慢慢回暖，精力与兴致开始恢复，适合给生活注入一点轻盈的新变化。不过体能与情绪的承受力尚在爬坡期，循序渐进地唤醒状态远比突然高强度透支来得持久。',
      '决策上属于“可先探路、再定全局”的格局，眼前选项具备启动条件，但并非所有变量都已完全明朗。把大决定拆成可回撤的小范围验证，既能抓住眼下的时间窗口，又能避免在信息尚浅时承担过重后果。',
    ],
  },
  wait: {
    title: '机缘未熟，宜蓄势待时',
    support: '眼下尚可自由支配的缓冲时间、观察窗口与查证余地',
    risk: '在条件尚未明朗时因焦虑抢跑，签下难以撤回的承诺或陷入被动',
    stop: '关键期限已过，所等之人或核心条件依旧没有可靠回音',
    cue: '等待中的关键条件给出明确答复，或原定的观察期限正式届满',
    byTopic: [
      '整体局面正处于外势未齐、节奏偏缓的蓄力期，很多事并非方向错了，而是配套条件和外部回应还没走到位。此时硬推反而容易事倍功半，把精力收回内部打磨自身准备、静候关键节点落地，后手反而会更从容。',
      '事业上暂时处在评审、审批、交接或行业观望的缓冲带，消息反馈可能比预期慢半拍。眼下最怕因沉不住气而贸然辞旧迎新或仓促表态，守好本职阵地、暗中补齐作品与能力储备，等风向与书面条件明朗再发力。',
      '财运偏向“慢进稳守”的格局，应收款项、分红或收益兑现可能存在延迟，短期内不宜指望立竿见影的偏财或快钱。把口头承诺和实际入账区分清楚，留足日常现金缓冲，等市场与账目走势清晰再谈大额投入。',
      '感情上正处在情绪沉淀或彼此试探的冷静期，双方可能各有顾虑，节奏一时难以完全同步。此时反复追问或情绪施压反而容易把人推远，给彼此一点呼吸与消化的空间，同时守住自己的心境边界，时间会给出更真实的答案。',
      '学业呈现厚积薄发之象，短期内分数或成果未必立刻显现，容易产生付出没回响的错觉。这正是夯实基础、消化重难点的关键潜伏期，按既定节奏稳步积累，等知识连成体系后往往会在后续节点集中显现。',
      '人际关系中存在信息滞后或彼此观望的情况，有些误会或隔阂一时半会儿难以强行冰释。不必急着四处解释或催促对方表态，保持得体的礼数与距离，等双方情绪平复、事实自然水落石出后，沟通才会真正顺畅。',
      '出行方面容易遇到改期、延误或行程条件尚未敲定的情况，时间表上不宜卡得太死。预留充足的候车、转机与天气缓冲空间，提前备好替代路线，心态放宽一些，便能把突发等待的影响降到最低。',
      '寻物寻人目前处于消息尚未回传、线索暂时停滞的阶段，急于在原地打转往往徒增焦虑。静心梳理已掌握的线索与时间线，把尚待回复的渠道留出跟进节点，往往会在意料之外的间隙迎来新消息。',
      '身心发出需要放慢脚步、休养生息的信号，近期精力消耗偏大，思绪也容易因外界催促而紧绷。这不是硬扛效率的时候，允许自己暂时慢下来恢复睡眠与内在秩序，把电充实了，后面的路才能走得稳。',
      '决策上明显处于“信息未齐、时机未到”的观望窗口，此刻仓促拍板极易因为遗漏隐性变量而后悔。不妨给等待设一条清晰的期限和触发条件，在条件明朗前保留现有退路，等局势清晰再落子不迟。',
    ],
  },
  clarify: {
    title: '迷雾待拨，宜辨明实情',
    support: '摆在台面上的客观事实、书面凭据以及真正有决定权的人',
    risk: '凭主观猜测或零散传闻替代核实，在信息错位时仓促站队或争执',
    stop: '各方连核心分歧点都还没对齐，讨论持续滑向情绪拉扯',
    cue: '关键事实得到交叉印证，核心分歧能用清晰的标准加以界定',
    byTopic: [
      '整体局势里夹杂着信息不对称、看法分歧或表面假象，看起来热闹或棘手的问题，底层往往只是某几处关键事实没对上账。此时最忌被情绪或风声牵着走，沉下心来去伪存真、厘清脉络，局面很快就能由乱转明。',
      '事业上可能面临职责边界模糊、考核口径不一或团队沟通错位的状况，容易出现“干了很多却没打在点子上”的委屈。看清真正拍板人的核心关切，把工作目标与交付标准落到明处，比闷头苦干更能避开无谓内耗。',
      '财运方面要格外留心条款细节、隐性成本与账目核对，任何听起来过于轻松的高回报或含糊其辞的分成约定，背后都可能藏着未说透的风险。坚持以白纸黑字和真实流水为凭，把账算明白本身就是最好的守财之道。',
      '感情里容易因为各自脑补、期待错位或话说半句而产生隔阂，彼此看到的往往只是情绪表象而非真实诉求。放下“对方应该懂我”的预设，把在意的事情和底线温和而直接地摆到明处，反而能减少许多不必要的猜忌。',
      '学业上最关键的是精准定位失分或卡壳的真正原因——究竟是概念没吃透、审题惯性出错，还是时间分配失衡。笼统地刷题只会掩盖问题，把错因拆解干净、对症下药，效率的提升会远比盲目加时明显得多。',
      '人际往来中易生口舌是非或传话失真，很多矛盾并非源于根本利益冲突，而是各自掌握的信息片段不同。面对流言或误解时先求证一手事实，不急于贴标签或选边站，清醒客观的态度反而最能赢得旁人敬重。',
      '出行上需重点核实票务时间、预约规则、接驳地点与当地政策等硬性信息，切忌凭过往经验或模糊印象直接出发。把容易出岔子的关键环节逐一确认清楚，就能避开旅途中大部分临时抓瞎的尴尬。',
      '寻物寻人处于线索真假参半、干扰信息较多的状态，道听途说和主观臆测很容易把查找方向带偏。把亲历证据与转述信息严格分开，优先核查最直接、最可验证的那条主线，真相往往藏在被忽略的细节里。',
      '身心层面容易陷入思虑过重、自我内耗的循环，很多焦灼并非现实真的无解，而是脑中反复推演放大了担忧。试着把客观发生的事实和自己的情绪解读剥离开来看，心绪一旦理清，沉重感也会随之减轻大半。',
      '决策面临的最大障碍不是缺乏勇气，而是各选项的真实代价与隐含前提还没摊开在同一个天平上。把利弊标准统一、把最容易误判的假设核实清楚，看清真相之后，取舍自然会变得干脆明了。',
    ],
  },
  join: {
    title: '同声相应，宜借势协力',
    support: '愿意伸手呼应的同路人、已积累的互信口碑与可互补的资源',
    risk: '把一时好感或口头客套当成稳固盟约，忽略了权责分工与利益平衡',
    stop: '合作中只剩单方面付出，或各方对共同目标的理解渐行渐远',
    cue: '双方在具体事务上完成至少一轮默契配合，信任落到实处',
    byTopic: [
      '整体运势得人和之助，局势偏向顺畅流通、易于借力成事，单打独斗的阻力明显小于携手共进。此时善于倾听、懂得分享功劳与资源，往往能引来意想不到的助力，让原本吃力的事事半功倍。',
      '事业上利于跨部门协作、贵人引荐、团队配合或向上争取资源，靠个人硬扛不如善用组织和人脉的合力。合作中既要展现诚意与专业度，也要把各自的分工、功劳与边界提前说透，才能让良性合作走得长远。',
      '财运呈现“和气生财、合谋共赢”的趋势，客户口碑、熟人介绍或优势互补的合作项目容易带来增量。不过越是熟人合作越要亲兄弟明算账，把分成比例、投入方式与结算节点定在明处，财路才能既旺且稳。',
      '感情运势温润向好，彼此间容易产生共鸣与相互体谅的意愿，是增进了解、拉近距离或化解小摩擦的好时机。良性关系贵在双向奔赴与彼此成就，多看见对方的付出、也坦诚表达自己的需要，感情自然水到渠成。',
      '学业上适合借力交流与同伴互促，与思路清晰的人讨论难点、请教过来人的经验，往往能一语点破自己埋头苦思许久的盲区。保持开放谦逊的心态，博采众长再内化为自己的方法，进步会格外扎实。',
      '人际磁场颇为融洽，容易遇到志同道合的朋友或愿意拉一把的贵人，老关系也有回暖升温的迹象。以诚相待、有来有往是维系这份好运的根基，既懂得接受善意，也不忘在合适的时候回馈他人。',
      '出行上偏向结伴同行、互相照应的顺遂之象，途中容易得到同行者或沿途善意的帮助。若与他人共游或出差，提前把节奏偏好、集合节点和分工对齐，整趟旅程会既有照应又少生摩擦。',
      '寻物寻人方面利于借助众人之力，仅靠自己闭门思索视野有限，及时联络相关知情人、场地方或亲友帮忙留意，往往能通过他人的视角补齐关键拼图，加快水落石出的进程。',
      '身心状态适合从孤立承压中走出来，适度向信任的家人、朋友倾诉或参与温和的集体活动，能有效稀释积攒的疲惫与孤单。允许自己依靠他人的支持，本身就是一种成熟而健康的自我照护。',
      '决策上不必独自承担全部盲区，多听一两位经历过类似局面、且立场客观的人的意见，能帮你看见自己忽略的视角。涉及多方利益的决定，先达成共识与退出机制，执行起来才会阻力大减。',
    ],
  },
  protect: {
    title: '外势有阻，宜固本守成',
    support: '目前仍握在手里的基本盘、底线资源与随时可以止损的主动权',
    risk: '因为不甘心沉没成本而继续加注，把局部波动拖成难以承受的大损',
    stop: '潜在代价已触及事先划定的安全底线，继续投入只会扩大风险',
    cue: '主要隐患得到隔离，基本盘稳住且重新拿回可选择的余地',
    byTopic: [
      '整体格局带有风雨欲来或承压收紧的警示，外在环境不确定性较高，贸然扩张或迎头硬碰容易受损。此刻的智慧在于“先立于不败”：守住核心底盘、减少不必要的新战线，留得青山在便是最大的主动。',
      '事业上面临竞争加剧、环境波动或岗位承压的考验，不宜在此时意气用事或轻易放弃安身立命的基础。优先保住核心产出与职业口碑，避开无谓的职场站队与高风险豪赌，稳扎稳打度过低潮期最为明智。',
      '财运以“防漏守成”为第一要务，近期易出现计划外开支、合作违约或高波动诱惑，绝不宜抱有抄底翻本的侥幸心理。收紧非必要消费，保护好应急储备与本金安全，不亏钱本身就是逆势里最好的盈利。',
      '感情上出现防御心加重、沟通受阻或现实压力外溢的迹象，勉强索取回应只会徒增消耗。先照顾好自己的情绪安全与人格边界，尊重对方明确表达的距离，不在情绪失衡时做伤人伤己的极端决定。',
      '学业上面临时间紧迫、任务过载或心态波动的压力，贪多求全反而会导致基础不牢、阵脚大乱。此时宜果断做减法，守住必拿分的基本盘和核心主干，先把底线分数托稳，再谈拔高突破。',
      '人际往来中需多留一分清醒与边界感，谨防因不好意思拒绝而被卷入超出能力范围的麻烦或人情消耗。温和而坚定地划清自己的底线，远离反复消耗你的人和局，才能护住真正值得珍惜的关系。',
      '出行上需把安全与稳妥摆在首位，谨防因赶时间、图省事或轻信陌生渠道而埋下隐患。天气不佳、路线偏僻或夜间独行等变量要提前规避，宁可行程宽松保守些，也不要拿平安去赌运气。',
      '寻物寻人过程中要防止病急乱投医，既不要被不实传言牵着四处奔波徒耗精力，也要格外警惕借机牟利的虚假信息。守住已核实的线索范围，若涉及财物或人身安全风险，务必第一时间走正规求助途径。',
      '身心已接近透支边缘，持续硬撑只会让疲惫和情绪反弹来得更猛烈。此时最需要的是给生活按下减压键，果断挡掉能推后的琐事与情绪垃圾，把休息、饮食和心理安全感重新放回第一位。',
      '决策上属于“宁可错过、不可做错”的防守型局面，高收益的背后往往伴随被低估的下行风险。先把最坏情况和止损线想透，只要底线不可承受就果断保留观望权，守住本钱才能等来更好的局。',
    ],
  },
  revise: {
    title: '旧法生滞，宜察弊变通',
    support: '过往真实踩过的反馈经验、可替换的新路径与主动求变的清醒',
    risk: '一遇阻力就情绪化全盘推翻，或只改表面措辞却保留了真正的症结',
    stop: '新方案缺乏检验标准，或改动直接影响他人却未提前打通共识',
    cue: '局部调整后跑出与旧做法可对照的新反馈，卡点出现实质松动',
    byTopic: [
      '整体局面走到“旧路走不通、新路正在显形”的转折口，沿用过去的惯性做法只会反复撞上同一堵墙。这并非坏兆头，而是提醒你跳出习惯框架、找准真正卡壳的那一环做精准修正，转机往往就在变通之后出现。',
      '事业上原有的工作模式、沟通方式或定位已显疲态，继续堆砌重复劳动很难换来突破。复盘最近几次受阻的共性环节，判断是方法需要迭代、分工需要重谈，还是赛道本身该做调整，有章法地求变才能打开新天花板。',
      '财运上提示收支结构或经营模式存在持续漏损的环节，老办法的边际效益正在递减。别指望靠蛮力加倍投入去掩盖结构问题，精准找出拖累利润或反复破财的症结并果断调优，财路才会重新活起来。',
      '感情进入必须直面老问题的磨合期，如果总用同样的争吵方式或逃避模式循环，再深的感情也会被磨损。试着换一种更平等、具体的沟通姿态，看清彼此真正在意的痛点，关系才有可能在修补中走向成熟。',
      '学业上出现投入不少却提分缓慢的平台期，说明现有的复习节奏或思维惯性已经到达瓶颈。及时复盘错题背后反复出现的薄弱点，果断换掉低效的记忆或刷题方式，用新方法对照检验，往往能很快打破僵局。',
      '人际相处中若总在相似的场景里感到委屈或别扭，多半是原有的相处模式和隐性分工已经失衡。不必一味忍耐也不必突然决裂，把不合时宜的旧默契摆出来重新协商，关系反而有机会焕发新的舒适度。',
      '出行计划若遇到临时变动、路线拥堵或天气不配合，不必执着于原定清单打卡。灵活调整游览顺序、交通方式或停留时长，顺势而变反而容易避开人潮与烦恼，收获计划之外的从容体验。',
      '寻物寻人方面若沿用最初的思路排查一圈仍无进展，说明之前的假设很可能存在盲区。及时排除已证伪的方向，换一个时间段、经手人或存放习惯的角度重新倒推，往往能发现此前漏掉的关键线索。',
      '身心状态提醒你，长期沿用的作息节奏、解压方式或自我要求可能已经不再适合当下的生活负荷。不必苛责自己意志力不够，试着微调环境、节律和日常安排，用更贴合当下体能的方式重新找回平衡。',
      '决策上正处于需要及时纠偏的窗口，发现既有路径的底层前提已经改变时，敢于修正方向比硬撑面子更需要智慧。把新旧方案放在同一标准下对比，保留有效部分、替换失效环节，胜算会随之大增。',
    ],
  },
  sustain: {
    title: '根基渐稳，宜循序恒持',
    support: '已经验证有效的成熟经验、稳定可靠的资源与可重复的节奏',
    risk: '看见阶段顺遂便急躁加码、频繁改道，反而打乱了原本的好势头',
    stop: '为了追求更快的结果而开始透支核心责任、信用或基本精力',
    cue: '按既有节奏连续稳步推进，成果经得起时间与旁人的重复检验',
    byTopic: [
      '整体运势稳健厚实，呈现细水长流、积少成多之象。眼下最可贵的不是突如其来的爆发，而是方向正确且能够持续复利的好节奏，沉住气抵御外界浮躁的干扰，把分内之事日复一日做到位，时间自然会站在你这边。',
      '事业上处于口碑沉淀与实力累积的黄金期，当前平台或路线整体是托得住你的。不必被外界频繁变动的消息扰乱心神，持续稳定地交付高质量成果、把专业壁垒越筑越厚，水到渠成的晋升与回报往往就在后头。',
      '财运偏向正财稳健、细水长流的格局，靠专业能力、稳定客源与理性规划积累的财富最能落袋为安。保持量入为出和长期配置的心态，远离急功近利的投机诱惑，财务安全感会在不知不觉中稳步增厚。',
      '感情进入平淡见真章的深耕阶段，少了初见时的跌宕起伏，多了日常相伴的踏实与默契。长久的亲密靠的是持续的耐心、兑现小承诺与共同经营生活的烟火气，珍惜眼前的安稳远比追逐虚幻刺激更显珍贵。',
      '学业最契合“功不唐捐”的规律，只要保持规律且可坚持的学习频率，理解深度和熟练度都会稳步上台阶。切忌三天打鱼两天晒网或临阵突击，把每天的节奏守稳，到了检验时刻自然底气十足。',
      '人际关系贵在久处不厌与细水长流，身边真正靠得住的挚友与伙伴，往往是在长期平淡往来中沉淀下来的。不刻意讨好、也不因忙碌而彻底断联，用稳定真诚的相处维系信任，人脉底盘会越来越牢固。',
      '出行格局平顺安稳，适合选择成熟熟悉的路线、节奏舒缓的安排，不必把日程塞得过满。张弛有度地享受在路上的时光，保持平稳的心态与作息，整趟行程会格外舒心顺意。',
      '寻物寻人方面急躁不得，线索的浮现与排查需要耐心按部就班地推进。保持冷静有条理的节奏，把排查过的范围记录清楚、稳步跟进既定渠道，往往比一阵风式的突击搜寻更有收获。',
      '身心状态趋于平稳协调，正是巩固良好生活习惯的好时机。规律的作息、适度的运动与稳定的情绪节律一旦形成惯性，就能为日后的忙碌与挑战提供源源不断的底层能量。',
      '决策上宜坚持已经过验证的稳健路线，不必因为一时的小波澜或旁人的喧嚣就推倒重来。衡量一个方案值不值得继续，不妨看它在你最忙、状态最普通的时候是否依然能够平稳运转。',
    ],
  },
  finish: {
    title: '临门收官，宜慎终如始',
    support: '已经成形并经过验证的阶段成果，以及清晰可查的交接凭据',
    risk: '把“接近完成”当成“已经落袋”，在最后一公里松懈大意而功亏一篑',
    stop: '关键验收、签字或责任承接仍悬在半空，没有明确落点',
    cue: '核心交付、结算或交接完整走通，后续责任也已清晰落定',
    byTopic: [
      '整体局势行至尾声与收口阶段，前期的铺垫已基本见出眉目，成败往往就系于最后这一步的细致与定力。古人讲“行百里者半九十”，越是临近尘埃落定，越要稳住心神把收尾细节核查周全，方能圆满落袋。',
      '事业上进入项目交付、考核收官、合同签署或岗位交接的关键临门一脚。前期成绩再亮眼，若在最终验收、文档归档或权责交接上留了尾巴，都可能平白损耗口碑；把最后一环办得漂漂亮亮，才能真正转化为实打实的资历。',
      '财运正处在结算、回款、兑现或止盈落袋的节点，账面上的浮盈和口头谈妥的数额，只有真正进账才算数。仔细核对金额、税费、违约条款与未尽责任，及时把该落袋的收益锁定，同时清点好后续维护成本。',
      '感情走到需要给一个明确说法、落实约定或为某段阶段画上句号的路口。无论是确定关系、推进现实安排，还是体面告别旧包袱，清晰的确认都胜过含糊拖延，把该说的话说透才能安心迈向下一程。',
      '学业临近交卷、答辩、报名提交或冲刺收尾的关口，此时大范围学新内容已意义不大，胜负往往取决于细节零失误。把格式规范、时间节点、证件材料与核心易错点最后过一遍，就能把已有实力稳稳兑现出来。',
      '人际合作或事务往来进入总结归位、兑现承诺的时刻，有始有终最见人品。把此前达成的共识、归还的物件、致谢的心意与后续对接人交代清楚，不仅能圆满结束这一轮，更为日后的长久信任打下极佳口碑。',
      '出行进入返程或临行前最后核对的收口阶段，证件、订单、行李与退房交接等小细节最容易在放松时出纰漏。临出发与归途前从容清点一遍，留好联络与余量，便能给整趟旅程画上安稳圆满的句号。',
      '寻物寻人已接近水落石出或阶段结案的节点，若已寻得眉目需仔细核实是否为原件或本人无误，同时及时通知此前协助过的各方并收拢查找线索，避免无谓的继续奔波与挂念。',
      '身心刚刚熬过一段高强度的忙碌或情绪拉扯，正处在需要正式“收工复位”的节点。事情了结后别立刻无缝切入下一场消耗，给自己留一段放空与复原的缓冲期，让神经真正松弛下来。',
      '决策已经到了该拍板落地、不再反复摇摆的收口时刻。最后核验一遍退出成本、责任归属与执行底线，确认无重大遗漏后便果断定案并承担相应结果，干净利落地结束内耗。',
    ],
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
      ? `${reading.primaryTiYong.detail} 变后为${endRelation}，可结合眼下的分工与可借支持来理解强弱消长。`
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
    title: cards.length === 3 ? `现状从${central.name}读起` : `${central.name}的核心象意`,
    opening: central.interpretation, evidence: central.keywords.join('、') + '是这张牌最值得对照观察的主题。',
    question: notes[cards.length === 3 ? 1 : 0][1],
    phases: cards.map((c, i) => [cards.length === 1 ? '今日' : ['过去','现在','后续'][i], `${c.name} · ${c.orientation}`, c.interpretation, lensFor(c)]),
    details: [['牌阵', reading.synthesis], ...notes],
  };
}

export function buildPracticalReading(reading, topicIndex = 0) {
  if (!TOPICS[topicIndex]) topicIndex = 0;
  const [, topicLabel, meta] = TOPICS[topicIndex];
  const c = reading.primary ? hexContext(reading) : otherContext(reading);
  const lens = lenses[c.key];
  const phases = c.phases.map(([stage, symbol, text, key]) => [
    stage,
    symbol,
    text,
    lenses[key].byTopic[topicIndex],
  ]);
  const direction = lens.byTopic[topicIndex];
  return {
    ...c,
    topicLabel,
    direction,
    headline: lens.title,
    phases,
    factors: [
      [`${topicLabel}核心观察`, `落到「${topicLabel}」维度，重点看${meta.focus}。${meta.observe}。`],
      ['有利条件与助力', `当前可借之势在于${lens.support}。把它放回${topicLabel}局势中对照，看哪些支撑是真正可靠、能够持续发挥作用的。`],
      ['潜在阻力与留意', `需要留心的是${lens.risk}。一旦出现「${lens.stop}」的苗头，便说明节奏或前提有偏差，切忌继续盲目加码。`],
    ],
    checkpoint: `${phases.at(-1)[1]}对应的变化信号是${lenses[c.phases.at(-1)[3]].cue}。对照这一信号，能更清楚局势是在按预期演变还是已转向别处。`,
    review: meta.review,
    cue: lens.cue,
  };
}
