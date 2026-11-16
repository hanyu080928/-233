const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tags = a => `<div class="tags">${a.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>`;
const uniq = a => [...new Set(a)];
const fill = (el, items, fn, msg = '没有符合条件的结果') => { el.innerHTML = items.length ? items.map(fn).join('') : `<div class="empty">${esc(msg)}</div>`; };
const opts = (sel, list) => list.forEach(v => sel.insertAdjacentHTML('beforeend', `<option>${esc(v)}</option>`));

let D = { schools: [], programs: [], scholarships: [] };
let saved = [];
try { saved = JSON.parse(localStorage.getItem('saved') || '[]'); } catch (e) {}
const persist = () => { try { localStorage.setItem('saved', JSON.stringify(saved)); } catch (e) {} };
const keyOf = (t, id) => t + ':' + id;
const starBtn = (t, id) => { const on = saved.includes(keyOf(t, id)); return `<button class="star ${on ? 'on' : ''}" data-key="${esc(keyOf(t, id))}">${on ? '★ 已收藏' : '☆ 收藏'}</button>`; };

/* ---------- 卡片 ---------- */
const schoolCard = s => `<article class="card"><h3>${esc(s.name)}</h3>
  <div class="meta">${esc(s.country)} · ${esc(s.city)} · 学费水平:${esc(s.tuition)}</div>${tags(s.fields)}
  <div class="meta">费用参考:${esc(s.cost || '-')}</div>
  <ul>${s.tests.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
  <div class="row"><a href="${esc(s.url)}" target="_blank" rel="noopener">官网 ↗</a>${starBtn('school', s.id)}</div></article>`;
const programCard = p => `<article class="card"><h3>${esc(p.field)}</h3>
  <div class="meta">学位:${esc(p.degrees)}</div><strong>建议具备的科目/基础</strong>${tags(p.prereq)}
  <div class="meta">常见考试:${esc(p.tests)}</div><div class="meta">就业方向:${esc(p.careers)}</div>
  <div class="meta">💡 ${esc(p.tip)}</div><div class="row"><span></span>${starBtn('program', p.field)}</div></article>`;
const scholarCard = a => `<article class="card"><h3>${esc(a.name)}</h3>
  <div class="meta">${esc(a.country)}</div>${tags(a.level)}
  <div class="meta"><b>资助:</b>${esc(a.covers)}</div><div class="meta"><b>对象:</b>${esc(a.who)}</div>
  <div class="meta"><b>时间:</b>${esc(a.timing)}</div>
  <div class="row"><a href="${esc(a.url)}" target="_blank" rel="noopener">官网 ↗</a>${starBtn('scholar', a.name)}</div></article>`;

const resSchool = s => `<article class="card"><h3>${esc(s.name)} <span class="tier ${esc(s.tier)}">${esc(s.tier)}</span></h3>
  <div class="meta">${esc(s.country)} · ${esc(s.city)} · 费用参考:${esc(s.cost || '-')}</div>
  <ul class="pro">${s.reasons.map(r => `<li class="ok">✔ ${esc(r)}</li>`).join('')}${s.warnings.map(r => `<li class="warn">⚠ ${esc(r)}</li>`).join('')}</ul>
  <div class="row"><a href="${esc(s.url)}" target="_blank" rel="noopener">官网 ↗</a>${starBtn('school', s.id)}</div></article>`;
const resScholar = a => `<article class="card"><h3>${esc(a.name)} <span class="tier fit ${esc(a.fit)}">${esc(a.fit)}</span></h3>
  <div class="meta">${esc(a.country)} · ${esc(a.level.join('/'))}</div>
  <ul class="pro">${a.met.map(r => `<li class="ok">✔ ${esc(r)}</li>`).join('')}${a.unmet.map(r => `<li class="warn">✘ ${esc(r)}</li>`).join('')}${a.unknown.map(r => `<li>? ${esc(r)}</li>`).join('')}</ul>
  <div class="meta">${esc(a.timing)}</div>
  <div class="row"><a href="${esc(a.url)}" target="_blank" rel="noopener">官网 ↗</a>${starBtn('scholar', a.name)}</div></article>`;

