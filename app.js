import { EQUIPMENT, SESSIONS, GOALS, sessionFor, exercisesFor, durationFor, findSlot, milestones } from './plan.js';
import * as gcal from './google.js';
import { findGyms, guessEquipment } from './gyms.js';
import { bodySvg } from './figure.js';
import { mealsFor, groceries, prepFor, weekIndex, SNACK } from './meals.js';

const KEY = 'aurora-planner-v1';
const DEFAULTS = {
  profile: { name: '', goal: 'general', level: 'beginner', days: 3, time: '17:00', injuries: [] },
  clientId: '', gyms: [], gymId: null, tasks: {}, water: {}, habits: ['Read 20 pages', 'Stretch', 'Lights out by 11', 'Plan tomorrow'],
  habitLog: {}, done: {}, journal: {}, eaten: {}, bought: [],
};
// The home gym. Equipment is taken from photos of it.
const HOME_GYM = { id: 'home-gym', name: 'Crunch Fitness', miles: null, equipment: ['barbell', 'dumbbell', 'machine', 'cable', 'pullup', 'cardio', 'turf'] };
const state = load();
if (!state.gyms.some((g) => g.name.startsWith(HOME_GYM.name))) {
  state.gyms.unshift(structuredClone(HOME_GYM));
  state.gymId = HOME_GYM.id;
}
let page = 'Today', events = [], selected = day(0), timer = { length: 50, left: 3000, end: null };

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return { ...structuredClone(DEFAULTS), ...saved, profile: { ...DEFAULTS.profile, ...saved.profile } };
  } catch { return structuredClone(DEFAULTS); }
}
const save = () => localStorage.setItem(KEY, JSON.stringify(state));
function day(offset, from = new Date()) { return new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset); }
const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const clock = (min) => new Date(2000, 0, 1, 0, min).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const $ = (s) => document.querySelector(s);

let toastTimer;
function toast(msg) {
  $('#toast').textContent = msg;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 4000);
}

// ---------- plan for a day ----------
const gym = () => state.gyms.find((g) => g.id === state.gymId);
const eventsOn = (d) => events.filter((e) => key(new Date(e.start.dateTime ?? `${e.start.date}T00:00`)) === key(d));
const isWorkout = (e) => e.extendedProperties?.private?.healthPlanner === 'workout';
const minutesOf = (iso) => { const d = new Date(iso); return d.getHours() * 60 + d.getMinutes(); };

function planFor(d) {
  const type = sessionFor(d, state.profile);
  const duration = durationFor(type, state.profile);
  const todays = eventsOn(d);
  const added = todays.find(isWorkout);
  const busy = [
    ...todays.filter((e) => e.start.dateTime && !isWorkout(e)).map((e) => {
      const s = minutesOf(e.start.dateTime);
      return [s, s + (new Date(e.end.dateTime) - new Date(e.start.dateTime)) / 60000];
    }),
    ...(state.tasks[key(d)] ?? []).filter((t) => t.min != null).map((t) => [t.min, t.min + 60]),
  ];
  const start = added ? minutesOf(added.start.dateTime) : findSlot(busy, toMin(state.profile.time), duration);
  return { type, duration, start, added: !!added, exercises: exercisesFor(type, gym()?.equipment ?? [], state.profile) };
}

// ---------- pieces ----------
const row = (done, label, meta, action, id) =>
  `<div class="row ${done ? 'done' : ''}">${action ? `<button class="tick" data-act="${action}" data-id="${esc(id)}" aria-label="Toggle ${esc(label)}">${done ? '✓' : ''}</button>` : '<span class="tick" aria-hidden="true"></span>'}<span class="grow">${esc(label)}</span><span class="dim">${esc(meta)}</span></div>`;

function habitStreak(h) {
  let n = 0, d = day(0);
  if (!state.habitLog[key(d)]?.includes(h)) d = day(-1);
  while (state.habitLog[key(d)]?.includes(h)) { n++; d = day(-1, d); }
  return n;
}
const habitsCard = () => {
  const done = state.habitLog[key(selected)] ?? [];
  return `<section class="glass"><h2>Habits <small>${done.length} of ${state.habits.length}</small></h2>${state.habits.map((h) => row(done.includes(h), h, habitStreak(h), 'habit', h)).join('')}</section>`;
};

