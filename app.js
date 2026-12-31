import { lessons, units } from './lessons.js';
import { problems } from './problems.js';
import { state, lessonLink, updateProgress } from './state.js';
import { study } from './study.js';
import { practice } from './practice.js';
import { review, recall } from './review.js';
import { exam, finalizeExpired } from './exam.js';
import { $, icon, esc, dialog, pad, localJdk } from './ui.js';
import { initAccount } from './account.js';

const tabs = [
  ['learn', 'book', 'לימוד'],
  ['write', 'code', 'כתיבת קוד'],
  ['exam', 'test', 'מבחני תרגול'],
  ['review', 'review', 'חזרה']
];
$('tabs').innerHTML = tabs
  .map(([key, name, title]) => `<a href="#${key}" data-page="${key}">${icon(name, 20)}${title}</a>`)
  .join('');
$('help').innerHTML = icon('help', 22);
$('openMenu').innerHTML = icon('menu', 22);
$('help').onclick = () =>
  dialog(
    'איך לומדים כאן?',
    `
  <div class="helpText">
    <h3>מתחילים בשיעור קצר</h3>
    <p>קראו את הקוד וכתבו מה הוא ידפיס. אם נתקעתם, בקשו רמז. אחרי ההרצה שנו את השורה לפי המשימה. במילון הקוד תמצאו פירוש למילים ולסימנים שמופיעים בעורך. כשהפלט תואם ליעד, השיעור מסומן כהושלם.</p>
    <h3>עוקבים אחרי הערכים</h3>
    <p>לחצו על ״צעד־צעד״ ועברו בין השורות. הערכים מוצגים לפני ביצוע השורה המסומנת. בחלון הפלט מופיעה התוצאה הסופית.</p>
    <p>${localJdk ? 'הקוד רץ ב־JDK המקומי. הריצו רק קוד שאתם מכירים וסומכים עליו.' : 'הקוד רץ בדפדפן בעזרת TeaVM. הטעינה הראשונה ארוכה מהרגיל. יש הבדלים בתמיכה בספריות Java. מעקב צעד־צעד מציג הרצות JDK מוקלטות לקוד ולקלט של הדוגמה והפתרון. בגרסה המקומית אפשר לעקוב גם אחרי שינויים משלכם.'}</p>
    <h3>מתרגלים לקראת המבחן</h3>
    <p>נסו לכתוב שיטה בלי לפתוח את הפתרון. בסוף יחידה ענו על בוחן של שלוש שאלות. בחזרה תוכלו לתרגל טעויות ולראות מה כדאי ללמוד בהמשך.</p>
    <h3>קיצורי מקלדת ושמירה</h3>
    <p>בעורך, Ctrl+Enter או Cmd+Enter להרצה. לחצו על Esc ואז Tab ליציאה מהעורך. מחוץ לשדות העריכה, חץ שמאלה לשיעור הבא וחץ ימינה לקודם.</p>
    <p>במצב אורח השמירה היא בדפדפן הזה. בכפתור החשבון אפשר להוריד גיבוי ולהעביר אותו למכשיר אחר.${localJdk ? '' : ' לאחר כניסה לחשבון ההתקדמות מסתנכרנת גם בענן.'} איפוס משחזר את קוד הדוגמה והקלט.</p>
  </div>`
  );

