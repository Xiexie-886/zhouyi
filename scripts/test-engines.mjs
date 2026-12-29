import assert from 'node:assert/strict';
import { getCalendarSnapshot } from '../public/js/engines/calendar.js';
import { getHexagram } from '../public/js/engines/yijing-data.js';
import { castZhouYiQuick } from '../public/js/engines/zhouyi.js';
import { castMeihuaByTime, castMeihuaByNumbers } from '../public/js/engines/meihua.js';
import { castXiaoLiuRenByTime, castXiaoLiuRenByNumbers } from '../public/js/engines/xiaoliuren.js';
import { castDaLiuRen } from '../public/js/engines/daliuren.js';
import { drawFortuneStick, FORTUNE_STICKS } from '../public/js/engines/lingqian.js';
import { drawTarot, MAJOR_ARCANA } from '../public/js/engines/tarot.js';

// 1. Calendar snapshot
const cal = getCalendarSnapshot(new Date('2026-12-29T13:00:00+08:00'));
assert.ok(cal.lunar.lunarMonth >= 1 && cal.lunar.lunarMonth <= 12);
assert.ok(cal.dayGZ.text.length === 2);

// 2. All 64 hexagrams with XiangZhuan & domains
const seenIndices = new Set();
for (let u = 1; u <= 8; u++) {
  for (let l = 1; l <= 8; l++) {
    const h = getHexagram(u, l);
    assert.ok(h.index >= 1 && h.index <= 64);
    assert.ok(h.guaCi.length > 0);
    assert.ok(h.xiangZhuan.length > 0, `Missing xiangZhuan on ${h.fullName}`);
    assert.ok(h.domains.career.length > 0);
    seenIndices.add(h.index);
  }
}
assert.equal(seenIndices.size, 64);

// 3. ZhouYi with ZhuXi method & stageFlow
const zy = castZhouYiQuick();
assert.equal(zy.throws.length, 6);
assert.ok(zy.zhuXi.ruleTitle.length > 0);
assert.equal(zy.stageFlow.length, 3);

// 4. Meihua with season strength, mutual analysis & domains
const mh1 = castMeihuaByTime(new Date('2026-12-29T13:00:00+08:00'));
const mh2 = castMeihuaByNumbers(18, 27, 5);
assert.ok(mh1.season.tiStrength.status.length > 0);
assert.ok(mh1.mutualAnalysis.lower.relation.verdict.length > 0);
assert.ok(mh1.timingHint.length > 0);
assert.equal(mh2.movingLine, 5);

// 5. XiaoLiuRen with 3-stage flow & 6 domains
const xlr1 = castXiaoLiuRenByTime(new Date('2026-12-29T13:00:00+08:00'));
const xlr2 = castXiaoLiuRenByNumbers(1, 1, 1);
assert.equal(xlr2.finalGod.name, '大安');
assert.ok(xlr1.flowAnalysis.rel12Text.length > 0);
assert.ok(xlr1.finalGod.domains.travel.length > 0);
assert.ok(xlr1.finalGod.domains.health.length > 0);

// 6. DaLiuRen with methodGuide, hostGuest, threeChuan commentary & domains
const dlrNow = castDaLiuRen();
assert.equal(dlrNow.board.length, 12);
assert.equal(dlrNow.fourLessons.length, 4);
assert.equal(dlrNow.threeChuan.length, 3);
assert.ok(dlrNow.methodGuide.motto.length > 0);
assert.ok(dlrNow.hostGuest.length > 0);
assert.ok(dlrNow.threeChuan[0].commentary.length > 0);
assert.ok(dlrNow.domains.affair.length > 0);

const dlrFuYin = castDaLiuRen({ dayStem: '甲', dayBranch: '子', hourBranch: '午', yueJiangBranch: '午', isDaytime: true });
assert.ok(dlrFuYin.methodName.includes('伏吟'));

const dlrFanYin = castDaLiuRen({ dayStem: '甲', dayBranch: '子', hourBranch: '子', yueJiangBranch: '午', isDaytime: false });
assert.ok(dlrFanYin.methodName.includes('返吟'));

// 7. Fortune sticks with story, jieYue & 6 xianJi domains
assert.equal(FORTUNE_STICKS.length, 30);
const stick = drawFortuneStick();
assert.ok(stick.stick.story.length > 0);
assert.ok(stick.stick.jieYue.length > 0);
assert.ok(stick.stick.xianJi.career.length > 0);

// 8. Tarot 22 major arcana with element, astro, domains & synthesis
assert.equal(MAJOR_ARCANA.length, 22);
const t1 = drawTarot('single');
const t3 = drawTarot('three');
assert.equal(t1.cards.length, 1);
assert.equal(t3.cards.length, 3);
assert.ok(t3.synthesis.length > 0);
assert.ok(t3.cards[0].element.length > 0);
assert.ok(t3.cards[0].domains.career.length > 0);

console.log('ALL_OFFLINE_TESTS_PASSED', {
  zhouyi: `${zy.title} (${zy.zhuXi.ruleTitle})`,
  meihua: `${mh1.title} [${mh1.season.tiStrength.status}]`,
  xiaoliuren: xlr1.title,
  daliuren: dlrNow.title,
  lingqian: `${stick.title} · ${stick.stick.story}`,
  tarot: t3.title,
});