/* ---------- 浏览页 ---------- */
function renderSchools() {
  const q = $('#sSearch').value.trim().toLowerCase(), c = $('#sCountry').value, f = $('#sField').value, t = $('#sTuition').value;
  fill($('#schoolList'), D.schools.filter(s => (!q || (s.name + s.city).toLowerCase().includes(q)) && (!c || s.country === c) && (!f || s.fields.includes(f)) && (!t || s.tuition === t)), schoolCard);
}
function renderPrograms() {
  const q = $('#pSearch').value.trim().toLowerCase();
  fill($('#programList'), D.programs.filter(p => !q || p.field.toLowerCase().includes(q)), programCard);
}
function renderScholars() {
  const q = $('#aSearch').value.trim().toLowerCase(), c = $('#aCountry').value, l = $('#aLevel').value;
  fill($('#scholarList'), D.scholarships.filter(a => (!q || a.name.toLowerCase().includes(q)) && (!c || a.country.includes(c)) && (!l || a.level.includes(l))), scholarCard);
}
function renderSaved() {
  const html = [];
  saved.forEach(k => {
    const [type, ...rest] = k.split(':'), id = rest.join(':');
    if (type === 'school') { const s = D.schools.find(x => x.id === id); if (s) html.push(schoolCard(s)); }
    if (type === 'program') { const p = D.programs.find(x => x.field === id); if (p) html.push(programCard(p)); }
    if (type === 'scholar') { const a = D.scholarships.find(x => x.name === id); if (a) html.push(scholarCard(a)); }
  });
  $('#savedList').innerHTML = html.length ? html.join('') : '<div class="empty">还没有收藏,在其他页面点「☆ 收藏」</div>';
  $('#savedCount').textContent = saved.length;
}

/* ---------- 方案 ---------- */
let profile = null, plan = null;
const getProfile = () => {
  const f = new FormData($('#profileForm'));
  const p = Object.fromEntries(f.entries());
  p.countries = [...document.querySelectorAll('#fCountries input:checked')].map(i => i.value);
  ['research', 'internship', 'publication'].forEach(k => p[k] = !!f.get(k));
  return p;
};
async function api(path, body) {
  const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || '请求失败');
  return r.json();
}
$('#profileForm').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = e.submitter; btn.disabled = true;
  try {
    profile = getProfile();
    try { localStorage.setItem('profile', JSON.stringify(profile)); } catch (_) {}
    plan = await api('/api/plan', profile);
    fill($('#rSchools'), plan.schools.slice(0, 8), resSchool, '没有匹配的学校,试试放宽专业或国家');
    fill($('#rScholars'), plan.scholarships, resScholar);
    $('#rTimeline').innerHTML = plan.timeline.map(t => `<li class="${t.overdue ? 'overdue' : ''}"><time>${esc(t.date)}</time> · <b>${esc(t.title)}</b>${t.overdue ? ' (已过)' : ''}<div class="meta">${esc(t.detail)}</div></li>`).join('');
    $('#aiBox').hidden = true;
    $('#result').hidden = false;
    $('#result').scrollIntoView({ behavior: 'smooth' });
  } catch (err) { alert(err.message); } finally { btn.disabled = false; }
});

$('#aiExplain').addEventListener('click', async e => {
  const btn = e.currentTarget; btn.disabled = true; const box = $('#aiBox');
  box.hidden = false; box.textContent = 'AI 正在分析你的方案……';
  try {
    const r = await api('/api/chat', { profile, messages: [{ role: 'user', content: '请根据我的档案和系统推荐结果,用 5 条以内的要点解读我的申请方案:优势、风险、最该优先做的三件事。' }] });
    box.textContent = r.reply;
  } catch (err) { box.textContent = err.message; } finally { btn.disabled = false; }
});

