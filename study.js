import { units, lessons } from './lessons.js';
import { guide } from './guide.js';
import {
  state,
  save,
  dailyProgress,
  lessonLink,
  lessonState,
  mastered,
  updateProgress,
  dateText
} from './state.js';
import { $, icon, esc, pad, prose, flash } from './ui.js';
import { editorShell, mountEditor } from './editor.js';

const clean = (s) => s.replaceAll('\r\n', '\n').replace(/\n$/, '');
const predictionText = (s) =>
  s
    .trimEnd()
    .split('\n')
    .map((t) => t.trimEnd())
    .join('\n');
function mismatch(a, b) {
  const actual = a.split('\n'),
    expected = b.split('\n');
  if (actual.length !== expected.length) return 'מספר שורות הפלט שונה. בדקו היכן מתחילה שורה חדשה.';
  const i = expected.findIndex((v, j) => actual[j] !== v);
  if (i !== -1 && actual[i].trim() === expected[i].trim()) return `בדקו את הרווחים בשורת הפלט ${i + 1}.`;
  return i > 0
    ? `ההבדל הראשון נמצא בשורת הפלט ${i + 1}. נסו לעקוב אחרי הערכים.`
    : 'התוצאה שונה. בדקו שוב את הפעולה ואת סדר הביצוע.';
}

