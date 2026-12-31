// Each example expands to an ordinary, editable Main.java file.
export const units = [
  'מבנה התוכנית', 'טיפוסים ותנאים', 'מחלקות בספרייה', 'בניית מחלקות',
  'לולאות', 'מערכים', 'ירושה', 'פולימורפיזם', 'יעילות אלגוריתמים',
  'רקורסיה', 'רשימות מקושרות', 'מחסנית, תור ועץ'
];
export const lessons = [];

function indent(text, width) {
  return text.split('\n').map(line => line ? ' '.repeat(width) + line : '').join('\n');
}

// IDs stay stable when lessons move. legacyIndex links saved work from the first edition.
function slide({ body, edits, imports = '', defs = '', kind = 'lesson', trace = false, ...lesson }) {
  const source = [
    imports && imports + '\n',
    'public class Main {',
    defs && indent(defs, 4) + '\n',
    '    public static void main(String[] args) {',
    indent(body, 8),
    '    }',
    '}'
  ].filter(Boolean).join('\n');
  const line = source.split('\n').findIndex(row => row.trim() === lesson.focus) + 1;
  if (!line) throw new Error('Missing focus line in ' + lesson.id);
  let solution = source;
  for (const [before, after] of edits) {
    if (!solution.includes(before)) throw new Error('Missing edit in ' + lesson.id);
    solution = solution.replace(before, after);
  }
  lessons.push({ ...lesson, source, solution, line, kind, trace });
}

// Unit 1
slide({
  id: 'output', legacyIndex: 0, unit: 1, section: '1.2', kind: 'predict',
  title: 'הדפסה למסך',
  question: 'כמה שורות יודפסו?',
  body: `System.out.print("Hello");
System.out.println(" Java");`,
  focus: 'System.out.print("Hello");',
  hint: 'השוו בין השמות של שתי פקודות ההדפסה. שימו לב גם לרווח שבתוך המירכאות.',
  rule: 'הפקודה print משאירה את הסמן בסוף הטקסט, ולכן ההדפסה הבאה ממשיכה באותה שורה. הפקודה println עוברת לשורה הבאה בסיום ההדפסה.',
  change: 'החליפו את print בקריאה הראשונה ב־println. היכן מופיעה עכשיו המילה Java?',
  edits: [['.print(', '.println(']],
  reason: 'הקריאה הראשונה ל־println מעבירה את הסמן לשורה הבאה, ולכן Java מופיעה בשורה השנייה אחרי רווח.',
  expected: 'Hello Java', changed: 'Hello\n Java'
});

slide({
  id: 'entry', unit: 1, section: '1.2', trace: true,
  title: 'נקודת הכניסה',
  question: 'איזו הודעה תופיע ראשונה?',
  defs: `static void start() {
    System.out.println("Go");
}`,
  body: `System.out.println("Ready");
start();`,
  focus: 'start();',
  hint: 'מצאו את גוף השיטה main בין הסוגריים המסולסלים. מהי הפקודה הראשונה בו?',
  rule: 'בכל הדוגמאות כאן הריצה מתחילה בשיטה main. הפקודות שבתוך start מתבצעות רק כשקוראים לה, גם אם הגדרנו אותה בראש הקובץ.',
  change: 'העבירו את הקריאה start() לתחילת main, לפני ההדפסה. מה השתנה בסדר ההודעות?',
  edits: [['System.out.println("Ready");\n        start();', 'start();\n        System.out.println("Ready");']],
  reason: 'הקריאה ל־start מתבצעת עכשיו לפני ההדפסה ב־main, ולכן Go מופיעה לפני Ready.',
  expected: 'Ready\nGo', changed: 'Go\nReady'
});

slide({
  id: 'compile', legacyIndex: 1, unit: 1, section: '1.3–1.4', kind: 'bug',
  title: 'שגיאת הידור',
  question: 'למה התוכנית לא מגיעה להדפסה?',
  body: `int score = 8
System.out.println(score);`,
  focus: 'int score = 8',
  hint: 'השוו את התו האחרון בשתי השורות שבתוך main.',
  rule: 'חסר סימן נקודה ופסיק בסוף ההשמה. המהדר בודק את התחביר של כל הקובץ לפני שאפשר להריץ את התוכנית.',
  change: 'הוסיפו נקודה ופסיק אחרי 8 בשורת ההשמה והריצו שוב.',
  edits: [['int score = 8', 'int score = 8;']],
  reason: 'נקודה ופסיק מסיימים את ההשמה, ולכן הקוד עובר הידור ומדפיס את הערך 8.',
  expected: '', target: '8'
});

// Unit 2
slide({
  id: 'assignment', unit: 2, section: '2.1', trace: true,
  title: 'משתנה והשמה',
  question: 'כמה נקודות יהיו לשחקן אחרי הבונוס?',
  body: `int score = 7;
score = score + 3;
System.out.println(score);`,
  focus: 'score = score + 3;',
  hint: 'כתבו את הערך של score לפני שורת ההשמה, ואז חשבו את הביטוי שמימין לסימן השוויון.',
  rule: 'הטיפוס int מייצג מספרים שלמים. בהשמה מחשבים תחילה את הביטוי מימין בעזרת הערך הישן, ואז שומרים את התוצאה במשתנה שמשמאל.',
  change: 'החליפו את score + 3 במספר 3 בלבד. מה קרה לנקודות שהיו לשחקן קודם?',
  edits: [['score + 3', '3']],
  reason: 'ההשמה החדשה מחליפה את 7 ב־3 בלי להוסיף את הנקודות הקודמות.',
  expected: '10', changed: '3'
});

slide({
  id: 'precedence', unit: 2, section: '2.2', kind: 'predict',
  title: 'סדר פעולות',
  question: 'כמה נשלם על שלושה כרטיסים במחיר 4 שקלים ועוד עמלה של 2 שקלים?',
  body: 'System.out.println(2 + 3 * 4);',
  focus: 'System.out.println(2 + 3 * 4);',
  hint: 'איזו פעולה מחשבת את המחיר של שלושת הכרטיסים יחד?',
  rule: 'לכפל יש קדימות על חיבור. סוגריים סביב החיבור יגרמו למחשב לחשב אותו תחילה.',
  change: 'הוסיפו סוגריים סביב 2 + 3. איזה מחיר מופיע עכשיו?',
  edits: [['2 + 3 * 4', '(2 + 3) * 4']],
  reason: 'הסוגריים מחברים תחילה את 2 ו־3, ואז מכפילים את הסכום ב־4 ומקבלים 20.',
  expected: '14', changed: '20'
});

slide({
  id: 'division', legacyIndex: 2, unit: 2, section: '2.1–2.3', kind: 'predict',
  title: 'חילוק שלמים',
  question: 'מה יודפס כשמחלקים 5 ב־2?',
  body: 'System.out.println(5 / 2);',
  focus: 'System.out.println(5 / 2);',
  hint: 'שימו לב לצורת הכתיבה של שני המספרים משני צידי סימן החילוק.',
  rule: 'כששני המספרים שלמים, התוצאה של החילוק נחתכת לכיוון אפס. כתיבת 2.0 הופכת את המחלק לערך מסוג double, ולכן נשמר גם החלק השברי.',
  change: 'החליפו רק את 2 ב־2.0. איזה טיפוס השתנה לפני החלוקה?',
  edits: [['5 / 2', '5 / 2.0']],
  reason: 'המחלק 2.0 הוא מטיפוס double, ולכן החילוק שומר את חצי היחידה ומחזיר 2.5.',
  expected: '2', changed: '2.5'
});

