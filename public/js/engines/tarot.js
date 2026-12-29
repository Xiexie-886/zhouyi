// 塔罗牌 22 张大阿卡纳完整牌库（含元素、星象、正逆位多维详断与三牌阵能量总评）

const RAW_MAJOR_ARCANA = [
  { id: 0, roman: '0', name: '愚者', en: 'The Fool', glyph: '✦', element: '风', astro: '天王星', keywords: ['新起点', '自由', '信任直觉'], upright: '象征全新的旅程与无限可能。放下过往包袱，以好奇、轻盈与信任的心态迈出第一步，勇敢探索未知。', reversed: '提示可能存在盲目冲动或因过度恐惧而停滞不前。出发前先做好基本评估，别因鲁莽踩坑，也别被焦虑束缚。', careerUp: '适合开启新项目、跨界尝试或换个新思路，不必被旧经验束缚。', careerRev: '项目细节尚欠推敲，切忌凭一时热血仓促拍板或裸辞。', loveUp: '轻松自在的浪漫新开始，真诚做自己最吸引同频之人。', loveRev: '防逃避承诺或情绪飘忽，先想清楚自己真正期待的关系形态。', wealthUp: '小额尝鲜或学习型投入值得，保持轻盈心态。', wealthRev: '谨防冲动消费或轻信不熟的投资项目，守好预算底线。' },
  { id: 1, roman: 'I', name: '魔术师', en: 'The Magician', glyph: '∞', element: '风', astro: '水星', keywords: ['创造力', '显化', '行动力'], upright: '你已具备达成目标所需的资源、能力与工具。现在是把想法落地为现实的绝佳时刻，专注并主动出击。', reversed: '能量分散、计划流于空谈，或对自身能力产生怀疑。请聚焦于一件事，避免浮夸与半途而废。', careerUp: '沟通力与执行力俱佳，适合提案、面试、统筹资源并快速落地。', careerRev: '防承诺过多却精力分散，先集中火力攻克最核心的一项任务。', loveUp: '魅力值与表达力拉满，主动创造约会与交流契机易获好感。', loveRev: '避免过度包装或玩心理试探，真诚比技巧更打动人心。', wealthUp: '凭技能、创意与资源整合可开辟新财路，正偏财皆有施展空间。', wealthRev: '防被华而不实的营销迷惑，核实信息再掏腰包。' },
  { id: 2, roman: 'II', name: '女祭司', en: 'The High Priestess', glyph: '☾', element: '水', astro: '月亮', keywords: ['直觉', '潜意识', '静观'], upright: '答案早已藏在你的直觉与静心之中。不必急着对外宣扬或行动，先倾听内心声音、观察隐性线索。', reversed: '容易忽略直觉警告，或被表面情绪与八卦干扰。给自己一点独处空间，重新建立内在清明。', careerUp: '宜静观其变、深挖底层逻辑与隐藏信息，忌过早亮出底牌。', careerRev: '信息可能尚不透明，重要决定多核查事实，别被表面风声带偏。', loveUp: '含蓄而深刻的精神共鸣，用心感受对方未说出口的细腻心意。', loveRev: '防过度猜忌或把心事憋在心里，适度温和摊开说更轻松。', wealthUp: '保守观望、按兵不动为佳，依靠直觉避开潜在风险。', wealthRev: '切忌在信息不对称的情况下做财务承诺。' },
  { id: 3, roman: 'III', name: '皇后', en: 'The Empress', glyph: '♀', element: '土', astro: '金星', keywords: ['丰盛', '滋养', '美感'], upright: '丰收、温和与创造力充盈的时期。善待自己、享受生活质感，无论事业孵化还是情感经营都易开花结果。', reversed: '精力透支、过度操心他人而忽略自身需求，或创意遇到瓶颈。先把自己照顾好，找回松弛感。', careerUp: '创意丰沛、团队氛围温暖，极利于内容创作、审美设计与长期孵化。', careerRev: '防因过度操劳或追求面面俱到而疲惫，学会合理委派与休息。', loveUp: '温柔滋养、关系甜蜜稳定，非常适合陪伴、约会与增进亲密感。', loveRev: '别在关系中过度付出而委屈自己，先爱自己再爱人。', wealthUp: '丰盛之象，正财与生活品质俱佳，适合长期价值积累。', wealthRev: '防情绪化享乐消费，保持理性收支节律。' },
  { id: 4, roman: 'IV', name: '皇帝', en: 'The Emperor', glyph: '♛', element: '火', astro: '白羊座', keywords: ['秩序', '掌控', '责任'], upright: '理性、结构与清晰边界带来稳定局势。适合制定规则、推进长期规划，以果断与担当赢得信任。', reversed: '控制欲过强、过于固执死板，或在关键事项上缺乏自律。学会在原则与灵活之间取得平衡。', careerUp: '格局清晰、统筹力强，适合建立流程、承担关键职责与争取晋升。', careerRev: '注意沟通方式勿过于强硬，留出倾听团队建议的空间。', loveUp: '可靠、有担当的稳定感，适合讨论长远规划与明确边界。', loveRev: '防过度强势或固执己见，感情需要温情而不只是道理。', wealthUp: '适合制定严谨的财务预算与稳健配置，长期回报扎实。', wealthRev: '避免因固执死守亏损策略而错失调整良机。' },
  { id: 5, roman: 'V', name: '教皇', en: 'The Hierophant', glyph: '❖', element: '土', astro: '金牛座', keywords: ['传承', '指导', '共识'], upright: '尊重成熟经验、专业体系或前辈指点。循序渐进、遵循正道与契约精神，会让你少走弯路。', reversed: '旧规则或他人期待让你感到束缚。适度质疑僵化套路，在尊重底线的前提下寻找属于自己的方式。', careerUp: '利于考证、进修、向导师请教或依循成熟大平台稳步发展。', careerRev: '旧方法已难以适应新变化，不妨大胆打破常规尝试新路径。', loveUp: '踏实真诚、价值观契合，利于公开关系或获得亲友祝福。', loveRev: '别被外界世俗标准绑架，按照两人最舒服的节奏相处。', wealthUp: '稳健合规渠道最靠谱，按部就班积累胜过走偏门。', wealthRev: '警惕脱离常识的高收益承诺，同时可重新审视陈旧的理财观念。' },
  { id: 6, roman: 'VI', name: '恋人', en: 'The Lovers', glyph: '♡', element: '风', astro: '双子座', keywords: ['选择', '契合', '真心'], upright: '象征深刻的情感共鸣、融洽合作，也代表一个顺应本心的重要选择。忠于自己的价值观，决定自会发光。', reversed: '内心摇摆、价值观冲突，或关系中沟通失衡。先厘清自己真正想要什么，再与对方坦诚对话。', careerUp: '极利合作伙伴匹配、签约结盟，面临路线选择时请选最契合初心者。', careerRev: '分工或理念存在分歧，宜尽早对齐预期，勿拖延含糊。', loveUp: '双向奔赴、心有灵犀，感情升温与关系确认的绝佳信号。', loveRev: '防三心二意或因误解产生隔阂，真诚对话是唯一解药。', wealthUp: '合作生财、互利共赢，注意在两项财务选择间权衡长远价值。', wealthRev: '防因人情或一时冲动做出失衡的财务决定。' },
  { id: 7, roman: 'VII', name: '战车', en: 'The Chariot', glyph: '➤', element: '水', astro: '巨蟹座', keywords: ['突破', '意志', '胜利'], upright: '以坚定的意志驾驭矛盾力量，强势推进并突破阻力。只要目标明确、全速向前，胜利就在前方。', reversed: '方向感模糊、急于求成或精力内耗。先校准方向盘，再决定加速，避免无谓的蛮干。', careerUp: '冲刺攻坚、竞争突围的上佳牌面，果断行动将迅速拉开差距。', careerRev: '精力分散导致原地打转，先收拢目标、稳住节奏再加速。', loveUp: '主动出击打破僵局，用行动力证明诚意与决心。', loveRev: '防情绪急躁把对方推远，慢下来倾听彼此节奏。', wealthUp: '行动力带来直接回报，利于业绩冲刺与拓展新客户。', wealthRev: '防急功近利导致超支或冒险失手，先控风险。' },
  { id: 8, roman: 'VIII', name: '力量', en: 'Strength', glyph: '☀', element: '火', astro: '狮子座', keywords: ['柔韧', '勇气', '自控'], upright: '真正的强大不是硬碰硬，而是温柔、耐心与内在定力。以柔克刚、安抚情绪，你能化解棘手局面。', reversed: '自我怀疑、情绪易燃或因疲惫失去耐心。不必强装坚强，允许自己歇一口气再温柔面对。', careerUp: '面对难缠任务或复杂沟通，以耐心与专业韧性赢得最终主导权。', careerRev: '防因自信不足或焦躁情绪影响发挥，给自己留足恢复精力。', loveUp: '包容与温柔是最强的吸引力，能融化冰山、深化长久信任。', loveRev: '别因缺乏安全感而反复试探，先安抚自己的内在情绪。', wealthUp: '自律克制带来稳步积累，长期坚持定见厚利。', wealthRev: '警惕情绪低落时的报复性消费，守住自律边界。' },
  { id: 9, roman: 'IX', name: '隐士', en: 'The Hermit', glyph: '✧', element: '土', astro: '处女座', keywords: ['内省', '独处', '寻道'], upright: '适合暂时远离喧嚣，向内探索与深度思考。一段安静的独处与复盘，将为你点亮前行的明灯。', reversed: '过度封闭孤立，或因逃避社交而陷入胡思乱想。适度向信任的朋友敞开心扉，能打破闷局。', careerUp: '极利深度研究、独立创作、复盘规划，安静打磨胜过盲目应酬。', careerRev: '别一个人闷头硬扛难题，适时向同事或前辈求助效率更高。', loveUp: '需要一点高质量独处来厘清心意，不将就、重灵魂契合。', loveRev: '防因过度冷淡疏离让在意你的人感到受伤，主动给点回应。', wealthUp: '简朴务实、精打细算，适合盘点账目与学习底层财商。', wealthRev: '别因过度保守而错失明显合理的自我投资。' },
  { id: 10, roman: 'X', name: '命运之轮', en: 'Wheel of Fortune', glyph: '☸', element: '火', astro: '木星', keywords: ['转机', '周期', '顺势'], upright: '命运齿轮开始转动，新的机遇与转折点正在降临。拥抱变化、顺势而为，好运正站在你这边。', reversed: '暂时处于低谷或反复拉扯的周期中。别与不可控的外力对抗，稳住核心等待下一轮转机。', careerUp: '迎来关键转机、贵人牵线或行业风口，敏捷响应即可乘势而上。', careerRev: '外部环境偶有延迟或反复，保持弹性，把它当成优化方案的缓冲期。', loveUp: '缘分悄然流转，偶遇惊喜或关系迈入崭新阶段。', loveRev: '注意打破重复的情感旧模式，换一种回应方式就能跳出循环。', wealthUp: '偏财与机会运上扬，留意意料之外的新合作或资源流动。', wealthRev: '周期波动期宜守不宜攻，切忌追涨杀跌。' },
  { id: 11, roman: 'XI', name: '正义', en: 'Justice', glyph: '⚖', element: '风', astro: '天秤座', keywords: ['公平', '因果', '明断'], upright: '客观、透明与公正的回报。种瓜得瓜，此时适合冷静权衡利弊、签署协议或做出清晰理性的裁断。', reversed: '可能存在主观偏见、逃避责任或信息不对称。请跳出情绪滤镜，直面事实与公平底线。', careerUp: '付出与回报成正比，利于签约、评估、考核与处理权责界定。', careerRev: '核对合同条款与分工细节，避免因怕麻烦留下模糊隐患。', loveUp: '平等尊重、坦诚相待的健康关系，重要约定易达成平衡。', loveRev: '检视关系中是否存在付出失衡或翻旧账，客观对话化解心结。', wealthUp: '账目清晰、合法合规收益稳妥，适合处理报销、结算与税务。', wealthRev: '仔细核对账单与违约条款，防粗心吃亏。' },
  { id: 12, roman: 'XII', name: '倒吊人', en: 'The Hanged Man', glyph: '☥', element: '水', astro: '海王星', keywords: ['换位', '暂停', '顿悟'], upright: '暂时的停滞并非倒退，而是让你换一个颠倒的视角看清真相。主动放手执念，反而迎来意想不到的解脱。', reversed: '无意义的拖延或一味委屈自己。若已看清局势，就别再原地消耗，是时候做出调整了。', careerUp: '遇阻时不妨暂停硬推，换个角度重构方案，往往豁然开朗。', careerRev: '结束无效等待，把时间从没有回报的事务中及时抽离。', loveUp: '试着站在对方立场体会感受，小小的换位思考能化解大僵局。', loveRev: '别在一段消耗自己的关系里无底线妥协，守住自我价值。', wealthUp: '短期宜静观蓄力，放弃蝇头小利以换取长远空间。', wealthRev: '及时止损沉没成本，不要为过去的错误继续买单。' },
  { id: 13, roman: 'XIII', name: '死神', en: 'Death', glyph: '☽', element: '水', astro: '天蝎座', keywords: ['蜕变', '结束', '重生'], upright: '旧阶段的自然终结与彻底更新。告别不再适合的习惯、关系或模式，腾出空间迎接崭新生命力。', reversed: '抗拒改变、紧抓过去不放，反而延长了转型阵痛。温柔放手，新芽才能破土而出。', careerUp: '适合淘汰旧方法、结束低效业务、转型升级，破旧方能立新。', careerRev: '别因习惯舒适区而拖延必要的迭代，主动变革远胜被动淘汰。', loveUp: '关系迎来深层蜕变或彻底翻篇，放下旧心结开启全新相处。', loveRev: '告别对过去遗憾的执念，给自己一个重新出发的许可。', wealthUp: '重构财务结构、清理无效订阅与低效资产，轻装重生。', wealthRev: '避免拖延处理早该结束的财务负担。' },
  { id: 14, roman: 'XIV', name: '节制', en: 'Temperance', glyph: '≋', element: '火', astro: '射手座', keywords: ['平衡', '疗愈', '融合'], upright: '万事讲究中庸与调和。耐心融合不同元素，保持情绪平稳与节奏适度，一切正在稳步向好。', reversed: '生活或情绪失衡、用力过猛或过于极端。放慢节奏，重新找回工作与休息的黄金比例。', careerUp: '极利跨界融合、团队协调与长期稳健推进，温润而不急躁。', careerRev: '注意工作与生活的平衡，防因过度紧绷导致效率下滑。', loveUp: '细水长流、相互滋养的舒适默契，是疗愈与和解的好时机。', loveRev: '避免非黑即白的极端情绪，给彼此一点磨合的耐心。', wealthUp: '分散配置、收支平衡，财富在稳健节律中自然增长。', wealthRev: '收敛极端消费或激进操作，回归理性中庸。' },
  { id: 15, roman: 'XV', name: '恶魔', en: 'The Devil', glyph: '✴', element: '土', astro: '摩羯座', keywords: ['执念', '诱惑', '束缚'], upright: '提醒你觉察内在的欲望、焦虑或不良依赖。其实束缚你的锁链并不牢固，清醒看见它就是自由的开始。', reversed: '摆脱旧执念、看清诱惑陷阱并重获主导权的好兆头。果断断舍离消耗你的人与事。', careerUp: '野心与驱动力强，但需警惕过度内卷、功利焦虑或被不合理条件绑定。', careerRev: '跳出内耗怪圈、看清职场画饼，重新拿回主动选择权。', loveUp: '吸引力强烈但易掺杂控制欲或患得患失，保持清醒边界。', loveRev: '走出不健康的情感依赖，迎来轻松自在的自我回归。', wealthUp: '防高利诱惑、透支消费与贪念，守住理性即守住财富。', wealthRev: '戒掉坏的消费习惯，财务掌控感正在迅速恢复。' },
  { id: 16, roman: 'XVI', name: '高塔', en: 'The Tower', glyph: '⚡', element: '火', astro: '火星', keywords: ['破局', '觉醒', '重构'], upright: '虚假或不稳固的基础迎来突发冲击，虽令人措手不及，却能帮你彻底打破幻象、重建更真实的根基。', reversed: '危机已被缓冲或你正竭力维持摇摇欲坠的现状。主动做结构性调整，远胜于被动等待崩塌。', careerUp: '突发变动往往是逼你走出错误轨道的契机，冷静止损、借势重构。', careerRev: '隐患已露苗头，趁现在主动修补或转型可大幅降低冲击。', loveUp: '掩盖已久的问题浮出水面，痛快坦诚反而能重建真实信任。', loveRev: '别再粉饰太平，温和而坚定地直面核心分歧。', wealthUp: '留好应急储备，避开高杠杆与不透明项目，防突发支出。', wealthRev: '提前排雷财务隐患，化大险为小波折。' },
  { id: 17, roman: 'XVII', name: '星星', en: 'The Star', glyph: '★', element: '风', astro: '水瓶座', keywords: ['希望', '灵感', '澄明'], upright: '风雨之后的宁静与希望之光。你的愿景清晰而美好，保持真诚与信念，宇宙正在温柔回应你。', reversed: '暂时感到信心不足或灵感枯竭。别急着否定长远梦想，先从微小而确定的快乐中重新充电。', careerUp: '灵感泉涌、愿景清晰，适合创意策划、品牌建设与长期理想布局。', careerRev: '别因短期疲惫怀疑大方向，休息片刻灵感自会回流。', loveUp: '澄明真诚、充满希望与疗愈感，易收获温柔坚定的陪伴。', loveRev: '卸下防备与自我贬低，你值得被真诚善待。', wealthUp: '长远前景光明，稳健投入自我成长与未来赛道回报可期。', wealthRev: '调整不切实际的短期预期，踏实迈出眼前一步。' },
  { id: 18, roman: 'XVIII', name: '月亮', en: 'The Moon', glyph: '☾', element: '水', astro: '双鱼座', keywords: ['迷雾', '潜流', '敏感'], upright: '前路尚有迷雾与未知，直觉敏锐但也容易过度联想。先分辨哪些是事实、哪些是想象，切忌在情绪波动时下结论。', reversed: '迷雾渐散、真相浮出水面，内心焦虑逐步消退。面对不确定性时，你已比昨天更笃定。', careerUp: '局势尚有隐性变量，多做背景调研、留好书面依据，勿轻信口头画饼。', careerRev: '误会与模糊地带逐渐清晰，终于看清真正该发力的方向。', loveUp: '情绪敏感细腻，容易胡思乱想，多沟通事实少自己脑补。', loveRev: '心结松动、猜忌消散，关系重新回到坦诚明朗。', wealthUp: '防账目模糊或隐藏条款，不确定时不轻举妄动。', wealthRev: '看清潜在消费/投资陷阱，避免了一笔冤枉钱。' },
  { id: 19, roman: 'XIX', name: '太阳', en: 'The Sun', glyph: '☀', element: '火', astro: '太阳', keywords: ['喜悦', '明朗', '成功'], upright: '最明亮温暖的能量！象征清晰、自信、活力与圆满成果。大胆绽放你的光彩，今日诸事顺遂可期。', reversed: '成功虽在眼前但心态略显疲惫，或因过度在意他人眼光而收敛光芒。放松享受过程本身吧。', careerUp: '表现亮眼、成果公开获赞，极利演讲展示、晋升考评与项目上线。', careerRev: '成果其实很不错，别因过度挑剔细节而剥夺自己的成就感。', loveUp: '阳光坦荡、欢声笑语，情感热忱纯粹，极利表白与甜蜜互动。', loveRev: '放下小傲娇，直接表达喜欢与感谢会让关系立刻升温。', wealthUp: '明朗丰收之象，正财稳健、好消息频传。', wealthRev: '小利已现、大成在途，保持乐观同时做好常规节制。' },
  { id: 20, roman: 'XX', name: '审判', en: 'Judgement', glyph: '✦', element: '火', astro: '冥王星', keywords: ['唤醒', '复盘', '跃升'], upright: '阶段性的召唤与觉醒时刻。过往的积累迎来总结与升华，宽恕过去的遗憾，响应内心更高层次的呼唤。', reversed: '过度自我苛责，或因犹豫不决而错过重要召唤。相信自己的成长，别让旧日阴影拖慢脚步。', careerUp: '迎来重要复盘、结果揭晓或职业跃升的召唤，勇敢接住新角色。', careerRev: '别因害怕不完美而迟迟不敢递交方案或迎接机会。', loveUp: '关系迎来坦诚复盘与升华，旧情解开心结或迈向更成熟阶段。', loveRev: '放下对过往小错的反复纠结，活在当下更重要。', wealthUp: '前期努力迎来集中清算与回报，适合做阶段性财务大盘点。', wealthRev: '从过去的财务经验中汲取教训，而非陷入自责。' },
  { id: 21, roman: 'XXI', name: '世界', en: 'The World', glyph: '◎', element: '土', astro: '土星', keywords: ['圆满', '整合', '新周期'], upright: '一个重要周期的圆满收官与成就感。所有拼图终于归位，庆祝此刻的收获，也准备迈向更广阔的舞台。', reversed: '距离圆满仅差临门一脚，仍有细节待收尾。耐心把最后一步做完，切忌功亏一篑。', careerUp: '大功告成、项目圆满交付，视野与平台同步升级，适合总结庆祝。', careerRev: '检查最后 10% 的收尾细节，补齐闭环即可迎来圆满。', loveUp: '彼此契合完整、归属感满满，关系进入稳定幸福的成熟期。', loveRev: '把悬而未决的小事坦诚收尾，关系就能顺畅迈入新篇。', wealthUp: '阶段性财务目标达成，资源整合顺畅，收获丰厚。', wealthRev: '耐心完成最后一步结算或核对，莫在临门一脚松懈。' },
];

