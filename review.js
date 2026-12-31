import { score } from './exam.js';
import { lessons, units } from './lessons.js';
import { problems } from './problems.js';
import {
  state,
  save,
  due,
  dailyProgress,
  mastered,
  lessonState,
  lessonLink,
  problemState,
  dateText
} from './state.js';
import { icon, $, esc, prose, flash } from './ui.js';

function lessonRow(s, recall = false) {
  const d = lessonState(s);
  const message = d.why ? esc(d.why) : units[s.unit - 1];
  return `<a class="listRow" href="${recall ? '#recall/' + s.id : lessonLink(s)}">
    <span><b>${esc(s.title)}</b><small>יחידה ${s.unit} · ${message}</small></span>
    <span class="row">${recall ? 'תרגול חוזר' : d.review ? 'נדרש תרגול' : d.solved ? 'הושלם' : 'לשיעור'} ${icon('left', 17)}</span></a>`;
}
function group(title, rows) {
  return rows.length
    ? `<h2 class="sectionTitle">${title}</h2><div class="panel list">${rows.join('')}</div>`
    : '';
}
export function review() {
  document.title = 'חזרה והתקדמות · מחברת Java';
  const completed = lessons.filter((s) => lessonState(s).solved);
  const unsolved = lessons.filter((s) => !lessonState(s).solved);
  const outstanding = lessons.filter((s) => due(lessonState(s)));
  const flagged = lessons.filter((s) => lessonState(s).bookmark);
  const notes = lessons.filter((s) => lessonState(s).why?.trim() && !lessonState(s).bookmark);
  const upcoming = completed
    .filter((s) => !due(lessonState(s)))
    .sort((a, b) => lessonState(a).due - lessonState(b).due);
  const failed = problems.filter((p) => problemState(p).review);
  const ready = (unit) => lessons.filter((s) => s.unit === unit).every((s) => lessonState(s).solved);
  const nextProblem = problems.find((p) => ready(p.unit) && !problemState(p).solved);
  const recent = state.history.find((h) => h.variant);
  const { count, goal } = dailyProgress();
  const todo = unsolved.filter((s) => !outstanding.includes(s)).slice(0, Math.max(0, goal - count));
  const first = outstanding[0] || todo[0];
  const reviewLink = outstanding.length
    ? '#recall/' + first.id
    : first
      ? lessonLink(first)
      : unsolved.length
        ? lessonLink(unsolved[0])
        : '#exam';
  const headline = outstanding.length
    ? 'קודם חוזרים לשאלה קודמת'
    : !unsolved.length
      ? 'כל השיעורים הושלמו'
      : count >= goal
        ? 'השלמתם את היעד היומי'
        : 'השיעור הבא שלכם';
  const detail = first
    ? 'יחידה ' + first.unit + ' · ' + esc(first.title)
    : unsolved.length
      ? 'אפשר לעצור כאן. השיעור הבא יחכה לכם כשתחזרו.'
      : 'נסו נוסח נוסף של המבחן המסכם.';
  $('main').innerHTML = `<section class="wide">
    <div class="crumb">${icon('review')} חזרה והתקדמות</div>
    <h1>מה כדאי לתרגל היום?</h1>
    <div class="pace row">
      <label for="pace">יעד יומי</label>
      <select id="pace">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === goal ? 'selected' : ''}>${n === 1 ? 'שיעור אחד' : n + ' שיעורים'}</option>`).join('')}</select>
      <span>היום השלמתם ${count} מתוך ${goal}</span>
    </div>
    <div class="notice row"><div><h2>${headline}</h2><p>${detail}</p></div>
      <a class="btn primary" href="${reviewLink}">${first ? 'מתחילים' : unsolved.length ? 'לעוד שיעור' : 'למבחן'} ${icon('next')}</a></div>
    <div class="stats panel">
      <div><small>שיעורים שהושלמו</small><strong dir="ltr">${completed.length} / ${lessons.length}</strong></div>
      <div><small>תרגילי כתיבה שעברו</small><strong dir="ltr">${problems.filter((p) => problemState(p).solved).length} / ${problems.length}</strong></div>
      <div><small>מבחן מסכם אחרון</small><strong>${recent ? Math.round((score(recent) / recent.ids.length) * 100) + '%' : 'טרם נבחנתם'}</strong></div>
    </div>
    ${state.mistakes.length ? `<a class="notice row" href="#exam/mistakes">נשארו ${state.mistakes.length} שאלות ממבחנים לתרגול חוזר ${icon('left')}</a>` : ''}
    ${group(
      'לחזרה עכשיו',
      outstanding.map((s) => lessonRow(s, true))
    )}
    ${group(
      'השיעורים להיום',
      todo.map((s) => lessonRow(s))
    )}
    ${group(
      failed.length ? 'תרגילי כתיבה לחיזוק' : 'כתיבת קוד',
      (failed.length ? failed : nextProblem ? [nextProblem] : []).map(
        (p) => `
      <a class="listRow" href="#write/${p.id}">${esc(p.title)} · יחידה ${p.unit} ${icon('left')}</a>`
      )
    )}
    ${group(
      'שמרתי לחזרה',
      flagged.map((s) => lessonRow(s))
    )}
    ${group(
      'ההסברים שלי',
      notes.map((s) => lessonRow(s))
    )}
    ${
      upcoming.length
        ? `<h2 class="sectionTitle">החזרה הקרובה · ${dateText(lessonState(upcoming[0]).due)}</h2>
      <div class="panel list">${upcoming
        .filter((s) => dateText(lessonState(s).due) === dateText(lessonState(upcoming[0]).due))
        .map((s) => lessonRow(s, true))
        .join('')}</div>`
        : ''
    }
    <p class="sourceLine">שיעור מושלם כשהקוד ששיניתם מפיק את הפלט המבוקש. אחרי הצלחה, מרווחי החזרה גדלים מיום אחד ועד חודש.</p>
  </section>`;
  $('pace').onchange = () => {
    state.goal = Number($('pace').value);
    save();
    review();
    $('pace').focus();
  };
}
export function recall(s) {
  const d = lessonState(s),
    bug = s.kind === 'bug';
  document.title = 'תרגול חוזר · ' + s.title;
  $('main').innerHTML = `<section class="wide recall">
    <a href="#review" class="crumb">${icon('right')} חזרה והתקדמות</a>
    <h1>${prose(s.question)}</h1>
    <div class="panel question">
      <pre dir="ltr" class="examCode">${s.source
        .split('\n')
        .map((line, i) => `<span class="ln">${i + 1}</span>${esc(line)}`)
        .join('\n')}</pre>
      ${s.input ? `<p>קלט · <bdi>${esc(s.input)}</bdi></p>` : ''}
      <label for="answer">${bug ? 'ציינו את מספר השורה שבה צריך לתקן את הקוד.' : 'כתבו את הפלט המדויק מהזיכרון, כולל מעברי שורה.'}</label>
      <textarea id="answer" dir="ltr" rows="3"></textarea>
      <div class="row"><button id="checkRecall" class="btn primary">בדיקה</button><a class="textBtn" href="${lessonLink(s)}">חזרה לשיעור ${icon('left')}</a></div>
      <p role="status" id="feedback"></p>
      <div id="recap" hidden><p>${prose(s.rule)}</p><a class="btn outline" id="afterRecall"></a></div>
    </div></section>`;
  $('checkRecall').onclick = () => {
    const answer = $('answer').value;
    if (!answer.trim()) return flash($('feedback'), 'מלאו תשובה לפני הבדיקה.', false);
    const ok = bug ? Number(answer) === s.line : answer.trimEnd() === s.expected.trimEnd();
    if (ok) {
      if (d.solved) mastered(d);
      else d.review = false;
      $('checkRecall').disabled = $('answer').disabled = true;
      $('recap').hidden = false;
      const next = lessons.find((x) => due(lessonState(x)));
      $('afterRecall').href = !d.solved ? lessonLink(s) : next ? '#recall/' + next.id : '#review';
      $('afterRecall').textContent = !d.solved ? 'להשלמת השינוי בקוד' : next ? 'לחזרה הבאה' : 'חזרה להתקדמות';
    } else d.review = true;
    save();
    flash(
      $('feedback'),
      ok
        ? 'נכון! ' + (d.solved ? 'החזרה הבאה ב־' + dateText(d.due) : 'נשאר לנסות את השינוי בעורך.')
        : 'נסו שוב. ' + s.hint,
      ok
    );
  };
}