slide({
  id: 'cast', unit: 2, section: '2.3', kind: 'predict',
  title: 'מיקום ההמרה',
  question: 'האם הממוצע של 9 נקודות בשני משחקים יכלול חצי נקודה?',
  body: `int total = 9;
double average = (double) (total / 2);
System.out.println(average);`,
  focus: 'double average = (double) (total / 2);',
  hint: 'מהו הטיפוס של התוצאה בתוך הסוגריים הפנימיים ברגע שבו מסתיים החילוק?',
  rule: 'ההמרה כאן חלה על תוצאת חילוק השלמים, אחרי שהחלק השברי כבר אבד. המרה של אחד המספרים לפני החילוק משנה את החישוב עצמו.',
  change: 'החליפו את הביטוי שמימין להשמה ב־(double) total / 2. מתי מתבצעת ההמרה כעת?',
  edits: [['(double) (total / 2)', '(double) total / 2']],
  reason: 'ההמרה הופכת את 9 לערך מסוג double לפני החלוקה ב־2, ולכן הממוצע הוא 4.5.',
  expected: '4.0', changed: '4.5'
});

slide({
  id: 'remainder', unit: 2, section: '2.2',
  title: 'שארית בחילוק',
  question: 'כמה תלמידים יישארו בלי קבוצה של ארבעה?',
  body: `int students = 19;
System.out.println(students % 4);`,
  focus: 'System.out.println(students % 4);',
  hint: 'הפרידו בין מספר הקבוצות המלאות לבין מספר התלמידים שנותרו.',
  rule: 'האופרטור % מחזיר את השארית בחילוק. שארית אפס פירושה שאפשר לחלק את הכמות לקבוצות שלמות.',
  change: 'שנו את מספר התלמידים ל־20. מה אפשר ללמוד מהשארית?',
  edits: [['19;', '20;']],
  reason: 'כל 20 התלמידים מתחלקים לחמש קבוצות של ארבעה, ולכן השארית היא אפס.',
  expected: '3', changed: '0'
});

slide({
  id: 'increment', unit: 2, section: '2.2', kind: 'predict', trace: true,
  title: 'קידום לפני ואחרי',
  question: 'איזה מספר יישמר בכרטיס ואיזה במונה?',
  body: `int n = 4;
int ticket = n++;
System.out.println(ticket);
System.out.println(n);`,
  focus: 'int ticket = n++;',
  hint: 'עקבו בנפרד אחרי הערך שנשמר בכרטיס ואחרי הערך שנשאר במונה.',
  rule: 'כאשר ++ מופיע אחרי המשתנה, הביטוי מחזיר את הערך הישן ומגדיל את המשתנה באחד. כשהוא מופיע לפני המשתנה, הביטוי מחזיר את הערך המוגדל.',
  change: 'החליפו את n++ ב־++n. איזו משתי שורות הפלט השתנתה?',
  edits: [['n++;', '++n;']],
  reason: 'הקידום מתבצע לפני ההשמה לכרטיס, ולכן רק השורה הראשונה משתנה מ־4 ל־5.',
  expected: '4\n5', changed: '5\n5'
});

slide({
  id: 'condition', legacyIndex: 3, unit: 2, section: '2.5–2.7',
  title: 'בחירה לפי תנאי',
  question: 'האם ציון הסף מספיק כדי לעבור?',
  body: `int grade = 60;
if (grade >= 60 && grade <= 100) {
    System.out.println("pass");
} else {
    System.out.println("retry");
}`,
  focus: 'if (grade >= 60 && grade <= 100) {',
  hint: 'בדקו כל אחת משתי ההשוואות בנפרד עבור הציון 60.',
  rule: 'כדי להיכנס לענף הראשון של if, שתי ההשוואות המחוברות ב־&& צריכות להיות נכונות. הסימן >= כולל את ציון הסף עצמו.',
  change: 'החליפו את >= ב־> והשאירו את הציון 60. איזה ענף ייבחר?',
  edits: [['grade >= 60', 'grade > 60']],
  reason: 'הציון 60 שווה לסף ולכן הבדיקה המחמירה נכשלת וענף else מדפיס retry.',
  expected: 'pass', changed: 'retry'
});

slide({
  id: 'short-circuit', unit: 2, section: '2.5–2.6', kind: 'predict',
  title: 'קיצור בחישוב תנאי',
  question: 'האם הקוד ינסה לחלק באפס?',
  body: `int parts = 0;
boolean enough = parts != 0 && 12 / parts >= 3;
System.out.println(enough);`,
  focus: 'boolean enough = parts != 0 && 12 / parts >= 3;',
  hint: 'התחילו מההשוואה השמאלית. האם צריך לבדוק גם את הצד הימני כדי לדעת אם שני התנאים מתקיימים?',
  rule: 'בביטוי עם &&, אם הצד השמאלי מחזיר false, ג׳אווה מדלגת על הצד הימני. כך הבדיקה הראשונה מונעת ניסיון לחלק באפס.',
  change: 'שנו את parts ל־4. איזו בדיקה מתבצעת כעת בפעם הראשונה?',
  edits: [['parts = 0;', 'parts = 4;']],
  reason: 'מאחר ש־4 שונה מאפס, נבדק גם אם 12 חלקי 4 הוא לפחות 3 והתוצאה היא true.',
  expected: 'false', changed: 'true'
});

slide({
  id: 'concat', unit: 2, section: '2.8', kind: 'predict',
  title: 'חיבור או שרשור',
  question: 'האם יודפס סכום אחד או שתי ספרות זו לצד זו?',
  body: 'System.out.println("Sum=" + 2 + 3);',
  focus: 'System.out.println("Sum=" + 2 + 3);',
  hint: 'חשבו רק את הביטוי עד סימן החיבור השני. מה הטיפוס שלו?',
  rule: 'ג׳אווה מחשבת רצף של פעולות חיבור משמאל לימין. ברגע שאחד הצדדים הוא מחרוזת, הסימן + מצרף את הטקסטים זה לזה.',
  change: 'הקיפו רק את 2 + 3 בסוגריים. איזו פעולה מתבצעת קודם?',
  edits: [['"Sum=" + 2 + 3', '"Sum=" + (2 + 3)']],
  reason: 'הסוגריים גורמים לחיבור המספרי להתבצע ראשון, ולכן למחרוזת מצטרף הערך 5.',
  expected: 'Sum=23', changed: 'Sum=5'
});

slide({
  id: 'substring', unit: 2, section: '2.8',
  title: 'חלק ממחרוזת',
  question: 'אילו אותיות תחזיר השיטה מתוך המילה Java?',
  body: `String word = "Java";
System.out.println(word.substring(1, 3));`,
  focus: 'System.out.println(word.substring(1, 3));',
  hint: 'רשמו מעל האותיות את המספרים מ־0 עד 3 וסמנו את שני הגבולות.',
  rule: 'המיקום הראשון במחרוזת הוא 0. השיטה substring מתחילה במיקום הראשון שקיבלה ועוצרת רגע לפני המיקום השני.',
  change: 'החליפו את הגבול השני ב־word.length(). איזו אות מתווספת?',
  edits: [['substring(1, 3)', 'substring(1, word.length())']],
  reason: 'הגבול החדש הוא 4, ולכן נכללת גם האות a שבמיקום 3 ומתקבלת המחרוזת ava.',
  expected: 'av', changed: 'ava'
});

slide({
  id: 'equality', legacyIndex: 4, unit: 2, section: '2.8–2.9', kind: 'predict',
  title: 'השוואת מחרוזות',
  question: 'האם אותו טקסט הוא אותו עצם?',
  body: `String a = new String("tea");
String b = new String("tea");
System.out.println(a == b);`,
  focus: 'System.out.println(a == b);',
  hint: 'ספרו כמה פעמים מופיע new ובדקו מה משווים בסוגריים של println.',
  rule: 'הסימן == בודק אם שתי ההפניות מובילות לאותו עצם, וכאן כל קריאה ל־new יוצרת עצם נפרד. השיטה equals בודקת אם תוכן המחרוזות זהה.',
  change: 'החליפו את a == b בקריאה a.equals(b). מה השתנה בבדיקה?',
  edits: [['a == b', 'a.equals(b)']],
  reason: 'השיטה equals משווה את תוכן המחרוזות ומחזירה true כי בשתיהן כתוב tea.',
  expected: 'false', changed: 'true'
});

