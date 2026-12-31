export const $ = (id) => document.getElementById(id);
export const esc = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
export const pad = (n) => String(n).padStart(2, '0');
export const localJdk = document.documentElement.hasAttribute('data-local');
const icons = {
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a7.5 5 0 0 1 15 0v2"/>',
  cloud: '<path d="M6 18H5a4 4 0 0 1-.4-8 7 7 0 0 1 13.8-1A4.6 4.6 0 0 1 19 18h-2M9 16l2 2 4-5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  upload: '<path d="M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  book: '<path d="M12 6C9 4 6 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  test: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="white"/><path d="m9 13 2 2 4-5"/>',
  review: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01"/>',
  filter:
    '<path d="M3 7h10m4 0h4M3 17h4m4 0h10"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  bookmark: '<path d="M5 5q0-2 2-2h10q2 0 2 2v16l-7-4-7 4z"/>',
  left: '<path d="m14 6-6 6 6 6"/>',
  right: '<path d="m10 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  next: '<path d="M20 12H4m7 7-7-7 7-7"/>',
  back: '<path d="M4 12h16m-7 7 7-7-7-7"/>',
  play: '<path fill="currentColor" stroke="none" d="M5 5q0-3 3-1l12 7q2 1 0 2L8 20q-3 2-3-1z"/>',
  step: '<path d="M3 9a9 9 0 1 0 3-4m-3 0v4h4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>',
  reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  collapse: '<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
  terminal: '<path d="m4 6 6 6-6 6m9-1h7"/>',
  java: '<path d="M4 11h13v3a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zm13 1h2a3 3 0 0 1 0 6h-3M8 8c-3-3 3-3 0-6m5 6c-3-3 3-3 0-6"/>',
  eye: '<path d="M2 12q10-16 20 0-10 16-20 0z"/><circle cx="12" cy="12" r="3"/>',
  bulb: '<path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4"/>',
  edit: '<path d="m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4"/>',
  check: '<path d="M4 13l5 5L20 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  flag: '<path d="M5 21V4q4-2 7 0t8 0v10q-4 2-8 0t-7 0"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V5q0-2-2-2H5q-2 0-2 2v9q0 2 2 2h3"/>',
  star: '<path d="m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/>',
  keyboard:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1m4 0h.1m4 0h.1m4 0h.1M6 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8"/>'
};
export const icon = (name, size = 19) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;

// Isolate code and operators so that punctuation keeps its order in Hebrew.
export function prose(value) {
  const expression =
    /`([^`]+)`|(?:[A-Za-z_$][\w$]*(?:\.[\w$]+)*(?:\[\w*\]|\([^()]*\))?|\d+(?:\.\d+)?)(?: *(?:==|!=|>=|<=|&&|\|\||[><=+*/%-]) *(?:[A-Za-z0-9.$_]+|"[^"]*"))*|==|!=|>=|<=|\+\+|&&|\|\|/g;
  let html = '',
    end = 0;
  for (const m of value.matchAll(expression)) {
    html += esc(value.slice(end, m.index)) + '<bdi dir="ltr">' + esc(m[1] ?? m[0]) + '</bdi>';
    end = m.index + m[0].length;
  }
  return html + esc(value.slice(end));
}
export function dialog(title, body) {
  const el = $('modal');
  el.innerHTML = `<div class="dialogHead"><h2 id="dialogTitle">${esc(title)}</h2><button class="iconButton" aria-label="סגירה" id="dismiss">${icon('close')}</button></div>${body}`;
  $('dismiss').onclick = () => el.close();
  el.showModal();
  el.scrollTop = 0;
  return el;
}
export function flash(el, message, success) {
  el.textContent = message;
  el.className = message ? 'feedback ' + (success ? 'pass' : 'retry') : '';
}
