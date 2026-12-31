import {
  EditorView,
  EditorState,
  StateEffect,
  StateField,
  Decoration,
  keymap,
  lineNumbers,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  history,
  defaultKeymap,
  historyKeymap,
  indentWithTab,
  closeBrackets,
  closeBracketsKeymap,
  indentUnit,
  indentOnInput,
  bracketMatching,
  syntaxHighlighting,
  HighlightStyle,
  tags,
  java
} from './codemirror.js';
import { $, icon, esc, prose, dialog, localJdk } from './ui.js';
import { vocabulary } from './guide.js';

let recordings;
async function execute(source, input, trace, onStatus) {
  if (localJdk) {
    const response = await fetch('./api/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source, trace, input })
    });
    if (!response.ok) throw Error(await response.text());
    return response.json();
  }
  if (trace) {
    if (!recordings) {
      const response = await fetch(new URL('./recordings.json', import.meta.url));
      if (!response.ok) throw Error('לא ניתן לטעון את נתוני המעקב. בדקו את החיבור ונסו שוב.');
      recordings = Object.values(await response.json()).flat();
    }
    const found = recordings.find((r) => r.source === source && r.input === input);
    if (!found)
      throw Error(
        'באתר אפשר לעקוב אחרי קוד המקור או הפתרון עם הקלט המקורי. לחצו על ״הרצת קוד״ כדי להריץ את הגרסה שערכתם, או על ״איפוס״ כדי לחזור לדוגמה. מעקב אחרי כל שינוי זמין בגרסה המקומית.'
      );
    return found;
  }
  const { runJava } = await import('./java-web/index.js');
  return runJava(source, input, onStatus);
}

