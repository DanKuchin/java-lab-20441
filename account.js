import { $, dialog, esc, icon, localJdk } from './ui.js';
import { snapshot, switchProgress, cachedProgress, forgetCache, isNewerTabSave } from './state.js';
import { normalizeProgress, mergeProgress } from './progress.js';

const namespace = 'java-notebook-20441-v2';
const rememberKey = namespace + ':session';
const deviceKey = namespace + ':device';
const prefix = namespace + '-backup-';
const backupVersion = 1;
const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
function remember(key, value) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {}
}
const device = read(deviceKey) || crypto.randomUUID();
const dataKey = prefix + device;
const hasWork = (data) =>
  Boolean(
    Object.keys(data.lessons).length ||
    Object.keys(data.problems).length ||
    data.history.length ||
    data.exam ||
    data.goal ||
    data.problem ||
    (data.last && data.last !== 'output')
  );
const count = (data) => Object.values(data.lessons).filter((s) => s.solved).length;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

let sdk,
  profile,
  render,
  uploadTimer,
  refreshing,
  waitingForLogin = false;
let status = '',
  problem = false;

// Loaded only after the account panel is opened or the user opted in on a
// previous visit. Never load remote scripts in the native JDK application.
async function provider() {
  if (localJdk) throw Error();
  if (!sdk)
    sdk = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const fail = () => {
        clearTimeout(timer);
        script.remove();
        sdk = null;
        reject(Error());
      };
      const timer = setTimeout(fail, 15000);
      script.onload = () => {
        clearTimeout(timer);
        if (window.puter?.auth && window.puter.kv) resolve(window.puter);
        else fail();
      };
      script.onerror = fail;
      script.src = 'https://js.puter.com/v2/';
      document.head.append(script);
    });
  return sdk;
}

function showStatus(message = '', isError = false) {
  status = message;
  problem = isError;
  const button = $('account');
  const label = localJdk ? 'גיבוי' : profile ? 'החשבון שלי' : 'כניסה';
  button.classList.toggle('connected', Boolean(profile));
  button.classList.toggle('syncError', problem);
  button.title = localJdk ? 'גיבוי והעברה' : label + ' וגיבוי' + (message ? ' · ' + message : '');
  button.setAttribute('aria-label', button.title);
  button.innerHTML =
    icon(localJdk ? 'download' : profile ? 'cloud' : 'person', 18) +
    '<span>' +
    label +
    '</span>' +
    (problem ? '<b aria-hidden="true">!</b>' : '');
  const line = $('syncStatus');
  if (line) {
    line.textContent = message;
    line.className = isError ? 'error' : 'muted';
  }
}

function notice(text, action, handler) {
  const bar = $('syncNotice');
  bar.hidden = !text;
  bar.textContent = text || '';
  if (action) {
    const b = document.createElement('button');
    b.className = 'textBtn';
    b.textContent = action;
    b.onclick = handler;
    bar.append(b);
  }
}

function activate(data, uid) {
  switchProgress(data, uid);
  notice('');
  render();
}

function scheduleUpload() {
  const user = profile;
  if (!user) return;
  user.dirty = true;
  clearTimeout(uploadTimer);
  showStatus('השינויים ממתינים לסנכרון');
  uploadTimer = setTimeout(() => upload(user), 1500);
}