const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const focusCard = () => `<section class="glass" style="text-align:center">
  <button class="ring" data-act="timer" style="--p:${100 - (timer.left / (timer.length * 60)) * 100}%" aria-label="Start or pause focus timer"><b id="time">${timer.end || timer.left < timer.length * 60 ? mmss(timer.left) : `▶ ${timer.length}`}</b></button>
  <div class="row center">${[25, 50, 90].map((m) => `<button class="btn ${timer.length === m ? 'primary' : ''}" data-act="length" data-id="${m}">${m}</button>`).join('')}</div></section>`;

function todayCard() {
  const tasks = state.tasks[key(selected)] ?? [];
  const items = [
    ...eventsOn(selected).map((e) => ({ min: e.start.dateTime ? minutesOf(e.start.dateTime) : null, html: row(false, e.summary ?? '(no title)', e.start.dateTime ? clock(minutesOf(e.start.dateTime)) : 'all day') })),
    ...tasks.map((t, i) => ({ min: t.min, html: row(t.done, t.text, t.min == null ? '' : clock(t.min), 'task', i) })),
  ].sort((a, b) => (a.min ?? 9999) - (b.min ?? 9999));
  return `<section class="glass"><h2>${key(selected) === key(day(0)) ? 'Today' : selected.toLocaleDateString([], { weekday: 'long' })} <small>${tasks.filter((t) => t.done).length} of ${tasks.length} done</small></h2>
    ${items.map((i) => i.html).join('') || '<p class="dim">Nothing yet. Type something above or connect your calendar.</p>'}</section>`;
}

function workoutCard(full) {
  const p = planFor(selected);
  const muscles = [...new Set(p.exercises.flatMap((e) => e.muscles))];
  const done = state.done[key(selected)];
  return `<section class="glass"><div class="split">${bodySvg(muscles, full)}<div style="flex:1">
    <h2>Workout</h2><div style="font-size:22px">${SESSIONS[p.type]}</div>
    <p class="dim">${p.exercises.length} exercises · ${p.start == null ? 'no free time' : `${clock(p.start)}, ${p.duration} min`}<br>${esc(gym()?.name ?? 'Bodyweight (pick a gym)')}</p>
    <p style="margin-top:8px"><button class="btn ${done ? '' : 'primary'}" data-act="done">${done ? '✓ Done' : 'Mark done'}</button></p></div></div>
    ${full ? p.exercises.map((e) => row(false, e.name, e.dose)).join('') : ''}</section>`;
}

function waterCard() {
  const oz = state.water[key(selected)] ?? 0;
  return `<section class="glass split"><div class="cup"><i style="height:${Math.min(100, (oz / 64) * 100)}%"></i></div>
    <div><h2>Water</h2><div class="big">${oz}</div><p class="dim">of 64 oz</p>
    <div class="row">${[8, 16, 24].map((n) => `<button class="btn" data-act="water" data-id="${n}">+${n}</button>`).join('')}<button class="btn" data-act="water" data-id="-8" aria-label="Remove 8 ounces">−8</button></div></div></section>`;
}

function strip() {
  return `<div class="glass strip">${Array.from({ length: 14 }, (_, i) => {
    const d = day(i);
    const n = Math.min(4, eventsOn(d).length + (state.tasks[key(d)]?.length ?? 0));
    return `<button class="${key(d) === key(selected) ? 'on' : ''}" data-act="pick" data-id="${i}"><small>${i ? d.toLocaleDateString([], { weekday: 'short' }) : 'Today'}</small>${d.getDate()}<em>${'●'.repeat(n)}</em></button>`;
  }).join('')}</div>`;
}

const weekStart = (d) => key(day(-((d.getDay() + 6) % 7), d));

function mealTimes(d) {
  const busy = eventsOn(d).filter((e) => e.start.dateTime).map((e) => {
    const s = minutesOf(e.start.dateTime);
    return [s, s + (new Date(e.end.dateTime) - new Date(e.start.dateTime)) / 60000];
  });
  const w = planFor(d);
  if (w.start != null) busy.push([w.start, w.start + w.duration]);
  return mealsFor(d, state.profile.goal).map((m) => ({ ...m, time: findSlot(busy, m.at, 30) ?? m.at }));
}

