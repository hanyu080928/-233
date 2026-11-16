const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tags = a => `<div class="tags">${a.map(x=>`<span class="tag">${esc(x)}</span>`).join('')}</div>`;

// 收藏(localStorage 可能不可用,做容错)
let saved = [];
try { saved = JSON.parse(localStorage.getItem('saved') || '[]'); } catch (e) {}
const persist = () => { try { localStorage.setItem('saved', JSON.stringify(saved)); } catch (e) {} };

const keyOf = (type, id) => type + ':' + id;
const starBtn = (type, id) => `<button class="star ${saved.includes(keyOf(type,id))?'on':''}" data-key="${esc(keyOf(type,id))}">${saved.includes(keyOf(type,id))?'★ 已收藏':'☆ 收藏'}</button>`;

function schoolCard(s){
  return `<article class="card"><h3>${esc(s.name)}</h3>
    <div class="meta">${esc(s.country)} · ${esc(s.city)} · 学费水平:${esc(s.tuition)}</div>
    ${tags(s.fields)}
    <ul>${s.tests.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
    <div class="row"><a href="${esc(s.url)}" target="_blank" rel="noopener">官网 ↗</a>${starBtn('school',s.id)}</div></article>`;
}
function programCard(p){
  return `<article class="card"><h3>${esc(p.field)}</h3>
    <div class="meta">学位:${esc(p.degrees)}</div>
    <strong>建议具备的科目/基础</strong>${tags(p.prereq)}
    <div class="meta">常见考试:${esc(p.tests)}</div>
    <div class="meta">就业方向:${esc(p.careers)}</div>
    <div class="meta">💡 ${esc(p.tip)}</div>
    <div class="row"><span></span>${starBtn('program',p.field)}</div></article>`;
}
function scholarCard(a){
  return `<article class="card"><h3>${esc(a.name)}</h3>
    <div class="meta">${esc(a.country)}</div>${tags(a.level)}
    <div class="meta"><b>资助:</b>${esc(a.covers)}</div>
    <div class="meta"><b>对象:</b>${esc(a.who)}</div>
    <div class="meta"><b>时间:</b>${esc(a.timing)}</div>
    <div class="row"><a href="${esc(a.url)}" target="_blank" rel="noopener">官网 ↗</a>${starBtn('scholar',a.name)}</div></article>`;
}
const fill = (el, items, fn, msg='没有符合条件的结果') => { el.innerHTML = items.length ? items.map(fn).join('') : `<div class="empty">${msg}</div>`; };
const uniq = a => [...new Set(a)];
const opts = (sel, list) => list.forEach(v => sel.insertAdjacentHTML('beforeend', `<option>${esc(v)}</option>`));

opts($('#sCountry'), uniq(SCHOOLS.map(s=>s.country)));
opts($('#sField'), uniq(SCHOOLS.flatMap(s=>s.fields)));
opts($('#aCountry'), uniq(SCHOOLS.map(s=>s.country).concat(SCHOLARSHIPS.map(a=>a.country))));

function renderSchools(){
  const q=$('#sSearch').value.trim().toLowerCase(), c=$('#sCountry').value, f=$('#sField').value, t=$('#sTuition').value;
  fill($('#schoolList'), SCHOOLS.filter(s=>(!q||(s.name+s.city).toLowerCase().includes(q))&&(!c||s.country===c)&&(!f||s.fields.includes(f))&&(!t||s.tuition===t)), schoolCard);
}
function renderPrograms(){
  const q=$('#pSearch').value.trim().toLowerCase();
  fill($('#programList'), PROGRAMS.filter(p=>!q||p.field.toLowerCase().includes(q)), programCard);
}
function renderScholars(){
  const q=$('#aSearch').value.trim().toLowerCase(), c=$('#aCountry').value, l=$('#aLevel').value;
  fill($('#scholarList'), SCHOLARSHIPS.filter(a=>(!q||a.name.toLowerCase().includes(q))&&(!c||a.country.includes(c))&&(!l||a.level.includes(l))), scholarCard);
}
function renderSaved(){
  const html = [];
  saved.forEach(k=>{
    const [type,...rest]=k.split(':'), id=rest.join(':');
    if(type==='school'){const s=SCHOOLS.find(x=>x.id===id); if(s) html.push(schoolCard(s));}
    if(type==='program'){const p=PROGRAMS.find(x=>x.field===id); if(p) html.push(programCard(p));}
    if(type==='scholar'){const a=SCHOLARSHIPS.find(x=>x.name===id); if(a) html.push(scholarCard(a));}
  });
  $('#savedList').innerHTML = html.length ? html.join('') : '<div class="empty">还没有收藏,去其他页面点「☆ 收藏」吧</div>';
  $('#savedCount').textContent = saved.length;
}
const renderAll = () => { renderSchools(); renderPrograms(); renderScholars(); renderSaved(); };

['sSearch','sCountry','sField','sTuition'].forEach(i=>$('#'+i).addEventListener('input',renderSchools));
$('#pSearch').addEventListener('input',renderPrograms);
['aSearch','aCountry','aLevel'].forEach(i=>$('#'+i).addEventListener('input',renderScholars));

document.addEventListener('click', e=>{
  const star=e.target.closest('.star');
  if(star){
    const k=star.dataset.key;
    saved = saved.includes(k) ? saved.filter(x=>x!==k) : saved.concat(k);
    persist(); renderAll(); return;
  }
  const tab=e.target.closest('.tab');
  if(tab){
    document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t===tab));
    document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id===tab.dataset.tab));
  }
});
renderAll();
