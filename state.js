import { lessons } from './lessons.js';
import { $ } from './ui.js';
import { normalizeProgress, stampProgress, mergeProgress } from './progress.js';

const key = 'java-notebook-20441-v2';
const storageKey = (uid) => (uid ? key + ':account:' + uid : key);
let profile = '';
function read(name) {
  try {
    return JSON.parse(localStorage.getItem(name));
  } catch {
    return null;
  }
}
function init() {
  const saved = read(key);
  if (saved?.lessons && saved.problems) return saved;
  const legacy = read('java-notebook-20441-v1');
  const state = { lessons: {}, problems: {}, mistakes: [], history: [], last: lessons[0].id };
  for (const s of lessons) {
    if (s.legacyIndex == null || !legacy?.[s.legacyIndex]) continue;
    const { source, input, why, prediction, ran } = legacy[s.legacyIndex];
    state.lessons[s.id] = { source, input, why, prediction, ran };
    if (ran || source) state.last = s.id;
  }
  return state;
}
export const state = normalizeProgress(init());
let previous = normalizeProgress(state);
// Editors keep references to the fields they are currently updating. Merge
// other tabs' saves into backups without replacing an active text selection.
export const snapshot = () => {
  const stored = read(storageKey(profile));
  return stored ? mergeProgress(previous, stored) : previous;
};
export function isNewerTabSave(e) {
  return (
    e.key === storageKey(profile) && e.newValue && JSON.stringify(snapshot()) !== JSON.stringify(previous)
  );
}
export const cachedProgress = (uid) => normalizeProgress(uid ? read(storageKey(uid)) : init());
export function forgetCache(uid) {
  if (!uid) return;
  try {
    localStorage.removeItem(storageKey(uid));
  } catch {}
}
export function switchProgress(next, uid = profile) {
  profile = uid;
  for (const name of Object.keys(state)) delete state[name];
  Object.assign(state, normalizeProgress(next));
  previous = normalizeProgress(state);
  persist();
}
function persist() {
  try {
    localStorage.setItem(storageKey(profile), JSON.stringify(snapshot()));
    $('storageWarning').hidden = true;
  } catch {
    $('storageWarning').hidden = false;
  }
}

if (!read(key)?.lessons) persist();

export function save() {
  const next = stampProgress(previous, state);
  if (JSON.stringify(next) === JSON.stringify(previous)) return;
  previous = next;
  state._updated = next._updated;
  persist();
  if (profile) window.dispatchEvent(new Event('notebookchange'));
}
export const lessonState = (s) => {
  if (!Object.hasOwn(state.lessons, s.id)) state.lessons[s.id] = {};
  return state.lessons[s.id];
};
export const problemState = (p) => (state.problems[p.id] ??= {});
export const firstInUnit = (n) => lessons.find((s) => s.unit === n);
export const lessonLink = (s) => '#learn/' + s.id;
export const dateText = (t) => new Date(t).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' });
export const due = (d) => d.review || (d.due && d.due <= Date.now());
export function dailyProgress() {
  const day = new Date().toDateString();
  const count = lessons.filter((s) => state.lessons[s.id]?.completedOn === day).length;
  return { goal: state.goal || 2, count };
}
export function mastered(d) {
  if (!d.solved) d.completedOn = new Date().toDateString();
  if (!d.solved || due(d)) {
    d.interval = d.solved && !d.review ? Math.min(4, (d.interval || 0) + 1) : 0;
    const next = new Date();
    next.setDate(next.getDate() + [1, 3, 7, 14, 30][d.interval]);
    next.setHours(0, 0, 0, 0);
    d.due = next.getTime();
  }
  d.solved = true;
  d.review = false;
}
export function updateProgress() {
  const done = lessons.filter((s) => lessonState(s).solved).length;
  const pc = Math.round((100 * done) / lessons.length);
  $('overall').innerHTML =
    `<span class="ring" style="--pc:${pc}%"></span><span class="summary"><strong>ההתקדמות שלי</strong><small>${done} מתוך ${lessons.length} שיעורים</small></span>`;
  $('overall').setAttribute('aria-label', `ההתקדמות שלי, ${done} מתוך ${lessons.length} שיעורים`);
  for (const row of document.querySelectorAll('[data-lesson]')) {
    row.classList.toggle('solved', Boolean(state.lessons[row.dataset.lesson]?.solved));
  }
  for (const row of document.querySelectorAll('[data-unit]')) {
    const group = lessons.filter((s) => s.unit === Number(row.dataset.unit));
    const n = group.filter((s) => lessonState(s).solved).length;
    row.classList.toggle('complete', n === group.length);
    row.title = `${n} מתוך ${group.length} שיעורים הושלמו`;
  }
}