$('skip').onclick = (e) => {
  e.preventDefault();
  $('main').focus();
};
function menu(open) {
  $('sidebar').classList.toggle('open', open);
  $('shade').hidden = !open;
  $('openMenu').setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('drawerOpen', open);
  if (open) {
    $('closeMenu').focus();
    $('sidebar').querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
  }
}
$('openMenu').onclick = () => menu(true);
$('shade').onclick = () => menu(false);
let activePage, activeLesson, cleanup;
const filters = [
  { name: 'כל השיעורים', match: () => true },
  { name: 'ניבוי פלט', match: (s) => s.kind === 'predict' },
  { name: 'תיקון באגים', match: (s) => s.kind === 'bug' },
  { name: 'מעקב צעד־צעד', match: (s) => s.trace },
  { name: 'טרם הושלמו', match: (s) => !state.lessons[s.id]?.solved },
  { name: 'נשמרו לחזרה', match: (s) => state.lessons[s.id]?.bookmark }
];
let filter = 0;
function filterMenu(show) {
  if (!$('filters')) return;
  $('filters').hidden = !show;
  $('openFilters').setAttribute('aria-expanded', String(show));
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.filterTools')) filterMenu(false);
});
function sidebar(page, item) {
  const writing = page === 'write';
  const sidebar = $('sidebar');
  const lastScroll = sidebar.scrollTop;
  if (!writing && !filters[filter].match(item)) filter = 0;
  sidebar.innerHTML = `
    <div class="sideHead"><h2>${writing ? 'תרגילי כתיבה' : 'תוכן הקורס'}</h2>
      <button id="closeMenu" class="mobile iconButton" aria-label="סגירת התפריט">${icon('close')}</button>
      <span>${writing ? problems.length + ' תרגילים' : '12 יחידות'}</span>
    </div>
    ${
      writing
        ? ''
        : `<div class="searchTools">
        <label class="search">${icon('search', 17)}<input type="search" id="search" aria-label="חיפוש שיעור או מילת קוד" placeholder="חיפוש נושא או קוד…" autocomplete="off"></label>
        <div class="filterTools"><button id="openFilters" class="iconButton" aria-label="סינון שיעורים" title="סינון שיעורים" aria-expanded="false">${icon('filter', 17)}</button>
        <div class="filters" id="filters" hidden>${filters.map((f, i) => `<button data-filter="${i}" aria-pressed="${i === filter}">${f.name}</button>`).join('')}</div></div></div>`
    }
    <nav id="units" aria-label="בחירת נושא"></nav>`;
  $('closeMenu').onclick = () => {
    menu(false);
    $('openMenu').focus();
  };
  const nav = $('units');
  if (writing) {
    nav.innerHTML = problems
      .map(
        (p, i) =>
          `<a href="#write/${p.id}" data-problem="${p.id}" class="unit" ${item === p ? 'aria-current="page"' : ''}><span class="num">${pad(i + 1)}</span>${esc(p.title)}${icon('check', 16)}</a>`
      )
      .join('');
  } else {
    let expanded = item.unit;
    const line = (
      s
    ) => `<a class="subLink" href="${lessonLink(s)}" data-lesson="${s.id}" ${item === s ? 'aria-current="page"' : ''}>
      <span class="dot">${icon('check', 12)}</span>${esc(s.title)}${state.lessons[s.id]?.bookmark ? icon('bookmark', 13) : ''}</a>`;
    function list() {
      const term = $('search').value.trim().toLowerCase();
      nav.innerHTML =
        units
          .map((name, i) => {
            const n = i + 1,
              open = term || filter || expanded === n;
            const group = lessons.filter(
              (s) =>
                s.unit === n &&
                filters[filter].match(s) &&
                (!term ||
                  [
                    name,
                    s.title,
                    s.source,
                    s.question,
                    s.section,
                    s.kind === 'bug' ? 'באג' : s.kind === 'predict' ? 'ניבוי' : ''
                  ]
                    .join(' ')
                    .toLowerCase()
                    .includes(term))
            );
            if (!group.length) return '';
            return `<div class="unitGroup">
          ${term || filter ? `<h3 class="searchGroup">${esc(name)}</h3>` : `<button data-unit="${n}" aria-expanded="${Boolean(open)}" class="unit ${item.unit === n ? 'selected' : ''}"><span class="num">${pad(n)}</span>${esc(name)}${icon(open ? 'down' : 'left', 15)}</button>`}
          ${open ? `<div class="subList">${group.map(line).join('')}</div>` : ''}
        </div>`;
          })
          .join('') || '<p class="muted empty">אין תוצאות. נסו שם נושא או פקודה אחרת.</p>';
      if (filter)
        nav.insertAdjacentHTML(
          'afterbegin',
          `<button class="resetFilter">${filters[filter].name} ${icon('close', 15)}</button>`
        );
      updateProgress();
    }
    function selectFilter(i) {
      filter = i;
      for (const el of $('filters').children)
        el.setAttribute('aria-pressed', Number(el.dataset.filter) === filter);
      filterMenu(false);
      list();
    }
    list();
    $('openFilters').onclick = () => filterMenu($('filters').hidden);
    $('filters').onclick = (e) => {
      const b = e.target.closest('[data-filter]');
      if (b) selectFilter(Number(b.dataset.filter));
    };
    $('search').oninput = list;
    nav.onclick = (e) => {
      if (e.target.closest('.resetFilter')) return selectFilter(0);
      const b = e.target.closest('button[data-unit]');
      if (!b) return;
      const n = Number(b.dataset.unit);
      expanded = n === expanded ? 0 : n;
      list();
      nav.querySelector('[data-unit="' + n + '"]').focus({ preventScroll: true });
    };
  }
  sidebar.onclick = (e) => {
    if (e.target.closest('a')) menu(false);
  };
  sidebar.scrollTop = lastScroll;
  const active = nav.querySelector('[aria-current]');
  if (active && active.getBoundingClientRect().bottom > innerHeight)
    active.scrollIntoView({ block: 'nearest' });
  if (active && active.getBoundingClientRect().top < sidebar.getBoundingClientRect().top)
    sidebar.scrollTop = active.offsetTop - 120;
}

