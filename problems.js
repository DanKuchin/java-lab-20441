// Each method runs inside Main, alongside its exercise's optional class definitions.
export const problems = [
  {
    id: 'passing-grade',
    unit: 2,
    title: 'ציון עובר',
    prompt: 'השלימו את הביטוי אחרי return. החזירו true רק אם הציון בין 60 ל־100, כולל שני הגבולות. ציון מעל 100 אינו תקין.',
    hint: 'כתבו בנפרד בדיקה לציון הנמוך ביותר ובדיקה לציון הגבוה ביותר.',
    hint2: 'שני התנאים צריכים להתקיים יחד. חברו אותם באמצעות && ובדקו מה קורה בדיוק בגבולות.',
    starter: `static boolean passes(int grade) {
    return false; // TODO
}`,
    solution: `static boolean passes(int grade) {
    return grade >= 60 && grade <= 100;
}`,
    explanation: 'ההשוואה הראשונה כוללת את 60 והשנייה כוללת את 100. ציון 101 עובר את הבדיקה הראשונה ונפסל בשנייה.',
    tests: [
      {call: 'passes(75)', expected: 'true'},
      {call: 'passes(59)', expected: 'false'},
      {call: 'passes(60)', expected: 'true'},
      {call: 'passes(100)', expected: 'true'},
      {call: 'passes(101)', expected: 'false'}
    ]
  },
  {
    id: 'mean',
    unit: 2,
    title: 'ממוצע מדויק',
    prompt: 'החזירו את הממוצע של שני מספרים שלמים, כולל החלק השברי. הביאו בחשבון שגם אם כל מספר נכנס ב־int, הסכום שלהם עלול לחרוג מהטווח שלו.',
    hint: 'באיזה שלב מתבצע החיבור, ובאיזה שלב נקבע הטיפוס של התוצאה?',
    hint2: 'המירו את המספר הראשון ל־double עוד לפני החיבור והקיפו את הסכום בסוגריים.',
    starter: `static double mean(int a, int b) {
    return 0.0; // TODO
}`,
    solution: `static double mean(int a, int b) {
    return ((double) a + b) / 2;
}`,
    explanation: 'המרת a לפני החיבור גורמת גם לחיבור וגם לחלוקה להתבצע ב־double. חלוקה של סכום שלם ב־2.0 בלבד עדיין עלולה להתבצע אחרי שהסכום כבר גלש.',
    tests: [
      {call: 'mean(2, 5)', expected: '3.5'},
      {call: 'mean(-4, 1)', expected: '-1.5'},
      {call: 'mean(0, 0)', expected: '0.0'},
      {call: 'mean(Integer.MAX_VALUE, 1)', expected: '1.073741824E9'},
      {call: 'mean(Integer.MIN_VALUE, Integer.MAX_VALUE)', expected: '-0.5'}
    ]
  },
  {
    id: 'zero-digits',
    unit: 5,
    title: 'ספירת אפסים',
    prompt: 'כמה פעמים מופיעה הספרה 0 במספר שלם שאינו שלילי? השתמשו בפעולות חשבון ובלולאה. גם במספר 0 עצמו יש ספרה אחת.',
    hint: 'מה נשאר מהמספר 1040 אחרי חלוקה שלמה ב־10? איך אפשר לדעת איזו ספרה הוסרה?',
    hint2: 'השארית בחלוקה ל־10 היא ספרת האחדות. לולאת do-while תבדוק ספרה אחת גם אם הקלט הוא 0.',
    starter: `static int zeroDigits(int n) {
    return 0; // TODO
}`,
    solution: `static int zeroDigits(int n) {
    int count = 0;
    do {
        if (n % 10 == 0) count++;
        n /= 10;
    } while (n > 0);
    return count;
}`,
    explanation: 'בכל צעד בודקים את הספרה הימנית ואז מסירים אותה בחלוקה שלמה. בדיקת תנאי הלולאה בסוף מבטיחה שגם עבור 0 יבוצע צעד אחד.',
    tests: [
      {call: 'zeroDigits(1040)', expected: '2'},
      {call: 'zeroDigits(0)', expected: '1'},
      {call: 'zeroDigits(7)', expected: '0'},
      {call: 'zeroDigits(1000)', expected: '3'},
      {call: 'zeroDigits(90001)', expected: '3'}
    ]
  },
  {
    id: 'string-runs',
    unit: 5,
    title: 'רצפים במחרוזת',
    prompt: 'החזירו את מספר הרצפים של תווים זהים וצמודים במחרוזת של אותיות באנגלית. למשל, במחרוזת aaabbba יש שלושה רצפים. הבדילו בין אות גדולה לקטנה. מחרוזת ריקה מכילה אפס רצפים.',
    hint: 'עברו על המחרוזת משמאל לימין. מה צריך לקרות כדי שיתחיל רצף חדש?',
    hint2: 'במחרוזת שאינה ריקה כבר יש רצף אחד. התחילו באינדקס 1 והשוו כל תו לקודמו באמצעות charAt.',
    starter: `static int countRuns(String text) {
    return 0; // TODO
}`,
    solution: `static int countRuns(String text) {
    if (text.isEmpty()) return 0;
    int runs = 1;
    for (int i = 1; i < text.length(); i++) {
        if (text.charAt(i) != text.charAt(i - 1)) {
            runs++;
        }
    }
    return runs;
}`,
    explanation: 'כל שינוי בין תווים שכנים מוסיף רצף אחד. מתחילים באינדקס 1 כדי שהגישה אל התו הקודם תהיה חוקית.',
    tests: [
      {call: 'countRuns("aaabbba")', expected: '3'},
      {call: 'countRuns("")', expected: '0'},
      {call: 'countRuns("k")', expected: '1'},
      {call: 'countRuns("zzzz")', expected: '1'},
      {call: 'countRuns("aAaA")', expected: '4'}
    ]
  },
  {
    id: 'first-peak',
    unit: 6,
    title: 'הפסגה הראשונה',
    prompt: 'החזירו את האינדקס של האיבר הראשון שגדול ממש משני שכניו. לשני הקצוות אין שני שכנים. אם אין פסגה, החזירו ‎-1.',
    hint: 'מהם האינדקס הראשון והאינדקס האחרון שיש להם גם שכן משמאל וגם שכן מימין?',
    hint2: 'התחילו ב־1 והמשיכו כל עוד i קטן מאורך המערך פחות 1. ברגע ששתי ההשוואות מתקיימות, אפשר להחזיר את i.',
    starter: `static int firstPeak(int[] a) {
    return -1; // TODO
}`,
    solution: `static int firstPeak(int[] a) {
    for (int i = 1; i < a.length - 1; i++) {
        if (a[i] > a[i - 1] && a[i] > a[i + 1]) {
            return i;
        }
    }
    return -1;
}`,
    explanation: 'החזרה מתוך הלולאה מבטיחה שהפסגה הראשונה היא זו שתיבחר. במערך קצר משלושה איברים הלולאה לא מתחילה ומתקבל ‎-1.',
    tests: [
      {call: 'firstPeak(new int[]{1, 5, 2, 9, 1})', expected: '1'},
      {call: 'firstPeak(new int[]{7, 2, 6, 3})', expected: '2'},
      {call: 'firstPeak(new int[]{2, 4, 4, 1})', expected: '-1'},
      {call: 'firstPeak(new int[]{})', expected: '-1'},
      {call: 'firstPeak(new int[]{2, 1})', expected: '-1'}
    ]
  },
  {
    id: 'max-row',
    unit: 6,
    title: 'השורה עם הסכום הגדול ביותר',
    prompt: 'החזירו את אינדקס השורה שסכום איבריה הוא הגדול ביותר. בשוויון בחרו את השורה הראשונה. יש לפחות שורה אחת, אורכי השורות עשויים להשתנות וסכום שורה ריקה הוא 0. כל סכום נכנס ב־int.',
    hint: 'חשבו סכום חדש בכל שורה ושמרו בנפרד את האינדקס ואת הסכום של השורה המובילה.',
    hint2: 'מה יקרה אם תאתחלו את הסכום המוביל ל־0 וכל הסכומים שליליים? אפשר לבחור בשורה הראשונה בכל מקרה ולעדכן אחר כך רק כשיש שיפור ממש.',
    starter: `static int maxRow(int[][] rows) {
    return 0; // TODO
}`,
    solution: `static int maxRow(int[][] rows) {
    int best = 0;
    int bestSum = Integer.MIN_VALUE;
    for (int r = 0; r < rows.length; r++) {
        int sum = 0;
        for (int value : rows[r]) sum += value;
        if (sum > bestSum) {
            best = r;
            bestSum = sum;
        }
    }
    return best;
}`,
    explanation: 'בתחילת כל שורה מאפסים את הסכום שלה. האתחול של הסכום המוביל לערך המזערי של int מתאים גם לסכומים שליליים. מעדכנים את האינדקס רק כשהסכום גדול יותר, כך שבשוויון נשמרת השורה הראשונה.',
    tests: [
      {call: 'maxRow(new int[][]{{2, 5}, {8}, {1, 2, 3}})', expected: '1'},
      {call: 'maxRow(new int[][]{{-9}, {-2, -3}, {-1}})', expected: '2'},
      {call: 'maxRow(new int[][]{{2, 1}, {3}, {2}})', expected: '0'},
      {call: 'maxRow(new int[][]{{-4}, {}, {-1}})', expected: '1'},
      {call: 'maxRow(new int[][]{{}})', expected: '0'}
    ]
  },
  {
    id: 'ticket-total',
    unit: 8,
    title: 'כרטיסים מסוגים שונים',
    prompt: 'חשבו את המחיר הכולל של מערך כרטיסים. השיטה price מחזירה את מחיר הכרטיס בהתאם לסוגו. השתמשו בה בכל סיבוב, כך שהקוד יתאים גם לסוגי כרטיסים שיתווספו בעתיד. כל הסכומים נכנסים ב־int.',
    hint: 'לכל העצמים במערך אפשר לשלוח את אותה קריאה, גם כשלחלקם יש מימוש משלהם.',
    hint2: 'עברו בלולאה על הכרטיסים והוסיפו לסכום את ticket.price(). מכונת Java תבחר את המימוש לפי סוג העצם.',
    defs: `static class Ticket {
    private final int base;
    Ticket(int base) { this.base = base; }
    int price() { return base; }
}

static class ReturnTicket extends Ticket {
    ReturnTicket(int base) { super(base); }
    @Override int price() { return 2 * super.price() - 1; }
}`,
    starter: `static int total(Ticket[] tickets) {
    return 0; // TODO
}`,
    solution: `static int total(Ticket[] tickets) {
    int sum = 0;
    for (Ticket ticket : tickets) {
        sum += ticket.price();
    }
    return sum;
}`,
    explanation: 'המשתנה בלולאה הוא מטיפוס Ticket. כשהוא מצביע על ReturnTicket, השיטה הדורסת כבר מחשבת מחיר לשני הכיוונים ומפחיתה שקל אחד.',
    tests: [
      {call: 'total(new Ticket[]{new Ticket(4), new ReturnTicket(5)})', expected: '13'},
      {call: 'total(new Ticket[]{})', expected: '0'},
      {call: 'total(new Ticket[]{new ReturnTicket(8)})', expected: '15'},
      {call: 'total(new Ticket[]{new Ticket(6), new Ticket(2)})', expected: '8'},
      {call: 'total(new Ticket[]{new ReturnTicket(2), new ReturnTicket(2)})', expected: '6'}
    ]
  },
  {
    id: 'pair-sum',
    unit: 9,
    title: 'זוג בסכום נתון',
    prompt: 'במערך ממוין בסדר עולה, עם כפילויות אפשריות, בדקו אם יש שני אינדקסים שונים שערכיהם מסתכמים ביעד. שאפו לזמן ריצה O(n) ולזיכרון עזר O(1). הסכום עלול לחרוג מטווח int.',
    hint: 'התחילו באיבר הקטן ביותר ובגדול ביותר. אם הסכום שלהם קטן מדי, האם הקטן ביותר יכול להתאים לאיבר אחר?',
    hint2: 'קדמו את הגבול השמאלי כשהסכום קטן מדי והקטינו את הימני כשהוא גדול מדי. המשיכו רק כל עוד הגבולות שונים והמירו איבר ל־long לפני החיבור.',
    starter: `static boolean hasPair(int[] a, int target) {
    return false; // TODO
}`,
    solution: `static boolean hasPair(int[] a, int target) {
    int left = 0;
    int right = a.length - 1;
    while (left < right) {
        long sum = (long) a[left] + a[right];
        if (sum == target) return true;
        if (sum < target) left++;
        else right--;
    }
    return false;
}`,
    explanation: 'אם אפילו הסכום עם האיבר הגדול ביותר קטן מהיעד, אפשר לפסול את השמאלי. במקרה ההפוך פוסלים את הימני. בכל צעד הטווח מתקצר באחד, ולכן זמן הריצה לינארי ונדרשים רק שלושה משתני עזר.',
    tests: [
      {call: 'hasPair(new int[]{-5, -2, 3, 8, 11}, 11)', expected: 'true'},
      {call: 'hasPair(new int[]{1, 3, 3, 7}, 6)', expected: 'true'},
      {call: 'hasPair(new int[]{3}, 6)', expected: 'false'},
      {call: 'hasPair(new int[]{1, 3, 5, 7}, 9)', expected: 'false'},
      {call: 'hasPair(new int[]{1, Integer.MAX_VALUE}, Integer.MIN_VALUE)', expected: 'false'}
    ]
  },
  {
    id: 'mirror',
    unit: 10,
    title: 'פלינדרום ברקורסיה',
    prompt: 'בדקו ברקורסיה אם הקטע שבין left ל־right, כולל הקצוות, נקרא באופן זהה משני הכיוונים. המחרוזת מכילה אותיות באנגלית. קטע ריק או בעל תו יחיד הוא פלינדרום.',
    hint: 'אילו שני תווים אפשר לבדוק מיד? מה אפשר להסיק אם הם שונים?',
    hint2: 'בדקו תחילה אם האינדקסים נפגשו או חצו זה את זה. אם התווים שווים, קראו שוב לשיטה עם הגבול השמאלי הבא והגבול הימני הקודם.',
    starter: `static boolean mirror(String s, int left, int right) {
    return false; // TODO
}`,
    solution: `static boolean mirror(String s, int left, int right) {
    if (left >= right) return true;
    if (s.charAt(left) != s.charAt(right)) return false;
    return mirror(s, left + 1, right - 1);
}`,
    explanation: 'כל קריאה מסירה זוג תווים שכבר נבדק. תנאי העצירה מופיע לפני הגישה למחרוזת כדי שגם קטע ריק יטופל בלי חריגה מהגבולות.',
    tests: [
      {call: 'mirror("level", 0, 4)', expected: 'true'},
      {call: 'mirror("abca", 0, 3)', expected: 'false'},
      {call: 'mirror("", 0, -1)', expected: 'true'},
      {call: 'mirror("xabbd", 1, 3)', expected: 'false'},
      {call: 'mirror("xnoony", 1, 4)', expected: 'true'}
    ]
  },
  {
    id: 'grid-paths',
    unit: 10,
    title: 'מסלולים בין מכשולים',
    prompt: 'ספרו ברקורסיה את המסלולים מהתא בשורה r ובעמודה c עד הפינה הימנית התחתונה במטריצה מלבנית קטנה. מותר לזוז צעד אחד ימינה או למטה. תא שערכו 1 חסום ותא שערכו 0 פתוח. הגעה ליעד פתוח נחשבת מסלול אחד.',
    hint: 'מהי התרומה של צעד אל מחוץ למטריצה או אל תא חסום? בדקו מקרים אלה לפני בדיקת היעד.',
    hint2: 'מכל תא פתוח שאינו היעד, חברו את מספר המסלולים מהתא שמתחתיו למספר המסלולים מהתא שמימינו.',
    starter: `static int paths(int[][] grid, int r, int c) {
    return 0; // TODO
}`,
    solution: `static int paths(int[][] grid, int r, int c) {
    if (r >= grid.length || c >= grid[0].length) return 0;
    if (grid[r][c] == 1) return 0;
    if (r == grid.length - 1 && c == grid[0].length - 1) {
        return 1;
    }
    return paths(grid, r + 1, c) + paths(grid, r, c + 1);
}`,
    explanation: 'כל מסלול מתחיל באחד משני צעדים אפשריים, לכן מחברים את מספרי המסלולים בשני הענפים. היעד נבדק אחרי החסימה כדי להחזיר אפס כשהיעד חסום.',
    tests: [
      {call: 'paths(new int[][]{{0, 0, 0}, {0, 0, 0}}, 0, 0)', expected: '3'},
      {call: 'paths(new int[][]{{0, 1}, {0, 0}}, 0, 0)', expected: '1'},
      {call: 'paths(new int[][]{{0}}, 0, 0)', expected: '1'},
      {call: 'paths(new int[][]{{0, 0}, {0, 1}}, 0, 0)', expected: '0'},
      {call: 'paths(new int[][]{{0, 0, 0}, {1, 0, 0}}, 0, 1)', expected: '2'}
    ]
  },
  {
    id: 'sorted-chain',
    unit: 11,
    title: 'סדר ברשימה מקושרת',
    prompt: 'בדקו אם הערכים ברשימה מקושרת ללא מעגלים מסודרים מהקטן לגדול. ערכים סמוכים רשאים להיות שווים. רשימה ריקה ורשימה בת חוליה אחת נחשבות ממוינות. שמרו על הקישורים הקיימים.',
    hint: 'כדי לפסול רשימה מספיק למצוא זוג חוליות סמוכות שאינו מסודר.',
    hint2: 'לפני שמשווים את p.value לערך בחוליה הבאה, ודאו שגם p וגם p.next קיימים. בסוף הצעד קדמו רק את המשתנה המקומי p.',
    defs: `static class Node {
    int value;
    Node next;
    Node(int value, Node next) {
        this.value = value;
        this.next = next;
    }
}`,
    starter: `static boolean sorted(Node head) {
    return false; // TODO
}`,
    solution: `static boolean sorted(Node head) {
    Node p = head;
    while (p != null && p.next != null) {
        if (p.value > p.next.value) return false;
        p = p.next;
    }
    return true;
}`,
    explanation: 'האופרטור && עוצר כשהחוליה הנוכחית חסרה וכך מגן על הגישה ל־next. צעד אל החוליה הבאה משנה רק את ההפניה המקומית, וכל זוג נבדק פעם אחת.',
    tests: [
      {call: 'sorted(new Node(1, new Node(1, new Node(3, null))))', expected: 'true'},
      {call: 'sorted(new Node(1, new Node(5, new Node(2, null))))', expected: 'false'},
      {call: 'sorted(null)', expected: 'true'},
      {call: 'sorted(new Node(-3, null))', expected: 'true'},
      {call: 'sorted(new Node(4, new Node(2, null)))', expected: 'false'}
    ]
  },
  {
    id: 'leaf-count',
    unit: 12,
    title: 'ספירת עלים בעץ',
    prompt: 'החזירו ברקורסיה את מספר העלים בעץ בינרי. עלה הוא צומת ששני ילדיו חסרים. בעץ ריק אין עלים. צומת עם ילד אחד אינו עלה.',
    hint: 'הפרידו בין עץ ריק, עלה וצומת שיש לו לפחות ילד אחד.',
    hint2: 'החזירו 0 להפניה ריקה ו־1 לעלה. עבור כל צומת אחר חברו את התוצאות של שתי הקריאות על הילדים.',
    defs: `static class Tree {
    Tree left, right;
    Tree(Tree left, Tree right) {
        this.left = left;
        this.right = right;
    }
}

static Tree leaf() {
    return new Tree(null, null);
}`,
    starter: `static int leaves(Tree root) {
    return 0; // TODO
}`,
    solution: `static int leaves(Tree root) {
    if (root == null) return 0;
    if (root.left == null && root.right == null) return 1;
    return leaves(root.left) + leaves(root.right);
}`,
    explanation: 'רק צומת קיים ששני ילדיו חסרים מוסיף 1. כל עלה שייך בדיוק לאחד משני תתי־העצים, ולכן חיבור התוצאות סופר כל עלה פעם אחת.',
    tests: [
      {call: 'leaves(new Tree(leaf(), leaf()))', expected: '2'},
      {call: 'leaves(null)', expected: '0'},
      {call: 'leaves(leaf())', expected: '1'},
      {call: 'leaves(new Tree(null, new Tree(leaf(), null)))', expected: '1'},
      {call: 'leaves(new Tree(new Tree(leaf(), leaf()), leaf()))', expected: '3'}
    ]
  }
];