const theme = HighlightStyle.define([
  { tag: [tags.keyword, tags.modifier], color: '#cf9afa' },
  { tag: [tags.typeName, tags.className, tags.standard(tags.variableName)], color: '#7ddaff' },
  { tag: [tags.string, tags.character], color: '#b0e99c' },
  { tag: [tags.number, tags.bool, tags.null], color: '#ffbb80' },
  { tag: tags.comment, color: '#98a8bc', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#ffe0a3' }
]);
const lineEffect = StateEffect.define();
const lineField = StateField.define({
  create: () => Decoration.none,
  update(value, tr) {
    if (tr.docChanged) return Decoration.none;
    const effect = tr.effects.find((e) => e.is(lineEffect));
    if (!effect) return value;
    if (!effect.value) return Decoration.none;
    const { line, error } = effect.value;
    const deco = Decoration.line({ class: error ? 'line-error' : 'line-focus' });
    return Decoration.set([deco.range(tr.state.doc.line(line).from)]);
  },
  provide: (field) => EditorView.decorations.from(field)
});

export function editorShell(method = false) {
  return `<div class="bench">
    <div class="codeCard" id="codeCard">
      <div class="fileBar" dir="ltr">
        <span class="filename">${icon('java', 18)} Main.java</span>
        <div class="fileActions">
          <button id="dictionary" title="מילון הקוד">${icon('book', 16)} מילון הקוד</button>
          <button id="reset" title="איפוס הקוד" aria-label="איפוס הקוד">${icon('reset', 16)} איפוס</button>
          <button id="expand" title="הרחבת העורך" aria-label="הרחבת העורך">${icon('expand', 17)}</button>
        </div>
      </div>
      <div id="source" dir="ltr"></div>
      <label id="stdinWrap" hidden>קלט <input id="stdin" dir="ltr" autocomplete="off"></label>
      <div class="editorActions">
        <button class="btn primary" id="run">${icon('play', 17)} ${method ? 'בדיקת הקוד' : 'הרצת קוד'}</button>
        ${method ? '' : '<button class="btn secondary" id="trace">' + icon('step', 18) + ' צעד־צעד</button>'}
        <span class="shortcut" dir="ltr">${/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'} + Enter</span>
      </div>
    </div>
    <section id="debug" class="panel" hidden></section>
    <section class="panel console">
      <div class="consoleHead">${icon(method ? 'test' : 'terminal', 18)}<h2>${method ? 'תוצאות הבדיקות' : 'פלט'}</h2><span id="status" role="status"></span></div>
      <div id="output" aria-live="polite"></div>
    </section>
  </div>`;
}
function errorHint(message) {
  const tips = [
    [/"?';' expected/, 'בדקו אם חסרה נקודה־פסיק בסוף הפקודה.'],
    [/cannot find symbol/, 'בדקו את האיות, אותיות גדולות וקטנות, והאם המשתנה או השיטה זמינים כאן.'],
    [/incompatible types/, 'השוו בין הטיפוס של הביטוי לטיפוס שמקבל את התוצאה.'],
    [
      /ArrayIndexOutOfBounds|StringIndexOutOfBounds/,
      'האינדקס חורג מהטווח. האינדקס הראשון הוא אפס והאחרון קטן מהאורך באחד.'
    ],
    [/NullPointerException/, 'אחת ההפניות היא null. בדקו איזה עצם נדרש לפני הגישה אליו.'],
    [/StackOverflowError/, 'בדקו אם כל קריאה רקורסיבית מתקרבת למקרה הבסיס.'],
    [/ArithmeticException/, 'בדקו אם פעולת חשבון על מספרים שלמים כוללת חלוקה באפס.'],
    [/missing return/, 'ודאו שכל מסלול בשיטה מחזיר ערך מהטיפוס הנדרש.'],
    [/InputMismatchException|NoSuchElementException/, 'בדקו את סדר ערכי הקלט ואת הטיפוס של כל אחד מהם.'],
    [/not abstract and does not override/, 'השוו את שם השיטה, טיפוסי הפרמטרים והרשאות הגישה לחוזה הממשק.'],
    [/reached end of file|illegal start/, 'בדקו את מיקום הסוגריים ואת סיום הפקודה הקודמת.']
  ];
  return (
    tips.find(([re]) => re.test(message))?.[1] || 'קראו את הודעת השגיאה הראשונה ובדקו גם את השורה שלפניה.'
  );
}

export function mountEditor({ initial, draft, method = false, input, assess, edited, build, reset }) {
  let serial = 0,
    step = 0,
    frames = [],
    busy = false;
  const initialCode = draft.source ?? initial;
  function configure(doc) {
    return EditorState.create({
      doc,
      extensions: [
        lineNumbers(),
        EditorView.lineWrapping,
        history(),
        drawSelection(),
        bracketMatching(),
        indentOnInput(),
        closeBrackets(),
        java(),
        indentUnit.of('    '),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        syntaxHighlighting(theme),
        lineField,
        EditorView.contentAttributes.of({
          'aria-label': 'קוד Java לעריכה',
          spellcheck: 'false',
          autocorrect: 'off',
          autocapitalize: 'off'
        }),
        keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              run(false);
              return true;
            }
          },
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...historyKeymap,
          indentWithTab
        ]),
        EditorView.updateListener.of((update) => {
          if (!update.docChanged) return;
          draft.source = update.state.doc.toString();
          invalidate();
          edited();
        })
      ]
    });
  }
  const view = new EditorView({ parent: $('source'), state: configure(initialCode) });
  const area = $('codeCard');
  const runButton = $('run'),
    traceButton = $('trace');
  function mark(n, error = false) {
    if (!Number.isInteger(n) || n < 1 || n > view.state.doc.lines) n = 0;
    const effects = [lineEffect.of(n ? { line: n, error } : null)];
    if (n) effects.push(EditorView.scrollIntoView(view.state.doc.line(n).from, { y: 'nearest', x: 'start' }));
    view.dispatch({ effects });
  }
  function setBusy(running) {
    busy = running;
    runButton.disabled = busy;
    if (traceButton) traceButton.disabled = busy;
    area.classList.toggle('loading', busy);
  }
  function invalidate() {
    serial++;
    frames = [];
    setBusy(false);
    $('debug').hidden = true;
    $('status').textContent = '';
    $('output').innerHTML =
      `<p class="muted">${method ? 'הריצו את הבדיקות כדי להשוות בין התוצאה שלכם לתוצאה הצפויה.' : 'הריצו את הקוד כדי לראות כאן את התוצאה.'}</p>`;
  }
  invalidate();
  if (input !== undefined) {
    $('stdinWrap').hidden = false;
    $('stdin').value = draft.input ?? input;
    $('stdin').oninput = () => {
      draft.input = $('stdin').value;
      invalidate();
      mark(0);
      edited();
    };
  }
  function showFrame() {
    const frame = frames[step];
    mark(frame.line);
    $('stepTitle').textContent = `צעד ${step + 1} מתוך ${frames.length} · שורה ${frame.line}`;
    $('seek').value = step;
    $('prevStep').disabled = !step;
    $('nextStep').disabled = step === frames.length - 1;
    $('stepLine').textContent = view.state.doc.line(frame.line).text.trim();
    const prior = frames[step - 1];
    const sameFrame = prior && prior.stack.length === frame.stack.length;
    const previous = sameFrame ? prior.vars : {};
    const vars = Object.entries(frame.vars).map(([key, val]) => {
      const old = previous[key];
      const changed = old !== undefined && old !== val;
      const delta = changed ? `<s>${esc(old)}</s> → ` : '';
      return `<code class="${changed ? 'changed' : ''}">${esc(key)} = ${delta}${esc(val)}</code>`;
    });
    $('variables').innerHTML = vars.join('') || '<small dir="rtl">עדיין אין משתנים מקומיים</small>';
    $('stack').textContent = frame.stack.join(' ← ');
  }
  function traceView(data) {
    frames = data.steps;
    step = 0;
    const pane = $('debug');
    pane.hidden = false;
    pane.innerHTML = `${localJdk ? '' : '<small>מעקב שהוקלט ב־JDK לקוד ולקלט האלה</small>'}<div class="row"><strong id="stepTitle"></strong><div class="row">
      <button class="iconButton" id="prevStep" aria-label="צעד קודם">${icon('right')}</button>
      <button class="iconButton" id="nextStep" aria-label="צעד הבא">${icon('left')}</button></div></div>
      <input id="seek" dir="ltr" type="range" min="0" max="${frames.length - 1}" aria-label="בחירת צעד">
      <code class="sample" id="stepLine" dir="ltr"></code>
      <p>ערכים לפני ביצוע השורה</p><div id="variables" dir="ltr"></div>
      <p>מחסנית הקריאות · הקריאה הנוכחית משמאל</p><code id="stack" dir="ltr"></code>
      ${data.truncated ? '<small>מוצגים 180 הצעדים הראשונים.</small>' : ''}`;
    $('seek').oninput = (e) => {
      step = Number(e.target.value);
      showFrame();
    };
    $('nextStep').onclick = () => {
      step++;
      showFrame();
    };
    $('prevStep').onclick = () => {
      step--;
      showFrame();
    };
    showFrame();
  }
  async function run(trace) {
    if (busy) return;
    invalidate();
    mark(0);
    const id = serial;
    const source = view.state.doc.toString();
    const program = build ? build(source) : { source, offset: 0 };
    setBusy(true);
    $('status').className = '';
    $('status').textContent = trace ? 'מכין מעקב…' : 'בהרצה…';
    $('output').innerHTML = '<div class="pulse"></div>';
    try {
      const data = await execute(program.source, $('stdin').value, trace, (message) => {
        if (id === serial) $('status').textContent = message;
      });
      if (id !== serial) return;
      const ok = data.status === 'ok';
      $('status').className = ok ? 'success' : 'error';
      $('status').textContent = ok
        ? trace
          ? 'פלט ההרצה המלאה'
          : 'ההרצה הצליחה'
        : data.status === 'compile'
          ? 'שגיאת הידור'
          : 'שגיאה בזמן הריצה';
      if (!ok) {
        const match = data.output.match(/Main\.java:(\d+)/);
        const line = match ? Number(match[1]) - program.offset : 0;
        const visible = line >= 1 && line <= view.state.doc.lines;
        const label = visible ? `בשורה ${line} בעורך · ` : '';
        if (visible) mark(line, true);
        $('output').innerHTML =
          `<p class="errorText">${label}${errorHint(data.output)}</p><pre dir="ltr">${esc(data.output)}</pre>`;
      } else if (!method) {
        $('output').innerHTML = data.output
          ? `<pre dir="ltr">${esc(data.output)}</pre>`
          : 'התוכנית הסתיימה ללא פלט.';
      }
      if (data.steps?.length) traceView(data);
      assess(data, source);
    } catch (error) {
      if (id !== serial) return;
      $('status').className = 'error';
      $('status').textContent = localJdk ? 'שגיאת חיבור' : trace ? 'אין מעקב זמין' : 'ההרצה לא הושלמה';
      $('output').textContent =
        error instanceof TypeError
          ? localJdk
            ? 'בדקו שהשרת המקומי פועל ונסו שוב.'
            : 'לא ניתן לטעון את מנוע Java. בדקו את החיבור ונסו שוב בדפדפן מעודכן.'
          : error.message;
    } finally {
      if (id === serial) setBusy(false);
    }
  }
  function expand(value) {
    area.classList.toggle('expanded', value);
    document.body.classList.toggle('editorOpen', value);
    $('expand').innerHTML = icon(value ? 'collapse' : 'expand', 17);
    $('expand').title = value ? 'חזרה לשיעור' : 'הרחבת העורך';
    $('expand').setAttribute('aria-label', $('expand').title);
    view.requestMeasure();
  }
  const key = (e) => {
    if (e.key === 'Escape' && area.classList.contains('expanded')) expand(false);
  };
  document.addEventListener('keydown', key);
  $('expand').onclick = () => expand(!area.classList.contains('expanded'));
  runButton.onclick = () => run(false);
  if (traceButton) traceButton.onclick = () => run(true);
  $('dictionary').onclick = () => showDictionary(view.state.doc.toString());
  $('reset').onclick = () => {
    delete draft.source;
    delete draft.input;
    view.setState(configure(initial));
    $('stdin').value = input ?? '';
    invalidate();
    reset();
  };
  return {
    mark,
    code: () => view.state.doc.toString(),
    destroy() {
      serial++;
      document.body.classList.remove('editorOpen');
      document.removeEventListener('keydown', key);
      view.destroy();
    }
  };
}