function route() {
  cleanup?.();
  cleanup = null;
  menu(false);
  $('modal').close();
  let [page, slug] = location.hash.slice(1).split('/');
  if (/^slide-\d+$/.test(page)) {
    const old = lessons.find((s) => s.legacyIndex === Number(page.slice(6)) - 1);
    if (old) {
      page = 'learn';
      slug = old.id;
      history.replaceState(null, '', lessonLink(old));
    }
  }
  if (!['write', 'exam', 'review', 'recall'].includes(page)) page = 'learn';
  if (page !== 'exam') finalizeExpired();
  activePage = page;
  const side = page === 'learn' || page === 'write';
  $('shell').classList.toggle('full', !side);
  $('sidebar').hidden = $('openMenu').hidden = !side;
  const selected = page === 'recall' ? 'review' : page;
  for (const tab of $('tabs').children) {
    if (tab.dataset.page === selected) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
  activeLesson = lessons.find((s) => s.id === (slug || state.last)) || lessons[0];
  if (page === 'learn') {
    sidebar(page, activeLesson);
    cleanup = study(activeLesson);
  } else if (page === 'write') {
    const p = problems.find((p) => p.id === (slug || state.problem)) || problems[0];
    sidebar(page, p);
    cleanup = practice(p);
  } else if (page === 'exam') {
    cleanup = exam(slug);
  } else if (page === 'recall') recall(activeLesson);
  else review();
  updateProgress();
  window.scrollTo(0, 0);
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('filters') && !$('filters').hidden) {
    filterMenu(false);
    $('openFilters').focus();
    return;
  }
  if (e.key === 'Escape' && $('sidebar').classList.contains('open')) {
    menu(false);
    $('openMenu').focus();
    return;
  }
  if (
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    e.defaultPrevented ||
    e.target.closest('textarea,input,select,button,[contenteditable]') ||
    $('modal').open ||
    document.body.classList.contains('drawerOpen')
  )
    return;
  if (activePage === 'learn' && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    const next = lessons[lessons.indexOf(activeLesson) + (e.key === 'ArrowLeft' ? 1 : -1)];
    if (next) {
      e.preventDefault();
      location.hash = lessonLink(next);
    }
  }
});
window.addEventListener('hashchange', route);
window.addEventListener('resize', () => {
  if (innerWidth > 950) menu(false);
});
route();
initAccount(route);
