import { problems } from './problems.js';
import { units } from './lessons.js';
import { state, save, problemState, lessonLink, firstInUnit } from './state.js';
import { $, icon, esc, pad, prose } from './ui.js';
import { editorShell, mountEditor } from './editor.js';

function program(p, source) {
  const prefix = 'import java.util.*;\npublic class Main {\n' + (p.defs ? p.defs + '\n' : '');
  const calls = p.tests
    .map(
      (t, i) => `    try {
        System.out.println("CASE_${i}=" + (${t.call}));
    } catch (Throwable failure) {
        System.out.println("CASE_${i}=" + failure.toString());
    }`
    )
    .join('\n');
  return {
    source: prefix + source + '\npublic static void main(String[] args) {\n' + calls + '\n}\n}',
    offset: prefix.split('\n').length - 1
  };
}
export function practice(p) {
  const d = problemState(p);
  state.problem = p.id;
  save();
  const index = problems.indexOf(p);
  const next = problems[index + 1],
    prev = problems[index - 1];
  document.title = p.title + ' · כתיבת קוד';
  $('main').innerHTML = `
    <div class="headingRow"><div class="crumb"><span class="unitTag">תרגיל ${pad(index + 1)}</span>
      <a href="${lessonLink(firstInUnit(p.unit))}">יחידה ${p.unit} · ${units[p.unit - 1]}</a></div>
      <span class="muted" id="solvedCount"></span></div>
    <h1>${esc(p.title)}</h1><p class="intro">${prose(p.prompt)}</p>
    <div class="workspace">
      ${editorShell(true)}
      <section class="panel notebook">
        <header class="cardHead"><h2>${icon('code')} כתיבת שיטה</h2></header>
        <div class="task">
          <p>השלימו את גוף השיטה בעורך. המערכת תקרא לה עם ${p.tests.length} קלטים, כולל מקרי קצה.</p>
          ${p.defs ? `<h3 class="minorTitle">המחלקה הנתונה</h3><pre class="sample" dir="ltr">${esc(p.defs)}</pre>` : ''}
          <h3 class="minorTitle">דוגמה לקריאה ולתוצאה</h3>
          <pre class="sample" dir="ltr">${esc(p.tests[0].call)} → ${esc(p.tests[0].expected)}</pre>
        </div>
        <div class="hints">
          <details><summary>${icon('bulb')} רמז ראשון</summary><p>${prose(p.hint)}</p></details>
          <details><summary>${icon('layers')} עוד כיוון לפתרון</summary><p>${prose(p.hint2)}</p></details>
          <details id="worked"><summary>${icon('eye')} פתרון לדוגמה</summary><pre dir="ltr" class="sample">${esc(p.solution)}</pre>
          <p>${prose(p.explanation)}</p></details>
        </div>
      </section>
    </div>
    <div class="pager">
      ${prev ? `<a class="btn ghost" href="#write/${prev.id}">${icon('back')} הקודם</a>` : '<span></span>'}
      <span>תרגיל ${index + 1} מתוך ${problems.length}</span>
      <a class="btn primary" href="${next ? '#write/' + next.id : '#exam'}">${next ? 'לתרגיל הבא' : 'למבחן תרגול'} ${icon('next')}</a>
    </div>`;
  function progress() {
    $('solvedCount').textContent =
      problems.filter((x) => problemState(x).solved).length +
      ' מתוך ' +
      problems.length +
      ' פתרונות עברו את הבדיקות';
    for (const row of document.querySelectorAll('[data-problem]')) {
      row.classList.toggle('solved', Boolean(state.problems[row.dataset.problem]?.solved));
    }
  }
  progress();
  $('worked').ontoggle = () => {
    if ($('worked').open && !d.solved) {
      d.review = true;
      save();
    }
  };
  const editor = mountEditor({
    method: true,
    initial: p.starter,
    draft: d,
    build: (source) => program(p, source),
    reset: save,
    edited: save,
    assess(data) {
      d.attempted = true;
      if (data.status !== 'ok') {
        d.review = true;
        save();
        return;
      }
      const lines = data.output.split(/\r?\n/);
      let passed = 0;
      const rows = p.tests.map(({ call, expected }, i) => {
        const tag = 'CASE_' + i + '=';
        const actual = lines.find((l) => l.startsWith(tag))?.slice(tag.length);
        const ok = expected === actual;
        if (ok) passed++;
        return `<li class="${ok ? 'success' : 'error'}">${icon(ok ? 'check' : 'close', 17)}
          <div><code dir="ltr">${esc(call)}</code><small>התקבל <bdi dir="ltr">${esc(actual ?? 'אין תוצאה')}</bdi>
          ${ok ? '' : ' · צפוי <bdi dir="ltr">' + esc(expected) + '</bdi>'}</small></div></li>`;
      });
      const ok = passed === p.tests.length;
      $('status').textContent = `${passed} מתוך ${p.tests.length} בדיקות עברו`;
      $('status').className = ok ? 'success' : 'error';
      const logs = lines.filter((line) => line && !/^CASE_\d+=/.test(line));
      $('output').innerHTML = `<ul class="testResults">${rows.join('')}</ul>
        ${logs.length ? `<pre dir="ltr">${esc(logs.join('\n'))}</pre>` : ''}
        ${ok ? '<p class="muted">ערכי ההחזרה תואמים לדוגמאות. השוו את דרך הפתרון והסיבוכיות שלכם לדרישות השאלה.</p>' : ''}`;
      d.review = !ok;
      if (ok) d.solved = true;
      save();
      progress();
    }
  });
  return () => editor.destroy();
}