// Unit 3
slide({
  id: 'scanner', legacyIndex: 5, unit: 3, section: '3.1–3.2',
  title: 'עצם מהספרייה',
  question: 'איזה משני המספרים בקלט יוכפל?',
  imports: 'import java.util.Scanner;',
  input: '3 5',
  body: `Scanner reader = new Scanner(System.in);
int first = reader.nextInt();
System.out.println(first * 2);`,
  focus: 'int first = reader.nextInt();',
  hint: 'עקבו אחרי כל קריאה ל־nextInt לפי הסדר שבו מופיעים המספרים בקלט.',
  rule: 'הקריאה nextInt מחזירה את המספר השלם הבא בקלט ומתקדמת מעבר לו. קריאה נוספת באותו עצם תמשיך מהמקום שבו נעצרה הקריאה הראשונה.',
  change: 'השאירו את הקלט 3 5 והחליפו את 2 בשורת ההדפסה ב־reader.nextInt(). באיזה מספר מכפילים עכשיו?',
  edits: [['first * 2', 'first * reader.nextInt()']],
  reason: 'הקריאה השנייה קוראת את 5 מהקלט, ולכן מכפילים את 3 ב־5 ומקבלים 15.',
  expected: '6', changed: '15'
});

slide({
  id: 'math', unit: 3, section: '3.1–3.2',
  title: 'שיטה של מחלקה',
  question: 'איזו טמפרטורה תיבחר כשיא?',
  body: `int record = 18;
int today = 21;
System.out.println(Math.max(record, today));`,
  focus: 'System.out.println(Math.max(record, today));',
  hint: 'חפשו את השם שאחרי הנקודה. איזו פעולה הוא מתאר?',
  rule: 'השיטה max מחזירה את הגדול מבין שני הערכים. זוהי שיטה סטטית, ולכן קוראים לה דרך שם המחלקה Math בלי ליצור עצם.',
  change: 'החליפו את max ב־min. איזה ערך נבחר כעת?',
  edits: [['Math.max', 'Math.min']],
  reason: 'השיטה min בוחרת את הערך הקטן מבין שתי הטמפרטורות, ולכן מודפס 18.',
  expected: '21', changed: '18'
});

slide({
  id: 'random', legacyIndex: 6, unit: 3, section: '3.3',
  title: 'גבול של טווח',
  question: 'האם ההגרלה יכולה להחזיר 3?',
  imports: 'import java.util.Random;',
  body: `Random dice = new Random(7);
System.out.println(dice.nextInt(3));`,
  focus: 'System.out.println(dice.nextInt(3));',
  hint: 'ספרו כמה תוצאות שונות דרושות אם המספור מתחיל באפס.',
  rule: 'הקריאה nextInt(3) מגרילה מספר שלם החל מאפס ועד לפני 3. ערך האתחול הקבוע 7 גורם לאותה סדרת הגרלות לחזור בכל הרצה.',
  change: 'הוסיפו 1 לתוצאת ההגרלה בתוך פקודת ההדפסה. מהו עכשיו הטווח האפשרי?',
  edits: [['dice.nextInt(3)', 'dice.nextInt(3) + 1']],
  reason: 'התוספת מזיזה את הטווח מ־0 עד 2 לטווח של 1 עד 3, וההגרלה הקבועה עוברת מ־1 ל־2.',
  expected: '1', changed: '2'
});

// Unit 4
slide({
  id: 'method', unit: 4, section: '4.2', trace: true,
  title: 'פרמטר וערך מוחזר',
  question: 'מה יישמר במשתנה price אחרי הקריאה לשיטה?',
  defs: `static int twice(int amount) {
    return amount * 2;
}`,
  body: `int price = twice(6);
System.out.println(price);`,
  focus: 'return amount * 2;',
  hint: 'עקבו אחרי המספר שבסוגריים של הקריאה ל־twice עד לשורת return.',
  rule: 'בקריאה לשיטה הערך 6 עובר לפרמטר amount. הפקודה return מחזירה את תוצאת החישוב אל שורת הקריאה, ושם היא נשמרת ב־price.',
  change: 'העבירו 9 במקום 6 לשיטה twice. כמה פעמים מתבצעת ההכפלה?',
  edits: [['twice(6)', 'twice(9)']],
  reason: 'השיטה מכפילה פעם אחת את הערך החדש 9 ב־2 ומחזירה 18.',
  expected: '12', changed: '18'
});

slide({
  id: 'pass-value', unit: 4, section: '4.2, 4.6', kind: 'predict', trace: true,
  title: 'העברת מספר לשיטה',
  question: 'האם הקריאה לשיטה מוסיפה נקודה לציון המקורי?',
  defs: `static int bonus(int points) {
    return points + 1;
}`,
  body: `int score = 80;
bonus(score);
System.out.println(score);`,
  focus: 'bonus(score);',
  hint: 'בדקו מה קורה לערך שחוזר מ־bonus מיד אחרי החזרה ל־main.',
  rule: 'השיטה מקבלת עותק של הערך המספרי. הערך החוזר נשמר רק אם משתמשים בו, וכאן השורה שקוראת לשיטה מתעלמת ממנו.',
  change: 'החליפו את הקריאה בשורה score = bonus(score);. היכן נשמרת התוצאה עכשיו?',
  edits: [['bonus(score);', 'score = bonus(score);']],
  reason: 'ההשמה שומרת את הערך המוחזר 81 במשתנה score שבתוך main.',
  expected: '80', changed: '81'
});

const meter = `static class Meter {
    private int value;
    Meter(int start) { value = start; }
    void tick() { value++; }
    int read() { return value; }
}`;

slide({
  id: 'constructor', legacyIndex: 7, unit: 4, section: '4.1–4.5',
  title: 'בנאי וכימוס',
  question: 'איזה ערך נשמר במונה?',
  defs: meter,
  body: `Meter m = new Meter(4);
m.tick();
System.out.println(m.read());`,
  focus: 'void tick() { value++; }',
  hint: 'מצאו את הערך שמקבל הבנאי וספרו את הקריאות ל־tick.',
  rule: 'הבנאי שומר ערך התחלתי בשדה של העצם. הקריאה tick משנה את השדה הפרטי של אותו מונה, ו־read קוראת אותו.',
  change: 'הוסיפו קריאה שנייה ל־m.tick() לפני ההדפסה. איזה עצם משתנה?',
  edits: [['m.tick();', 'm.tick();\n        m.tick();']],
  reason: 'שתי הקריאות פועלות על אותו עצם שאליו מפנה m, ולכן ערכו עולה מ־4 ל־6.',
  expected: '5', changed: '6'
});

slide({
  id: 'alias', legacyIndex: 8, unit: 4, section: '4.6–4.10', kind: 'predict',
  title: 'שתי הפניות',
  question: 'האם קידום המונה דרך b משפיע גם על a?',
  defs: meter,
  body: `Meter a = new Meter(4);
Meter b = a;
b.tick();
System.out.println(a.read());`,
  focus: 'Meter b = a;',
  hint: 'ספרו את פעולות היצירה של מונה חדש בנפרד ממספר המשתנים.',
  rule: 'ההשמה מעתיקה הפניה לאותו עצם. שינוי דרך b נראה גם דרך a.',
  change: 'החליפו את הצד הימני של ההשמה ל־b בביטוי new Meter(4). האם a עדיין מושפע?',
  edits: [['Meter b = a;', 'Meter b = new Meter(4);']],
  reason: 'המשתנה b מפנה כעת למונה נפרד, ולכן קידומו משאיר את המונה של a בערך 4.',
  expected: '5', changed: '4'
});

