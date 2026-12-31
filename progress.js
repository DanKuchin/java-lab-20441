import { lessons } from './lessons.js';
import { problems } from './problems.js';
import { questions } from './questions.js';

const lessonIds = new Set(lessons.map((s) => s.id));
const problemIds = new Set(problems.map((p) => p.id));
const options = new Map(questions.map((q) => [q.id, q.options.length]));
const maxTime = 8640000000000000;
const time = (n) => Number.isSafeInteger(n) && n > 0 && n <= maxTime;
const text = (s) => typeof s === 'string' && s.length <= 64000;
const bool = (x) => typeof x === 'boolean';
const list = (x) => (Array.isArray(x) ? x : []);
const lessonFields = {
  source: text,
  input: text,
  prediction: text,
  why: text,
  predicted: bool,
  bookmark: bool,
  ran: bool,
  solved: bool,
  review: bool,
  due: time,
  interval: (n) => Number.isInteger(n) && n >= 0 && n <= 4,
  completedOn: (s) => typeof s === 'string' && s.length < 40 && Number.isFinite(Date.parse(s))
};
const problemFields = { source: text, solved: bool, review: bool, attempted: bool };

function cleanRun(raw, finished) {
  if (!raw || (finished && !time(raw.end))) return;
  const ids = [...new Set(list(raw.ids).filter((id) => options.has(id)))];
  if (!ids.length) return;
  const answers = {};
  for (const id of ids) {
    const index = raw.answers?.[id];
    if (Number.isInteger(index) && index >= 0 && index < options.get(id)) answers[id] = index;
  }
  const run = {
    name: text(raw.name) ? raw.name.slice(0, 120) : 'תרגול',
    ids,
    answers,
    variant: ['a', 'b', 'c'].includes(raw.variant) ? raw.variant : null,
    flags: ids.filter((id) => list(raw.flags).includes(id)),
    position: Number.isInteger(raw.position) && ids[raw.position] ? raw.position : 0,
    deadline: time(raw.deadline) ? raw.deadline : null
  };
  if (finished) {
    run.end = raw.end;
    run.expired = raw.expired === true;
  }
  return run;
}

// Only known course IDs and fields can become keys, including keys in the clock map.
// Missing values with clocks represent explicit deletions (e.g. resetting the editor).
function fields(raw) {
  const result = new Map();
  function add(key, value) {
    const stamp = raw?._updated?.[key];
    if (value !== undefined || time(stamp)) result.set(key, { value, at: time(stamp) ? stamp : 0 });
  }
  function records(group, ids, schema) {
    const rows = raw?.[group] || {};
    for (const id of ids) {
      // "constructor" is a real lesson ID, not the inherited Object constructor.
      const row = Object.hasOwn(rows, id) ? rows[id] : null;
      for (const [field, accepts] of Object.entries(schema)) {
        const value = row?.[field];
        add(group + ':' + id + ':' + field, accepts(value) ? value : undefined);
      }
    }
  }
  records('lessons', lessonIds, lessonFields);
  records('problems', problemIds, problemFields);
  add('goal', Number.isInteger(raw?.goal) && raw.goal >= 1 && raw.goal <= 5 ? raw.goal : undefined);
  add('last', lessonIds.has(raw?.last) ? raw.last : undefined);
  add('problem', problemIds.has(raw?.problem) ? raw.problem : undefined);
  add('exam', cleanRun(raw?.exam, false));
  const mistakes = new Set(list(raw?.mistakes));
  for (const id of options.keys()) add('mistakes:' + id, mistakes.has(id) ? true : undefined);
  return result;
}

// An attempt's end time is its stable ID in the results URLs. Keep the same 30-run
// window as exam.js. A deterministic tie-break makes simultaneous saves converge.
function historyOf(...sources) {
  const byEnd = new Map();
  for (const raw of sources) {
    for (const item of list(raw?.history)) {
      const run = cleanRun(item, true);
      if (!run) continue;
      const existing = byEnd.get(run.end);
      if (!existing || JSON.stringify(run) > JSON.stringify(existing)) byEnd.set(run.end, run);
    }
  }
  return [...byEnd.values()].sort((a, b) => b.end - a.end).slice(0, 30);
}

function unpack(entries, history) {
  const result = { lessons: {}, problems: {}, mistakes: [], history, _updated: {} };
  for (const key of [...entries.keys()].sort()) {
    const { value, at } = entries.get(key);
    if (at) result._updated[key] = at;
    if (value === undefined) continue;
    const [group, id, field] = key.split(':');
    if (!id) result[group] = value;
    else if (group === 'mistakes') result.mistakes.push(id);
    else {
      if (!Object.hasOwn(result[group], id)) result[group][id] = {};
      result[group][id][field] = value;
    }
  }
  return result;
}

export function normalizeProgress(input) {
  return unpack(fields(input), historyOf(input));
}

export function stampProgress(previous, next, now = Date.now()) {
  const before = fields(previous);
  const after = fields(next);
  const history = historyOf(next);
  const changes = new Set();
  for (const key of new Set([...before.keys(), ...after.keys()])) {
    const old = before.get(key);
    const current = after.get(key);
    if (JSON.stringify(old?.value) !== JSON.stringify(current?.value)) {
      changes.add(key);
      if (key.endsWith(':prediction')) changes.add(key.slice(0, -'prediction'.length) + 'predicted');
    } else if (old && old.at > (current?.at || 0)) after.set(key, old);
  }
  // A correct retry also clears a mistake recorded on another device.
  const known = new Set(list(previous?.history).map((h) => h?.end));
  for (const run of history) {
    if (!known.has(run.end)) for (const id of run.ids) changes.add('mistakes:' + id);
  }
  for (const key of changes) {
    const at = Math.min(maxTime, Math.max(time(now) ? now : 1, (before.get(key)?.at || 0) + 1));
    after.set(key, { value: after.get(key)?.value, at });
  }
  return unpack(after, history);
}

export function mergeProgress(a, b) {
  const result = fields(a);
  for (const [key, right] of fields(b)) {
    const left = result.get(key);
    if (!left || right.at > left.at) result.set(key, right);
    else if (right.at === left.at && left.value !== undefined) {
      if (right.value === undefined || JSON.stringify(right.value) > JSON.stringify(left.value)) {
        result.set(key, right);
      }
    }
  }
  return unpack(result, historyOf(a, b));
}
