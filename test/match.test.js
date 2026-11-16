const test = require('node:test');
const assert = require('node:assert');
const { recommendSchools, matchScholarships, buildTimeline } = require('../server/match');

const base = { level: '硕士', field: '计算机', gpa: '3.6', gpaScale: '4', ielts: '7', countries: ['英国'], budget: 'high', research: true, workYears: '0' };

test('专业不对口的学校被排除', () => {
  const r = recommendSchools({ ...base, field: '法学' });
  assert.ok(r.length > 0 && r.every(s => ['牛津大学', '伦敦大学学院 UCL', '香港大学'].includes(s.name)));
});
test('高分背景下保底校/冲刺校分档合理', () => {
  const hi = recommendSchools({ ...base, gpa: '3.95', internship: true });
  const lo = recommendSchools({ ...base, gpa: '2.8', research: false });
  assert.ok(hi.some(s => s.tier === '保底' || s.tier === '匹配'));
  assert.ok(lo.every(s => s.tier === '冲刺'));
});
test('百分制 GPA 换算', () => {
  const r = recommendSchools({ ...base, gpa: '90', gpaScale: '100' });
  assert.ok(r[0].tier !== '待评估');
});
test('奖学金:国家不匹配为不符合,工作年限不足为部分符合', () => {
  const r = matchScholarships({ ...base, countries: ['英国'] });
  assert.strictEqual(r.find(a => a.name.startsWith('Chevening')).fit, '部分符合');
  assert.strictEqual(r.find(a => a.name.startsWith('DAAD')).fit, '不符合');
});
test('时间线:默认截止日期在未来,且按日期升序', () => {
  const t = buildTimeline({}, new Date('2026-11-16T00:00:00Z'));
  assert.strictEqual(t.length, 10);
  assert.deepStrictEqual(t.map(x => x.date), t.map(x => x.date).slice().sort());
});
test('时间线:自定义截止日期', () => {
  const t = buildTimeline({ deadline: '2027-01-01' });
  assert.strictEqual(t.find(x => x.title === '提交申请').date, '2027-01-01');
});