export const MAJOR_ARCANA = RAW_MAJOR_ARCANA.map((c) => ({
  ...c,
  image: `./assets/tarot/ar${String(c.id).padStart(2, '0')}.svg`,
}));

function buildSpreadSynthesis(cards) {
  if (cards.length === 1) {
    const c = cards[0];
    return `单牌聚焦于「${c.name}（${c.orientation}）」，对应【${c.element}元素 · ${c.astro}】，今日核心关键词为「${c.keywords.join('、')}」。`;
  }

  const elemCounts = { 火: 0, 水: 0, 风: 0, 土: 0 };
  let revCount = 0;
  for (const c of cards) {
    if (elemCounts[c.element] !== undefined) elemCounts[c.element]++;
    if (c.isReversed) revCount++;
  }

  const dominantElem = Object.entries(elemCounts).sort((a, b) => b[1] - a[1])[0];
  const elemNote = {
    火: '火元素偏旺：整体充满行动力、热情与突破动能，宜把握冲劲同时防急躁。',
    水: '水元素偏旺：情感、直觉与内在感受是核心线索，宜顺应内心与柔和沟通。',
    风: '风元素偏旺：思考、决策、信息与沟通占主导，宜保持理性清晰、多做表达。',
    土: '土元素偏旺：务实落地、资源积累与长期稳定是主旋律，脚踏实地最出成果。',
  }[dominantElem[0]];

  const revNote =
    revCount === 0
      ? '三牌皆为正位，能量外显顺畅，事情按直观脉络自然展开。'
      : revCount === 3
        ? '三牌皆为逆位，提示能量偏向内收、复盘与自我调整，切忌盲目外求。'
        : `正逆位交错（${3 - revCount}正${revCount}逆），既有明面上的推进动力，也有需要向内觉察微调的环节。`;

  return `牌阵由「${cards[0].name}(${cards[0].orientation})」起势，经「${cards[1].name}(${cards[1].orientation})」承接，指向「${cards[2].name}(${cards[2].orientation})」。${elemNote}${revNote}`;
}

export function drawTarot(spreadType = 'single') {
  const count = spreadType === 'three' ? 3 : 1;
  const positions =
    count === 3
      ? ['过去 · 成因', '现在 · 核心', '未来 · 趋势']
      : ['今日指引 · 单牌'];

  const deck = [...MAJOR_ARCANA];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  const cards = deck.slice(0, count).map((card, i) => {
    const isReversed = Math.random() < 0.35;
    return {
      ...card,
      position: positions[i],
      isReversed,
      orientation: isReversed ? '逆位' : '正位',
      interpretation: isReversed ? card.reversed : card.upright,
      domains: {
        career: isReversed ? card.careerRev : card.careerUp,
        love: isReversed ? card.loveRev : card.loveUp,
        wealth: isReversed ? card.wealthRev : card.wealthUp,
      },
    };
  });

  const title =
    count === 1
      ? `${cards[0].roman} ${cards[0].name}（${cards[0].orientation}）`
      : cards.map((c) => `${c.name}(${c.orientation})`).join(' · ');

  return {
    system: 'tarot',
    spreadType,
    title,
    cards,
    synthesis: buildSpreadSynthesis(cards),
  };
}