$('#exportIcs').addEventListener('click', () => {
  if (!plan) return;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const ev = plan.timeline.map((t, i) => {
    const d = t.date.replace(/-/g, '');
    return ['BEGIN:VEVENT', `UID:gg-${i}-${d}@grad-guide`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`,
      `SUMMARY:${t.title}`, `DESCRIPTION:${t.detail}`, 'END:VEVENT'].join('\r\n');
  });
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//grad-guide//CN', ...ev, 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = '申请时间线.ics'; a.click(); URL.revokeObjectURL(a.href);
});

/* ---------- AI 对话 ---------- */
const history = [];
function addMsg(role, text) {
  const d = document.createElement('div'); d.className = 'msg ' + role; d.textContent = text;
  $('#chatLog').append(d); $('#chatLog').scrollTop = 1e9; return d;
}
async function ask(text) {
  if (!text.trim()) return;
  const p = profile || (() => { try { return JSON.parse(localStorage.getItem('profile')); } catch (_) { return null; } })() || {};
  addMsg('user', text); history.push({ role: 'user', content: text });
  const wait = addMsg('bot', '思考中……');
  try {
    const r = await api('/api/chat', { profile: p, messages: history.slice(-10) });
    wait.textContent = r.reply; history.push({ role: 'assistant', content: r.reply });
  } catch (err) { wait.textContent = err.message; history.pop(); }
}
$('#chatForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#chatInput').value; $('#chatInput').value = ''; ask(v); });
['雅思没考过怎么办?', '申请奖学金要提前多久准备?', '怎么写好个人陈述?', '冲刺校的成功率怎么提高?'].forEach(q => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => ask(q); $('#suggest').append(b);
});

/* ---------- 事件与初始化 ---------- */
['sSearch', 'sCountry', 'sField', 'sTuition'].forEach(i => $('#' + i).addEventListener('input', renderSchools));
$('#pSearch').addEventListener('input', renderPrograms);
['aSearch', 'aCountry', 'aLevel'].forEach(i => $('#' + i).addEventListener('input', renderScholars));
document.addEventListener('click', e => {
  const star = e.target.closest('.star');
  if (star) { const k = star.dataset.key; saved = saved.includes(k) ? saved.filter(x => x !== k) : saved.concat(k); persist(); renderSaved(); refreshStars(); return; }
  const tab = e.target.closest('.tab');
  if (tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === tab.dataset.tab));
  }
});
function refreshStars() {
  document.querySelectorAll('.star').forEach(b => { const on = saved.includes(b.dataset.key); b.classList.toggle('on', on); b.textContent = on ? '★ 已收藏' : '☆ 收藏'; });
}

(async function init() {
  try {
    D = await (await fetch('/api/data')).json();
  } catch (e) { document.querySelector('main').insertAdjacentHTML('afterbegin', '<div class="empty">数据加载失败,请刷新重试</div>'); return; }
  $('#updated').textContent = D.updated || '-';
  const countries = uniq(D.schools.map(s => s.country));
  opts($('#sCountry'), countries);
  opts($('#sField'), uniq(D.schools.flatMap(s => s.fields)));
  opts($('#fField'), uniq(D.programs.map(p => p.field)));
  opts($('#aCountry'), uniq(countries.concat(D.scholarships.map(a => a.country))));
  $('#fCountries').innerHTML = countries.map(c => `<label><input type="checkbox" value="${esc(c)}"> ${esc(c)}</label>`).join('');
  renderSchools(); renderPrograms(); renderScholars(); renderSaved();
  try {
    const st = await (await fetch('/api/status')).json();
    $('#aiStatus').textContent = st.ai ? '🟢 AI 顾问在线。回答基于你填写的档案与系统推荐结果,仅供参考。' : '🟡 AI 服务未配置,将使用规则型建议。';
  } catch (_) {}
  addMsg('bot', '你好!我是升学 AI 顾问。先在「我的方案」填写背景,我的回答会更贴合你;也可以直接提问。');
})();