slide({
  id: 'overload', legacyIndex: 9, unit: 4, section: '4.4',
  title: 'העמסת שיטות',
  question: 'איזו גרסה של השיטה תופעל?',
  defs: `static String label(int n) { return "whole"; }
static String label(double n) { return "decimal"; }`,
  body: 'System.out.println(label(2));',
  focus: 'System.out.println(label(2));',
  hint: 'השוו בין סוג המספר שנשלח ל־label לבין הטיפוס של כל פרמטר.',
  rule: 'המהדר בוחר בין שיטות בעלות אותו שם לפי טיפוסי הארגומנטים. כאן 2 הוא int.',
  change: 'העבירו 2.0 במקום 2. איזו חתימה מתאימה עכשיו?',
  edits: [['label(2)', 'label(2.0)']],
  reason: 'הערך 2.0 הוא מטיפוס double, ולכן המהדר בוחר בגרסת השיטה שמחזירה decimal.',
  expected: 'whole', changed: 'decimal'
});

slide({
  id: 'static', legacyIndex: 10, unit: 4, section: '4.15',
  title: 'שדה סטטי',
  question: 'למי שייך מספר הכרטיסים?',
  defs: `static class Ticket {
    static int count;
    Ticket() { count++; }
}`,
  body: `new Ticket();
new Ticket();
System.out.println(Ticket.count);`,
  focus: 'Ticket() { count++; }',
  hint: 'בדקו אם count מוגדר בתוך הבנאי או ישירות בתוך המחלקה.',
  rule: 'יש עותק אחד של השדה הסטטי לכל המחלקה. כל הפעלה של הבנאי מגדילה את אותו מונה.',
  change: 'הוסיפו יצירה של כרטיס שלישי. מדוע אין צורך לשמור הפניה אליו כדי שייספר?',
  edits: [['new Ticket();', 'new Ticket();\n        new Ticket();']],
  reason: 'הבנאי מגדיל את המונה המשותף ברגע יצירת הכרטיס השלישי, גם בלי לשמור הפניה לכרטיס.',
  expected: '2', changed: '3'
});

// Unit 5
slide({
  id: 'while', legacyIndex: 11, unit: 5, section: '5.1–5.2', trace: true,
  title: 'תנאי עצירה',
  question: 'מתי הספירה לאחור נעצרת?',
  body: `int n = 3;
while (n > 0) {
    System.out.println(n);
    n--;
}`,
  focus: 'while (n > 0) {',
  hint: 'הפרידו בין הרגע שבו n קטן באחד לבין הרגע שבו הוא מודפס.',
  rule: 'while בודקת את התנאי לפני כל כניסה לגוף הלולאה. כשהמונה מגיע לאפס הגוף כבר לא מתבצע.',
  change: 'שנו את התנאי ל־n >= 0. עקבו אחרי הבדיקה האחרונה.',
  edits: [['n > 0', 'n >= 0']],
  reason: 'התנאי החדש מאפשר להדפיס גם את 0, ורק כשהמונה יורד מתחת לאפס הלולאה מסתיימת.',
  expected: '3\n2\n1', changed: '3\n2\n1\n0'
});

slide({
  id: 'do-while', unit: 5, section: '5.2', kind: 'predict', trace: true,
  title: 'בדיקה בסוף הסיבוב',
  question: 'האם יודפס משהו כשהמונה מתחיל באפס?',
  body: `int n = 0;
do {
    System.out.println(n);
    n--;
} while (n > 0);`,
  focus: '} while (n > 0);',
  hint: 'מצאו את הפעם הראשונה שבה התוכנית פוגשת את תנאי ההמשך.',
  rule: 'בלולאת do-while מגיעים לבדיקת התנאי רק בסוף הסיבוב. לכן הגוף מתבצע לפחות פעם אחת, גם אם התנאי היה שקרי בהתחלה.',
  change: 'שנו את הערך ההתחלתי של n ל־2. כמה פעמים מודפס הערך לפני העצירה?',
  edits: [['n = 0;', 'n = 2;']],
  reason: 'הלולאה מדפיסה פעמיים, תחילה 2 ואחר כך 1, כי בדיקת ההמשך נכשלת כשהמונה מגיע לאפס.',
  expected: '0', changed: '2\n1'
});

slide({
  id: 'sum', legacyIndex: 12, unit: 5, section: '5.3–5.4', trace: true,
  title: 'צבירת סכום',
  question: 'מה הסכום אחרי הסיבוב השלישי?',
  body: `int sum = 0;
for (int i = 1; i <= 3; i++) {
    sum += i;
}
System.out.println(sum);`,
  focus: 'sum += i;',
  hint: 'ציירו שתי עמודות עבור i ועבור sum. הוסיפו שורה אחרי כל פעולת חיבור.',
  rule: 'הפקודה sum += i מוסיפה את הערך הנוכחי של i לסכום שנשמר מהסיבוב הקודם. התנאי בכותרת הלולאה כולל גם את 3.',
  change: 'שנו את הגבול העליון מ־3 ל־4 ועקבו אחרי sum לפני ההדפסה.',
  edits: [['i <= 3', 'i <= 4']],
  reason: 'הסיבוב הנוסף מחבר את 4 לסכום הקודם 6, ולכן הסכום הסופי הוא 10.',
  expected: '6', changed: '10'
});

slide({
  id: 'nested', unit: 5, section: '5.5', trace: true,
  title: 'לולאות מקוננות',
  question: 'כמה כוכביות יופיעו בכל שורה?',
  body: `for (int row = 0; row < 2; row++) {
    for (int col = 0; col < 3; col++) {
        System.out.print("*");
    }
    System.out.println();
}`,
  focus: 'for (int col = 0; col < 3; col++) {',
  hint: 'אילו פקודות נמצאות בלולאה הפנימית, ואיזו פקודה מתבצעת רק כשהיא מסתיימת?',
  rule: 'בכל סיבוב של הלולאה החיצונית, המונה col מתחיל שוב מאפס. פקודת מעבר השורה פועלת פעם אחת אחרי שכל הכוכביות בשורה הודפסו.',
  change: 'שנו רק את הגבול של col מ־3 ל־2. מה השתנה במספר העמודות?',
  edits: [['col < 3', 'col < 2']],
  reason: 'המונה הפנימי עובר רק על 0 ו־1, ולכן בכל אחת משתי השורות יש שתי כוכביות.',
  expected: '***\n***', changed: '**\n**'
});

// Unit 6
slide({
  id: 'array', unit: 6, section: '6.1',
  title: 'אינדקס במערך',
  question: 'איזה ציון נמצא באינדקס 1?',
  body: `int[] grades = {70, 84, 96};
System.out.println(grades[1]);`,
  focus: 'System.out.println(grades[1]);',
  hint: 'כתבו את המספר 0 מתחת לציון הראשון והמשיכו למספר משמאל לימין.',
  rule: 'מערך שומר רצף של תאים מאותו טיפוס. מאחר שהמספור מתחיל באפס, התא באינדקס 1 הוא התא השני.',
  change: 'החליפו את האינדקס 1 ב־0. איזה ציון נבחר?',
  edits: [['grades[1]', 'grades[0]']],
  reason: 'האינדקס 0 מפנה לתא הראשון, שבו שמור הציון 70.',
  expected: '84', changed: '70'
});

slide({
  id: 'bounds', legacyIndex: 13, unit: 6, section: '6.1–6.3', kind: 'bug',
  title: 'גבולות מערך',
  question: 'למה הגישה לתא האחרון נכשלת?',
  body: `int[] seats = {4, 7, 9};
int last = seats.length;
System.out.println(seats[last]);`,
  focus: 'int last = seats.length;',
  hint: 'רשמו את מספרי התאים הקיימים והשוו את האחרון לערך של last.',
  rule: 'האינדקס האחרון קטן מאורך המערך באחד. לכן הגישה לאינדקס 3 במערך שאורכו 3 נכשלת בזמן הריצה.',
  change: 'חשבו את last בעזרת seats.length - 1 כדי להגיע לתא האחרון בכל מערך שאינו ריק.',
  edits: [['seats.length;', 'seats.length - 1;']],
  reason: 'כשמחסרים 1 מהאורך 3 מקבלים את האינדקס התקין 2, שבו נמצא הערך 9.',
  expected: '', target: '9'
});