function showDictionary(source) {
  dialog(
    'מילון הקוד',
    `
    <input id="term" type="search" autocomplete="off" placeholder="חיפוש פקודה, סימן או מושג…" aria-label="חיפוש במילון">
    <label class="timed"><input type="checkbox" id="here" checked> רק מושגים שמופיעים בעורך</label>
    <div id="words"></div>`
  );
  const terms = source.match(/@?[\w$]+(?:\.[\w$]+)*|==|!=|&&|\|\||\+\+|--|\+=|\/\/|[%=;]/g) || [];
  const present = new Set(
    terms.flatMap((term) => [term, ...term.split('.'), term.split('.').slice(0, 2).join('.')])
  );
  function display() {
    const q = $('term').value.trim().toLowerCase();
    const matching = vocabulary.filter(([name, title, body, pattern]) => {
      const applies = pattern ? pattern.test(source) : present.has(name);
      return (!$('here').checked || applies) && [name, title, body].join(' ').toLowerCase().includes(q);
    });
    $('words').innerHTML =
      matching
        .map(
          ([name, title, body]) => `<section>
      <h3><code dir="ltr">${esc(name)}</code> · ${esc(title)}</h3><p>${prose(body)}</p></section>`
        )
        .join('') || '<p class="muted">אין תוצאות בסינון הנוכחי.</p>';
  }
  $('term').oninput = display;
  $('here').onchange = display;
  display();
}