// Use a separate snapshot per browser. A slow connection on a second device
// cannot overwrite the first device's changes. Clocks merge edits per field.
async function upload(user) {
  if (!user || user !== profile) return;
  if (user.writing) return user.writing;
  clearTimeout(uploadTimer);
  if (!user.dirty) return;
  user.writing = (async () => {
    try {
      while (user === profile && user.dirty) {
        showStatus('שומר בענן…');
        const body = JSON.stringify(snapshot());
        if (new Blob([body]).size > 390000) {
          showStatus('המחברת גדולה מדי לסנכרון. הורידו גיבוי וקצרו טיוטות ארוכות.', true);
          return;
        }
        if (!user.api.auth.isSignedIn() || read(rememberKey) !== user.id) throw Error();
        if ((await user.api.kv.set(dataKey, body, { disableSharing: true })) !== true) throw Error();
        if (profile !== user) return;
        user.dirty = body !== JSON.stringify(snapshot());
        if (!user.dirty) showStatus('ההתקדמות נשמרה בענן');
      }
    } catch {
      if (profile === user)
        showStatus('הסנכרון נכשל. השינויים ממתינים במכשיר הזה. בדקו את החיבור ונסו שוב.', true);
    } finally {
      user.writing = null;
    }
  })();
  await user.writing;
  user.writing = null;
}

async function remoteProgress(api) {
  if (!api.auth.isSignedIn()) throw Error();
  const items = await api.kv.list(prefix + '*', true);
  if (!Array.isArray(items)) throw Error();
  let result = normalizeProgress({});
  for (const item of items) {
    if (!item.key.startsWith(prefix)) continue;
    const data = typeof item.value === 'string' ? JSON.parse(item.value) : item.value;
    if (!data?.lessons || !data.problems) throw Error();
    result = mergeProgress(result, data);
  }
  return result;
}

async function refresh(apply = false) {
  const user = profile;
  if (!user || refreshing === user) return;
  refreshing = user;
  showStatus('בודק שינויים בענן…');
  try {
    const remote = await remoteProgress(user.api);
    if (user !== profile) return;
    const next = mergeProgress(snapshot(), remote);
    if (!same(snapshot(), next)) {
      if (apply) activate(next, user.id);
      else {
        notice('נמצאו שינויים ממכשיר אחר.', 'עדכון המחברת', () => refresh(true));
        showStatus('יש שינויים בענן. לחצו על ״סנכרון עכשיו״ כדי לטעון אותם.');
        return;
      }
    } else notice('');
    if (!same(snapshot(), remote)) user.dirty = true;
    if (user.dirty) await upload(user);
    else showStatus('המחברת מעודכנת');
  } catch {
    if (user === profile) showStatus('אי אפשר לקרוא את המחברת בענן כרגע. נסו לסנכרן שוב.', true);
  } finally {
    if (refreshing === user) refreshing = null;
  }
}

async function connect(api, copyGuest, automatic = false) {
  const info = await api.auth.getUser();
  if (!info?.uuid || info.is_temp) throw Error();
  const id = String(info.uuid);
  if (automatic && read(rememberKey) !== id) throw Error();
  const remote = await remoteProgress(api);
  let data = mergeProgress(cachedProgress(id), remote);
  if (copyGuest) data = mergeProgress(data, snapshot());
  const user = { id, api, name: info.username || 'חשבון Puter', dirty: false };
  remember(deviceKey, device);
  remember(rememberKey, id);
  profile = user;
  activate(data, id);
  showStatus('המחברת מעודכנת');
  if (!same(remote, snapshot())) {
    user.dirty = true;
    await upload(user);
  }
  if (profile === user && !automatic) accountPanel();
}

async function signIn(api) {
  if (waitingForLogin || profile) return;
  const copy = Boolean($('moveGuest')?.checked);
  waitingForLogin = true;
  $('signIn').disabled = true;
  showStatus('השלימו את הכניסה בחלון של Puter.');
  try {
    await api.auth.signIn({ attempt_temp_user_creation: false, request_auth: true });
    showStatus('פותח את המחברת שלכם…');
    await connect(api, copy);
  } catch (e) {
    const cancelled = e?.error === 'auth_window_closed';
    showStatus(
      cancelled
        ? 'חלון הכניסה נסגר. אפשר להמשיך כאורחים.'
        : e?.error === 'popup_blocked'
          ? 'אפשרו חלונות קופצים לאתר ולחצו שוב על כניסה.'
          : 'הכניסה או טעינת המחברת נכשלה. ההתקדמות במצב אורח נשמרה בנפרד. אפשר לנסות שוב.',
      !cancelled
    );
  } finally {
    waitingForLogin = false;
    if ($('signIn')) $('signIn').disabled = false;
  }
}