slide({
  id: 'maximum', unit: 6, section: '6.3', kind: 'predict', trace: true,
  title: 'מציאת מקסימום',
  question: 'איזו טמפרטורה תוצג כשכל המדידות שליליות?',
  body: `int[] days = {-8, -3, -6};
int best = 0;
for (int t : days) {
    if (t > best) best = t;
}
System.out.println(best);`,
  focus: 'int best = 0;',
  hint: 'האם הערך ההתחלתי של best יכול להגיע מתוך מדידות הימים במערך הזה?',
  rule: 'האתחול לאפס יוצר שיא גבוה מכל המדידות השליליות. במערך שאינו ריק אפשר להתחיל מהאיבר הראשון, ואז לעדכן את השיא בכל פעם שפוגשים ערך גדול ממנו.',
  change: 'החליפו את האתחול באיבר הראשון של המערך, days[0]. איזה יום קובע את השיא?',
  edits: [['int best = 0;', 'int best = days[0];']],
  reason: 'האתחול למדידה אמיתית מאפשר ליום השני לקבוע את השיא, מינוס שלוש מעלות.',
  expected: '0', changed: '-3'
});

slide({
  id: 'array-argument', unit: 6, section: '6.2', kind: 'predict', trace: true,
  title: 'שינוי מערך בשיטה',
  question: 'האם שינוי דרך פרמטר יופיע במערך המקורי?',
  defs: `static void raise(int[] a) {
    a[0]++;
}`,
  body: `int[] scores = {5, 8};
raise(scores);
System.out.println(scores[0]);`,
  focus: 'a[0]++;',
  hint: 'ציירו חץ מהמשתנה scores אל המערך. לאן מפנה הפרמטר a בזמן הקריאה?',
  rule: 'לשיטה עובר עותק של ההפניה למערך. שתי ההפניות מובילות לאותם תאים, ולכן השינוי בתא הראשון נשמר גם אחרי החזרה ל־main.',
  change: 'החליפו בתוך השיטה את a[0]++ ב־a[1]++. מה יראו עכשיו כשידפיסו את התא הראשון?',
  edits: [['a[0]++;', 'a[1]++;']],
  reason: 'רק התא השני גדל באחד, ולכן התא הראשון עדיין מכיל 5.',
  expected: '6', changed: '5'
});

slide({
  id: 'objects', legacyIndex: 14, unit: 6, section: '6.4',
  title: 'מערך עצמים',
  question: 'מה יש בתא לפני שיוצרים עצם?',
  body: `String[] names = new String[2];
names[0] = "Dana";
System.out.println(names[1]);`,
  focus: 'String[] names = new String[2];',
  hint: 'חפשו השמה מפורשת לתא שנקרא בשורת ההדפסה.',
  rule: 'בתחילת הדרך כל תא במערך הפניות מכיל null. כשמציבים מחרוזת בתא הראשון, התא השני שומר על ערכו המקורי.',
  change: 'הוסיפו את השורה names[1] = names[0]; לפני ההדפסה. כמה מחרוזות שונות יש עכשיו במערך?',
  edits: [['names[0] = "Dana";', 'names[0] = "Dana";\n        names[1] = names[0];']],
  reason: 'ההשמה מעתיקה את ההפניה, ולכן שני התאים מצביעים על אותה מחרוזת Dana.',
  expected: 'null', changed: 'Dana'
});

slide({
  id: 'matrix', legacyIndex: 15, unit: 6, section: '6.5–6.6', trace: true,
  title: 'מערך דו־ממדי',
  question: 'כמה תאים יש בשורה השנייה?',
  body: `int[][] rows = {{2, 5}, {7}};
for (int r = 0; r < rows.length; r++) {
    System.out.println(rows[r].length);
}`,
  focus: 'System.out.println(rows[r].length);',
  hint: 'התייחסו לכל זוג סוגריים פנימי כאל מערך נפרד וספרו את התאים שבו.',
  rule: 'מערך דו־ממדי בג׳אווה הוא מערך של שורות. לכל שורה יש אורך משלה.',
  change: 'הוסיפו את 8 ואת 9 לשורה השנייה. איזה משני אורכי השורות השתנה?',
  edits: [['{7}', '{7, 8, 9}']],
  reason: 'רק אורך השורה השנייה גדל מ־1 ל־3, כי שני התאים נוספו למערך הפנימי שלה.',
  expected: '2\n1', changed: '2\n3'
});

// Unit 7
slide({
  id: 'super', legacyIndex: 16, unit: 7, section: '7.1–7.3',
  title: 'ירושה ובנאים',
  question: 'איזה בנאי קובע כמה גלגלים יש לאופניים?',
  defs: `static class Vehicle {
    private int count;
    Vehicle(int n) { count = n; }
    int wheels() { return count; }
}
static class Bike extends Vehicle {
    Bike() { super(2); }
}`,
  body: `Bike bike = new Bike();
System.out.println(bike.wheels());`,
  focus: 'Bike() { super(2); }',
  hint: 'מצאו את הקריאה ל־super ובדקו איזה פרמטר מגיע לבנאי של Vehicle.',
  rule: 'הבנאי של Bike מעביר 2 לבנאי של Vehicle באמצעות super. השיטה wheels שהאופניים יורשים מ־Vehicle קוראת את השדה הפרטי שהבנאי אתחל.',
  change: 'העבירו 3 במקום 2 לבנאי האב. היכן נשמר הערך החדש?',
  edits: [['super(2)', 'super(3)']],
  reason: 'בנאי האב מקבל 3 ושומר אותו בשדה count של עצם האופניים.',
  expected: '2', changed: '3'
});

slide({
  id: 'access', unit: 7, section: '7.3',
  title: 'גישה לשדה דרך שיטה',
  question: 'כיצד מחלקת הבת קוראת את הניקוד הפרטי של השחקן?',
  defs: `static class Player {
    private int score = 10;
    protected int points() { return score; }
}
static class Student extends Player {
    int total() {
        return points() + 2;
    }
}`,
  body: `Student student = new Student();
System.out.println(student.total());`,
  focus: 'return points() + 2;',
  hint: 'בדקו איזו שיטה מוגדרת כ־protected ובאיזו מחלקה נמצאת הקריאה לשדה עצמו.',
  rule: 'השדה הפרטי נשמר במחלקת האב. השיטה המוגנת points עוברת בירושה ומאפשרת למחלקת הבת לקרוא את ערכו בלי לשנות אותו.',
  change: 'החליפו את התוספת 2 ב־5 בתוך total. איזו שיטה עדיין מחזירה את הניקוד המקורי?',
  edits: [['return points() + 2;', 'return points() + 5;']],
  reason: 'השיטה points עדיין מחזירה 10, והשיטה total מוסיפה כעת 5 ומחזירה 15.',
  expected: '12', changed: '15'
});

