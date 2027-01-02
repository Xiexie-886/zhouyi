import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getHexagram } from '../public/js/engines/yijing-data.js';
import { parseCoinSum, buildZhouYiReading } from '../public/js/engines/zhouyi.js';
import { buildMeihuaReading } from '../public/js/engines/meihua.js';
import { castXiaoLiuRenByNumbers } from '../public/js/engines/xiaoliuren.js';
import { castDaLiuRen } from '../public/js/engines/daliuren.js';
import { FORTUNE_STICKS } from '../public/js/engines/lingqian.js';
import { MAJOR_ARCANA, drawTarot } from '../public/js/engines/tarot.js';
import { buildPracticalReading, hexagramPerspectives, zhouyiFocus } from '../public/js/practical-reading.js';
import { TOPICS } from '../public/js/reading-topics.js';
import { YAO_TEXT } from '../public/js/yao-text.js';
import { YAO_GUIDE } from '../public/js/yao-guide.js';

const date = new Date('2026-12-29T13:00:00+08:00');
const names = ['初', '二', '三', '四', '五', '上'];
const getLine = (bit, i) => (i === 0 || i === 5) ? names[i] + (bit ? '九' : '六') : (bit ? '九' : '六') + names[i];
for (let upper = 1; upper <= 8; upper++) {
  for (let lower = 1; lower <= 8; lower++) {
    const h = getHexagram(upper, lower);
    assert.equal(YAO_TEXT[h.index].length, h.index < 3 ? 7 : 6, h.fullName);
    assert.equal(YAO_GUIDE[h.index].length, 6, h.fullName);
    const [[, opposite], [, reversed]] = hexagramPerspectives(h);
    assert.deepEqual(opposite.lines, h.lines.map(bit => 1 - bit));
    assert.deepEqual(reversed.lines, [...h.lines].reverse());
    h.lines.forEach((bit, i) => {
      assert.ok(YAO_TEXT[h.index][i].startsWith(getLine(bit, i) + '：'), `${h.fullName} ${i} ${YAO_TEXT[h.index][i]}`);
      assert.ok(YAO_GUIDE[h.index][i].length >= 12, h.fullName);
    });
  }
}
assert.match(YAO_TEXT[1][6], /^用九/);
assert.match(YAO_TEXT[2][6], /^用六/);
const check = (r, topic = 0) => {
  const result = buildPracticalReading(r, topic);
  assert.equal(result.topicLabel, TOPICS[topic][1]);
  assert.equal(result.action, undefined);
  assert(!/undefined|NaN/.test(JSON.stringify(result)), `${r.system}: ${r.title}`);
  assert(result.headline && result.direction && result.direction.length >= 60 && result.phases.length && result.evidence);
  return result;
};

for (let i = 0; i < 4096; i++) {
  const r = buildZhouYiReading(Array.from({ length: 6 }, (_, line) => parseCoinSum(6 + ((i >> (line * 2)) & 3))));
  const n = r.movingIndexes.length;
  const f = zhouyiFocus(r);
  assert.equal(f.rows.length, [1, 1, 2, 2, 2, 1, 1][n]);
  if (n === 1 || n === 2) assert.equal(f.rows[0][1], YAO_TEXT[r.primary.index][r.movingIndexes[n - 1]]);
  if (n === 4 || n === 5) {
    const stable = r.primary.lines.map((_, k) => k).filter(k => !r.movingIndexes.includes(k));
    assert.deepEqual(f.rows.map(row => row[1]), stable.map(k => YAO_TEXT[r.changed.index][k]));
  }
  if (n === 6 && r.primary.index < 3) assert.equal(f.rows[0][1], YAO_TEXT[r.primary.index][6]);
  check(r, i % TOPICS.length);
}

const sample = buildZhouYiReading([8, 8, 7, 6, 9, 8].map(n => parseCoinSum(n)));
const unchanged = JSON.stringify(sample);
const career = check(sample, 1);
const love = check(sample, 3);
assert.notEqual(career.direction, love.direction);
assert.deepEqual(career.focus, love.focus);
assert.equal(JSON.stringify(sample), unchanged);
const seenDirections = new Set();
for (const [i] of TOPICS.entries()) {
  const res = check(sample, i);
  seenDirections.add(res.direction);
}
assert.equal(seenDirections.size, TOPICS.length);

for (let u = 1; u <= 8; u++) {
  for (let l = 1; l <= 8; l++) {
    for (let m = 1; m <= 6; m++) {
      check(buildMeihuaReading({ upperNum: u, lowerNum: l, movingLine: m, date }), (u + l + m) % TOPICS.length);
    }
  }
}
for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) check(castXiaoLiuRenByNumbers(a, b, c), (a + b + c) % TOPICS.length);
for (const hourBranch of '子丑寅卯辰巳午未申酉戌亥') {
  for (const yueJiangBranch of '子丑寅卯辰巳午未申酉戌亥') {
    check(castDaLiuRen({ date, hourBranch, yueJiangBranch }));
  }
}
for (const stick of FORTUNE_STICKS) check({system:'lingqian', stick});
for (const card of MAJOR_ARCANA) {
  for (const isReversed of [true,false]) {
    check({system:'tarot', synthesis:'单牌', cards:[{...card, position:'今日', isReversed, orientation:isReversed ? '逆位' : '正位', interpretation:isReversed ? card.reversed : card.upright}]});
  }
}
check(drawTarot('three'));
check(drawTarot('single'));
const sw = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');
const jsAssetPattern = /'\.\/(js\/[^']+\.js)'/g;
const jsFiles = [...sw.matchAll(jsAssetPattern)].map(([, p]) => p);
for (const js of jsFiles) {
  const url = new URL('../public/' + js, import.meta.url);
  const contents = await readFile(url, 'utf8');
  for (const [, p] of contents.matchAll(/from '(\.\/[^']+\.js)'/g)) {
    assert(jsFiles.some(f => new URL('../public/' + f, import.meta.url).href === new URL(p, url).href), `${js} -> ${p} 未缓存`);
  }
}
console.log('ALL_READING_TESTS_PASSED (64 卦、384 爻、4096 种投掷、384 种梅花卦爻、全事项及 PWA 模块依赖)');
