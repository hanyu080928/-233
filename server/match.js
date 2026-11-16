// 规则型匹配与时间线:不依赖 AI,保证核心功能始终可用。
const { SCHOOLS, SCHOLARSHIPS, SCHOLARSHIP_RULES } = require('./data');

const EUROPE = ['德国']; // Erasmus 覆盖的欧盟国家(目前数据中仅有德国)
const BUDGET_LEVEL = { low: 1, mid: 2, high: 3 }; // 用户预算档
const TUITION_LEVEL = { 低: 1, 中: 2, 高: 3 };

function normGpa(profile) {
  const g = Number(profile.gpa);
  if (!Number.isFinite(g) || g <= 0) return null;
  if (profile.gpaScale === '100') return Math.min(4, Math.max(0, (g - 60) / 10)); // 粗略换算
  if (profile.gpaScale === '5') return Math.min(4, (g / 5) * 4);
  return Math.min(4, g);
}

function abilityScore(profile) {
  const g = normGpa(profile);
  if (g === null) return null;
  let a = g >= 3.8 ? 5 : g >= 3.6 ? 4 : g >= 3.3 ? 3 : g >= 3.0 ? 2 : 1;
  if (profile.research) a += 0.5;
  if (profile.internship) a += 0.5;
  if (profile.publication) a += 0.5;
  return Math.min(5.5, a);
}

function recommendSchools(profile) {
  const ability = abilityScore(profile);
  const ielts = Number(profile.ielts) || 0;
  const countries = profile.countries || [];
  const budget = BUDGET_LEVEL[profile.budget] || 3;
  const results = [];

  for (const s of SCHOOLS) {
    const reasons = [];
    const warnings = [];
    let score = 0;

    if (profile.field) {
      if (s.fields.includes(profile.field)) { score += 40; reasons.push(`${s.name}在「${profile.field}」方向有对应项目`); }
      else continue; // 专业不对口的直接排除
    }
    if (countries.length) {
      if (countries.includes(s.country)) { score += 20; reasons.push(`位于你的意向国家/地区:${s.country}`); }
      else score -= 15;
    }
    const tl = TUITION_LEVEL[s.tuition];
    if (tl <= budget) { score += 15; reasons.push(`学费水平(${s.tuition})在你的预算范围内`); }
    else { score -= 10; warnings.push(`学费水平(${s.tuition})可能超出你的预算`); }

    if (s.ielts && ielts) {
      if (ielts >= s.ielts) { score += 10; reasons.push(`雅思 ${ielts} 达到参考要求 ${s.ielts}`); }
      else warnings.push(`雅思建议 ${s.ielts} 以上,你目前 ${ielts}`);
    }

    let tier = '待评估';
    if (ability !== null) {
      const gap = ability - s.selectivity;
      if (gap >= 1) tier = '保底';
      else if (gap >= 0) tier = '匹配';
      else if (gap >= -1.5) tier = '冲刺';
      else { warnings.push('与当前背景差距较大,录取难度很高'); tier = '冲刺'; score -= 10; }
      score += 10 - Math.abs(gap) * 3;
    }
    results.push({ id: s.id, name: s.name, country: s.country, city: s.city, tuition: s.tuition, cost: s.cost,
      tests: s.tests, url: s.url, tier, score: Math.round(score), reasons, warnings });
  }
  return results.sort((a, b) => b.score - a.score);
}

function matchScholarships(profile) {
  const g = normGpa(profile);
  const countries = profile.countries || [];
  const work = Number(profile.workYears) || 0;
  const level = profile.level || '硕士';
  const out = [];
  for (const a of SCHOLARSHIPS) {
    const r = SCHOLARSHIP_RULES[a.name] || {};
    const met = [], unmet = [], unknown = [];
    let hard = false; // 学历或国家不符属于硬性不符合
    if (a.level.includes(level)) met.push(`学历层次适用(${level})`); else { unmet.push(`该奖学金面向:${a.level.join('/')}`); hard = true; }
    const target = r.europe ? EUROPE : (r.countries || []);
    if (!countries.length) unknown.push('未选择意向国家');
    else if (countries.some(c => target.includes(c))) met.push('目标国家/地区匹配');
    else { unmet.push(`仅适用于:${a.country}`); hard = true; }
    if (r.minGpa) {
      if (g === null) unknown.push('未填写 GPA');
      else if (g >= r.minGpa) met.push(`GPA 达到参考线(约 ${r.minGpa})`);
      else unmet.push(`GPA 参考线约 ${r.minGpa},你目前约 ${g.toFixed(2)}`);
    }
    if (r.workYears) {
      if (work >= r.workYears) met.push(`工作经验满足(≥${r.workYears}年)`);
      else unmet.push(`通常要求 ${r.workYears} 年以上工作经验`);
    }
    const fit = hard ? '不符合' : unmet.length === 0 ? (unknown.length ? '可能符合' : '符合') : (unmet.length === 1 ? '部分符合' : '不符合');
    out.push({ name: a.name, country: a.country, level: a.level, covers: a.covers, timing: a.timing, url: a.url, fit, met, unmet, unknown });
  }
  const order = { 符合: 0, 可能符合: 1, 部分符合: 2, 不符合: 3 };
  return out.sort((x, y) => order[x.fit] - order[y.fit]);
}

const addMonths = (d, m) => { const x = new Date(d.getTime()); x.setUTCMonth(x.getUTCMonth() + m); return x; };
const iso = d => d.toISOString().slice(0, 10);

// 根据申请截止日期倒排任务。deadline 形如 2027-12-15(默认秋季入学前一年 12 月中旬)。
function buildTimeline(profile, now = new Date()) {
  let deadline = profile.deadline ? new Date(profile.deadline + 'T00:00:00Z') : null;
  if (!deadline || Number.isNaN(deadline.getTime())) {
    const y = now.getUTCMonth() >= 8 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
    deadline = new Date(Date.UTC(y, 11, 15));
  }
  const steps = [
    [-10, '确定申请方向', '明确目标国家与专业,完成选校清单(冲刺/匹配/保底)'],
    [-9, '准备语言/标准化考试', '报名雅思/托福,GRE/GMAT 视项目要求,预留一次重考时间'],
    [-7, '联系推荐人', '联系 2-3 位推荐人,提供简历与申请目标'],
    [-6, '调研奖学金', '核对每个奖学金的条件和截止日期,部分早于学校截止日'],
    [-5, '撰写文书初稿', 'PS/SOP、简历、研究计划(博士)'],
    [-3, '文书修改与定稿', '找老师/学长审阅,至少修改三轮'],
    [-2, '准备成绩单与证明材料', '成绩单、在读/毕业证明、公证与翻译(如需)'],
    [-1, '网申填写', '创建申请账号,逐项填写并上传材料'],
    [0, '提交申请', '至少提前 3 天提交,避免系统拥堵'],
    [2, '跟进与面试准备', '关注邮箱与申请状态,准备面试']
  ];
  return steps.map(([m, title, detail]) => ({ date: iso(addMonths(deadline, m)), title, detail }))
    .map(t => ({ ...t, overdue: new Date(t.date) < now }));
}

module.exports = { recommendSchools, matchScholarships, buildTimeline, normGpa };