async function logout() {
  const user = profile;
  if (!user) return;
  $('signOut').disabled = true;
  await upload(user);
  if (profile !== user) return;
  if (
    user.dirty &&
    !confirm('נשארו שינויים שלא סונכרנו. הם יישמרו בדפדפן עבור החשבון הזה. להתנתק בכל זאת?')
  ) {
    $('signOut').disabled = false;
    return;
  }
  clearTimeout(uploadTimer);
  profile = null;
  remember(rememberKey, null);
  if (!user.dirty) forgetCache(user.id);
  activate(cachedProgress(''), '');
  showStatus();
  try {
    await user.api.auth.signOut();
  } catch {
    showStatus('בדקו את מצב הכניסה גם באתר Puter.', true);
  }
}

function download() {
  const backup = { app: namespace, version: backupVersion, savedAt: Date.now(), data: snapshot() };
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'java-progress-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

async function importFile(file) {
  if (!file) return;
  const destination = profile;
  try {
    if (file.size > 5000000) throw Error();
    const value = JSON.parse(await file.text());
    if (
      value?.app !== namespace ||
      value.version !== backupVersion ||
      !value.data?.lessons ||
      !value.data?.problems
    )
      throw Error();
    const data = normalizeProgress(value.data);
    if (destination !== profile || !$('backupMessage')) return;
    if (
      !confirm(
        'הגיבוי כולל ' +
          count(data) +
          ' שיעורים שהושלמו ו־' +
          data.history.length +
          ' מבחנים. למזג את הגיבוי עם המחברת ' +
          (profile ? 'בחשבון ובענן' : 'בדפדפן הזה') +
          '? במקרה של התנגשות יישמר השינוי האחרון בכל שדה. ייבאו רק גיבוי ממקור מוכר.'
      )
    )
      return;
    activate(mergeProgress(snapshot(), data), profile?.id || '');
    if (profile) scheduleUpload();
    notice('הגיבוי מוזג עם המחברת.', 'סגירה', () => notice(''));
  } catch {
    if ($('backupMessage'))
      $('backupMessage').textContent = 'לא ניתן לייבא את הקובץ. בחרו גיבוי JSON של מחברת Java עד 5 מגה־בייט.';
  }
}

function accountPanel() {
  const user = profile;
  const login = `
    <h3>ללמוד גם ממכשיר אחר</h3>
    <p>בחרו בחלון של <bdi>Puter</bdi> חשבון <bdi>Google</bdi>,‏ <bdi>Microsoft</bdi> או <bdi>Apple</bdi>. בכל מכשיר נכנסים עם אותו חשבון.</p>
    ${hasWork(snapshot()) ? '<label class="moveProgress"><input id="moveGuest" type="checkbox" checked> למזג את התרגול שלי במצב אורח עם החשבון</label>' : ''}
    <button id="signIn" class="btn primary" disabled>${icon('person')}כניסה או הרשמה דרך Puter</button>
    <small>אחרי הכניסה, הקוד, ההערות, ההתקדמות והציונים יישמרו בחשבון שלכם ב־Puter וגם בדפדפן. עותק האורח נשאר במכשיר. אפשר לסגור ולהמשיך כאורחים.</small>
    <a class="textBtn" target="_blank" rel="noreferrer" href="https://puter.com/privacy">מדיניות הפרטיות של Puter</a>`;
  const connected = user
    ? `
    <h3>המחברת של <bdi>${esc(user.name)}</bdi></h3>
    <p>הקוד, ההסברים והציונים מסתנכרנים עם החשבון שלכם ב־<bdi>Puter</bdi>. התנתקות מחזירה למחברת האורח במכשיר הזה.</p>
    <div class="accountButtons"><button id="syncNow" class="btn primary">${icon('cloud')}סנכרון עכשיו</button>
    <button id="signOut" class="btn outline">התנתקות</button></div>`
    : '';
  dialog(
    localJdk ? 'גיבוי והעברה' : 'חשבון וגיבוי',
    `
    <section class="accountPanel">
      ${localJdk ? '<p>הגרסה המקומית שומרת את המחברת בדפדפן הזה. להמשך באתר, הורידו כאן גיבוי, פתחו <a class="textBtn" href="https://dankuchin.github.io/java-lab-20441/" target="_blank" rel="noreferrer">את הגרסה המקוונת</a> ובחרו ״ייבוא גיבוי״ בתפריט החשבון.</p>' : user ? connected : login}
      <p id="syncStatus" role="status"></p>
      <div class="backupPanel">
        <h3>${user || localJdk ? 'עותק גיבוי' : 'המחברת בדפדפן הזה'}</h3>
        <p>${count(snapshot())} שיעורים הושלמו · ${snapshot().history.length} מבחנים נשמרו</p>
        <div class="accountButtons">
          <button class="btn outline" id="exportProgress">${icon('download', 17)}הורדת גיבוי</button>
          <button class="btn outline" id="importProgress">${icon('upload', 17)}ייבוא גיבוי</button>
          <input type="file" accept=".json,application/json" hidden id="backupFile">
        </div>
        <small>קובץ הגיבוי כולל גם קוד ותשובות אישיות. שמרו אותו במקום פרטי.</small>
        <p class="error" role="status" id="backupMessage"></p>
      </div>
    </section>`
  );
  showStatus(status, problem);
  $('exportProgress').onclick = download;
  $('importProgress').onclick = () => $('backupFile').click();
  $('backupFile').onchange = (e) => {
    importFile(e.target.files[0]);
    e.target.value = '';
  };
  if (localJdk) return;
  if (user) {
    $('syncNow').onclick = () => refresh(true);
    $('signOut').onclick = logout;
  } else {
    const button = $('signIn');
    provider()
      .then((api) => {
        button.disabled = waitingForLogin;
        button.onclick = () => signIn(api);
      })
      .catch(() => {
        showStatus('שירות הכניסה לא זמין. אפשר להמשיך כאורחים או לנסות שוב.', true);
        button.textContent = 'ניסיון חוזר';
        button.disabled = false;
        button.onclick = accountPanel;
      });
  }
}

export async function initAccount(route) {
  render = route;
  $('account').onclick = accountPanel;
  showStatus();
  window.addEventListener('storage', (e) => {
    if (e.key === rememberKey && profile && profile.id !== e.newValue) return location.reload();
    if (isNewerTabSave(e)) {
      notice('נשמרו שינויים בכרטיסייה אחרת.', 'עדכון המחברת', () => activate(snapshot(), profile?.id || ''));
    }
  });
  if (localJdk) return;
  window.addEventListener('notebookchange', scheduleUpload);
  window.addEventListener('online', () => refresh());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) upload(profile);
    else if (profile) refresh();
  });
  if (!read(rememberKey)) return;
  waitingForLogin = true;
  showStatus('מתחבר לחשבון…');
  notice('טוען את החשבון. עד שהחיבור יושלם, השינויים יישמרו במחברת האורח.');
  try {
    const api = await provider();
    if (!api.auth.isSignedIn()) throw Error();
    await connect(api, false, true);
  } catch {
    notice('מצב אורח · החשבון לא מחובר.', 'כניסה מחדש', accountPanel);
    showStatus('לא ניתן לשחזר את החיבור לחשבון. אפשר להיכנס שוב או להמשיך כאורחים.', true);
  } finally {
    waitingForLogin = false;
    if ($('signIn')) $('signIn').disabled = false;
  }
}