// Unit 8
slide({
  id: 'override', legacyIndex: 17, unit: 8, section: '8.1–8.2', kind: 'predict',
  title: 'דריסת שיטה',
  question: 'איזה קול יושמע דרך משתנה מטיפוס Animal?',
  defs: `static abstract class Animal {
    abstract String sound();
}
static class Cat extends Animal {
    @Override String sound() { return "meow"; }
}
static class Dog extends Animal {
    @Override String sound() { return "woof"; }
}`,
  body: `Animal pet = new Cat();
System.out.println(pet.sound());`,
  focus: 'Animal pet = new Cat();',
  hint: 'השוו את הטיפוס שמופיע בהצהרה משמאל לסוג העצם שנוצר מימין.',
  rule: 'המחלקה המופשטת מגדירה את השיטה. בזמן הריצה סוג העצם קובע איזה מימוש יופעל, גם כשהמשתנה מטיפוס האב.',
  change: 'החליפו את new Cat() ב־new Dog(). מדוע שורת ההדפסה מספיקה לשני הסוגים?',
  edits: [['new Cat()', 'new Dog()']],
  reason: 'שני הסוגים מגדירים את sound, והעצם מסוג Dog מפעיל את המימוש שמחזיר woof.',
  expected: 'meow', changed: 'woof'
});

slide({
  id: 'interface', legacyIndex: 18, unit: 8, section: '8.3', kind: 'bug',
  title: 'חוזה של ממשק',
  question: 'איזו פעולה חסרה למונה?',
  defs: `interface Readable { int read(); }
static class Counter implements Readable {
    public int value() { return 7; }
}`,
  body: `Readable meter = new Counter();
System.out.println(meter.read());`,
  focus: 'public int value() { return 7; }',
  hint: 'השוו את שם השיטה שהממשק דורש לשם השיטה ש־Counter מספקת.',
  rule: 'המחלקה Counter מתחייבת לממש את הממשק Readable. המהדר מחפש שיטה ציבורית עם השם והפרמטרים שהממשק מגדיר.',
  change: 'שנו את שם השיטה value ל־read בתוך Counter והשאירו את טיפוס ההחזרה int.',
  edits: [['public int value()', 'public int read()']],
  reason: 'שינוי השם ל־read מתאים את חתימת השיטה לממשק, כך שהקריאה מצליחה ומחזירה 7.',
  expected: '', target: '7'
});

slide({
  id: 'object', unit: 8, section: '8.4', kind: 'predict',
  title: 'הדפסת עצם',
  question: 'מה יודפס כשמעבירים כרטיס שלם ל־println?',
  defs: `static class Pass {
    private int number;
    Pass(int n) { number = n; }
    @Override public String toString() {
        return "Pass-" + number;
    }
}`,
  body: `Object pass = new Pass(7);
System.out.println(pass);`,
  focus: 'return "Pass-" + number;',
  hint: 'חפשו במחלקה שיטה שמחזירה מחרוזת ומתארת איך לייצג את העצם כטקסט.',
  rule: 'כשהעצם המודפס אינו null, ההדפסה משתמשת בשיטת toString שלו. המחלקה Pass דורסת את המימוש שירשה מ־Object ובוחרת כיצד להציג את המספר.',
  change: 'החליפו את הקידומת "Pass-" ב־"ID-". מדוע הטקסט משתנה אף ששורת ההדפסה זהה?',
  edits: [['"Pass-"', '"ID-"']],
  reason: 'ההדפסה קוראת ל־toString, שמצרפת עכשיו את הקידומת החדשה למספר ומחזירה ID-7.',
  expected: 'Pass-7', changed: 'ID-7'
});

// Unit 9
slide({
  id: 'linear', unit: 9, section: '9.1–9.3', trace: true,
  title: 'חיפוש סדרתי',
  question: 'כמה תאים נבדוק עד שנמצא את 7?',
  body: `int[] a = {2, 7, 4, 9};
int checks = 0;
for (int value : a) {
    checks++;
    if (value == 7) break;
}
System.out.println(checks);`,
  focus: 'if (value == 7) break;',
  hint: 'בדקו אם מגדילים את המונה לפני ההשוואה או אחריה, ומה עוצר את הלולאה.',
  rule: 'הפקודה break עוצרת את הלולאה מיד כשנמצא היעד. במקרה הגרוע החיפוש עובר על כל n התאים, ולכן זמן הריצה במקרה הזה הוא מסדר גודל O(n).',
  change: 'החליפו את היעד בהשוואה מ־7 ל־6. כמה תאים צריך לבדוק כשאין התאמה?',
  edits: [['value == 7', 'value == 6']],
  reason: 'הערך 6 חסר במערך, ולכן הלולאה מסיימת לבדוק את כל ארבעת התאים בלי לעצור מוקדם.',
  expected: '2', changed: '4'
});

slide({
  id: 'complexity', legacyIndex: 19, unit: 9, section: '9.1–9.3', trace: true,
  title: 'ספירת פעולות',
  question: 'מה יקרה למספר הבדיקות אם נכפיל את n?',
  body: `int n = 3;
int checks = 0;
for (int i = 0; i < n; i++) {
    for (int j = 0; j < n; j++) checks++;
}
System.out.println(checks);`,
  focus: 'for (int j = 0; j < n; j++) checks++;',
  hint: 'ספרו כמה פעמים הגוף הפנימי מתבצע עבור ערך יחיד של i, וכמה ערכי i יש.',
  rule: 'לכל אחד מ־n הסיבובים החיצוניים יש n סיבובים פנימיים. מספר הפעולות הוא n², ולכן כשמכפילים את n ב־2 מספר הפעולות גדל פי ארבעה.',
  change: 'שנו את n מ־3 ל־6. בדקו אם מספר הבדיקות גדל לפי התחזית.',
  edits: [['n = 3;', 'n = 6;']],
  reason: 'כל אחת משש החזרות החיצוניות מפעילה שש חזרות פנימיות, וביחד מתקבלות 36 בדיקות.',
  expected: '9', changed: '36'
});

slide({
  id: 'bubble', legacyIndex: 20, unit: 9, section: '9.4, 9.7', trace: true,
  title: 'מיון במקום',
  question: 'לאן מגיע הגדול ביותר אחרי מעבר אחד?',
  imports: 'import java.util.Arrays;',
  body: `int[] a = {4, 1, 3};
for (int i = 0; i < a.length - 1; i++) {
    if (a[i] > a[i + 1]) {
        int temp = a[i];
        a[i] = a[i + 1];
        a[i + 1] = temp;
    }
}
System.out.println(Arrays.toString(a));`,
  focus: 'a[i + 1] = temp;',
  hint: 'אחרי כל השוואה, סמנו באיזה משני התאים נמצא עכשיו הערך הגדול יותר.',
  rule: 'החלפת שכנים מעבירה את הגדול ימינה. מעבר אחד במיון בועות מציב את המקסימום בסוף ומשתמש בזיכרון עזר קבוע.',
  change: 'נסו את המערך {4, 3, 1}. האם מעבר אחד תמיד ממיין את כל המערך?',
  edits: [['{4, 1, 3}', '{4, 3, 1}']],
  reason: 'במעבר אחד 4 מגיע לסוף, אבל 3 עדיין נמצא לפני 1 ולכן דרוש מעבר נוסף.',
  expected: '[1, 3, 4]', changed: '[3, 1, 4]'
});

slide({
  id: 'binary', legacyIndex: 21, unit: 9, section: '9.3–9.6', trace: true,
  title: 'חיפוש בינרי',
  question: 'אילו תאים נבדקים בדרך ל־9?',
  body: `int[] sorted = {1, 3, 5, 7, 9};
int low = 0, high = sorted.length - 1;
while (low <= high) {
    int mid = low + (high - low) / 2;
    System.out.println(sorted[mid]);
    if (sorted[mid] == 9) break;
    if (sorted[mid] < 9) low = mid + 1;
    else high = mid - 1;
}`,
  focus: 'if (sorted[mid] < 9) low = mid + 1;',
  hint: 'רשמו בכל סיבוב את שני הגבולות ואת האינדקס שבאמצע הטווח.',
  rule: 'במערך ממוין, אם ערך האמצע קטן מהיעד, אפשר לדלג על כל החצי שמשמאלו כולל האמצע. בכל סיבוב נותרים לכל היותר מחצית מהתאים, ולכן מספר הבדיקות הוא מסדר גודל O(log n).',
  change: 'החליפו את היעד 9 בשתי ההשוואות ב־1. אילו ערכים יודפסו כעת?',
  edits: [['sorted[mid] == 9', 'sorted[mid] == 1'], ['sorted[mid] < 9', 'sorted[mid] < 1']],
  reason: 'לאחר בדיקת 5 החיפוש עובר לחצי השמאלי, ושם ערך האמצע הבא הוא היעד 1.',
  expected: '5\n7\n9', changed: '5\n1'
});

