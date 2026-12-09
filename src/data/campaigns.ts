import type { CampaignLevel, DifficultyTier, LanguageId } from '../types/game';

interface RawLevel {
  title: string;
  code: string;
}

export const PLAYER_NAME_TOKEN = '{{PLAYER_NAME}}';

export function sanitizePlayerCodeName(callsign?: string): string {
  const cleaned = (callsign || '')
    .replace(/[^A-Za-z0-9 _.-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 18);
  return cleaned || 'Player';
}

export function personalizeSnippet(code: string, callsign?: string): string {
  if (!code.includes(PLAYER_NAME_TOKEN)) return code;
  const safeName = sanitizePlayerCodeName(callsign);
  return code.replaceAll(PLAYER_NAME_TOKEN, safeName);
}

const buildLevels = (items: RawLevel[]): CampaignLevel[] =>
  items.map((item, index) => {
    let tier: DifficultyTier = 'Easy';
    let timeLimitSec: 35 | 33 | 30 = 35;
    if (index >= 10 && index < 20) {
      tier = 'Moderate';
      timeLimitSec = 33;
    } else if (index >= 20) {
      tier = 'Hard';
      timeLimitSec = 30;
    }
    return {
      index,
      title: item.title,
      code: item.code,
      tier,
      timeLimitSec,
    };
  });

const pythonRaw: RawLevel[] = [
  // Easy (01-10 • 35s)
  { title: '01. Hello World Print', code: 'print("Hello World")' },
  { title: '02. String Variable', code: 'name = "{{PLAYER_NAME}}"\nprint(name)' },
  { title: '03. Sum of Two Numbers', code: 'a = 12\nb = 8\nprint(a + b)' },
  { title: '04. Type Casting Int', code: 'age = int("21")\nprint(age + 1)' },
  { title: '05. Float Precision', code: 'price = float("19.5")\nprint(price * 2)' },
  { title: '06. Boolean Flag Check', code: 'is_ready = True\nprint(str(is_ready))' },
  { title: '07. Modulo Remainder', code: 'rem = 17 % 5\nprint(rem)' },
  { title: '08. Power Exponent', code: 'sq = 4 ** 2\nprint(sq)' },
  { title: '09. Create a List', code: 'nums = [10, 20, 30]\nprint(nums[0])' },
  { title: '10. List Length', code: 'tags = ["py", "js", "css"]\nprint(len(tags))' },

  // Moderate (11-20 • 33s)
  { title: '11. If Else Branch', code: 'score = 82\nif score >= 50:\n  print("Pass")\nelse:\n  print("Retry")' },
  { title: '12. Elif Grade Tier', code: 'x = 75\nif x >= 90:\n  print("A")\nelif x >= 70:\n  print("B")' },
  { title: '13. For Range Loop', code: 'for i in range(3):\n  print(i)' },
  { title: '14. While Counter', code: 'n = 3\nwhile n > 0:\n  print(n)\n  n -= 1' },
  { title: '15. List Append Item', code: 'items = [1, 2]\nitems.append(3)\nprint(items)' },
  { title: '16. Uppercase Method', code: 'code = "rush"\nprint(code.upper())' },
  { title: '17. List Slicing', code: 'arr = [10, 20, 30, 40]\nprint(arr[1:3])' },
  { title: '18. String Slicing', code: 'word = "python"\nprint(word[:3])' },
  { title: '19. Dictionary Lookup', code: 'user = {"name": "{{PLAYER_NAME}}", "lvl": 5}\nprint(user["name"])' },
  { title: '20. Dict Update Key', code: 'stats = {"hp": 90}\nstats["mp"] = 40\nprint(stats)' },

  // Hard (21-30 • 30s)
  { title: '21. Define Function', code: 'def add(x, y):\n  return x + y\nprint(add(3, 4))' },
  { title: '22. Default Parameter', code: 'def greet(user="{{PLAYER_NAME}}"):\n  return f"Hi {user}"' },
  { title: '23. List Comprehension', code: 'sq = [x * x for x in range(4)]\nprint(sq)' },
  { title: '24. Filtered Comprehension', code: 'evens = [n for n in range(6) if n % 2 == 0]' },
  { title: '25. Sum and Max Builtins', code: 'vals = [4, 9, 2]\nprint(sum(vals), max(vals))' },
  { title: '26. Unique Set Filter', code: 'uniq = set([1, 2, 2, 3])\nprint(len(uniq))' },
  { title: '27. Try Except Guard', code: 'try:\n  n = int("abc")\nexcept ValueError:\n  n = 0' },
  { title: '28. Lambda Square', code: 'sq = lambda x: x * x\nprint(sq(5))' },
  { title: '29. Sorted Key Lambda', code: 'pts = [(1, 9), (2, 3)]\nprint(sorted(pts, key=lambda p: p[1]))' },
  { title: '30. Dict Comprehension', code: 'cubed = {n: n ** 3 for n in range(3)}' },
];

const javascriptRaw: RawLevel[] = [
  // Easy (01-10 • 35s)
  { title: '01. Console Log', code: 'console.log("Hello JS");' },
  { title: '02. Const Declaration', code: 'const lang = "JS";\nconsole.log(lang);' },
  { title: '03. Let Reassignment', code: 'let level = 1;\nlevel = 2;\nconsole.log(level);' },
  { title: '04. Basic Arithmetic', code: 'const total = 15 * 2 + 5;\nconsole.log(total);' },
  { title: '05. Boolean Toggle', code: 'let active = false;\nactive = !active;\nconsole.log(active);' },
  { title: '06. Strict Equality', code: 'const isFive = 5 === 5;\nconsole.log(isFive);' },
  { title: '07. Increment Operator', code: 'let streak = 0;\nstreak++;\nconsole.log(streak);' },
  { title: '08. Array Indexing', code: 'const langs = ["py", "js", "css"];\nconsole.log(langs[1]);' },
  { title: '09. Array Length Check', code: 'const ids = [101, 102, 103];\nconsole.log(ids.length);' },
  { title: '10. Modulo Remainder', code: 'const odd = 9 % 2 === 1;\nconsole.log(odd);' },

  // Moderate (11-20 • 33s)
  { title: '11. If Else Condition', code: 'const hp = 20;\nif (hp > 0) {\n  console.log("Alive");\n}' },
  { title: '12. For Loop Counter', code: 'for (let i = 0; i < 3; i++) {\n  console.log(i);\n}' },
  { title: '13. Array Push Method', code: 'const list = [1, 2];\nlist.push(3);\nconsole.log(list);' },
  { title: '14. Template Literal', code: 'const user = "{{PLAYER_NAME}}";\nconsole.log(`Hi, ${user}!`);' },
  { title: '15. Ternary Operator', code: 'const wpm = 42;\nconst rank = wpm >= 40 ? "S" : "A";' },
  { title: '16. Object Literal', code: 'const player = { name: "{{PLAYER_NAME}}", pts: 50 };\nconsole.log(player.pts);' },
  { title: '17. Object Property Update', code: 'const cfg = { sound: true };\ncfg.sound = false;' },
  { title: '18. While Loop Countdown', code: 'let t = 3;\nwhile (t > 0) {\n  console.log(t);\n  t--;\n}' },
  { title: '19. Includes Check', code: 'const roles = ["dev", "mod"];\nconsole.log(roles.includes("dev"));' },
  { title: '20. String Split & Join', code: 'const parts = "a-b-c".split("-");\nconsole.log(parts.join("/"));' },

  // Hard (21-30 • 30s)
  { title: '21. Function Return', code: 'function sum(a, b) {\n  return a + b;\n}\nconsole.log(sum(4, 6));' },
  { title: '22. Arrow Function', code: 'const double = (n) => n * 2;\nconsole.log(double(7));' },
  { title: '23. Array Map Transform', code: 'const nums = [1, 2, 3];\nconst sq = nums.map((x) => x * x);' },
  { title: '24. Array Filter Odds', code: 'const arr = [1, 2, 3, 4];\nconst even = arr.filter((n) => n % 2 === 0);' },
  { title: '25. Object Destructuring', code: 'const user = { id: 7, tag: "pro" };\nconst { id, tag } = user;' },
  { title: '26. Array Destructuring', code: 'const pair = [10, 20];\nconst [first, second] = pair;' },
  { title: '27. Spread Array Merge', code: 'const a = [1, 2];\nconst b = [...a, 3, 4];' },
  { title: '28. Spread Object Clone', code: 'const base = { dark: false };\nconst next = { ...base, dark: true };' },
  { title: '29. DOM Query Selector', code: 'const btn = document.querySelector("#go");\nbtn.textContent = "Run";' },
  { title: '30. JSON Stringify & Parse', code: 'const raw = JSON.stringify({ ok: true });\nconst obj = JSON.parse(raw);' },
];

const htmlcssRaw: RawLevel[] = [
  // Easy (01-10 • 35s)
  { title: '01. Main Heading Tag', code: '<h1>Syntax Rush</h1>' },
  { title: '02. Paragraph Element', code: '<p>Practice code every day.</p>' },
  { title: '03. Anchor Hyperlink', code: '<a href="/arena">Start Arena</a>' },
  { title: '04. Action Button', code: '<button type="button">Submit</button>' },
  { title: '05. Unordered List', code: '<ul>\n  <li>Python</li>\n  <li>JS</li>\n</ul>' },
  { title: '06. Self-Closing Input', code: '<input type="text" placeholder="Name" />' },
  { title: '07. Container Div', code: '<div class="card">\n  <span>Ready</span>\n</div>' },
  { title: '08. Image with Alt', code: '<img src="logo.png" alt="Logo" />' },
  { title: '09. Semantic Section', code: '<section id="hud">\n  <h2>Stats</h2>\n</section>' },
  { title: '10. Label & Input Pair', code: '<label for="pin">PIN</label>\n<input id="pin" type="password" />' },

  // Moderate (11-20 • 33s)
  { title: '11. CSS Text Color', code: '.title {\n  color: #4f46e5;\n  font-weight: 700;\n}' },
  { title: '12. Box Padding & Margin', code: '.card {\n  padding: 16px;\n  margin: 12px;\n}' },
  { title: '13. Rounded Corners', code: '.btn {\n  border-radius: 12px;\n  padding: 8px 16px;\n}' },
  { title: '14. Centered Alignment', code: '.hero {\n  text-align: center;\n  margin: 0 auto;\n}' },
  { title: '15. Semantic Navbar', code: '<nav class="bar">\n  <a href="#map">Levels</a>\n</nav>' },
  { title: '16. Hover Pseudo-Class', code: '.btn:hover {\n  color: #059669;\n  cursor: pointer;\n}' },
  { title: '17. Focus Outline Ring', code: 'input:focus {\n  outline: 2px solid #0284c7;\n}' },
  { title: '18. Max Width Container', code: '.wrap {\n  max-width: 960px;\n  margin: 0 auto;\n}' },
  { title: '19. Border & Background', code: '.panel {\n  background: #e4ebf5;\n  border: 1px solid #cbd5e1;\n}' },
  { title: '20. Monospace Code Style', code: 'code {\n  font-family: monospace;\n  font-size: 14px;\n}' },

  // Hard (21-30 • 30s)
  { title: '21. Flexbox Centering', code: '.row {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n}' },
  { title: '22. Flex Space Between', code: '.header {\n  display: flex;\n  justify-content: space-between;\n}' },
  { title: '23. CSS Grid Columns', code: '.grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n}' },
  { title: '24. Root CSS Variables', code: ':root {\n  --bg: #e4ebf5;\n  --accent: #4f46e5;\n}' },
  { title: '25. Neumorphic Box Shadow', code: '.raised {\n  box-shadow: -6px -6px 12px #fff, 6px 6px 12px #c2ccdc;\n}' },
  { title: '26. Inset Well Shadow', code: '.well {\n  box-shadow: inset 4px 4px 8px #c2ccdc;\n}' },
  { title: '27. Form Submit Markup', code: '<form class="gate">\n  <input required />\n  <button type="submit">Go</button>\n</form>' },
  { title: '28. Smooth Transition', code: '.key {\n  transition: transform 150ms ease;\n}' },
  { title: '29. Hover Scale Transform', code: '.key:hover {\n  transform: translateY(-2px);\n}' },
  { title: '30. Responsive Media Query', code: '@media (max-width: 768px) {\n  .grid { grid-template-columns: 1fr; }\n}' },
];

const cRaw: RawLevel[] = [
  // Easy (01-10 • 35s)
  { title: '01. Hello World Printf', code: '#include <stdio.h>\nint main() {\n  printf("Hello C\\n");\n  return 0;\n}' },
  { title: '02. Integer Variable', code: 'int age = 21;\nprintf("%d", age);' },
  { title: '03. Float Format Specifier', code: 'float pi = 3.14f;\nprintf("%.2f", pi);' },
  { title: '04. Character Literal', code: "char grade = 'A';\nprintf(\"%c\", grade);" },
  { title: '05. Sum of Two Integers', code: 'int a = 7, b = 5;\nprintf("%d", a + b);' },
  { title: '06. Scanf Input Read', code: 'int num;\nscanf("%d", &num);' },
  { title: '07. Modulo Remainder', code: 'int rem = 19 % 4;\nprintf("%d", rem);' },
  { title: '08. Const Qualifier', code: 'const int MAX = 100;\nprintf("%d", MAX);' },
  { title: '09. Integer Array', code: 'int nums[3] = {10, 20, 30};\nprintf("%d", nums[0]);' },
  { title: '10. Char Array String', code: 'char name[] = "{{PLAYER_NAME}}";\nprintf("%s", name);' },

  // Moderate (11-20 • 33s)
  { title: '11. If Else Check', code: 'int score = 78;\nif (score >= 50) {\n  printf("Pass");\n} else {\n  printf("Fail");\n}' },
  { title: '12. Switch Case Branch', code: 'switch (day) {\n  case 1: printf("Mon"); break;\n  default: printf("Day");\n}' },
  { title: '13. For Loop Counter', code: 'for (int i = 0; i < 5; i++) {\n  printf("%d ", i);\n}' },
  { title: '14. While Countdown', code: 'int n = 3;\nwhile (n > 0) {\n  printf("%d", n);\n  n--;\n}' },
  { title: '15. Sizeof Array Length', code: 'int arr[4] = {1, 2, 3, 4};\nint len = sizeof(arr) / sizeof(arr[0]);' },
  { title: '16. String Length Strlen', code: '#include <string.h>\nint n = strlen("syntax");' },
  { title: '17. String Compare Strcmp', code: 'if (strcmp(a, b) == 0) {\n  printf("Equal");\n}' },
  { title: '18. 2D Matrix Access', code: 'int grid[2][2] = {{1, 2}, {3, 4}};\nprintf("%d", grid[1][0]);' },
  { title: '19. Pointer Address &', code: 'int x = 42;\nint *ptr = &x;\nprintf("%d", *ptr);' },
  { title: '20. Dereference Mutation', code: 'int val = 10;\nint *p = &val;\n*p = 25;' },

  // Hard (21-30 • 30s)
  { title: '21. Function Prototype', code: 'int add(int a, int b) {\n  return a + b;\n}' },
  { title: '22. Swap via Pointers', code: 'void swap(int *a, int *b) {\n  int t = *a;\n  *a = *b;\n  *b = t;\n}' },
  { title: '23. Struct Definition', code: 'struct Player {\n  char tag[16];\n  int score;\n};' },
  { title: '24. Typedef Struct Alias', code: 'typedef struct {\n  int x;\n  int y;\n} Point;' },
  { title: '25. Dynamic Malloc Array', code: 'int *arr = malloc(5 * sizeof(int));\nfree(arr);' },
  { title: '26. File Pointer Fopen', code: 'FILE *fp = fopen("log.txt", "r");\nif (fp) fclose(fp);' },
  { title: '27. Recursive Factorial', code: 'int fact(int n) {\n  return n <= 1 ? 1 : n * fact(n - 1);\n}' },
  { title: '28. Bitwise Mask & Shift', code: 'int mask = (1 << 3) & flags;\nprintf("%d", mask);' },
  { title: '29. Macro Constant Define', code: '#define SQUARE(x) ((x) * (x))\nint v = SQUARE(5);' },
  { title: '30. Pointer Arithmetic Loop', code: 'for (int *p = a; p < a + 3; p++) {\n  printf("%d ", *p);\n}' },
];

const cppRaw: RawLevel[] = [
  // Easy (01-10 • 35s)
  { title: '01. Cout Hello World', code: '#include <iostream>\nint main() {\n  std::cout << "Hello C++\\n";\n  return 0;\n}' },
  { title: '02. Cin Stream Input', code: 'int age;\nstd::cin >> age;\nstd::cout << age;' },
  { title: '03. String Variable', code: '#include <string>\nstd::string tag = "{{PLAYER_NAME}}";' },
  { title: '04. Double & Bool Types', code: 'double rate = 98.5;\nbool ok = true;' },
  { title: '05. Auto Type Deduction', code: 'auto speed = 42.5;\nstd::cout << speed;' },
  { title: '06. Constexpr Constant', code: 'constexpr int LIMIT = 30;\nstd::cout << LIMIT;' },
  { title: '07. Postfix Increment', code: 'int streak = 0;\nstreak++;\nstd::cout << streak;' },
  { title: '08. Fixed Std Array', code: 'int nums[3] = {4, 8, 12};\nstd::cout << nums[1];' },
  { title: '09. String Concatenation', code: 'std::string full = "Syntax" + std::string("Rush");' },
  { title: '10. Ternary Conditional', code: 'int wpm = 45;\nauto tier = wpm >= 40 ? "S" : "A";' },

  // Moderate (11-20 • 33s)
  { title: '11. If Else Stream', code: 'if (hp > 0) {\n  std::cout << "Alive";\n} else {\n  std::cout << "Down";\n}' },
  { title: '12. Std Vector Push Back', code: '#include <vector>\nstd::vector<int> v = {1, 2};\nv.push_back(3);' },
  { title: '13. Range-Based For Loop', code: 'for (int x : nums) {\n  std::cout << x << " ";\n}' },
  { title: '14. Vector Size Check', code: 'std::vector<int> ids = {5, 6, 7};\nstd::cout << ids.size();' },
  { title: '15. Pass by Reference', code: 'void boost(int &score) {\n  score += 50;\n}' },
  { title: '16. Const Reference Param', code: 'void show(const std::string &s) {\n  std::cout << s;\n}' },
  { title: '17. Std Pair Binding', code: 'std::pair<int, int> pt = {3, 9};\nstd::cout << pt.first;' },
  { title: '18. Std Sort Vector', code: '#include <algorithm>\nstd::sort(v.begin(), v.end());' },
  { title: '19. Getline Full Line', code: 'std::string line;\nstd::getline(std::cin, line);' },
  { title: '20. While Loop Pop', code: 'while (!v.empty()) {\n  v.pop_back();\n}' },

  // Hard (21-30 • 30s)
  { title: '21. Class & Public Method', code: 'class Hero {\npublic:\n  int hp = 100;\n  void hit(int d) { hp -= d; }\n};' },
  { title: '22. Constructor Init List', code: 'struct Node {\n  int val;\n  Node(int v) : val(v) {}\n};' },
  { title: '23. Std Map Key Lookup', code: 'std::map<std::string, int> mp;\nmp["py"] = 30;' },
  { title: '24. Unordered Set Insert', code: 'std::unordered_set<int> seen;\nseen.insert(42);' },
  { title: '25. Unique Ptr Smart Memory', code: '#include <memory>\nauto p = std::make_unique<int>(99);' },
  { title: '26. Lambda Expression', code: 'auto sq = [](int x) { return x * x; };\nstd::cout << sq(6);' },
  { title: '27. Structured Binding', code: 'auto [id, rank] = std::pair{7, "S"};' },
  { title: '28. Try Catch Exception', code: 'try {\n  throw std::runtime_error("err");\n} catch (const std::exception &e) {}' },
  { title: '29. Function Template', code: 'template <typename T>\nT maxOf(T a, T b) { return a > b ? a : b; }' },
  { title: '30. Std Accumulate Sum', code: '#include <numeric>\nint total = std::accumulate(v.begin(), v.end(), 0);' },
];

const javaRaw: RawLevel[] = [
  // Easy (01-10 • 35s)
  { title: '01. Hello World Println', code: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello Java");\n  }\n}' },
  { title: '02. Int & Double Vars', code: 'int age = 21;\ndouble score = 95.5;\nSystem.out.println(age);' },
  { title: '03. String & Boolean', code: 'String tag = "Rookie";\nboolean ready = true;' },
  { title: '04. Final Constant', code: 'final int MAX_HP = 100;\nSystem.out.println(MAX_HP);' },
  { title: '05. Explicit Type Cast', code: 'double val = 9.8;\nint whole = (int) val;' },
  { title: '06. Modulo Remainder', code: 'int rem = 23 % 5;\nSystem.out.println(rem);' },
  { title: '07. Postfix Increment', code: 'int streak = 0;\nstreak++;\nSystem.out.println(streak);' },
  { title: '08. Primitive Array', code: 'int[] nums = {10, 20, 30};\nSystem.out.println(nums[0]);' },
  { title: '09. Array Length Property', code: 'String[] langs = {"Py", "JS", "Java"};\nSystem.out.println(langs.length);' },
  { title: '10. String Concatenation', code: 'String name = "{{PLAYER_NAME}}";\nSystem.out.println("Hi, " + name);' },

  // Moderate (11-20 • 33s)
  { title: '11. If Else Branch', code: 'int pts = 84;\nif (pts >= 50) {\n  System.out.println("Pass");\n} else {\n  System.out.println("Retry");\n}' },
  { title: '12. Switch Expression', code: 'String tier = switch (rank) {\n  case 1 -> "S";\n  default -> "A";\n};' },
  { title: '13. Standard For Loop', code: 'for (int i = 0; i < 3; i++) {\n  System.out.println(i);\n}' },
  { title: '14. Enhanced For-Each', code: 'for (int n : nums) {\n  System.out.println(n);\n}' },
  { title: '15. While Countdown', code: 'int n = 3;\nwhile (n > 0) {\n  System.out.println(n);\n  n--;\n}' },
  { title: '16. String Equals Check', code: 'if (role.equals("admin")) {\n  System.out.println("OK");\n}' },
  { title: '17. Uppercase & Trim', code: 'String clean = " java ".trim().toUpperCase();' },
  { title: '18. ArrayList Add Item', code: 'ArrayList<String> list = new ArrayList<>();\nlist.add("Java");' },
  { title: '19. Scanner Input Read', code: 'Scanner sc = new Scanner(System.in);\nint n = sc.nextInt();' },
  { title: '20. StringBuilder Append', code: 'StringBuilder sb = new StringBuilder("Syntax");\nsb.append("Rush");' },

  // Hard (21-30 • 30s)
  { title: '21. Static Helper Method', code: 'public static int sum(int a, int b) {\n  return a + b;\n}' },
  { title: '22. Class & Constructor', code: 'class Player {\n  String name;\n  Player(String name) { this.name = name; }\n}' },
  { title: '23. Getter Encapsulation', code: 'private int score = 0;\npublic int getScore() { return score; }' },
  { title: '24. Interface Implements', code: 'interface Playable { void start(); }\nclass Game implements Playable { public void start() {} }' },
  { title: '25. HashMap Put & Get', code: 'HashMap<String, Integer> map = new HashMap<>();\nmap.put("java", 30);' },
  { title: '26. HashSet Unique Items', code: 'Set<Integer> seen = new HashSet<>();\nseen.add(42);' },
  { title: '27. Try Catch Guard', code: 'try {\n  int x = Integer.parseInt("abc");\n} catch (NumberFormatException e) {\n  x = 0;\n}' },
  { title: '28. Lambda Comparator', code: 'list.sort((a, b) -> a.compareTo(b));' },
  { title: '29. Stream Filter List', code: 'List<Integer> evens = nums.stream()\n  .filter(n -> n % 2 == 0).toList();' },
  { title: '30. Java Record Type', code: 'public record RunStats(String lang, int wpm) {}' },
];

export const CAMPAIGNS: Record<LanguageId, CampaignLevel[]> = {
  python: buildLevels(pythonRaw),
  javascript: buildLevels(javascriptRaw),
  htmlcss: buildLevels(htmlcssRaw),
  c: buildLevels(cRaw),
  cpp: buildLevels(cppRaw),
  java: buildLevels(javaRaw),
};
