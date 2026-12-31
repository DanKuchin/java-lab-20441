// sandbox.html supplies TeaVM's load() in this disposable worker.
const maxOutput = 32768;
const reply = (status, output) => postMessage({ status, output: output.slice(0, maxOutput) });

self.onmessage = async ({ data }) => {
  self.onmessage = null;
  const { compiler, sdk, classlib, source, input } = data;
  let started = false;
  let output = '';
  const diagnostics = [];
  function write(codeUnit) {
    if (output.length === maxOutput) throw new RangeError('Output limit');
    output += String.fromCharCode(codeUnit);
  }
  try {
    const library = await load(compiler);
    const javac = library.exports.createCompiler();
    javac.setSdk(new Int8Array(sdk.buffer));
    javac.setTeaVMClasslib(new Int8Array(classlib.buffer));
    javac.onDiagnostic((d) => {
      if (d.severity !== 'error' || diagnostics.length > 12) return;
      const line = d.lineNumber;
      const code = source.split('\n')[line - 1] || '';
      const marker = code && d.columnNumber > 0 && d.columnNumber < 256
        ? '\n' + code + '\n' + ' '.repeat(d.columnNumber - 1) + '^' : '';
      diagnostics.push((d.fileName || 'Main.java') + ':' + line + ': error: ' + d.message + marker);
    });
    javac.addSourceFile('Main.java', withCourseLibraries(javac, source, input));
    if (!javac.compile()) return reply('compile', diagnostics.join('\n') || 'Java compilation failed.');
    if (!javac.detectMainClasses().includes('Main'))
      return reply('compile', 'Main.java: missing public static void main(String[] args)');
    const generated = await javac.generateWebAssembly({ mainClass: 'Main', outputName: 'app', strictMode: true });
    if (!generated) return reply('compile', diagnostics.join('\n') || 'הקוד משתמש בתכונה שאינה נתמכת בדפדפן.');
    const app = await load(javac.getWebAssemblyOutputFile('app.wasm'), {
      installImports(imports) {
        imports.teavmConsole.putcharStdout = write;
        imports.teavmConsole.putcharStderr = write;
      }
    });
    postMessage('running');
    started = true;
    await app.exports.main([]);
    reply('ok', output);
  } catch (error) {
    if (!started) {
      const message = error instanceof WebAssembly.CompileError
        ? 'יש לעדכן את הדפדפן לגרסה שתומכת ב־WebAssembly GC.'
        : 'ההידור בדפדפן נכשל. ייתכן שהקוד דורש את גרסת ה־JDK המקומית.';
      return reply('runtime', message);
    }
    if (output.length === maxOutput)
      return reply('runtime', 'ההרצה נעצרה בגלל מגבלת הפלט. בדקו את תנאי העצירה.');
    const raw = String(error);
    const javaError = [
      [/array (element access )?out of bounds/i, 'java.lang.ArrayIndexOutOfBoundsException'],
      [/divide by zero|division by zero|remainder by zero/i, 'java.lang.ArithmeticException: / by zero'],
      [/null (function|reference|struct|array)|dereferencing a null/i, 'java.lang.NullPointerException'],
      [/call stack|stack overflow/i, 'java.lang.StackOverflowError']
    ].find(([pattern]) => pattern.test(raw))?.[1];
    reply('runtime', [output, javaError || raw].filter(Boolean).join('\n'));
  }
};

// This TeaVM class library omits Scanner and ignores Random's seed. Supply
// only the two course adapters. Leave the submitted code's line numbers intact.
function withCourseLibraries(javac, source, input) {
  const adapters = [];
  if (/\bScanner\b/.test(source)) {
    adapters.push('Scanner');
    javac.addSourceFile('Scanner.java', scanner(input));
  }
  if (/\bRandom\b/.test(source)) {
    adapters.push('Random');
    javac.addSourceFile('Random.java', seededRandom);
  }
  if (!adapters.length) return source;
  // Exclude comments, strings and character literals from package remapping.
  const token = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"""[\s\S]*?"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\bjava\.util\.(Scanner|Random)\b|\bimport[ \t]+java\.util\.\*[ \t]*;/g;
  return source.replace(token, (text, name) => {
    if (name) return 'course.' + name;
    if (text.startsWith('import')) return text + adapters.map((a) => ' import course.' + a + ';').join('');
    return text;
  });
}

function scanner(input) {
  return `package course;
public class Scanner {
    private final String text;
    private int at;
    public Scanner(java.io.InputStream in) { this(${JSON.stringify(input)}); }
    public Scanner(String data) { text = data; }

    private int first() {
        int i = at;
        while (i < text.length() && Character.isWhitespace(text.charAt(i))) i++;
        return i;
    }

    public boolean hasNext() { return first() < text.length(); }
    public String next() {
        int i = first();
        if (i == text.length()) throw new java.util.NoSuchElementException();
        at = i + 1;
        while (at < text.length() && !Character.isWhitespace(text.charAt(at))) at++;
        return text.substring(i, at);
    }
    public int nextInt() { return Integer.parseInt(next()); }
    public long nextLong() { return Long.parseLong(next()); }
    public double nextDouble() { return Double.parseDouble(next()); }
    public boolean hasNextInt() {
        int saved = at;
        try { nextInt(); return true; }
        catch (RuntimeException e) { return false; }
        finally { at = saved; }
    }
    public boolean hasNextLine() { return at < text.length(); }
    public String nextLine() {
        int i = at;
        if (i == text.length()) throw new java.util.NoSuchElementException();
        while (at < text.length() && text.charAt(at) != 10 && text.charAt(at) != 13) at++;
        String result = text.substring(i, at);
        if (at < text.length() && text.charAt(at) == 13) at++;
        if (at < text.length() && text.charAt(at) == 10) at++;
        return result;
    }
    public void close() {}
}`;
}

// Single-threaded implementation of the java.util.Random sequence specified
// in the Java SE API, including rejection sampling for non-power-of-two bounds.
const seededRandom = `package course;
public class Random {
    private static final long MULT = 25214903917L, MASK = (1L << 48) - 1;
    private long state;
    public Random(long seed) { setSeed(seed); }
    public Random() { this(System.nanoTime()); }
    public void setSeed(long seed) { state = (seed ^ MULT) & MASK; }
    protected int next(int bits) {
        state = (state * MULT + 11) & MASK;
        return (int) (state >>> (48 - bits));
    }
    public int nextInt() { return next(32); }
    public int nextInt(int bound) {
        if (bound <= 0) throw new IllegalArgumentException();
        int sample = next(31);
        if ((bound & (bound - 1)) == 0) return (int) (((long) sample * bound) >>> 31);
        int remainder = sample % bound;
        while (sample - remainder > Integer.MAX_VALUE - (bound - 1)) {
            sample = next(31);
            remainder = sample % bound;
        }
        return remainder;
    }
    public double nextDouble() { return (((long) next(26) << 27) + next(27)) / 9007199254740992.0; }
    public boolean nextBoolean() { return next(1) != 0; }
}`;