// Unit 10
slide({
  id: 'factorial', legacyIndex: 22, unit: 10, section: '10.1–10.2', trace: true,
  title: 'מחסנית קריאות',
  question: 'מתי הכפל ברקורסיה מתבצע?',
  defs: `static int factorial(int n) {
    if (n == 0) return 1;
    int smaller = factorial(n - 1);
    int product = n * smaller;
    return product;
}`,
  body: 'System.out.println(factorial(3));',
  focus: 'int product = n * smaller;',
  hint: 'סמנו מה כל קריאה מחכה לקבל לפני שאפשר לחשב את product.',
  rule: 'כל קריאה ממתינה לתוצאה מהקריאה הקטנה ממנה. מקרה הבסיס מחזיר 1, ואז הקריאות הממתינות משלימות את הכפל.',
  change: 'החליפו 3 ב־4 ועברו צעד אחר צעד. כמה קריאות ל־factorial ממתינות כש־n שווה לאפס?',
  edits: [['factorial(3)', 'factorial(4)']],
  reason: 'כשמגיעים לאפס ממתינות ארבע קריאות, ובחזרה מהן מכפילים ב־1, ב־2, ב־3 וב־4 ומקבלים 24.',
  expected: '6', changed: '24'
});

slide({
  id: 'unwind', unit: 10, section: '10.1–10.2', kind: 'predict', trace: true,
  title: 'סדר החזרה מרקורסיה',
  question: 'איזה מספר יודפס ראשון כשקוראים ל־count עם 3?',
  defs: `static void count(int n) {
    if (n == 0) return;
    count(n - 1);
    System.out.println(n);
}`,
  body: 'count(3);',
  focus: 'System.out.println(n);',
  hint: 'השוו את מיקום הקריאה הרקורסיבית למיקום פקודת ההדפסה. איזו קריאה תגיע להדפסה ראשונה?',
  rule: 'כל קריאה ממתינה לסיום הקריאה הבאה ורק אז מדפיסה את הערך המקומי שלה. לכן ההדפסות מתבצעות בסדר הפוך לסדר הכניסה לקריאות.',
  change: 'העבירו את ההדפסה לפני הקריאה הרקורסיבית, מיד אחרי בדיקת האפס. איזה מספר יופיע ראשון?',
  edits: [['count(n - 1);\n        System.out.println(n);', 'System.out.println(n);\n        count(n - 1);']],
  reason: 'ההדפסה מתבצעת לפני הירידה לקריאה הבאה, ולכן 3 מופיע ראשון ואחריו 2 ו־1.',
  expected: '1\n2\n3', changed: '3\n2\n1'
});

slide({
  id: 'recursive-sum', legacyIndex: 23, unit: 10, section: '10.3–10.5', trace: true,
  title: 'רקורסיה במערך',
  question: 'איזה חלק מהמערך נשאר לסכום?',
  defs: `static int sum(int[] a, int i) {
    if (i == a.length) return 0;
    return a[i] + sum(a, i + 1);
}`,
  body: 'System.out.println(sum(new int[]{2, 4, 7}, 0));',
  focus: 'return a[i] + sum(a, i + 1);',
  hint: 'עקבו אחרי i וחשבו מה נשאר כאשר הוא מגיע בדיוק לאורך המערך.',
  rule: 'הפרמטר i מסמן את תחילת החלק שנותר. כשהוא שווה לאורך המערך, החלק ריק וסכומו אפס.',
  change: 'התחילו באינדקס 1 במקום 0. איזה איבר נגרע מהסכום?',
  edits: [['{2, 4, 7}, 0', '{2, 4, 7}, 1']],
  reason: 'ההתחלה באינדקס 1 מדלגת על האיבר הראשון שערכו 2, ונשאר הסכום 11.',
  expected: '13', changed: '11'
});

slide({
  id: 'backtrack', legacyIndex: 24, unit: 10, section: '10.6', trace: true,
  title: 'נסיגה ובחירה מחדש',
  question: 'האם אפשר להרכיב את הסכום 5?',
  defs: `static boolean canMake(int[] a, int i, int left) {
    if (left == 0) return true;
    if (i == a.length || left < 0) return false;
    return canMake(a, i + 1, left - a[i])
        || canMake(a, i + 1, left);
}`,
  body: 'System.out.println(canMake(new int[]{4, 2, 3}, 0, 5));',
  focus: 'return canMake(a, i + 1, left - a[i])',
  hint: 'ציירו שני ענפים עבור 4. בענף אחד החסירו אותו מהיעד ובענף השני השאירו את היעד כפי שהוא.',
  rule: 'בכל צומת מנסים לכלול את האיבר, ואם הניסיון נכשל חוזרים לאותה בחירה ומנסים לדלג עליו. כאן כל האיברים חיוביים, ולכן אפשר לעצור גם כשהסכום שנותר שלילי.',
  change: 'החליפו את היעד 5 ב־8. באיזה מקרה בסיס מסתיימים הענפים שלא הצליחו?',
  edits: [['{4, 2, 3}, 0, 5', '{4, 2, 3}, 0, 8']],
  reason: 'שום צירוף אינו נותן 8, ולכן כל ענף מגיע לסוף המערך או ליתרה שלילית ומחזיר false.',
  expected: 'true', changed: 'false'
});

// Unit 11
const node = `static class Node {
    int value;
    Node next;
    Node(int value, Node next) {
        this.value = value;
        this.next = next;
    }
}`;

slide({
  id: 'insert', unit: 11, section: '11.1–11.2', trace: true,
  title: 'הוספה לראש רשימה',
  question: 'איזו חוליה תבוא אחרי הראש החדש?',
  defs: node,
  body: `Node head = new Node(8, null);
head = new Node(3, head);
System.out.println(head.next.value);`,
  focus: 'head = new Node(3, head);',
  hint: 'מצאו לאיזו חוליה מפנה head ברגע שמחשבים את צד ימין של ההשמה.',
  rule: 'הבנאי מקבל את הראש הישן ושומר אליו קישור בשדה next. רק אחר כך המשתנה head עובר להצביע על החוליה החדשה.',
  change: 'החליפו בהדפסה את head.next.value ב־head.value. לאיזו חוליה ניגשים כעת?',
  edits: [['head.next.value', 'head.value']],
  reason: 'קריאת הערך ישירות מהראש החדש מחזירה 3 בלי להתקדם לחוליה הבאה.',
  expected: '8', changed: '3'
});

slide({
  id: 'unlink', legacyIndex: 25, unit: 11, section: '11.1–11.2', trace: true,
  title: 'קישורים בין חוליות',
  question: 'איזו חוליה נעקוף?',
  defs: node,
  body: `Node head = new Node(2, new Node(5, new Node(8, null)));
head.next = head.next.next;
for (Node p = head; p != null; p = p.next) {
    System.out.println(p.value);
}`,
  focus: 'head.next = head.next.next;',
  hint: 'עברו מהראש לאורך שני קישורים לפני שתשנו את הקישור הראשון.',
  rule: 'הקישור של החוליה הראשונה מצביע עכשיו ישירות לשלישית. המעבר ממשיך לפי next עד שמגיעים ל־null.',
  change: 'מחקו את שורת העקיפה. איזו חוליה חוזרת למסלול?',
  edits: [['head.next = head.next.next;', '']],
  reason: 'בלי העקיפה הקישור הראשון עדיין מוביל לחוליה שערכה 5, ולכן היא מודפסת בין 2 ל־8.',
  expected: '2\n8', changed: '2\n5\n8'
});

