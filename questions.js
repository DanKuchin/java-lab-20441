// Each suffix identifies a complete practice set with one question per unit.
export const questions = [
  {
    id: 'u1a', unit: 1,
    prompt: 'מה יופיע בשורת הפלט הראשונה?',
    code: `System.out.print("A");
System.out.println("B");
System.out.print("C");`,
    options: ['A', 'AB', 'ABC', 'A B'],
    correct: 1,
    explanation: 'הקריאה print מדפיסה את A בלי לרדת שורה. הקריאה println מוסיפה את B מיד אחריה ורק אז עוברת לשורה הבאה.'
  },
  {
    id: 'u1b', unit: 1,
    prompt: 'מה יקרה כשננסה להדר ולהריץ את הקוד?',
    code: `System.out.println("Start");
System.out.println("End")`,
    options: ['יודפס רק Start', 'יודפסו שתי השורות', 'תתרחש שגיאת ריצה אחרי ההדפסה הראשונה', 'ההידור ייכשל לפני כל הדפסה'],
    correct: 3,
    explanation: 'בסוף השורה השנייה חסרה נקודה־פסיק. המהדר בודק את כל התוכנית לפני שתתחיל ההרצה, ולכן גם השורה הראשונה לא תודפס.'
  },
  {
    id: 'u1c', unit: 1,
    prompt: 'מה יודפס בקטע הבא?',
    code: `System.out.print("A"); // System.out.print("B");
System.out.print("//C");`,
    options: ['A//C', 'AB//C', 'AC', 'A'],
    correct: 0,
    explanation: 'בשורה הראשונה שני הלוכסנים פותחים הערה, ולכן ההדפסה של B לא מתבצעת. בשורה השנייה הלוכסנים נמצאים בתוך המרכאות והם חלק מהטקסט.'
  },
  {
    id: 'u2a', unit: 2,
    prompt: 'מה יודפס אחרי ההשמה למשתנה העשרוני?',
    code: `int points = 7;
double average = points / 2;
System.out.println(average);`,
    options: ['3.5', '3', '3.0', 'שגיאת הידור'],
    correct: 2,
    explanation: 'שני האופרנדים בחילוק הם שלמים, ולכן הביטוי מחזיר 3. רק בזמן ההשמה התוצאה מומרת ל־double ונשמרת כ־3.0.'
  },
  {
    id: 'u2b', unit: 2,
    prompt: 'מה יקרה כשהמחלק שווה לאפס?',
    code: `int d = 0;
boolean ok = d != 0 && 12 / d > 2;
System.out.println(ok);`,
    options: ['יודפס false', 'יודפס true', 'תתרחש שגיאת חלוקה באפס', 'ההשמה למשתנה בוליאני תיכשל בהידור'],
    correct: 0,
    explanation: 'הבדיקה משמאל ל־&& מחזירה false, ולכן התוצאה כבר ידועה. ג׳אווה מדלגת על הביטוי שמימין והחילוק אינו מתבצע.'
  },
  {
    id: 'u2c', unit: 2,
    prompt: 'איזה ביטוי יחזיר אמת בדיוק כשהטקסטים זהים, כולל גודל האותיות? הניחו ששתי המחרוזות קיימות.',
    code: `String a = new String("Sun");
String b = new String("Sun");`,
    options: ['a == b', 'a.equals(b)', 'a.length() == b.length()', 'a.equalsIgnoreCase(b)'],
    correct: 1,
    explanation: 'השיטה equals משווה את רצף התווים ומבחינה בין אות גדולה לקטנה. כאן נוצרו שני עצמים נפרדים, ולכן השוואת ההפניות באמצעות == תחזיר false.'
  },
  {
    id: 'u3a', unit: 3,
    prompt: 'איזה ערך יודפס אחרי שתי הקריאות לקלט?',
    code: `Scanner in = new Scanner("15 4 2");
int x = in.nextInt();
int y = in.nextInt();
System.out.println(x % y);`,
    options: ['3', '1', '2', '4'],
    correct: 0,
    explanation: 'כל קריאה ל־nextInt צורכת מספר אחד. אחרי הקריאות x הוא 15 ו־y הוא 4, ולכן שארית החלוקה היא 3. המספר 2 עדיין ממתין בקלט.'
  },
  {
    id: 'u3b', unit: 3,
    prompt: 'מהם הערך הקטן ביותר והערך הגדול ביותר שהקוד יכול להדפיס?',
    code: `Random random = new Random();
int result = random.nextInt(5) + 3;
System.out.println(result);`,
    options: ['מ־0 עד 4', 'מ־3 עד 8', 'מ־3 עד 7', 'מ־4 עד 8'],
    correct: 2,
    explanation: 'הקריאה nextInt(5) מחזירה מספר מ־0 עד 4, כולל. הוספת 3 מזיזה את שני קצות הטווח באותה מידה.'
  },
  {
    id: 'u3c', unit: 3,
    prompt: 'מה יודפס אחרי חיתוך המחרוזת?',
    code: `String word = "planet";
String part = word.substring(1, 4);
System.out.println(part);`,
    options: ['plan', 'lane', 'pla', 'lan'],
    correct: 3,
    explanation: 'האינדקס הראשון הוא אפס. הקריאה substring(1, 4) כוללת את התווים באינדקסים 1, 2 ו־3 ועוצרת לפני אינדקס 4.'
  },
  {
    id: 'u4a', unit: 4,
    prompt: 'איזה ערך יודפס דרך ההפניה הראשונה?',
    code: `class Box { int size = 1; }
Box a = new Box();
Box b = a;
b.size = 5;
b = new Box();
System.out.println(a.size);`,
    options: ['0', '1', 'שגיאת ריצה', '5'],
    correct: 3,
    explanation: 'בעת ההשמה לשדה size שתי ההפניות מובילות לאותו עצם. אחר כך b עוברת לעצם חדש, ו־a ממשיכה להצביע על העצם שבו נשמר 5.'
  },
  {
    id: 'u4b', unit: 4,
    prompt: 'איזו שורה תחליף את גוף הבנאי ותשמור בשדה את הערך שקיבל הבנאי?',
    code: `class Item {
    private int price;
    Item(int price) {
        price = price;
    }
}`,
    options: ['price = this.price;', 'this.price = price;', 'this.price = this.price;', 'int price = this.price;'],
    correct: 1,
    explanation: 'בבנאי, השם price לבדו מציין את הפרמטר שמסתיר את השדה. הכתיבה this.price בצד שמאל מפנה במפורש לשדה של העצם הנוכחי.'
  },
  {
    id: 'u4c', unit: 4,
    prompt: 'מה תחזיר הקריאה label(4 / 2) כאשר שתי השיטות נמצאות באותה מחלקה?',
    code: `static String label(int x) {
    return "int";
}
static String label(double x) {
    return "double";
}`,
    options: ['"double"', '2', '"int"', 'שגיאת הידור בגלל שתי שיטות באותו שם'],
    correct: 2,
    explanation: 'טיפוס הביטוי 4 / 2 הוא int. המהדר בוחר בהעמסה שמקבלת int כי היא מתאימה בדיוק לטיפוס הארגומנט.'
  },
  {
    id: 'u5a', unit: 5,
    prompt: 'איזה סכום יודפס כאשר המונה מתקדם בשניים?',
    code: `int total = 0;
for (int i = 1; i < 7; i += 2) {
    total += i;
}
System.out.println(total);`,
    options: ['6', '16', '9', '12'],
    correct: 2,
    explanation: 'המונה מקבל בגוף הלולאה את הערכים 1, 3 ו־5. כשהוא מגיע ל־7 התנאי כבר שקרי, ולכן הסכום נשאר 9.'
  },
  {
    id: 'u5b', unit: 5,
    prompt: 'כמה פעמים תודפס כוכבית בסך הכול?',
    code: `for (int i = 1; i <= 3; i++) {
    for (int j = 0; j < i; j++) {
        System.out.print("*");
    }
}`,
    options: ['3', '9', '4', '6'],
    correct: 3,
    explanation: 'בכל סיבוב חיצוני j מתחיל שוב באפס. הגבול שלו הוא i, ולכן מודפסות כוכבית אחת, אחר כך שתיים ולבסוף שלוש.'
  },
  {
    id: 'u5c', unit: 5,
    prompt: 'מה יודפס כשהתנאי אינו מתקיים כבר בהתחלה?',
    code: `int n = 4;
do {
    n--;
} while (n > 4);
System.out.println(n);`,
    options: ['4', '3', '0', 'הלולאה לא תסתיים'],
    correct: 1,
    explanation: 'בלולאת do-while הגוף מתבצע לפני בדיקת התנאי הראשונה. אחרי ההפחתה n שווה ל־3, ואז הלולאה מסתיימת.'
  },
  {
    id: 'u6a', unit: 6,
    prompt: 'מה יהיה הערך של count אחרי המעבר על כל השורות?',
    code: `int[][] a = {{3, 1}, {}, {8, 4, 6}};
int count = 0;
for (int i = 0; i < a.length; i++) {
    count += a[i].length;
}`,
    options: ['5', '3', '6', 'שגיאת ריצה בגלל השורה הריקה'],
    correct: 0,
    explanation: 'הביטוי a[i].length מחזיר את האורך של השורה הנוכחית. האורכים הם 2, 0 ו־3, וגם לשורה הריקה יש אורך מוגדר.'
  },
  {
    id: 'u6b', unit: 6,
    prompt: 'איזה אתחול של max יבטיח מציאת מקסימום בכל מערך שלמים שאינו ריק?',
    code: `int[] a = {-8, -2, -5};
int max = 0;
for (int x : a) {
    if (x > max) max = x;
}
System.out.println(max);`,
    options: ['int max = 0;', 'int max = a.length;', 'int max = a[0];', 'int max = Math.abs(a[0]);'],
    correct: 2,
    explanation: 'עם אתחול לאפס שום מספר שלילי לא יחליף את max. אתחול לאיבר הראשון מבטיח שהמועמד למקסימום נמצא במערך, ובדוגמה התוצאה תהיה מינוס 2.'
  },
  {
    id: 'u6c', unit: 6,
    prompt: 'איזה תנאי יחליף את תנאי הלולאה כדי להשוות כל זוג שכנים פעם אחת, גם כשהמערך ריק או מכיל תא אחד?',
    code: `for (int i = 0; i < a.length; i++) {
    if (a[i] == a[i + 1]) {
        System.out.println(i);
    }
}`,
    options: ['i <= a.length', 'i <= a.length - 1', 'i < a.length - 2', 'i + 1 < a.length'],
    correct: 3,
    explanation: 'הגישה הימנית היא לתא הבא, ולכן גם האינדקס i + 1 חייב להיות קטן מהאורך. במערך באורך אפס או אחד התנאי המתוקן נכשל מיד.'
  },
  {
    id: 'u7a', unit: 7,
    prompt: 'מה יודפס בזמן יצירת עצם באמצעות new Child()‎?',
    code: `class Parent {
    Parent() { System.out.print("P"); }
}
class Child extends Parent {
    Child() { System.out.print("C"); }
}`,
    options: ['CP', 'PC', 'C', 'P'],
    correct: 1,
    explanation: 'הבנאי של Child מתחיל כאן בקריאה אוטומטית ל־super(). לכן הבנאי של Parent מדפיס P לפני שהבנאי של Child מדפיס C.'
  },
  {
    id: 'u7b', unit: 7,
    prompt: 'אלה שתי מחלקות נפרדות באותה חבילה. איזו שורה תחליף את שורת ההחזרה ב־twice ותאפשר להדר את הקוד?',
    code: `class Base {
    private int n = 4;
    public int getN() { return n; }
}
class Child extends Base {
    int twice() { return 2 * n; }
}`,
    options: ['return 2 * getN();', 'return 2 * this.n;', 'return 2 * super.n;', 'return 2 * Base.n;'],
    correct: 0,
    explanation: 'השדה n פרטי למחלקה Base. המחלקה היורשת יכולה לקרוא לשיטה הציבורית getN שירשה, וזו מחזירה את ערך השדה.'
  },
  {
    id: 'u7c', unit: 7,
    prompt: 'איזו הוראה יש לשים בתחילת הבנאי של Bike כדי להעביר את הפרמטר לבנאי האב?',
    code: `class Vehicle {
    Vehicle(int wheels) { }
}
class Bike extends Vehicle {
    Bike(int n) {
        // insert here
    }
}`,
    options: ['Vehicle(n);', 'this(n);', 'super(n);', 'super();'],
    correct: 2,
    explanation: 'הבנאי היחיד של Vehicle דורש מספר שלם, ולכן צריך לקרוא ל־super(n). הקריאה this(n) תפנה לאותו בנאי של Bike ותיצור קריאת בנאים מעגלית.'
  },
  {
    id: 'u8a', unit: 8,
    prompt: 'איזה ערך יודפס דרך המשתנה מטיפוס האב?',
    code: `class A {
    int value() { return 2; }
}
class B extends A {
    @Override int value() { return super.value() + 3; }
}
A item = new B();
System.out.println(item.value());`,
    options: ['2', '3', 'שגיאת הידור', '5'],
    correct: 3,
    explanation: 'העצם הוא מסוג B, ולכן בזמן הריצה נבחר המימוש של B. הקריאה super.value() מחזירה 2 מהמימוש של A, ולתוצאה מתווסף 3.'
  },
  {
    id: 'u8b', unit: 8,
    prompt: 'מדוע שורת הקריאה האחרונה אינה עוברת הידור?',
    code: `class Animal { }
class Cat extends Animal {
    void purr() { }
}
Animal pet = new Cat();
pet.purr();`,
    options: ['אסור להציב עצם מסוג Cat במשתנה מסוג Animal', 'הטיפוס המוצהר Animal אינו כולל את השיטה purr', 'כל שיטה במחלקת בת חייבת לדרוס שיטה קיימת', 'אי אפשר לקרוא לשיטה שמחזירה void'],
    correct: 1,
    explanation: 'המהדר בודק אילו שיטות זמינות לפי הטיפוס המוצהר של pet. השיטה purr מוגדרת רק ב־Cat, ולכן בחירת מימוש בזמן הריצה כלל אינה מגיעה לידי ביטוי כאן.'
  },
  {
    id: 'u8c', unit: 8,
    prompt: 'איזו שיטה משלימה את המחלקה כך שתממש את הממשק ותעבור הידור?',
    code: `interface Score {
    int points();
}
class Round implements Score {
    // insert here
}`,
    options: ['public int points() { return 3; }', 'int points() { return 3; }', 'public double points() { return 3; }', 'public int points(int n) { return n; }'],
    correct: 0,
    explanation: 'השיטה points בממשק היא ציבורית, מחזירה int ואינה מקבלת פרמטרים. המימוש חייב להיות ציבורי ולשמור כאן גם על טיפוס ההחזרה ועל רשימת הפרמטרים.'
  },
  {
    id: 'u9a', unit: 9,
    prompt: 'מחפשים במערך ממוין בסדר עולה, ושני קצות הטווח כלולים בו. איזה עדכון ימנע בדיקה חוזרת של האמצע כשהערך בו קטן מהיעד?',
    code: `while (low <= high) {
    int mid = low + (high - low) / 2;
    if (a[mid] == key) return mid;
    if (a[mid] < key) low = mid;
    else high = mid - 1;
}
return -1;`,
    options: ['low = mid - 1;', 'low = mid + 1;', 'high = mid;', 'high = mid + 1;'],
    correct: 1,
    explanation: 'התא באמצע כבר נבדק, וגם כל הערכים משמאלו קטנים מהיעד או שווים לערך שבתא. כשהטווח מצטמצם לתא אחד, השמה של mid עצמו ל־low עלולה להשאיר את הטווח ללא שינוי.'
  },
  {
    id: 'u9b', unit: 9,
    prompt: 'מהו סדר הגודל המדויק של מספר הפעמים שהפקודה count++ מתבצעת עבור n חיובי גדול?',
    code: `int count = 0;
for (int k = n; k > 0; k /= 2) {
    count++;
}`,
    options: ['Θ(1)', 'Θ(n)', 'Θ(log n)', 'Θ(n²)'],
    correct: 2,
    explanation: 'העדכון k /= 2 מקטין את הערך בערך פי שניים בכל סיבוב. למשל, מ־16 עוברים דרך 8, 4, 2 ו־1 עד לאפס, והכפלת הקלט מוסיפה סיבוב אחד.'
  },
  {
    id: 'u9c', unit: 9,
    prompt: 'איך ייראה המערך אחרי מעבר יחיד של מיון בועות משמאל לימין?',
    code: `int[] a = {4, 3, 1, 2};
for (int i = 0; i < a.length - 1; i++) {
    if (a[i] > a[i + 1]) {
        int temp = a[i];
        a[i] = a[i + 1];
        a[i + 1] = temp;
    }
}`,
    options: ['[3, 1, 2, 4]', '[1, 2, 3, 4]', '[3, 4, 1, 2]', '[1, 4, 3, 2]'],
    correct: 0,
    explanation: 'המספר 4 מחליף מקום עם 3, עם 1 ולבסוף עם 2. הלולאה מסתיימת כשהגדול ביותר הגיע לסוף, אף ש־3 עדיין נמצא לפני 1.'
  },
  {
    id: 'u10a', unit: 10,
    prompt: 'מה תדפיס הקריאה show(3)‎?',
    code: `static void show(int n) {
    if (n == 0) return;
    System.out.print(n);
    show(n - 1);
    System.out.print(n);
}`,
    options: ['321123', '3210123', '321321', '123321'],
    correct: 0,
    explanation: 'לפני הקריאה הרקורסיבית מודפסים 3, 2 ו־1. באפס חוזרים מיד, ואז כל קריאה משלימה את ההדפסה השנייה בסדר הפוך.'
  },
  {
    id: 'u10b', unit: 10,
    prompt: 'מתחילים עם i שווה לאפס. איזה תנאי עצירה יאפשר לסכום את כל המערך, כולל במקרה של מערך ריק?',
    code: `static int sum(int[] a, int i) {
    if (/* condition */) return 0;
    return a[i] + sum(a, i + 1);
}`,
    options: ['i == a.length - 1', 'i > a.length', 'a[i] == 0', 'i == a.length'],
    correct: 3,
    explanation: 'כשהאינדקס שווה לאורך, לא נותרו איברים והסכום שנותר הוא אפס. הבדיקה מתבצעת לפני הגישה לתא, ולכן היא מגינה גם על מערך ריק.'
  },
  {
    id: 'u10c', unit: 10,
    prompt: 'הקריאה המקורית היא pick(new int[]{6, 2, 3}, 0, 5)‎. איזה מסלול יוביל לתשובה חיובית?',
    code: `static boolean pick(int[] a, int i, int left) {
    if (left == 0) return true;
    if (i == a.length || left < 0) return false;
    return pick(a, i + 1, left - a[i])
        || pick(a, i + 1, left);
}`,
    options: ['בחירת 6 בלבד', 'דילוג על 6 ובחירת 2 ו־3', 'בחירת 2 פעמיים ואחר כך 3', 'דילוג על כל האיברים'],
    correct: 1,
    explanation: 'בחירת 6 משאירה יעד שלילי ולכן נכשלת. הענף השני של || חוזר ליעד המקורי 5 עם האינדקס הבא, ואז בחירת 2 ו־3 משאירה אפס.'
  },
  {
    id: 'u11a', unit: 11,
    prompt: 'בתחילה הרשימה מכילה ברצף את 2, 5 ו־8. מה יודפס אחרי שינוי הקישור הראשון?',
    code: `Node saved = head.next;
head.next = saved.next;
System.out.println(saved.value + head.next.value);`,
    options: ['7', '10', '13', 'שגיאת ריצה כי החוליה שנעקפה נמחקה'],
    correct: 2,
    explanation: 'המשתנה saved עדיין מצביע על החוליה שערכה 5 גם אחרי העקיפה. הקישור המעודכן של הראש מצביע על 8, ולכן הסכום הוא 13.'
  },
  {
    id: 'u11b', unit: 11,
    prompt: 'איזה תנאי יאפשר להגיע לחוליה האחרונה ברשימה שמסתיימת ב־null, וגם לטפל ברשימה ריקה בלי חריגה?',
    code: `Node p = head;
while (/* condition */) {
    p = p.next;
}
return p;`,
    options: ['p != null && p.next != null', 'p.next != null && p != null', 'p != null', 'p == null || p.next != null'],
    correct: 0,
    explanation: 'תחילה בודקים שהחוליה עצמה קיימת. בזכות הקיצור של && ניגשים ל־next רק אם p קיים, ומתקדמים רק אם יש חוליה נוספת.'
  },
  {
    id: 'u11c', unit: 11,
    prompt: 'ברשימה מעגלית שאינה ריקה ייתכנו ערכים כפולים. איזו בדיקת המשך תבטיח בדיוק סיבוב אחד?',
    code: `Node p = head;
do {
    System.out.println(p.value);
    p = p.next;
} while (/* condition */);`,
    options: ['p != null', 'p.value != head.value', 'p.next != head', 'p != head'],
    correct: 3,
    explanation: 'אחרי כל התקדמות משווים את ההפניה הנוכחית להפניה לראש. בדיקת הערכים עלולה לעצור בחוליה אחרת בעלת אותו ערך, ובמעגל אין קישור סופי ל־null.'
  },
  {
    id: 'u12a', unit: 12,
    prompt: 'מה יודפס אחרי סדרת הפעולות על המחסנית?',
    code: `Deque<Integer> s = new ArrayDeque<>();
s.push(4);
s.push(7);
int x = s.pop();
s.push(2);
System.out.println(x - s.peek());`,
    options: ['2', '3', '7', '5'],
    correct: 3,
    explanation: 'הפעולה pop מוציאה את 7, שנכנס אחרון, ושומרת אותו ב־x. אחרי הכנסת 2 הפעולה peek מחזירה 2 בלי להסיר אותו, ולכן ההפרש הוא 5.'
  },
  {
    id: 'u12b', unit: 12,
    prompt: 'מי נמצא בראש התור אחרי העברת הראשון לסוף?',
    code: `Queue<String> q = new ArrayDeque<>();
q.add("A");
q.add("B");
q.add("C");
q.add(q.remove());
System.out.println(q.element());`,
    options: ['A', 'B', 'C', 'התור ריק'],
    correct: 1,
    explanation: 'הקריאה הפנימית remove מוציאה את A מראש התור, והקריאה החיצונית add מוסיפה אותו לסוף. הסדר החדש הוא B, אחריו C ולבסוף A.'
  },
  {
    id: 'u12c', unit: 12,
    prompt: 'שורש העץ הוא 5. בנו השמאלי הוא 2 ובנו הימני הוא 8. לצומת 2 יש רק בן ימני, שערכו 4. מה תדפיס הסריקה?',
    code: `static void visit(Node t) {
    if (t == null) return;
    visit(t.left);
    System.out.print(t.value);
    visit(t.right);
}`,
    options: ['5248', '4258', '2458', '4285'],
    correct: 2,
    explanation: 'ההדפסה נמצאת בין הביקור בשמאל לביקור בימין. בתת־העץ השמאלי מדפיסים את 2 ואחריו את בנו הימני 4, ורק אז חוזרים להדפיס את 5 ומבקרים ב־8.'
  }
];
