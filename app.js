(() => {
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY = 'leanapp-v1';
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today = () => iso(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const MEALS = ['Breakfast','Lunch','Snack','Dinner'];

let S = { profile:null, days:{}, saved:[], custom:[], measures:[], checks:[], gaps:[], reps:{} };
let canSave = true;
try { const r = localStorage.getItem(KEY); if (r) S = { ...S, ...JSON.parse(r) }; } catch (e) { canSave = false; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { canSave = false; toast('Could not save on this phone'); } };
const day = (d = today()) => S.days[d] || (S.days[d] = { food:[], done:{}, water:0, watch:{} });
const peek = d => S.days[d] || { food:[], done:{}, water:0, watch:{} };

let tab = 'today', meal = MEALS[Math.min(3, Math.max(0, Math.floor((new Date().getHours() - 7) / 4)))], query = '', shortDay = false, timer = null;

function targets() {
  const b = S.profile.feeding;
  return { kcal: b === 'full' ? 1800 : b === 'partial' ? 1700 : 1500, protein: 85, water: b === 'none' ? 8 : 10, steps: 7000 };
}
const week = () => Math.max(1, Math.floor(diff(S.profile.start, today()) / 7) + 1);
const phase = () => week() <= 4 ? 1 : week() <= 8 ? 2 : 3;

/* ---------- workout plan ---------- */
function plan() {
  const p = phase(), dow = new Date().getDay();
  const reps = (a, b, c) => [a, b, c][p - 1];
  const core = [
    ['breathe','10 breaths',60], ['kegel', reps('10 × 5 sec','10 × 8 sec','10 × 10 sec'), 90],
    p === 1 ? ['heel','2 × 8 each side',90] : ['deadbug','2 × 10 each side',100],
    ['bridge', reps('2 × 10','3 × 12','3 × 15'), 100],
    p === 1 ? ['headlift','5 slow lifts',60] : ['curl', reps('','2 × 10','2 × 12'), 80]
  ];
  const s = reps('2 × 10','3 × 10','3 × 12');
  const strength = [['squat',s,150], ['row',s,150], ['press',s,150], ['shoulder', reps('2 × 8','2 × 10','3 × 10'),150], [p === 3 ? 'lunge' : 'deadlift', s, 150]];
  const pil = [['clam',s+' each side',120], ['sidelift',s+' each side',120], ['birddog', reps('2 × 6','2 × 8','3 × 8')+' each side',120], ['toetap',s,120], [p === 1 ? 'wallpush' : 'sidekick', s, 120]];
  const walk = (m) => [['walk', `${m} min`, m * 60]];
  let blocks, title;
  if ([1,3,5].includes(dow)) { title = 'Walk and dumbbells'; blocks = [['Treadmill',walk(25)], ['Dumbbells',strength], ['Core for diastasis',core]]; }
  else if ([2,4].includes(dow)) { title = 'Pilates and walk'; blocks = [['Mat Pilates',pil], ['Walk',walk(15)], ['Core for diastasis',core]]; }
  else if (dow === 6) { title = 'Incline walk'; blocks = [['Treadmill, gentle incline',walk(35)], ['Core for diastasis',core]]; }
  else { title = 'Rest and recover'; blocks = [['Core for diastasis',core], ['Stretch',[['stretch','5 min',300]]]]; }
  if (shortDay && dow !== 0) { title = 'Short day'; blocks = [['Core for diastasis',core], ['Walk',walk(20)]]; }
  return { title, items: blocks.flatMap(([h, list]) => list.map(([id, rx, sec], i) => ({ id, rx, sec, head: i ? '' : h }))) };
}
const figure = (name, f = 0) => {
  const [x, y, d] = FIG[name][f];
  return `<svg viewBox="0 0 120 80" class="fig" data-fig="${name}" aria-hidden="true"><path d="M2 74H118" class="floor"/><circle cx="${x}" cy="${y}" r="8"/><path d="${d}" class="body"/></svg>`;
};
setInterval(() => document.querySelectorAll('svg[data-fig]').forEach(el => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const f = Math.floor(Date.now() / 1400) % 2, [x, y, d] = FIG[el.dataset.fig][f];
  el.querySelector('circle').setAttribute('cx', x); el.querySelector('circle').setAttribute('cy', y);
  el.querySelector('.body').setAttribute('d', d);
}), 1400);

/* ---------- views ---------- */
const totals = d => peek(d).food.reduce((a, f) => ({ k: a.k + f.kcal * f.qty, p: a.p + f.protein * f.qty }), { k:0, p:0 });
const bar = (label, v, max, unit = '') => `<div class="meter"><div class="row"><span>${label}</span><b>${Math.round(v)} / ${max}${unit}</b></div><div class="track"><i style="width:${Math.min(100, v / max * 100)}%"></i></div></div>`;
function streak() {
  let n = 0, d = today();
  const did = x => Object.values(peek(x).done).some(Boolean);
  if (!did(d)) d = addDays(d, -1);
  while (did(d)) { n++; d = addDays(d, -1); }
  return n;
}
function flagged() {
  const c = S.checks.at(-1);
  return c && diff(c.date, today()) <= 7 && (c.pain || c.leak || c.supply);
}
function due() {
  const out = [];
  if (!S.checks.length || diff(S.checks.at(-1).date, today()) >= 7) out.push('Weekly check-in');
  if (!S.measures.length || diff(S.measures.at(-1).date, today()) >= 7) out.push('Measurements');
  if (!S.gaps.length || diff(S.gaps.at(-1).date, today()) >= 28) out.push('Diastasis check');
  return out;
}

const V = {
  today() {
    const t = targets(), d = peek(today()), n = totals(today()), w = d.watch, pl = plan();
    const done = pl.items.filter(i => d.done[i.id]).length;
    return `<p class="muted">${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})} · week ${week()}</p><h1>Today</h1>
    ${flagged() ? '<div class="card warn">Your check-in flagged pain, leaking or low milk supply. Do only gentle core work and easy walking, eat to hunger, and speak to your doctor or physiotherapist.</div>' : ''}
    <div class="card">${bar('Calories', n.k, t.kcal, ' kcal')}${bar('Protein', n.p, t.protein, ' g')}${bar('Steps', w.steps || 0, t.steps)}</div>
    <div class="card"><div class="row"><b>Water: ${d.water} / ${t.water} glasses</b><span><button data-a="water" data-v="-1" class="sm" aria-label="Remove a glass">−</button> <button data-a="water" data-v="1" class="sm" aria-label="Add a glass">+</button></span></div></div>
    <button class="card link" data-a="tab" data-v="move"><b>${pl.title}</b><span class="muted">${done} of ${pl.items.length} done · streak ${streak()} days</span></button>
    <div class="card"><b>Apple Watch</b>
      <div class="grid">${[['steps','Steps'],['active','Active kcal'],['exercise','Exercise min'],['hr','Resting heart rate']].map(([k,l]) => `<label>${l}<input inputmode="numeric" data-w="${k}" value="${w[k] ?? ''}"></label>`).join('')}</div>
      <button data-a="paste" class="primary">Paste from Shortcut</button>
      <textarea id="pastebox" rows="2" placeholder="Or long-press here and paste"></textarea></div>
    ${due().length ? `<button class="card link" data-a="tab" data-v="progress"><b>Due now</b><span class="muted">${due().join(', ')}</span></button>` : ''}`;
  },
  food() {
    const t = targets(), d = peek(today()), n = totals(today());
    const left = t.kcal - n.k;
    const ideas = n.p < t.protein - 20 ? 'You need more protein: eggs, chicken, fish, curd or roasted chana.' : left > 250 ? 'Add vegetables, fruit or curd with your next meal.' : 'You are close to your target. If you are still hungry, eat: salad, buttermilk or an egg are light choices.';
    return `<h1>Food</h1><div class="card">${bar('Calories', n.k, t.kcal, ' kcal')}${bar('Protein', n.p, t.protein, ' g')}<p class="muted">${ideas} Values are estimates.</p></div>
    <div class="chips">${MEALS.map(m => `<button data-a="meal" data-v="${m}" aria-pressed="${m === meal}">${m}</button>`).join('')}</div>
    <label for="q">Search food to add to ${meal.toLowerCase()}</label><input id="q" type="search" placeholder="dal, egg, chicken…" value="${esc(query)}"><div id="results">${results()}</div>
    ${S.saved.length ? '<h2>Saved meals</h2>' + S.saved.map((s, i) => `<div class="card row"><button class="plain" data-a="useSaved" data-v="${i}"><b>${esc(s.name)}</b><span class="muted">${Math.round(s.items.reduce((a,f) => a + f.kcal*f.qty,0))} kcal · tap to add to ${meal.toLowerCase()}</span></button><button class="sm" data-a="delSaved" data-v="${i}" aria-label="Delete saved meal">×</button></div>`).join('') : ''}
    <button data-a="repeat">Copy yesterday's ${meal.toLowerCase()}</button>
    <h2>Eaten today</h2>${MEALS.map(m => {
      const list = d.food.map((f, i) => ({ ...f, i })).filter(f => f.meal === m);
      if (!list.length) return '';
      return `<div class="card"><div class="row"><b>${m}</b><button class="sm" data-a="saveMeal" data-v="${m}">Save meal</button></div>${list.map(f => `<div class="row item"><span>${esc(f.name)}<span class="muted">${f.qty} × ${esc(f.unit)} · ${Math.round(f.kcal*f.qty)} kcal</span></span><span class="nowrap"><button class="sm" data-a="qty" data-v="${f.i}:-0.5" aria-label="Less">−</button> <button class="sm" data-a="qty" data-v="${f.i}:0.5" aria-label="More">+</button></span></div>`).join('')}</div>`;
    }).join('') || '<p class="muted">Nothing logged yet.</p>'}
    <details class="card"><summary>Add your own food</summary><form data-f="custom"><label>Name<input name="name" required></label><label>Serving<input name="unit" value="1 serving" required></label><label>Calories<input name="kcal" type="number" min="0" required></label><label>Protein (g)<input name="protein" type="number" min="0" step="0.1" required></label><button class="primary">Save food</button></form></details>`;
  },
  move() {
    const pl = plan(), d = peek(today());
    return `<h1>${pl.title}</h1><p class="muted">Week ${week()}, stage ${phase()} of 3. Breathe out on the effort. Stop if you feel pain, leaking, heaviness, or your tummy domes.</p>
    <button data-a="short" aria-pressed="${shortDay}">${shortDay ? 'Back to full workout' : 'Short on time? 30-minute version'}</button>
    ${pl.items.map(i => { const [name, fig, cue, db] = EX[i.id]; const run = timer && timer.id === i.id;
      return `${i.head ? `<h2>${i.head}</h2>` : ''}<div class="card ex ${d.done[i.id] ? 'done' : ''}">${figure(fig)}<div><b>${name}</b><span class="rx">${i.rx}${db ? ' · 3 kg' : ''}</span><p class="muted">${cue}</p><div><button class="sm" data-a="timer" data-v="${i.id}:${i.sec}" id="t-${i.id}">${run ? clock() : 'Start timer'}</button> <button class="sm" data-a="done" data-v="${i.id}" aria-pressed="${!!d.done[i.id]}">${d.done[i.id] ? 'Done ✓' : 'Mark done'}</button></div></div></div>`; }).join('')}`;
  },
  progress() {
    const line = (key, label) => {
      const pts = S.measures.filter(m => m[key]).slice(-12);
      if (!pts.length) return `<p><b>${label}</b><span class="muted">No entries yet</span></p>`;
      const v = pts.map(p => p[key]), lo = Math.min(...v), hi = Math.max(...v), y = x => hi === lo ? 30 : 52 - (x - lo) / (hi - lo) * 44;
      const xy = v.map((x, i) => `${pts.length === 1 ? 150 : 8 + i * 284 / (pts.length - 1)},${y(x)}`);
      return `<div><div class="row"><b>${label}</b><span>${v[0]} → ${v.at(-1)}</span></div><svg viewBox="0 0 300 60" class="chart" role="img" aria-label="${label} from ${v[0]} to ${v.at(-1)}"><polyline points="${xy.join(' ')}"/>${xy.map(p => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="3.5"/>`).join('')}</svg></div>`;
    };
    const wk = [...Array(7)].map((_, i) => addDays(today(), i - 6));
    const ws = S.measures.filter(m => m.weight);
    const fast = ws.length > 1 && diff(ws.at(-2).date, ws.at(-1).date) >= 5 && (ws.at(-2).weight - ws.at(-1).weight) / diff(ws.at(-2).date, ws.at(-1).date) * 7 > 0.8;
    const gap = S.gaps.at(-1);
    return `<h1>Progress</h1>
    <div class="card"><b>Last 7 days</b><div class="week">${wk.map(x => `<span class="${Object.values(peek(x).done).some(Boolean) ? 'on' : ''}">${'SMTWTFS'[new Date(x+'T12:00').getDay()]}</span>`).join('')}</div><p class="muted">Streak: ${streak()} days</p></div>
    <div class="card">${line('weight','Weight (kg)')}${line('waist','Waist (cm)')}${line('hips','Hips (cm)')}${fast ? '<p class="warnp">Weight is dropping quickly. Eat a little more, and check your milk supply if breastfeeding.</p>' : ''}${S.profile.goal ? `<p class="muted">Your goal: ${esc(S.profile.goal)} kg.</p>` : ''}
      <form data-f="measure" class="grid"><label>Weight kg<input name="weight" type="number" step="0.1" min="30" max="150"></label><label>Waist cm<input name="waist" type="number" step="0.5" min="40" max="160"></label><label>Hips cm<input name="hips" type="number" step="0.5" min="50" max="180"></label><button class="primary">Save</button></form></div>
    <div class="card"><b>Weekly check-in</b><form data-f="check"><label>Sleep<select name="sleep"><option>Good</option><option>Okay</option><option>Poor</option></select></label><label>Energy<select name="energy"><option>Good</option><option>Okay</option><option>Low</option></select></label><label class="tick"><input type="checkbox" name="pain"> Pain</label><label class="tick"><input type="checkbox" name="leak"> Leaking or heaviness</label><label class="tick"><input type="checkbox" name="supply"> Less milk than usual</label><button class="primary">Save check-in</button></form>${S.checks.length ? `<p class="muted">Last: ${S.checks.at(-1).date}</p>` : ''}</div>
    <div class="card"><b>Diastasis self-check (every 4 weeks)</b><ol><li>Lie on your back, knees bent.</li><li>Place fingers across your tummy just above the navel.</li><li>Lift your head a little.</li><li>Count how many fingers fit between the muscle edges. Repeat below the navel.</li></ol><form data-f="gap" class="grid"><label>Above<input name="above" type="number" min="0" max="8" step="0.5" required></label><label>At navel<input name="mid" type="number" min="0" max="8" step="0.5" required></label><label>Below<input name="below" type="number" min="0" max="8" step="0.5" required></label><button class="primary">Save</button></form>
      ${S.gaps.slice(-6).map(g => `<p class="muted">${g.date}: ${g.above} / ${g.mid} / ${g.below} fingers</p>`).join('')}${gap && Math.max(gap.above, gap.mid, gap.below) >= 2 ? '<p class="warnp">A gap of 2 fingers or more is worth showing to a pelvic floor physiotherapist.</p>' : ''}</div>
    <div class="card"><b>Best reps or weight</b><form data-f="reps"><label>Exercise<select name="ex">${Object.entries(EX).filter(([k]) => k !== 'walk' && k !== 'stretch').map(([k,e]) => `<option value="${k}">${e[0]}</option>`).join('')}</select></label><label>Result, e.g. 12 reps at 3 kg<input name="val" required></label><button>Add</button></form>${Object.entries(S.reps).map(([k, l]) => `<p>${EX[k][0]}<span class="muted">${l.slice(-4).map(r => esc(r.val)).join(' → ')}</span></p>`).join('')}</div>
    <div class="card"><b>Progress photos</b><p class="muted">Kept only inside this app. Not included in the backup file.</p><label class="btn">Add photo<input type="file" accept="image/*" id="photo" hidden></label><div id="photos" class="photos"></div></div>`;
  },
  more() {
    const p = S.profile, t = targets();
    return `<h1>Settings</h1><div class="card">${profileForm(p)}<p class="muted">Daily targets: ${t.kcal} kcal, ${t.protein} g protein. These are estimates; confirm them with your doctor or dietitian. Eat more if hunger or milk supply calls for it.</p></div>
    <div class="card"><b>Backup</b><p class="muted">Data stays on this phone. Save a backup every week or two.</p><button data-a="export" class="primary">Save backup file</button><label class="btn">Restore from backup<input type="file" accept=".json,application/json" id="restore" hidden></label></div>`;
  }
};
const allFoods = () => [...S.custom, ...FOODS.map(([name, unit, kcal, protein]) => ({ name, unit, kcal, protein }))];
function results() {
  const q = query.trim().toLowerCase();
  if (!q) return '';
  const hit = allFoods().map((f, i) => ({ f, i })).filter(x => x.f.name.toLowerCase().includes(q)).slice(0, 12);
  return hit.map(({ f, i }) => `<button class="card link" data-a="add" data-v="${i}"><b>${esc(f.name)}</b><span class="muted">${esc(f.unit)} · ${f.kcal} kcal · ${f.protein} g protein</span></button>`).join('') || '<p class="muted">Not found. Add it under “Add your own food”.</p>';
}
const profileForm = p => `<form data-f="profile"><label>Are you breastfeeding?<select name="feeding" required><option value="">Choose…</option>${[['full','Yes, fully'],['partial','Yes, partly'],['none','No']].map(([v,l]) => `<option value="${v}" ${p?.feeding === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label>Plan start date<input type="date" name="start" value="${p?.start || today()}" required></label><label>Goal weight in kg (optional)<input type="number" step="0.5" min="30" max="150" name="goal" value="${esc(p?.goal || '')}"></label><button class="primary">${p ? 'Update' : 'Start my plan'}</button></form>`;

function render(keep) {
  const y = scrollY;
  if (!S.profile) { $('#view').innerHTML = `<h1>Welcome</h1><div class="card"><p>Check with your doctor before you start, and see a pelvic floor physiotherapist if you may have a tummy gap.</p><p class="muted">On iPhone, add this app to your Home Screen before entering data.</p>${profileForm()}</div>`; $('nav').hidden = true; return; }
  $('nav').hidden = false;
  $('#view').innerHTML = (canSave ? '' : '<div class="card warn">This browser is not saving data. Turn off Private Browsing.</div>') + V[tab]();
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === tab ? 'page' : 'false'));
  if (tab === 'progress') showPhotos();
  scrollTo(0, keep ? y : 0);
}
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2500); }

/* ---------- timer ---------- */
const clock = () => { const s = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000)); return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} · stop`; };
setInterval(() => {
  if (!timer) return;
  if (Date.now() >= timer.end) { const id = timer.id; timer = null; day().done[id] = true; save(); navigator.vibrate?.(300); toast('Time is up. Marked done.'); if (tab === 'move') render(true); return; }
  const b = $('#t-' + timer.id); if (b) b.textContent = clock();
}, 500);

/* ---------- Apple Watch text ---------- */
function applyWatch(text) {
  const names = { steps:'steps', active:'active', exercise:'exercise', hr:'(?:hr|heart)' };
  const found = {};
  for (const [k, n] of Object.entries(names)) {
    const m = text.match(new RegExp(n + '[^0-9\\n;=:]*[=:]\\s*([0-9][0-9,]*(?:\\.[0-9]+)?)', 'i'));
    if (m) found[k] = Math.round(parseFloat(m[1].replace(/,/g, '')));
  }
  if (!Object.keys(found).length) return toast('No watch numbers found in that text');
  Object.assign(day().watch, found); save(); render(true); toast('Watch numbers added');
}

/* ---------- photos (IndexedDB) ---------- */
const idb = () => new Promise((res, rej) => { const r = indexedDB.open('leanapp-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath:'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = async (mode, fn) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('p', mode), r = fn(t.objectStore('p')); t.oncomplete = () => res(r.result); t.onerror = () => rej(t.error); }); };
async function showPhotos() {
  try {
    const all = await tx('readonly', s => s.getAll()), box = $('#photos'); if (!box) return;
    box.innerHTML = '';
    all.sort((a, b) => a.id - b.id).forEach(p => {
      const f = document.createElement('figure'), img = new Image(), url = URL.createObjectURL(p.blob), b = document.createElement('button');
      img.src = url; img.alt = 'Progress photo ' + p.date; img.onload = () => URL.revokeObjectURL(url);
      b.className = 'sm'; b.textContent = 'Delete ' + p.date;
      b.onclick = async () => { if (confirm('Delete this photo?')) { await tx('readwrite', s => s.delete(p.id)); showPhotos(); } };
      f.append(img, b); box.append(f);
    });
  } catch (e) { const box = $('#photos'); if (box) box.textContent = 'Photos cannot be stored in this browser.'; }
}

/* ---------- events ---------- */
const addFood = (f, m = meal) => day().food.push({ name:f.name, unit:f.unit, kcal:f.kcal, protein:f.protein, qty:f.qty || 1, meal:m });
const A = {
  tab: v => { tab = v; render(); return false; },
  meal: v => { meal = v; },
  water: v => { day().water = Math.max(0, day().water + +v); },
  add: v => { addFood(allFoods()[v]); query = ''; toast('Added to ' + meal.toLowerCase()); },
  qty: v => { const [i, n] = v.split(':').map(Number), f = day().food[i]; f.qty += n; if (f.qty <= 0) day().food.splice(i, 1); },
  saveMeal: v => { const name = prompt('Name this meal', 'My ' + v.toLowerCase()); if (name) { S.saved.push({ name, items: day().food.filter(f => f.meal === v).map(f => ({ ...f })) }); toast('Meal saved'); } },
  useSaved: v => { S.saved[v].items.forEach(f => addFood(f)); toast('Added to ' + meal.toLowerCase()); },
  delSaved: v => { if (confirm('Delete this saved meal?')) S.saved.splice(v, 1); },
  repeat: () => { const l = peek(addDays(today(), -1)).food.filter(f => f.meal === meal); if (!l.length) toast('Nothing logged for that meal yesterday'); else l.forEach(f => addFood(f)); },
  short: () => { shortDay = !shortDay; },
  done: v => { day().done[v] = !day().done[v]; },
  timer: v => { const [id, sec] = v.split(':'); timer = timer?.id === id ? null : { id, end: Date.now() + sec * 1000 }; },
  paste: async () => { try { applyWatch(await navigator.clipboard.readText()); } catch (e) { toast('Paste into the box below instead'); } return false; },
  export: () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type:'application/json' }));
    a.download = `fitness-backup-${today()}.json`; document.body.append(a); a.click(); a.remove(); return false;
  }
};
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const r = await A[b.dataset.a](b.dataset.v);
  if (r !== false) { save(); render(true); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { query = e.target.value; $('#results').innerHTML = results(); }
  });
document.addEventListener('paste', e => { if (e.target.id === 'pastebox') { e.preventDefault(); applyWatch(e.clipboardData.getData('text')); } });
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'pastebox' && t.value) applyWatch(t.value);
  if (t.dataset.w) { const n = parseFloat(t.value); if (n >= 0) day().watch[t.dataset.w] = n; else delete day().watch[t.dataset.w]; save(); }
  if (t.id === 'photo' && t.files[0]) { try { await tx('readwrite', s => s.put({ id: Date.now(), date: today(), blob: t.files[0] })); showPhotos(); } catch (err) { toast('Could not save the photo'); } t.value = ''; }
  if (t.id === 'restore' && t.files[0]) {
    try {
      const d = JSON.parse(await t.files[0].text());
      if (!d.profile || !d.days || !Array.isArray(d.saved)) throw 0;
      if (confirm('Replace the data on this phone with this backup?')) { S = { ...S, ...d }; save(); render(); toast('Backup restored'); }
    } catch (err) { toast('That is not a backup from this app'); }
    t.value = '';
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target.dataset.f, d = Object.fromEntries(new FormData(e.target)), date = today();
  const upsert = (list, row) => { if (list.at(-1)?.date === date) Object.assign(list.at(-1), row); else list.push({ date, ...row }); };
  if (f === 'profile') S.profile = d;
  if (f === 'custom') S.custom.push({ name:d.name, unit:d.unit, kcal:+d.kcal, protein:+d.protein });
  if (f === 'measure') { const row = {}; for (const k in d) if (d[k]) row[k] = +d[k]; if (!Object.keys(row).length) return toast('Enter at least one number'); upsert(S.measures, row); }
  if (f === 'check') upsert(S.checks, { sleep:d.sleep, energy:d.energy, pain:!!d.pain, leak:!!d.leak, supply:!!d.supply });
  if (f === 'gap') upsert(S.gaps, { above:+d.above, mid:+d.mid, below:+d.below });
  if (f === 'reps') (S.reps[d.ex] ||= []).push({ date, val:d.val });
  save(); render(true); toast('Saved');
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.activeElement?.matches('input,textarea,select')) render(true); });
render();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