slide({
  id: 'circular', legacyIndex: 26, unit: 11, section: '11.3', trace: true,
  title: 'רשימה מעגלית',
  question: 'איך יודעים שחזרנו להתחלה?',
  defs: node,
  body: `Node head = new Node(2, null);
Node tail = new Node(5, head);
head.next = tail;
Node p = head;
do {
    System.out.println(p.value);
    p = p.next;
} while (p != head);`,
  focus: '} while (p != head);',
  hint: 'ציירו חץ מהזנב לראש וסמנו מתי p חוזר לראש בפעם הראשונה.',
  rule: 'ברשימה מעגלית הזנב מקושר לראש. בודקים אם חזרנו לאותה הפניה אחרי הצעד הראשון, כדי להשלים בדיוק סיבוב אחד.',
  change: 'החליפו את תנאי ההמשך ב־p != tail. איזה ערך יודפס לפני העצירה?',
  edits: [['p != head', 'p != tail']],
  reason: 'אחרי הדפסת 2 המצביע מגיע לזנב והתנאי נכשל לפני הדפסת 5.',
  expected: '2\n5', changed: '2'
});

slide({
  id: 'merge', legacyIndex: 27, unit: 11, section: '11.4–11.5', trace: true,
  title: 'מיזוג רשימות',
  question: 'איזה ראש בוחרים בכל צעד של מיזוג?',
  defs: node + `
static Node merge(Node a, Node b) {
    if (a == null) return b;
    if (b == null) return a;
    if (a.value <= b.value) {
        a.next = merge(a.next, b);
        return a;
    }
    b.next = merge(a, b.next);
    return b;
}`,
  body: `Node a = new Node(1, new Node(6, null));
Node b = new Node(3, new Node(4, null));
for (Node p = merge(a, b); p != null; p = p.next) {
    System.out.println(p.value);
}`,
  focus: 'if (a.value <= b.value) {',
  hint: 'רשמו בכל צעד רק את שני הערכים שבראשי הרשימות שנותרו.',
  rule: 'במיזוג של שתי רשימות ממוינות לוקחים את הראש הקטן וממזגים את השאר רקורסיבית. זהו שלב החיבור במיון מיזוג.',
  change: 'החליפו את 1 ב־5 ברשימה הראשונה. מאיזו רשימה יגיע הראש החדש?',
  edits: [['new Node(1, new Node(6', 'new Node(5, new Node(6']],
  reason: 'אחרי השינוי הראש השני שערכו 3 קטן מהראש הראשון שערכו 5, ולכן המיזוג מתחיל ברשימה השנייה.',
  expected: '1\n3\n4\n6', changed: '3\n4\n5\n6'
});

// Unit 12
slide({
  id: 'stack', legacyIndex: 28, unit: 12, section: '12.1', kind: 'predict',
  title: 'מחסנית',
  question: 'איזה ספר נשלף מראש הערימה?',
  imports: 'import java.util.*;',
  body: `Deque<String> books = new ArrayDeque<>();
books.push("Red");
books.push("Blue");
System.out.println(books.pop());`,
  focus: 'System.out.println(books.pop());',
  hint: 'דמיינו שכל קריאת push מניחה ספר מעל הספר הקודם.',
  rule: 'במחסנית, ההכנסה וההוצאה מתבצעות באותו קצה. האחרון שנכנס הוא הראשון שיוצא.',
  change: 'הוסיפו עוד הדפסה עם pop. איזה ספר נשאר אחרי ההוצאה הראשונה?',
  edits: [['System.out.println(books.pop());', 'System.out.println(books.pop());\n        System.out.println(books.pop());']],
  reason: 'אחרי הוצאת Blue נשאר בראש המחסנית הספר Red, ולכן הוא יוצא בקריאה השנייה.',
  expected: 'Blue', changed: 'Blue\nRed'
});

slide({
  id: 'queue', legacyIndex: 29, unit: 12, section: '12.2',
  title: 'תור',
  question: 'מי יקבל שירות ראשון?',
  imports: 'import java.util.*;',
  body: `Queue<String> line = new ArrayDeque<>();
line.add("Ada");
line.add("Ben");
System.out.println(line.remove());`,
  focus: 'System.out.println(line.remove());',
  hint: 'עקבו אחרי סדר ההגעה והבחינו בין ראש התור לסופו.',
  rule: 'בתור הזה מוסיפים לסוף ומוציאים מהראש. הראשון שנכנס הוא הראשון שיוצא.',
  change: 'החליפו את remove ב־element והדפיסו אחר כך את line.size(). האם ההצצה הוציאה מישהו?',
  edits: [['System.out.println(line.remove());', 'System.out.println(line.element());\n        System.out.println(line.size());']],
  reason: 'השיטה element מחזירה את Ada בלי להוציא אותה מהתור, ולכן גודלו נשאר 2.',
  expected: 'Ada', changed: 'Ada\n2'
});

const tree = `record Tree(int key, Tree left, Tree right) {}`;

const treeExample = `Tree root = new Tree(5, new Tree(2, null, null), new Tree(8, null, null));`;

slide({
  id: 'traversal', legacyIndex: 30, unit: 12, section: '12.3', trace: true,
  title: 'סריקת עץ',
  question: 'באיזה סדר יודפסו הצמתים?',
  defs: tree + `
static void visit(Tree t) {
    if (t == null) return;
    visit(t.left());
    System.out.println(t.key());
    visit(t.right());
}`,
  body: treeExample + `
visit(root);`,
  focus: 'System.out.println(t.key());',
  hint: 'מצאו היכן ההדפסה ממוקמת ביחס לשתי הקריאות הרקורסיביות.',
  rule: 'בסריקה תוכית עוברים תחילה בתת־העץ השמאלי, מבקרים בשורש ואז עוברים בימני. מיקום ההדפסה קובע את סדר הביקור.',
  change: 'העבירו את ההדפסה לפני הקריאה לשמאל. איזה צומת יודפס ראשון?',
  edits: [['visit(t.left());\n        System.out.println(t.key());', 'System.out.println(t.key());\n        visit(t.left());']],
  reason: 'ההדפסה קודמת עכשיו לשתי הקריאות הרקורסיביות, ולכן השורש 5 מופיע לפני 2 ו־8.',
  expected: '2\n5\n8', changed: '5\n2\n8'
});

slide({
  id: 'bst', legacyIndex: 31, unit: 12, section: '12.4', trace: true,
  title: 'עץ חיפוש בינרי',
  question: 'באיזה ענף נחפש את 8 בעץ הזה?',
  defs: tree + `
static boolean find(Tree t, int key) {
    while (t != null) {
        if (t.key() == key) return true;
        t = key < t.key() ? t.left() : t.right();
    }
    return false;
}`,
  body: treeExample + `
System.out.println(find(root, 8));`,
  focus: 't = key < t.key() ? t.left() : t.right();',
  hint: 'השוו תחילה את היעד למפתח שבשורש. באיזה צד יכולים להופיע מפתחות גדולים יותר?',
  rule: 'בעץ חיפוש בינרי ללא כפילויות כל המפתחות משמאל קטנים ממפתח השורש וכל המפתחות מימין גדולים ממנו. אם היעד שונה מהמפתח, ההשוואה קובעת לאיזה ענף להמשיך.',
  change: 'חפשו את 7 במקום 8. עקבו אחרי הענף שבו החיפוש מסתיים ב־null.',
  edits: [['find(root, 8)', 'find(root, 7)']],
  reason: 'מ־5 פונים ימינה ל־8 ומשם שמאלה לקישור ריק, ולכן החיפוש אחר 7 מחזיר false.',
  expected: 'true', changed: 'false'
});
