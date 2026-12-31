// The browser downloads only our own static files. A separate, opaque-origin
// frame creates a disposable worker, so Java has no access to account storage.
const here = (file) => new URL(file, import.meta.url);
let resources;
let cancel;
const runtime = (output) => ({ status: 'runtime', output, steps: [] });

async function fetchEngine() {
  const files = [
    'compiler.wasm-runtime.js', 'worker.js', 'compiler.wasm',
    'compile-classlib-teavm.bin', 'runtime-classlib-teavm.bin'
  ];
  const signal = AbortSignal.timeout(60000);
  return Promise.all(files.map(async (file) => {
    const response = await fetch(here(file), { signal, credentials: 'omit' });
    if (!response.ok) throw new Error(file);
    return file.endsWith('.js') ? response.text() : new Int8Array(await response.arrayBuffer());
  }));
}

export async function runJava(source, input = '', onStatus) {
  if (typeof WebAssembly !== 'object' || !window.Worker || !window.MessageChannel)
    return runtime('להרצת Java יש לפתוח את האתר בדפדפן עדכני שתומך ב־WebAssembly.');
  if (source.length + input.length > 64000) return runtime('הקוד או הקלט ארוכים מדי.');
  if (!resources) onStatus?.('מוריד את מהדר Java לדפדפן…');
  let files;
  try {
    resources ??= fetchEngine();
    files = await resources;
  } catch {
    resources = null;
    return runtime('הורדת מהדר Java נכשלה. בדקו את החיבור לרשת ונסו שוב.');
  }

  cancel?.();
  onStatus?.('מהדר את הקוד…');
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.title = 'הרצת Java';
    frame.referrerPolicy = 'no-referrer';
    const { port1, port2 } = new MessageChannel();
    let timer;
    function finish(result) {
      clearTimeout(timer);
      port1.close();
      frame.remove();
      cancel = null;
      resolve(result);
    }
    cancel = () => finish(runtime('ההרצה הקודמת הופסקה.'));
    timer = setTimeout(() => finish(runtime('ההידור נמשך זמן רב מדי. נסו להריץ שוב בדפדפן עדכני.')), 30000);
    let running = false;
    port1.onmessage = ({ data }) => {
      if (data === 'running' && !running) {
        running = true;
        clearTimeout(timer);
        timer = setTimeout(() => finish(runtime('ההרצה נעצרה אחרי 6 שניות. בדקו אם יש לולאה אינסופית.')), 6000);
        onStatus?.('מריץ בדפדפן…');
      } else if (typeof data?.output === 'string' && ['compile', 'runtime', 'ok'].includes(data.status)) {
        finish({ status: data.status, output: data.output.slice(0, 33000), steps: [] });
      }
    };
    frame.addEventListener('load', () => {
      // The sandbox has an opaque origin. Use a private port for all data.
      frame.contentWindow.postMessage('start', '*', [port2]);
      port1.postMessage({ files, source, input });
    }, { once: true });
    frame.src = here('sandbox.html');
    document.body.append(frame);
  });
}