function pager(index, lesson) {
  const prev = lessons[index - 1],
    next = lessons[index + 1];
  const group = lessons.filter((l) => l.unit === lesson.unit);
  const step = group.indexOf(lesson) + 1;
  const end = step === group.length;
  return `<div class="pager">
    ${prev ? `<a class="btn ghost" id="prev" href="${lessonLink(prev)}">${icon('back', 17)} הקודם</a>` : '<span></span>'}
    <div class="steps"><span>שיעור ${step} מתוך ${group.length} ביחידה</span>
      <div class="segments">${group.map((l) => `<a href="${lessonLink(l)}" data-lesson="${l.id}" class="${lesson === l ? 'here' : ''}" aria-label="${esc(l.title)}" title="${esc(l.title)}"></a>`).join('')}</div>
    </div>
    <div class="nextActions">${end ? `<a class="btn outline" href="#exam/unit-${lesson.unit}">בוחן יחידה</a>` : ''}
    <a id="next" class="btn primary" href="${next ? lessonLink(next) : '#exam'}">${next ? (end ? 'ליחידה הבאה' : 'לשיעור הבא') : 'למבחן תרגול'} ${icon('next', 18)}</a></div>
  </div>`;
}
export function study(s) {
  const d = lessonState(s),
    bug = s.kind === 'bug';
  const wasSaved = d.source !== undefined && d.source !== s.source;
  const target = bug ? s.target : s.changed;
  state.last = s.id;
  save();
  document.title = s.title + ' · מחברת Java';
  $('main').innerHTML = `
    <div class="headingRow">
      <div class="crumb"><span class="unitTag">יחידה ${pad(s.unit)}</span>${esc(units[s.unit - 1])} ${icon('left', 15)} <span>${esc(s.title)}</span></div>
      <button id="bookmark" class="btn ghost"></button>
    </div>
    <h1>${prose(s.question)}</h1>
    <p class="intro">${prose(guide[s.id])}</p>
    <div class="workspace">
      ${editorShell()}
      <section class="panel notebook">
        <header class="cardHead"><h2>${icon(bug ? 'code' : 'edit', 20)} ${bug ? 'תיקון באג' : s.kind === 'predict' ? 'ניבוי פלט' : 'תרגול מודרך'}</h2>
          <button id="hint" class="hintButton" aria-expanded="false">${icon('bulb', 17)} רמז</button>
        </header>
        <p id="hintBody" class="hint" hidden>${prose(s.hint)}</p>
        <div class="task">
          <div class="taskHead"><span class="stepNum" id="firstMarker">1</span><label for="prediction">${bug ? 'באיזו שורה נמצאת התקלה?' : 'מה יהיה הפלט של הקוד המקורי?'}</label></div>
          <textarea id="prediction" rows="${bug ? 1 : Math.min(4, Math.max(2, s.expected.split('\n').length))}" spellcheck="false" dir="ltr" placeholder="${bug ? 'מספר השורה החשודה' : 'כתבו את הפלט לפני ההרצה…'}"></textarea>
          <div class="row checkRow"><button class="btn outline" id="check">${bug ? 'בדיקת השורה' : 'בדיקת התחזית'}</button><button class="textBtn" id="original" ${wasSaved ? '' : 'hidden'}>הצגת המקור</button></div>
          <pre dir="ltr" id="originalCode" class="sample" hidden>${esc(s.source)}</pre>
          <p id="compare" role="status"></p>
        </div>
        <div class="task">
          <div class="taskHead"><span id="changeMarker" class="stepNum">2</span><h3>${bug ? 'תקנו והריצו' : 'שנו את הקוד והריצו'}</h3></div>
          <p class="change">${bug ? 'תקנו את הקוד כך שידפיס ' + esc(s.target) + ' ויסתיים בהצלחה.' : prose(s.change)}</p>
          <div id="changeFeedback" role="status"></div>
          <div id="reflect" hidden><label for="why">למה התוצאה השתנתה?</label><textarea id="why" rows="2" placeholder="כתבו הסבר קצר במילים שלכם…" dir="auto"></textarea></div>
        </div>
        <div class="answerBox">
          <button id="reveal" aria-expanded="false">${icon('eye', 18)} <span>הצגת הפתרון וההסבר</span> ${icon('down', 16)}</button>
          <div id="solution" hidden>
            <h3>שורה ${s.line} בקוד המקורי</h3>
            <code dir="ltr" class="sample" id="answerCode">${esc(s.focus)}</code>
            <p>${prose(s.rule)} ${bug ? prose(s.change) : ''}</p>
            <p>${prose(s.reason)}</p>
            <div class="outputs">${bug ? '' : `<div><small>הפלט המקורי</small><pre dir="ltr">${esc(s.expected)}</pre></div>`}
            <div><small>${bug ? 'אחרי התיקון' : 'אחרי השינוי'}</small><pre dir="ltr">${esc(target)}</pre></div></div>
            <details class="fullSolution"><summary>הקוד אחרי השינוי</summary><pre class="sample" dir="ltr">${esc(s.solution)}</pre></details>
          </div>
        </div>
      </section>
    </div>
    ${pager(lessons.indexOf(s), s)}
    <div class="sourceLine">מבוא למדעי המחשב ושפת Java · האוניברסיטה הפתוחה · סעיף <bdi dir="ltr">${esc(s.section)}</bdi></div>`;
  function bookmark() {
    $('bookmark').innerHTML =
      icon('bookmark', 18) + '<span>' + (d.bookmark ? 'נשמר לחזרה' : 'שמירה לחזרה') + '</span>';
    $('bookmark').setAttribute('aria-pressed', Boolean(d.bookmark));
    $('bookmark').setAttribute('aria-label', d.bookmark ? 'הסרה מהשמורים' : 'שמירה לחזרה');
  }
  bookmark();
  $('bookmark').onclick = () => {
    d.bookmark = !d.bookmark;
    save();
    bookmark();
  };
  $('hint').onclick = () => {
    $('hintBody').hidden = !$('hintBody').hidden;
    $('hint').setAttribute('aria-expanded', !$('hintBody').hidden);
  };
  $('original').onclick = () => {
    $('originalCode').hidden = !$('originalCode').hidden;
    $('original').textContent = $('originalCode').hidden ? 'הצגת המקור' : 'הסתרת המקור';
  };
  $('why').value = d.why || '';
  $('why').oninput = () => {
    d.why = $('why').value;
    save();
  };
  $('prediction').value = d.prediction ?? '';
  function marker(id, n, ok) {
    $(id).classList.toggle('completed', Boolean(ok));
    $(id).innerHTML = ok ? icon('check', 16) : String(n);
  }
  function check() {
    const answer = $('prediction').value;
    if (!answer.trim()) {
      $('prediction').focus();
      flash($('compare'), bug ? 'כתבו מספר שורה.' : 'כתבו תחזית קצרה ואז בדקו אותה.', false);
      return;
    }
    const ok = bug ? Number(answer) === s.line : predictionText(answer) === predictionText(s.expected);
    d.predicted = ok;
    if (!ok) d.review = true;
    marker('firstMarker', 1, ok);
    flash(
      $('compare'),
      ok
        ? bug
          ? 'נכון. עכשיו נסו לתקן את השורה.'
          : 'התחזית נכונה. נסו את השינוי הבא.'
        : bug
          ? 'בדקו את השורה שבה נוצרת הבעיה, גם אם התקלה מתגלה מאוחר יותר.'
          : mismatch(predictionText(answer), predictionText(s.expected)),
      ok
    );
    save();
  }
  $('prediction').oninput = () => {
    d.prediction = $('prediction').value;
    delete d.predicted;
    marker('firstMarker', 1, false);
    flash($('compare'), '');
    save();
  };
  $('check').onclick = check;
  function showProgress() {
    marker('firstMarker', 1, d.predicted);
    marker('changeMarker', 2, d.solved);
    $('reflect').hidden = !(d.solved || d.why);
    updateProgress();
  }
  const editor = mountEditor({
    initial: s.source,
    draft: d,
    input: s.input,
    edited() {
      $('original').hidden = (d.source ?? s.source) === s.source;
      if ($('original').hidden) {
        $('originalCode').hidden = true;
        $('original').textContent = 'הצגת המקור';
      }
      flash($('changeFeedback'), '');
      save();
    },
    reset() {
      $('original').hidden = true;
      $('originalCode').hidden = true;
      $('original').textContent = 'הצגת המקור';
      flash($('changeFeedback'), '');
      save();
    },
    assess(data, code) {
      d.ran = true;
      const edited = code !== s.source;
      const ok = data.status === 'ok';
      if (!edited && !d.predicted && $('prediction').value.trim()) check();
      if (edited && ok && clean(data.output) === target) {
        const newlySolved = !d.solved;
        mastered(d);
        const { count, goal } = dailyProgress();
        const reached = newlySolved && count === goal;
        flash(
          $('changeFeedback'),
          (reached ? 'השלמתם את היעד היומי! ' : 'הפלט תואם למשימה. ') +
            'החזרה הבאה ב־' +
            dateText(d.due) +
            '.',
          true
        );
        if (reached)
          $('changeFeedback').insertAdjacentHTML(
            'beforeend',
            ' <a class="textBtn" href="#review">להתקדמות שלי</a>'
          );
      } else if (edited) {
        d.review = true;
        flash(
          $('changeFeedback'),
          ok ? mismatch(clean(data.output), target) : 'בדקו את הודעת השגיאה בחלון הפלט ונסו שוב.',
          false
        );
      } else if (!bug && ok) {
        flash($('changeFeedback'), 'הקוד המקורי רץ. בצעו את השינוי והריצו שוב כדי להשלים את השיעור.', true);
      }
      showProgress();
      save();
    }
  });
  $('reveal').onclick = () => {
    const open = $('solution').hidden;
    $('solution').hidden = !open;
    $('reveal').setAttribute('aria-expanded', String(open));
    $('reveal').querySelector('span').textContent = open ? 'הסתרת הפתרון' : 'הצגת הפתרון וההסבר';
    if (editor.code() === s.source) editor.mark(open ? s.line : 0);
    if (open && !d.solved) {
      d.review = true;
      save();
    }
  };
  showProgress();
  return () => editor.destroy();
}
