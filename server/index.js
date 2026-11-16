const path = require('path');
const express = require('express');
const data = require('./data');
const { recommendSchools, matchScholarships, buildTimeline } = require('./match');
const { chat } = require('./ai');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

// 简易限流:保护 AI 额度(内存实现,单实例够用)
const hits = new Map();
function rateLimit(max, windowMs) {
  return (req, res, next) => {
    const now = Date.now();
    const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.ip;
    const arr = (hits.get(ip) || []).filter(t => now - t < windowMs);
    if (arr.length >= max) return res.status(429).json({ error: '请求太频繁,请稍后再试' });
    arr.push(now); hits.set(ip, arr); next();
  };
}
setInterval(() => hits.clear(), 3600 * 1000).unref();

const clean = p => {
  p = p && typeof p === 'object' ? p : {};
  const str = (v, n = 40) => String(v ?? '').slice(0, n);
  return {
    level: str(p.level, 10) || '硕士', field: str(p.field, 20), gpa: str(p.gpa, 6), gpaScale: str(p.gpaScale, 4) || '4',
    ielts: str(p.ielts, 4), countries: Array.isArray(p.countries) ? p.countries.slice(0, 8).map(c => str(c, 10)) : [],
    budget: ['low', 'mid', 'high'].includes(p.budget) ? p.budget : 'high', workYears: str(p.workYears, 3),
    research: !!p.research, internship: !!p.internship, publication: !!p.publication, deadline: str(p.deadline, 10)
  };
};

app.get('/healthz', (_req, res) => res.send('ok'));
app.get('/api/data', (_req, res) => res.json({ schools: data.SCHOOLS, programs: data.PROGRAMS, scholarships: data.SCHOLARSHIPS, updated: data.DATA_UPDATED }));
app.get('/api/status', (_req, res) => res.json({ ai: !!process.env.ANTHROPIC_API_KEY }));

app.post('/api/plan', rateLimit(60, 60_000), (req, res) => {
  const profile = clean(req.body);
  res.json({ schools: recommendSchools(profile), scholarships: matchScholarships(profile), timeline: buildTimeline(profile) });
});

app.post('/api/chat', rateLimit(15, 60_000), async (req, res) => {
  const profile = clean(req.body?.profile);
  let msgs = Array.isArray(req.body?.messages) ? req.body.messages : [];
  msgs = msgs.slice(-10).filter(m => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .map(m => ({ role: m.role, content: m.content.slice(0, 1500) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return res.status(400).json({ error: '请输入问题' });
  res.json(await chat(msgs, profile));
});

app.use(express.static(path.join(__dirname, '..', 'public')));

const port = process.env.PORT || 3000;
if (require.main === module) app.listen(port, () => console.log(`listening on ${port}`));
module.exports = app;
