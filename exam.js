import { questions } from './questions.js';
import { units, lessons } from './lessons.js';
import { related } from './guide.js';
import { state, save, dateText, lessonLink } from './state.js';
import { $, icon, esc, prose, dialog, pad } from './ui.js';

const getQuestion = (id) => questions.find((q) => q.id === id);
const variants = ['a', 'b', 'c'];
export const score = (run) => run.ids.filter((id) => run.answers[id] === getQuestion(id).correct).length;
const accuracy = (run) => Math.round((100 * score(run)) / run.ids.length);
function remaining(run) {
  return Math.max(0, Math.ceil((run.deadline - Date.now()) / 1000));
}
function finish(run, expired = false, showResults = true) {
  if (state.exam !== run) return;
  run.end = expired ? run.deadline : Date.now();
  run.expired = expired;
  const mistakes = new Set(state.mistakes);
  for (const id of run.ids) {
    if (run.answers[id] === getQuestion(id).correct) mistakes.delete(id);
    else mistakes.add(id);
  }
  state.mistakes = [...mistakes];
  state.history.unshift(run);
  state.history = state.history.slice(0, 30);
  delete state.exam;
  save();
  if (showResults) {
    $('modal').close();
    location.hash = '#exam/result-' + run.end;
  }
}
export function finalizeExpired() {
  if (state.exam?.deadline && !remaining(state.exam)) finish(state.exam, true, false);
}
function menu(mode) {
  const mistakes = state.mistakes.length;
  const chosen = Number(mode?.match(/^unit-(\d+)$/)?.[1]) || 0;
  const last = state.history.find((run) => run.variant);
  const recommended = last ? (variants.indexOf(last.variant) + 1) % 3 : 0;
  $('main').innerHTML = `<section class="wide">
    <div class="crumb">${icon('test')} הכנה למבחן</div>
    <h1>איך תרצו לתרגל?</h1>
    <p class="intro">שאלות מקוריות לפי חומר הקורס. בסיום תקבלו ציון, הסבר לכל תשובה וקישור לשיעור המתאים.</p>
    ${
      state.exam
        ? `<div class="notice row"><span>מבחן פתוח · ${esc(state.exam.name)}${state.exam.deadline ? ' · הזמן ממשיך לעבור' : ''}</span>
    <a class="btn primary" href="#exam/active">המשך המבחן ${icon('next')}</a></div>`
        : ''
    }
    <div class="choiceGrid">
    <section class="panel choice"><h2>${icon('test', 23)} מבחן מסכם</h2>
      <p>12 שאלות, אחת מכל יחידה. אפשר לדלג, לסמן שאלה ולחזור אליה לפני ההגשה.</p>
      <fieldset id="variants"><legend>בחירת נוסח</legend><div class="row">${variants
        .map(
          (v, i) => `
        <label><input type="radio" name="variant" value="${v}" ${i === recommended ? 'checked' : ''}><span>נוסח ${'אבג'[i]}׳</span></label>`
        )
        .join('')}</div></fieldset>
      <label class="timed"><input type="checkbox" id="timed"> הגבלת זמן ל־20 דקות</label>
      <button class="btn primary" id="fullExam">התחלת מבחן ${icon('next', 18)}</button>
    </section>
    <section class="panel choice"><h2>${icon('target', 23)} בוחן ממוקד</h2>
      <p>שלוש שאלות על יחידה אחת, ללא הגבלת זמן. מתאים לבדיקה קצרה בסיום הלימוד.</p>
      <label for="quizUnit">בחירת יחידה</label>
      <select id="quizUnit">${units.map((name, i) => `<option value="${i + 1}" ${chosen === i + 1 ? 'selected' : ''}>${i + 1} · ${esc(name)}</option>`).join('')}</select>
      <button id="unitQuiz" class="btn outline">התחלת בוחן ${icon('next', 18)}</button>
    </section></div>
    ${mistakes ? `<div class="notice row"><span>${mistakes} שאלות לחזרה ממבחנים קודמים</span><button class="btn outline" id="retry">תרגול הטעויות</button></div>` : ''}
    ${
      state.history.length
        ? `<h2 class="sectionTitle">ניסיונות קודמים</h2><div class="panel list">${state.history
            .map(
              (h) => `
    <a href="#exam/result-${h.end}" class="listRow"><span>${esc(h.name)} <small>${dateText(h.end)}</small></span>
    <span class="row"><bdi>${score(h)} / ${h.ids.length}</bdi> ${icon('left')}</span></a>`
            )
            .join('')}</div>`
        : ''
    }
  </section>`;
  $('fullExam').onclick = () => {
    const variant = document.querySelector('[name="variant"]:checked').value;
    start(
      'נוסח ' + 'אבג'[variants.indexOf(variant)] + '׳',
      questions.filter((q) => q.id.endsWith(variant)).map((q) => q.id),
      variant,
      $('timed').checked
    );
  };
  $('unitQuiz').onclick = () => {
    const n = Number($('quizUnit').value);
    start(
      'בוחן · ' + units[n - 1],
      questions.filter((q) => q.unit === n).map((q) => q.id)
    );
  };
  if (mistakes) $('retry').onclick = () => start('חזרה על טעויות', [...state.mistakes]);
}
function start(name, ids, variant = null, timed = false) {
  const begin = () => {
    state.exam = {
      name,
      ids,
      variant,
      answers: {},
      flags: [],
      position: 0,
      deadline: timed ? Date.now() + 20 * 60000 : null
    };
    save();
    location.hash = '#exam/active';
  };
  if (!state.exam) return begin();
  const modal = dialog(
    'כבר יש מבחן פתוח',
    `<p>התחלת תרגול חדש תמחק את התשובות במבחן שטרם הגשתם.</p>
    <div class="dialogActions"><a class="btn primary" href="#exam/active">המשך המבחן הפתוח</a><button class="btn outline" id="replace">התחלה מחדש</button></div>`
  );
  $('replace').onclick = () => {
    modal.close();
    begin();
  };
}
function submit(run) {
  const unanswered = run.ids.length - Object.keys(run.answers).length;
  const modal = dialog(
    'להגיש את התשובות?',
    `<p>${unanswered ? `נותרו ${unanswered} שאלות ללא תשובה. כל אחת מהן תיספר כטעות.` : 'עניתם על כל השאלות.'} ${run.flags.length ? 'מסומנות לבדיקה נוספת ' + run.flags.length + ' שאלות.' : ''}</p>
    <div class="dialogActions"><button class="btn primary" id="finish">הגשה וקבלת ציון</button><button class="btn outline" id="continue">חזרה לשאלות</button></div>`
  );
  $('finish').onclick = () => finish(run);
  $('continue').onclick = () => modal.close();
}
function active(run) {
  const timed = Boolean(run.deadline);
  function updateTimer() {
    if (!timed) return;
    const left = remaining(run);
    if (!left) return finish(run, true);
    $('timer').textContent = pad(Math.floor(left / 60)) + ':' + pad(left % 60);
    $('timer').classList.toggle('error', left < 120);
  }
  function show(i) {
    run.position = i;
    const id = run.ids[i],
      q = getQuestion(id);
    const flagged = run.flags.includes(id);
    const last = i === run.ids.length - 1;
    save();
    $('main').innerHTML = `<section class="wide">
      <div class="headingRow"><a class="crumb" href="#exam">${icon('right')} ${esc(run.name)}</a>
      ${timed ? `<span class="row">${icon('clock')}<strong dir="ltr" id="timer"></strong></span>` : ''}
      <button class="btn outline" id="submit">הגשה</button></div>
      <div class="examGrid">
        <section class="panel question">
          <div class="headingRow"><span class="unitTag">שאלה ${i + 1} מתוך ${run.ids.length}</span>
            <button id="flag" class="btn ghost" aria-pressed="${flagged}">${icon('flag', 17)} ${flagged ? 'סומנה לבדיקה' : 'סימון לבדיקה'}</button></div>
          <h2>${prose(q.prompt)}</h2>
          ${q.code ? `<pre dir="ltr" class="examCode">${esc(q.code)}</pre>` : ''}
          <div class="options" role="radiogroup" aria-label="תשובות אפשריות">${q.options
            .map(
              (opt, j) => `
            <label><input type="radio" name="answer" value="${j}" ${run.answers[id] === j ? 'checked' : ''}><span>${'אבגד'[j]}</span><bdi dir="auto">${esc(opt)}</bdi></label>`
            )
            .join('')}</div>
          <div class="row pageActions"><button class="btn ghost" id="prevQ" ${i === 0 ? 'disabled' : ''}>${icon('back')} הקודמת</button>
          <button class="btn primary" id="nextQ">${last ? 'סיום והגשה' : 'השאלה הבאה'} ${icon('next')}</button></div>
        </section>
        <section class="panel navigator"><h2>מפת השאלות</h2><div id="qNav"></div><p class="muted" id="answered"></p>
          ${timed ? '<p class="timerNote">המבחן יוגש אוטומטית בתום הזמן. השעון ממשיך גם ביציאה מהמסך.</p>' : ''}</section>
      </div></section>`;
    function map() {
      $('qNav').innerHTML = run.ids
        .map(
          (key, n) =>
            `<button data-jump="${n}" class="${run.answers[key] != null ? 'answered' : ''}" ${n === i ? 'aria-current="step"' : ''} aria-label="שאלה ${n + 1}${run.answers[key] != null ? ', נענתה' : ''}${run.flags.includes(key) ? ', סומנה' : ''}">${n + 1}${run.flags.includes(key) ? icon('flag', 12) : ''}</button>`
        )
        .join('');
      $('answered').textContent = `עניתם על ${Object.keys(run.answers).length} מתוך ${run.ids.length} שאלות`;
    }
    map();
    $('qNav').onclick = (e) => {
      const btn = e.target.closest('button');
      if (btn) show(Number(btn.dataset.jump));
    };
    $('flag').onclick = () => {
      if (flagged) run.flags = run.flags.filter((x) => x !== id);
      else run.flags.push(id);
      show(i);
    };
    document.querySelectorAll('[name="answer"]').forEach(
      (el) =>
        (el.onchange = () => {
          if (timed && !remaining(run)) return finish(run, true);
          run.answers[id] = Number(el.value);
          save();
          map();
        })
    );
    $('submit').onclick = () => submit(run);
    $('prevQ').onclick = () => show(i - 1);
    $('nextQ').onclick = () => (last ? submit(run) : show(i + 1));
    updateTimer();
    window.scrollTo(0, 0);
  }
  show(run.position);
  if (timed) {
    const id = setInterval(updateTimer, 500);
    return () => clearInterval(id);
  }
}
function results(run) {
  const total = run.ids.length,
    correct = score(run);
  const wrong = run.ids.filter((id) => run.answers[id] !== getQuestion(id).correct);
  $('main').innerHTML = `<section class="wide">
    <a class="crumb" href="#exam">${icon('right')} חזרה למבחנים</a>
    <h1>תוצאות · ${esc(run.name)}</h1>
    <div class="notice scoreBox">
      <strong>${accuracy(run)}%</strong>
      <div><h2>${correct} תשובות נכונות מתוך ${total}</h2>
      <p>${run.expired ? 'הזמן הסתיים והתשובות הוגשו. ' : ''}${wrong.length ? 'פתחו שאלה כדי להשוות את הבחירה שלכם להסבר.' : 'עניתם נכון על כל השאלות.'}</p></div>
      ${wrong.length ? `<button class="btn primary" id="again">תרגול ${wrong.length} טעויות</button>` : '<a href="#write" class="btn primary">לכתיבת קוד</a>'}
    </div>
    <div class="panel resultList">${run.ids
      .map((id, i) => {
        const q = getQuestion(id),
          correct = run.answers[id] === q.correct;
        const lesson = lessons.find((s) => s.id === related[id]);
        return `<details ${wrong[0] === id ? 'open' : ''}><summary>
        <span class="resultIcon ${correct ? 'success' : 'error'}">${icon(correct ? 'check' : 'close')}</span><span>${i + 1}. ${prose(q.prompt)}</span>${icon('down', 17)}</summary>
        <div class="resultBody">${q.code ? `<pre dir="ltr" class="examCode">${esc(q.code)}</pre>` : ''}
        ${!correct ? `<p>התשובה שלכם · <bdi>${esc(q.options[run.answers[id]] ?? 'לא נבחרה תשובה')}</bdi></p>` : ''}
        <p class="success"><strong>התשובה הנכונה · <bdi>${esc(q.options[q.correct])}</bdi></strong></p>
        <p>${prose(q.explanation)}</p>
        <a href="${lessonLink(lesson)}" class="textBtn">${icon('book', 16)} ${esc(lesson.title)} · יחידה ${lesson.unit} ${icon('left', 15)}</a></div></details>`;
      })
      .join('')}</div></section>`;
  if (wrong.length) $('again').onclick = () => start('חזרה על טעויות', wrong);
}
export function exam(mode) {
  document.title = 'מבחני תרגול · מחברת Java';
  if (state.exam?.deadline && !remaining(state.exam)) return finish(state.exam, true);
  if (mode === 'active' && state.exam) return active(state.exam);
  if (mode === 'mistakes' && state.mistakes.length && !state.exam)
    return start('חזרה על טעויות', [...state.mistakes]);
  if (mode === 'active' && !state.exam) history.replaceState(null, '', '#exam');
  const result = state.history.find((run) => 'result-' + run.end === mode);
  if (result) return results(result);
  menu(mode);
}