function mealsCard(full) {
  const eaten = state.eaten[key(selected)] ?? [];
  const meals = mealTimes(selected);
  return `<section class="glass"><h2>Meals <small>${eaten.length} of 3 · about ${meals.reduce((n, m) => n + m.protein, 0)} g protein</small></h2>
    ${meals.map((m) => full
      ? `${row(eaten.includes(m.slot), m.slot, clock(m.time), 'eat', m.slot)}<p style="margin:0 0 8px 27px">${m.name}<br><span class="dim">${m.portion} · about ${m.protein} g protein</span></p>`
      : row(eaten.includes(m.slot), m.name, clock(m.time), 'eat', m.slot)).join('')}
    ${full ? `<p class="dim">${SNACK}</p>` : ''}</section>`;
}

// ---------- pages ----------
const PAGES = {
  Today: ['◉', () => {
    const h = new Date().getHours();
    const hello = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    return `<header><p>${selected.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</p><h1>${hello}${state.profile.name ? `, ${esc(state.profile.name)}` : ''}</h1></header>
      <form class="glass quick" data-form="quick"><input name="text" placeholder="Type your day in one sentence" aria-label="Add to your day" autocomplete="off"><button class="btn primary">Add</button></form>
      <div class="spacer"></div><div class="cards">${todayCard()}${workoutCard()}${mealsCard()}${waterCard()}${habitsCard()}${focusCard()}</div>${strip()}`;
  }],
  Meals: ['◒', () => `<h1>Meals</h1><p class="dim">Vegetarian with eggs, no meat or fish. Protein numbers are rough estimates.</p>
    <div class="cards">${mealsCard(true)}${prepFor(selected).map(([when, steps]) => `<section class="glass"><h2>Prep: ${when}</h2>${steps.map((t) => `<p style="padding:3px 0">• ${t}</p>`).join('')}</section>`).join('')}</div>
    <section class="glass"><h2>Grocery list, menu ${weekIndex(selected) + 1} of 3 <small>meals that use it</small></h2><div class="cards">${groceries(selected).map(([item, n]) => row(state.bought.includes(`${weekStart(selected)}:${item}`), item, n, 'buy', item)).join('')}</div></section>${strip()}`],
  Week: ['▦', () => `<h1>Your week</h1>
    <p><button class="btn primary" data-act="google">${gcal.connected() ? 'Refresh calendar' : 'Connect Google Calendar'}</button>
    <button class="btn" data-act="addAll" ${gcal.connected() ? '' : 'disabled'}>Add missing workouts to calendar</button></p>
    <div class="cards">${Array.from({ length: 7 }, (_, i) => {
      const d = day(i), p = planFor(d);
      return `<section class="glass"><h2>${d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} <small>${p.start == null ? 'full day' : clock(p.start)}</small></h2>
        <div style="font-size:20px">${SESSIONS[p.type]}</div><p class="dim">${p.duration} min · ${eventsOn(d).filter((e) => !isWorkout(e)).length} other events</p>
        <p style="margin-top:8px">${p.added ? '✓ On your calendar' : `<button class="btn" data-act="add" data-id="${i}" ${gcal.connected() && p.start != null ? '' : 'disabled'}>Add to calendar</button>`}</p></section>`;
    }).join('')}</div>`],
  Goals: ['△', () => {
    const month = day(0).getFullYear() === 2027 ? day(0).getMonth() : -1;
    return `<h1>2027: ${GOALS[state.profile.goal].name}</h1><p class="dim">Change your goal in Settings.</p>
      <div class="cards">${milestones(state.profile.goal).map((m, i) => `<section class="glass"><h2>${new Date(2027, i).toLocaleDateString([], { month: 'long' })} <small>${i === month ? 'now' : ''}</small></h2><p>${m}</p></section>`).join('')}</div>`;
  }],
  Habits: ['✓', () => `<h1>Habits</h1><div class="cards">${habitsCard()}<form class="glass form" data-form="habit"><label>New habit<input name="text" required></label><button class="btn primary">Add habit</button>
    ${state.habits.map((h, i) => `<div class="row"><span class="grow">${esc(h)}</span><button type="button" class="btn" data-act="dropHabit" data-id="${i}">Remove</button></div>`).join('')}</form></div>`],
  Workout: ['⇔', () => `<h1>Workout</h1><div class="cards">${workoutCard(true)}</div>${strip()}`],
  Gyms: ['⌂', () => `<h1>Gyms near you</h1>
    <p class="dim">Finding gyms sends your rough location to OpenStreetMap. Equipment is a guess: check what's really there.</p>
    <p><button class="btn primary" data-act="findGyms">Find gyms near me</button></p>
    <form class="quick glass" data-form="gym"><input name="text" placeholder="Or add a gym by name" aria-label="Gym name" required><button class="btn">Add</button></form>
    <div class="cards">${state.gyms.map((g) => `<section class="glass"><h2>${esc(g.name)} <small>${g.miles == null ? '' : `${g.miles.toFixed(1)} mi`}</small></h2>
      ${Object.entries(EQUIPMENT).map(([k, label]) => `<label class="check"><input type="checkbox" data-change="equip" data-id="${esc(g.id)}" value="${k}" ${g.equipment.includes(k) ? 'checked' : ''}>${label}</label>`).join('')}
      <p style="margin-top:8px"><button class="btn ${g.id === state.gymId ? 'primary' : ''}" data-act="useGym" data-id="${esc(g.id)}">${g.id === state.gymId ? '✓ My gym' : 'Use this gym'}</button></p></section>`).join('')}</div>`],
  Focus: ['◔', () => `<h1>Focus</h1><div class="cards">${focusCard()}</div>`],
  Journal: ['▤', () => `<h1>Journal</h1><section class="glass"><h2>${selected.toLocaleDateString([], { month: 'long', day: 'numeric' })}</h2>
    <textarea data-input="journal" aria-label="Journal entry" placeholder="How did today go?">${esc(state.journal[key(selected)] ?? '')}</textarea></section>${strip()}`],
  Settings: ['≡', () => {
    const p = state.profile;
    const opt = (v, label, cur) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${label}</option>`;
    return `<h1>Settings</h1><form class="glass form" data-form="settings">
      <label>Your name<input name="name" value="${esc(p.name)}"></label>
      <label>Goal for 2027<select name="goal">${Object.entries(GOALS).map(([k, g]) => opt(k, g.name, p.goal)).join('')}</select></label>
      <label>Experience<select name="level">${opt('beginner', 'New to training', p.level)}${opt('regular', 'Train regularly', p.level)}</select></label>
      <label>Training days per week<select name="days">${[2, 3, 4, 5, 6].map((n) => opt(n, n, p.days)).join('')}</select></label>
      <label>Preferred workout time<input type="time" name="time" value="${p.time}" required></label>
      <fieldset style="border:0;padding:0"><legend>Skip exercises that strain</legend>${['knee', 'shoulder', 'back'].map((b) => `<label class="check"><input type="checkbox" name="injuries" value="${b}" ${p.injuries.includes(b) ? 'checked' : ''}>${b}</label>`).join('')}</fieldset>
      <p class="dim">This is general guidance, not medical advice. Check with a doctor about injuries or health conditions.</p>
      <label>Google client ID (see README)<input name="clientId" value="${esc(state.clientId)}" placeholder="…apps.googleusercontent.com"></label>
      <button class="btn primary">Save</button></form>`;
  }],
};

function render() {
  $('#nav').innerHTML = Object.entries(PAGES).map(([n, [icon]]) => `<button data-page="${n}" class="${n === page ? 'on' : ''}"><span>${icon}</span>${n}</button>`).join('');
  $('#view').innerHTML = PAGES[page][1]();
}

// ---------- actions ----------
const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

async function refreshEvents() { events = await gcal.listEvents(day(0), day(14)); }

async function addWorkout(offset) {
  const d = day(offset), p = planFor(d);
  if (p.added || p.start == null) return false;
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, p.start);
  if (start < new Date()) return false;
  await gcal.addEvent({
    title: `${SESSIONS[p.type]}${gym() ? ` @ ${gym().name}` : ''}`,
    description: p.exercises.map((e) => `${e.name} ${e.dose}`).join('\n'),
    start, end: new Date(+start + p.duration * 60000),
  });
  await refreshEvents();
  return true;
}

const ACTIONS = {
  task: (i) => { const t = state.tasks[key(selected)][i]; t.done = !t.done; },
  habit: (h) => { const k = key(selected); state.habitLog[k] = toggle(state.habitLog[k] ?? [], h); },
  dropHabit: (i) => { state.habits.splice(i, 1); },
  water: (n) => { const k = key(selected); state.water[k] = Math.max(0, (state.water[k] ?? 0) + Number(n)); },
  eat: (slot) => { const k = key(selected); state.eaten[k] = toggle(state.eaten[k] ?? [], slot); },
  buy: (item) => { state.bought = toggle(state.bought, `${weekStart(selected)}:${item}`); },
  done: () => { state.done[key(selected)] = !state.done[key(selected)]; },
  pick: (i) => { selected = day(Number(i)); },
  length: (m) => { timer = { length: Number(m), left: m * 60, end: null }; },
  timer: () => { timer.end = timer.end ? null : Date.now() + (timer.left || timer.length * 60) * 1000; },
  useGym: (id) => { state.gymId = id; },
  findGyms: async () => {
    toast('Looking for gyms…');
    const found = await findGyms();
    const have = new Set(state.gyms.map((g) => g.id));
    state.gyms.push(...found.filter((g) => !have.has(g.id)));
    toast(found.length ? `Found ${found.length} gyms` : 'No gyms found nearby. Add yours by name.');
  },
  google: async () => {
    if (!state.clientId) { page = 'Settings'; toast('Paste your Google client ID first. README.md shows how.'); return; }
    if (!gcal.connected()) await gcal.connect(state.clientId);
    await refreshEvents();
    toast('Calendar loaded');
  },
  add: async (i) => toast((await addWorkout(Number(i))) ? 'Added to your calendar' : 'That time has already passed'),
  addAll: async () => {
    if (!confirm('Add the missing workouts for the next 7 days to your Google Calendar?')) return;
    let n = 0;
    for (let i = 0; i < 7; i++) if (await addWorkout(i)) n++;
    toast(`Added ${n} workouts`);
  },
};

document.addEventListener('click', async (e) => {
  const nav = e.target.closest('[data-page]');
  if (nav) { page = nav.dataset.page; render(); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  el.disabled = true;
  try { await ACTIONS[el.dataset.act](el.dataset.id); save(); } catch (err) { toast(err.message); }
  render();
});

/** "Dinner with Dad at 7pm, finish the deck 8am" -> timed tasks */
function parseSentence(text) {
  return text.split(/,|;|\bthen\b/i).map((part) => {
    const m = part.match(/\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
    const min = m ? ((Number(m[1]) % 12) + (m[3].toLowerCase() === 'pm' ? 12 : 0)) * 60 + Number(m[2] ?? 0) : null;
    return { text: (m ? part.replace(m[0], '') : part).trim(), min, done: false };
  }).filter((t) => t.text);
}

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const text = String(data.get('text') ?? '').trim();
  const kind = e.target.dataset.form;
  if (kind === 'quick' && text) (state.tasks[key(selected)] ??= []).push(...parseSentence(text));
  if (kind === 'habit' && text && !state.habits.includes(text)) state.habits.push(text);
  if (kind === 'gym' && text) {
    const g = { id: `own${Date.now()}`, name: text, miles: null, equipment: guessEquipment(text) };
    state.gyms.unshift(g);
    state.gymId = g.id;
  }
  if (kind === 'settings') {
    state.profile = { name: data.get('name').trim(), goal: data.get('goal'), level: data.get('level'), days: Number(data.get('days')), time: data.get('time'), injuries: data.getAll('injuries') };
    state.clientId = data.get('clientId').trim();
    toast('Saved');
  }
  save();
  render();
});

document.addEventListener('change', (e) => {
  if (e.target.dataset.change !== 'equip') return;
  const g = state.gyms.find((x) => x.id === e.target.dataset.id);
  g.equipment = toggle(g.equipment, e.target.value);
  save();
});
document.addEventListener('input', (e) => {
  if (e.target.dataset.input !== 'journal') return;
  state.journal[key(selected)] = e.target.value;
  save();
});

setInterval(() => {
  if (!timer.end) return;
  timer.left = Math.max(0, Math.round((timer.end - Date.now()) / 1000));
  const label = $('#time');
  if (label) {
    label.textContent = mmss(timer.left);
    label.parentElement.style.setProperty('--p', `${100 - (timer.left / (timer.length * 60)) * 100}%`);
  }
  if (!timer.left) { timer.end = null; toast('Focus session done'); }
}, 500);

$('#stars').innerHTML = Array.from({ length: 140 }, (_, i) => `<circle cx="${(i * 733) % 1600}" cy="${(i * 397) % 520}" r="${i % 9 ? 0.9 : 1.8}" opacity="${0.3 + (i % 7) / 10}"/>`).join('');
render();
