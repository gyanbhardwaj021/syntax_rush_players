import type { LanguageId, TopicKnowledgeEntry } from '../types/game';

export const TOPIC_KNOWLEDGE: Record<LanguageId, TopicKnowledgeEntry[]> = {
  python: [
    {
      concept: 'Standard Output with print()',
      syntaxRule: 'Wrap string text in matching single or double quotes inside print(...).',
      targetPattern: 'print("text")',
    },
    {
      concept: 'Variable Assignment',
      syntaxRule: 'Python binds a variable name to a value using = without a type keyword.',
      targetPattern: 'name = "value"',
    },
    {
      concept: 'Arithmetic Addition',
      syntaxRule: 'Assign integer literals to variables, then evaluate expressions inside print().',
      targetPattern: 'a + b',
    },
    {
      concept: 'Integer Type Casting',
      syntaxRule: 'int("21") converts a numeric string into an integer so math operations work.',
      targetPattern: 'int("digits")',
    },
    {
      concept: 'Floating-Point Casting',
      syntaxRule: 'float() parses decimal strings into floating-point numbers for fractional math.',
      targetPattern: 'float("19.5")',
    },
    {
      concept: 'Booleans & String Conversion',
      syntaxRule: 'Python booleans are capitalized: True and False. Use str() to cast to text.',
      targetPattern: 'True / str(val)',
    },
    {
      concept: 'Modulo Operator (%)',
      syntaxRule: 'The % operator returns the remainder after integer division.',
      targetPattern: 'dividend % divisor',
    },
    {
      concept: 'Exponentiation (**)',
      syntaxRule: 'Use double asterisks ** to raise a base number to a power.',
      targetPattern: 'base ** exponent',
    },
    {
      concept: 'List Creation & Indexing',
      syntaxRule: 'Square brackets [] define a list; index 0 reads the very first item.',
      targetPattern: 'nums = [a, b]; nums[0]',
    },
    {
      concept: 'Measuring Length with len()',
      syntaxRule: 'len(collection) returns the integer count of elements inside a list or string.',
      targetPattern: 'len(items)',
    },
    {
      concept: 'Conditional if / else',
      syntaxRule: 'End if and else headers with a colon : and indent body lines by 2 spaces.',
      targetPattern: 'if cond:\n  ...\nelse:\n  ...',
    },
    {
      concept: 'Multi-Branch elif',
      syntaxRule: 'elif checks a secondary condition only when the preceding if was False.',
      targetPattern: 'elif cond:',
    },
    {
      concept: 'Counted Loops with range()',
      syntaxRule: 'range(3) yields 0, 1, 2 in sequence without creating a full list upfront.',
      targetPattern: 'for i in range(n):',
    },
    {
      concept: 'While Loop & Decrement',
      syntaxRule: 'A while loop repeats as long as its condition stays True; update the counter to avoid infinite loops.',
      targetPattern: 'while cond:\n  n -= 1',
    },
    {
      concept: 'Mutating Lists with .append()',
      syntaxRule: '.append(item) adds a single element to the end of an existing list in place.',
      targetPattern: 'list.append(val)',
    },
    {
      concept: 'String Case Methods',
      syntaxRule: '.upper() returns an uppercase copy of a string without modifying the original.',
      targetPattern: 'str.upper()',
    },
    {
      concept: 'List Slicing [start:end]',
      syntaxRule: 'Slicing extracts elements from start up to (but excluding) end.',
      targetPattern: 'arr[start:end]',
    },
    {
      concept: 'Prefix String Slicing',
      syntaxRule: 'Omitting the start index ([:3]) slices from index 0 up to index 3.',
      targetPattern: 'word[:n]',
    },
    {
      concept: 'Dictionary Key-Value Lookup',
      syntaxRule: 'Curly braces {} store key: value pairs; access values with dict["key"].',
      targetPattern: 'dict["key"]',
    },
    {
      concept: 'Adding Dictionary Keys',
      syntaxRule: 'Assigning to dict["new_key"] inserts or updates that entry immediately.',
      targetPattern: 'stats["mp"] = 40',
    },
    {
      concept: 'Function Definition & Return',
      syntaxRule: 'Use def name(params): and return to send a computed value back to the caller.',
      targetPattern: 'def fn(a, b):\n  return a + b',
    },
    {
      concept: 'Default Arguments & f-Strings',
      syntaxRule: 'Assign default parameter values with = and interpolate variables via f"...{var}".',
      targetPattern: 'def fn(x="default"):\n  return f"{x}"',
    },
    {
      concept: 'List Comprehension',
      syntaxRule: 'Build a transformed list in one line using [expr for var in iterable].',
      targetPattern: '[x * x for x in seq]',
    },
    {
      concept: 'Conditional Comprehension',
      syntaxRule: 'Append an if clause at the end of a comprehension to filter items.',
      targetPattern: '[n for n in seq if cond]',
    },
    {
      concept: 'Aggregate Built-ins: sum & max',
      syntaxRule: 'sum() totals numeric iterables and max() finds the highest element.',
      targetPattern: 'sum(vals), max(vals)',
    },
    {
      concept: 'Deduplication with set()',
      syntaxRule: 'Passing a list into set() removes duplicate values automatically.',
      targetPattern: 'set(iterable)',
    },
    {
      concept: 'Exception Handling (try / except)',
      syntaxRule: 'Wrap risky parsing in try: and catch specific exceptions like ValueError in except:',
      targetPattern: 'try:\n  ...\nexcept ValueError:',
    },
    {
      concept: 'Anonymous Lambda Functions',
      syntaxRule: 'lambda params: expression creates a compact single-expression function.',
      targetPattern: 'lambda x: x * x',
    },
    {
      concept: 'Custom Sorting with key=lambda',
      syntaxRule: 'Pass key=lambda p: p[1] to sorted() to sort tuples by their second item.',
      targetPattern: 'sorted(items, key=lambda p: p[1])',
    },
    {
      concept: 'Dictionary Comprehension',
      syntaxRule: 'Use {k: v for var in iterable} to construct key-value mappings concisely.',
      targetPattern: '{n: n ** 3 for n in range(3)}',
    },
  ],
  javascript: [
    {
      concept: 'Console Logging',
      syntaxRule: 'console.log(...) prints values to DevTools; terminate statements cleanly with ;.',
      targetPattern: 'console.log("text");',
    },
    {
      concept: 'Block-Scoped Constants (const)',
      syntaxRule: 'Use const for bindings whose reference should not be reassigned.',
      targetPattern: 'const name = "val";',
    },
    {
      concept: 'Mutable Variables (let)',
      syntaxRule: 'Use let when a variable value needs to be updated later in the block.',
      targetPattern: 'let x = 1; x = 2;',
    },
    {
      concept: 'Arithmetic Precedence',
      syntaxRule: 'Multiplication * evaluates before addition + just like standard algebra.',
      targetPattern: 'a * b + c',
    },
    {
      concept: 'Boolean Negation (!)',
      syntaxRule: 'The logical NOT operator ! flips false to true and true to false.',
      targetPattern: 'flag = !flag;',
    },
    {
      concept: 'Strict Equality (===)',
      syntaxRule: 'Always prefer === over == to compare both value and type without coercion.',
      targetPattern: 'a === b',
    },
    {
      concept: 'Postfix Increment (++)',
      syntaxRule: 'streak++ increases a numeric let variable by 1 in place.',
      targetPattern: 'counter++;',
    },
    {
      concept: 'Zero-Based Array Indexing',
      syntaxRule: 'Arrays use 0-based bracket indexing: index 1 fetches the second item.',
      targetPattern: 'arr[1]',
    },
    {
      concept: 'Array .length Property',
      syntaxRule: 'Unlike Python len(), JS arrays expose .length as a property without parentheses.',
      targetPattern: 'arr.length',
    },
    {
      concept: 'Modulo & Parity Check',
      syntaxRule: 'Combine % 2 === 1 to test whether an integer is odd.',
      targetPattern: 'n % 2 === 1',
    },
    {
      concept: 'Conditional if Block',
      syntaxRule: 'Wrap the condition in parentheses () and statements inside curly braces {}.',
      targetPattern: 'if (cond) {\n  ...\n}',
    },
    {
      concept: 'Standard for Loop',
      syntaxRule: 'Specify initializer, condition, and increment inside for (init; cond; step).',
      targetPattern: 'for (let i = 0; i < n; i++)',
    },
    {
      concept: 'Appending with .push()',
      syntaxRule: '.push(item) appends one or more elements to the end of an array.',
      targetPattern: 'arr.push(val);',
    },
    {
      concept: 'Template Literals (`${}`)',
      syntaxRule: 'Use backticks ` ` and ${expr} to embed variables cleanly inside strings.',
      targetPattern: '`Hi, ${user}!`',
    },
    {
      concept: 'Ternary Conditional (?:)',
      syntaxRule: 'cond ? valIfTrue : valIfFalse returns one of two expressions inline.',
      targetPattern: 'cond ? "S" : "A"',
    },
    {
      concept: 'Object Literals & Dot Access',
      syntaxRule: 'Objects store key: value properties inside {}; read properties with dot notation.',
      targetPattern: '{ key: val }; obj.key',
    },
    {
      concept: 'Mutating Object Properties',
      syntaxRule: 'Even on a const object, individual properties can be reassigned with =.',
      targetPattern: 'obj.prop = value;',
    },
    {
      concept: 'While Loop Countdown',
      syntaxRule: 'while (cond) repeats while cond is truthy; decrement t-- on each pass.',
      targetPattern: 'while (t > 0) { ... t--; }',
    },
    {
      concept: 'Membership Check (.includes)',
      syntaxRule: 'array.includes(target) returns true if the array contains an exact match.',
      targetPattern: 'arr.includes("dev")',
    },
    {
      concept: 'String Split & Array Join',
      syntaxRule: '.split(sep) breaks a string into an array; .join(sep) stitches it back together.',
      targetPattern: 'str.split("-").join("/")',
    },
    {
      concept: 'Function Declaration',
      syntaxRule: 'Declare reusable functions with function name(params) { return ...; }.',
      targetPattern: 'function fn(a, b) { return a + b; }',
    },
    {
      concept: 'Arrow Functions (=>)',
      syntaxRule: 'Single-expression arrow functions implicitly return the value after =>.',
      targetPattern: 'const fn = (n) => n * 2;',
    },
    {
      concept: 'Array .map() Transform',
      syntaxRule: '.map() creates a new array by applying a callback to every element.',
      targetPattern: 'nums.map((x) => x * x)',
    },
    {
      concept: 'Array .filter() Predicate',
      syntaxRule: '.filter() returns a new array keeping only elements where the callback returns true.',
      targetPattern: 'arr.filter((n) => n % 2 === 0)',
    },
    {
      concept: 'Object Destructuring',
      syntaxRule: 'Extract named properties into local variables using const { a, b } = obj.',
      targetPattern: 'const { id, tag } = user;',
    },
    {
      concept: 'Array Destructuring',
      syntaxRule: 'Unpack positional items from an array using const [first, second] = arr.',
      targetPattern: 'const [a, b] = pair;',
    },
    {
      concept: 'Spread Operator in Arrays (...)',
      syntaxRule: '...arr expands existing array elements into a brand new array literal.',
      targetPattern: '[...a, 3, 4]',
    },
    {
      concept: 'Immutable Object Clone (...)',
      syntaxRule: 'Spread { ...base, prop: val } to copy properties and override specific keys.',
      targetPattern: '{ ...base, dark: true }',
    },
    {
      concept: 'DOM Selection & Text Update',
      syntaxRule: 'document.querySelector("#id") locates an element; .textContent safely sets text.',
      targetPattern: 'document.querySelector("#id")',
    },
    {
      concept: 'JSON Serialization & Parsing',
      syntaxRule: 'JSON.stringify() converts objects to JSON text; JSON.parse() restores them.',
      targetPattern: 'JSON.stringify(obj) / JSON.parse(str)',
    },
  ],
  htmlcss: [
    {
      concept: 'Primary Heading (<h1>)',
      syntaxRule: 'HTML elements use opening <tag> and closing </tag> pairs; <h1> is the page title.',
      targetPattern: '<h1>Title</h1>',
    },
    {
      concept: 'Paragraph Text (<p>)',
      syntaxRule: 'Wrap prose blocks in <p>...</p> for semantic document structure.',
      targetPattern: '<p>Text</p>',
    },
    {
      concept: 'Anchor Link (<a href>)',
      syntaxRule: 'The href attribute specifies the destination URL or route on an <a> tag.',
      targetPattern: '<a href="/path">Label</a>',
    },
    {
      concept: 'Interactive Button (<button>)',
      syntaxRule: 'Always specify type="button" for non-submitting UI actions.',
      targetPattern: '<button type="button">Label</button>',
    },
    {
      concept: 'Unordered List (<ul> & <li>)',
      syntaxRule: 'Nest <li> list items directly inside a <ul> parent container.',
      targetPattern: '<ul><li>Item</li></ul>',
    },
    {
      concept: 'Self-Closing Form Input',
      syntaxRule: 'Void elements like <input /> do not wrap inner content and use attributes like placeholder.',
      targetPattern: '<input type="text" placeholder="..." />',
    },
    {
      concept: 'Generic Box Container (<div>)',
      syntaxRule: 'Use class="..." on <div> to group elements for layout and styling.',
      targetPattern: '<div class="card">...</div>',
    },
    {
      concept: 'Image Accessibility (alt)',
      syntaxRule: 'Every <img> requires a src path and descriptive alt text for screen readers.',
      targetPattern: '<img src="..." alt="..." />',
    },
    {
      concept: 'Semantic Section Landmark',
      syntaxRule: 'Use <section id="..."> with a heading tag to organize distinct page regions.',
      targetPattern: '<section id="hud">...</section>',
    },
    {
      concept: 'Accessible Label Binding',
      syntaxRule: 'Match the label for="..." attribute with the input id="..." for click focus.',
      targetPattern: '<label for="id">...</label><input id="id" />',
    },
    {
      concept: 'CSS Class Selector & Color',
      syntaxRule: 'Prefix class selectors with a dot (.) and end every property declaration with ;.',
      targetPattern: '.title { color: #hex; }',
    },
    {
      concept: 'Box Model: Padding vs Margin',
      syntaxRule: 'padding adds space inside the border; margin adds space outside the element.',
      targetPattern: 'padding: 16px; margin: 12px;',
    },
    {
      concept: 'Rounded Pill/Card Corners',
      syntaxRule: 'border-radius rounds corners; two-value padding sets vertical then horizontal space.',
      targetPattern: 'border-radius: 12px;',
    },
    {
      concept: 'Text & Block Centering',
      syntaxRule: 'text-align: center centers inline text; margin: 0 auto centers fixed-width blocks.',
      targetPattern: 'text-align: center; margin: 0 auto;',
    },
    {
      concept: 'Semantic Navigation (<nav>)',
      syntaxRule: 'Wrap primary navigation links inside a <nav> landmark element.',
      targetPattern: '<nav class="bar"><a href="#...">...</a></nav>',
    },
    {
      concept: 'Interactive :hover State',
      syntaxRule: 'Append :hover to a selector to style pointer hover feedback and cursor.',
      targetPattern: '.btn:hover { color: #hex; }',
    },
    {
      concept: 'Keyboard :focus Ring',
      syntaxRule: 'Define visible :focus outlines so keyboard users always see the active input.',
      targetPattern: 'input:focus { outline: 2px solid #hex; }',
    },
    {
      concept: 'Responsive Max-Width Wrapper',
      syntaxRule: 'Combining max-width with margin: 0 auto keeps content centered on wide screens.',
      targetPattern: 'max-width: 960px; margin: 0 auto;',
    },
    {
      concept: 'Surface Background & Border',
      syntaxRule: 'Shorthand border accepts width, style (solid), and color in one declaration.',
      targetPattern: 'border: 1px solid #hex;',
    },
    {
      concept: 'Code Typography Styling',
      syntaxRule: 'Pair font-family: monospace with explicit font-size for crisp code blocks.',
      targetPattern: 'font-family: monospace; font-size: 14px;',
    },
    {
      concept: 'Flexbox Row Alignment',
      syntaxRule: 'display: flex enables flex layout; align-items: center aligns items vertically; gap spaces children.',
      targetPattern: 'display: flex; align-items: center; gap: 12px;',
    },
    {
      concept: 'Flexbox Space-Between Header',
      syntaxRule: 'justify-content: space-between pushes first and last flex items to opposite edges.',
      targetPattern: 'justify-content: space-between;',
    },
    {
      concept: 'CSS Grid Equal Columns',
      syntaxRule: 'repeat(3, 1fr) splits available container width into three equal fractional tracks.',
      targetPattern: 'grid-template-columns: repeat(3, 1fr);',
    },
    {
      concept: 'CSS Custom Properties (:root)',
      syntaxRule: 'Define reusable theme variables prefixed with -- inside :root { ... }.',
      targetPattern: ':root { --accent: #4f46e5; }',
    },
    {
      concept: 'Neumorphic Dual Drop Shadow',
      syntaxRule: 'Comma-separate a negative light shadow and positive dark shadow for raised Soft UI.',
      targetPattern: 'box-shadow: -6px -6px 12px #fff, 6px 6px 12px #c2ccdc;',
    },
    {
      concept: 'Neumorphic Inset Shadow',
      syntaxRule: 'Prepend inset to box-shadow to carve a recessed input or arena well.',
      targetPattern: 'box-shadow: inset 4px 4px 8px #c2ccdc;',
    },
    {
      concept: 'HTML Form Structure',
      syntaxRule: 'Group validated inputs (required) and a type="submit" button inside <form>.',
      targetPattern: '<form><input required /><button type="submit">Go</button></form>',
    },
    {
      concept: 'CSS Property Transition',
      syntaxRule: 'transition animates property changes smoothly over a duration and timing function.',
      targetPattern: 'transition: transform 150ms ease;',
    },
    {
      concept: 'GPU Transform Lift',
      syntaxRule: 'translateY(-2px) lifts an element smoothly on hover without triggering layout reflow.',
      targetPattern: 'transform: translateY(-2px);',
    },
    {
      concept: 'Responsive Breakpoint (@media)',
      syntaxRule: '@media (max-width: 768px) applies mobile overrides such as collapsing grids to 1fr.',
      targetPattern: '@media (max-width: 768px) { ... }',
    },
  ],
  c: [
    {
      concept: 'Standard I/O & main()',
      syntaxRule: 'Include <stdio.h> for printf() and return 0 from int main() to signal clean exit.',
      targetPattern: '#include <stdio.h>\nint main() { return 0; }',
    },
    {
      concept: 'Integer Formatting (%d)',
      syntaxRule: 'Use %d inside printf() as the format placeholder for signed int variables.',
      targetPattern: 'printf("%d", val);',
    },
    {
      concept: 'Floating-Point Precision (%.2f)',
      syntaxRule: 'Suffix float literals with f and format two decimal places via %.2f.',
      targetPattern: 'float x = 3.14f; printf("%.2f", x);',
    },
    {
      concept: 'Character Literals (%c)',
      syntaxRule: 'Single characters in C use single quotes (\'A\') and the %c format specifier.',
      targetPattern: "char c = 'A'; printf(\"%c\", c);",
    },
    {
      concept: 'Multiple Declarations & Math',
      syntaxRule: 'Declare same-type variables separated by commas and print arithmetic expressions.',
      targetPattern: 'int a = 7, b = 5;',
    },
    {
      concept: 'Reading Input with scanf()',
      syntaxRule: 'Pass the memory address operator & before the target variable in scanf().',
      targetPattern: 'scanf("%d", &num);',
    },
    {
      concept: 'Modulo Operator (%)',
      syntaxRule: 'The % operator computes the integer remainder of dividing two ints.',
      targetPattern: 'int rem = a % b;',
    },
    {
      concept: 'Read-Only Constants (const)',
      syntaxRule: 'Prefixing a declaration with const prevents accidental reassignment later.',
      targetPattern: 'const int MAX = 100;',
    },
    {
      concept: 'Fixed-Size Arrays',
      syntaxRule: 'Specify the array size in brackets [3] and initialize elements inside curly braces {}.',
      targetPattern: 'int nums[3] = {10, 20, 30};',
    },
    {
      concept: 'C-Strings (char[])',
      syntaxRule: 'Strings in C are null-terminated char arrays printed with the %s specifier.',
      targetPattern: 'char name[] = "{{PLAYER_NAME}}";',
    },
    {
      concept: 'Conditional if / else',
      syntaxRule: 'Wrap conditions in () and statement blocks in {} with semicolons ending statements.',
      targetPattern: 'if (cond) { ... } else { ... }',
    },
    {
      concept: 'Multi-Way switch / break',
      syntaxRule: 'End each case branch with break; to prevent fall-through into the next case.',
      targetPattern: 'switch (x) { case 1: ... break; }',
    },
    {
      concept: 'Standard C for Loop',
      syntaxRule: 'Loop header sets initializer, condition, and increment separated by semicolons.',
      targetPattern: 'for (int i = 0; i < n; i++)',
    },
    {
      concept: 'While Loop & Decrement',
      syntaxRule: 'Repeat while condition is non-zero; decrement n-- inside the body.',
      targetPattern: 'while (n > 0) { ... n--; }',
    },
    {
      concept: 'Array Element Count via sizeof',
      syntaxRule: 'Divide total array byte size by one element size to compute array length.',
      targetPattern: 'sizeof(arr) / sizeof(arr[0])',
    },
    {
      concept: 'String Length (strlen)',
      syntaxRule: 'Include <string.h> and call strlen(str) to count characters before the null byte.',
      targetPattern: 'strlen("text")',
    },
    {
      concept: 'String Equality (strcmp)',
      syntaxRule: 'Never compare C-strings with ==; strcmp(a, b) returns 0 when strings match.',
      targetPattern: 'strcmp(a, b) == 0',
    },
    {
      concept: '2D Array Indexing',
      syntaxRule: 'Access rows and columns with double brackets: grid[row][col].',
      targetPattern: 'grid[1][0]',
    },
    {
      concept: 'Pointer Declaration & Dereference',
      syntaxRule: 'int *ptr stores a memory address (&x); *ptr reads the value stored at that address.',
      targetPattern: 'int *ptr = &x; *ptr',
    },
    {
      concept: 'Modifying Memory via Pointer',
      syntaxRule: 'Assigning to *p updates the original variable whose address p holds.',
      targetPattern: '*p = 25;',
    },
    {
      concept: 'Typed Function Definition',
      syntaxRule: 'Declare return type and parameter types explicitly before the function body.',
      targetPattern: 'int add(int a, int b) { return a + b; }',
    },
    {
      concept: 'Pass-by-Pointer Swap',
      syntaxRule: 'Accept pointer parameters (int *a, int *b) to swap caller variables in place.',
      targetPattern: 'void swap(int *a, int *b)',
    },
    {
      concept: 'Composite struct',
      syntaxRule: 'Group related fields under one struct type; remember the trailing semicolon after }.',
      targetPattern: 'struct Name { int field; };',
    },
    {
      concept: 'Type Alias with typedef',
      syntaxRule: 'typedef creates a clean type alias so you can omit the struct keyword when declaring variables.',
      targetPattern: 'typedef struct { ... } Point;',
    },
    {
      concept: 'Heap Allocation (malloc & free)',
      syntaxRule: 'Allocate dynamic memory with malloc(bytes) and always release it with free(ptr).',
      targetPattern: 'malloc(n * sizeof(int)); free(arr);',
    },
    {
      concept: 'File I/O Handles (FILE *)',
      syntaxRule: 'Check that fopen() returned a non-NULL FILE pointer before reading or closing.',
      targetPattern: 'FILE *fp = fopen("f", "r");',
    },
    {
      concept: 'Recursive Function Base Case',
      syntaxRule: 'Always include a base condition (n <= 1) before recursing to avoid stack overflow.',
      targetPattern: 'n <= 1 ? 1 : n * fact(n - 1)',
    },
    {
      concept: 'Bitwise Shift & Mask',
      syntaxRule: '1 << 3 shifts bit 1 left by 3 positions; & tests whether that bit is set in flags.',
      targetPattern: '(1 << k) & flags',
    },
    {
      concept: 'Preprocessor Macro (#define)',
      syntaxRule: 'Wrap macro arguments and full expressions in parentheses to prevent precedence bugs.',
      targetPattern: '#define MACRO(x) ((x) * (x))',
    },
    {
      concept: 'Pointer Arithmetic Traversal',
      syntaxRule: 'Incrementing an int* pointer (p++) advances directly to the next array element.',
      targetPattern: 'for (int *p = a; p < a + n; p++)',
    },
  ],
  cpp: [
    {
      concept: 'C++ Stream Output (std::cout)',
      syntaxRule: 'Include <iostream> and stream values to std::cout using the insertion operator <<.',
      targetPattern: 'std::cout << "text";',
    },
    {
      concept: 'Stream Input (std::cin)',
      syntaxRule: 'Use the extraction operator >> with std::cin to read typed values into variables.',
      targetPattern: 'std::cin >> age;',
    },
    {
      concept: 'Modern Strings (std::string)',
      syntaxRule: 'Include <string> to use safe, resizable std::string objects instead of raw char arrays.',
      targetPattern: 'std::string tag = "{{PLAYER_NAME}}";',
    },
    {
      concept: 'Floating-Point & Boolean Types',
      syntaxRule: 'C++ natively supports double for precision decimals and bool (true/false).',
      targetPattern: 'double r = 98.5; bool ok = true;',
    },
    {
      concept: 'Type Deduction (auto)',
      syntaxRule: 'auto lets the compiler infer the exact variable type from its initializer.',
      targetPattern: 'auto speed = 42.5;',
    },
    {
      concept: 'Compile-Time Constants (constexpr)',
      syntaxRule: 'constexpr guarantees a constant value is known and evaluated at compile time.',
      targetPattern: 'constexpr int LIMIT = 30;',
    },
    {
      concept: 'Increment Operator (++)',
      syntaxRule: 'streak++ increments an integer counter by 1 in place.',
      targetPattern: 'counter++;',
    },
    {
      concept: 'Zero-Indexed Array Access',
      syntaxRule: 'Index 1 reads the second element of a contiguous C++ array.',
      targetPattern: 'nums[1]',
    },
    {
      concept: 'String Concatenation (+)',
      syntaxRule: 'std::string supports joining text directly with the + operator.',
      targetPattern: '"Syntax" + std::string("Rush")',
    },
    {
      concept: 'Inline Ternary Selection',
      syntaxRule: 'Combine auto with ?: when both branches share a compatible type.',
      targetPattern: 'cond ? "S" : "A"',
    },
    {
      concept: 'Branching with Streams',
      syntaxRule: 'Use if (cond) { ... } else { ... } to route stream output cleanly.',
      targetPattern: 'if (hp > 0) { ... } else { ... }',
    },
    {
      concept: 'Dynamic Arrays (std::vector)',
      syntaxRule: 'Include <vector> for dynamic arrays; .push_back(val) appends elements safely.',
      targetPattern: 'std::vector<int> v; v.push_back(3);',
    },
    {
      concept: 'Range-Based for Loop',
      syntaxRule: 'Iterate every element directly with for (int x : container) without manual indices.',
      targetPattern: 'for (int x : nums)',
    },
    {
      concept: 'Container .size() Method',
      syntaxRule: 'Standard containers expose .size() as a member function with parentheses.',
      targetPattern: 'ids.size()',
    },
    {
      concept: 'Pass-by-Reference (&)',
      syntaxRule: 'Adding & to a parameter (int &score) lets a function mutate the caller variable directly.',
      targetPattern: 'void fn(int &score)',
    },
    {
      concept: 'Const Reference Parameters',
      syntaxRule: 'Pass strings and vectors by const T& to avoid expensive copies while preventing mutation.',
      targetPattern: 'const std::string &s',
    },
    {
      concept: 'Two-Value Tuple (std::pair)',
      syntaxRule: 'std::pair bundles two values accessible via .first and .second.',
      targetPattern: 'std::pair<int, int> pt = {3, 9};',
    },
    {
      concept: 'Sorting with std::sort',
      syntaxRule: 'Include <algorithm> and pass iterator bounds (v.begin(), v.end()) to std::sort.',
      targetPattern: 'std::sort(v.begin(), v.end());',
    },
    {
      concept: 'Reading Full Lines (std::getline)',
      syntaxRule: 'std::getline(std::cin, line) reads an entire line including spaces.',
      targetPattern: 'std::getline(std::cin, line);',
    },
    {
      concept: 'Stack-Style Vector Pop',
      syntaxRule: 'Guard .pop_back() with !v.empty() inside a while loop to clear safely.',
      targetPattern: 'while (!v.empty()) { v.pop_back(); }',
    },
    {
      concept: 'Class Encapsulation & Methods',
      syntaxRule: 'Class members default to private; use public: to expose fields and methods.',
      targetPattern: 'class Hero { public: ... };',
    },
    {
      concept: 'Member Initializer List',
      syntaxRule: 'Initialize fields directly after : in a constructor before the body runs.',
      targetPattern: 'Node(int v) : val(v) {}',
    },
    {
      concept: 'Ordered Key-Value Map (std::map)',
      syntaxRule: 'std::map<K, V> stores sorted keys; bracket indexing inserts or updates entries.',
      targetPattern: 'mp["py"] = 30;',
    },
    {
      concept: 'Hash Set (std::unordered_set)',
      syntaxRule: 'std::unordered_set gives O(1) average lookup and deduplication via .insert().',
      targetPattern: 'seen.insert(42);',
    },
    {
      concept: 'RAII Smart Pointers (unique_ptr)',
      syntaxRule: 'Include <memory> and prefer std::make_unique<T>() so memory frees automatically.',
      targetPattern: 'std::make_unique<int>(99)',
    },
    {
      concept: 'C++ Lambda Functions',
      syntaxRule: 'Lambdas start with a capture list [] followed by parameters and body.',
      targetPattern: '[](int x) { return x * x; }',
    },
    {
      concept: 'Structured Bindings (C++17)',
      syntaxRule: 'Unpack pairs or tuples directly into named variables with auto [a, b] = ...;',
      targetPattern: 'auto [id, rank] = pair;',
    },
    {
      concept: 'Exception Handling (try / catch)',
      syntaxRule: 'Catch exceptions by const reference (const std::exception &e) to avoid object slicing.',
      targetPattern: 'try { ... } catch (const std::exception &e) {}',
    },
    {
      concept: 'Generic Function Templates',
      syntaxRule: 'template <typename T> writes one type-safe function that works for any comparable type.',
      targetPattern: 'template <typename T> T fn(T a, T b)',
    },
    {
      concept: 'Numeric Fold (std::accumulate)',
      syntaxRule: 'Include <numeric> and pass iterators plus an initial sum (0) to std::accumulate.',
      targetPattern: 'std::accumulate(v.begin(), v.end(), 0)',
    },
  ],
  java: [
    {
      concept: 'Entry Point & println()',
      syntaxRule: 'Every Java application starts inside public static void main(String[] args); System.out.println prints with a newline.',
      targetPattern: 'System.out.println("text");',
    },
    {
      concept: 'Primitive Numeric Types',
      syntaxRule: 'Declare int for whole numbers and double for 64-bit decimal values.',
      targetPattern: 'int age = 21; double score = 95.5;',
    },
    {
      concept: 'String & Boolean Types',
      syntaxRule: 'String is a capitalized class type using double quotes; boolean holds true or false.',
      targetPattern: 'String s = "text"; boolean b = true;',
    },
    {
      concept: 'Immutable Constants (final)',
      syntaxRule: 'Mark variables with final so their assigned value cannot be changed afterward.',
      targetPattern: 'final int MAX_HP = 100;',
    },
    {
      concept: 'Narrowing Type Cast',
      syntaxRule: 'Prefix (int) before a double value to explicitly cast and truncate the decimal part.',
      targetPattern: 'int whole = (int) val;',
    },
    {
      concept: 'Modulo Operator (%)',
      syntaxRule: 'The % operator returns the remainder after integer division.',
      targetPattern: 'int rem = a % b;',
    },
    {
      concept: 'Postfix Increment (++)',
      syntaxRule: 'streak++ increases an int variable by 1 in place.',
      targetPattern: 'counter++;',
    },
    {
      concept: 'Fixed-Length Arrays',
      syntaxRule: 'Declare array types as int[] and initialize literals inside curly braces {}.',
      targetPattern: 'int[] nums = {10, 20, 30};',
    },
    {
      concept: 'Array .length Field',
      syntaxRule: 'On Java arrays, .length is a field (no parentheses), unlike String .length().',
      targetPattern: 'arr.length',
    },
    {
      concept: 'String Concatenation (+)',
      syntaxRule: 'The + operator joins String literals and variables cleanly.',
      targetPattern: '"Hi, " + name',
    },
    {
      concept: 'Conditional if / else',
      syntaxRule: 'Wrap boolean conditions in () and branches in {} blocks.',
      targetPattern: 'if (cond) { ... } else { ... }',
    },
    {
      concept: 'Modern Switch Expression (->)',
      syntaxRule: 'Arrow case labels (case 1 -> "S";) return a value directly without fall-through.',
      targetPattern: 'switch (x) { case 1 -> "S"; default -> "A"; };',
    },
    {
      concept: 'Counted for Loop',
      syntaxRule: 'Specify initializer, condition, and increment inside for (int i = 0; i < n; i++).',
      targetPattern: 'for (int i = 0; i < 3; i++)',
    },
    {
      concept: 'Enhanced For-Each Loop',
      syntaxRule: 'Iterate arrays and collections directly using for (Type item : collection).',
      targetPattern: 'for (int n : nums)',
    },
    {
      concept: 'While Loop & Decrement',
      syntaxRule: 'Repeat while condition stays true; update the counter inside the loop body.',
      targetPattern: 'while (n > 0) { ... n--; }',
    },
    {
      concept: 'String Value Equality (.equals)',
      syntaxRule: 'Always use .equals() to compare String contents rather than == (which checks reference identity).',
      targetPattern: 'role.equals("admin")',
    },
    {
      concept: 'Method Chaining (.trim & .toUpperCase)',
      syntaxRule: 'Chain String methods from left to right; each returns a new transformed String.',
      targetPattern: 'str.trim().toUpperCase()',
    },
    {
      concept: 'Resizable ArrayList<T>',
      syntaxRule: 'Use generic ArrayList<> with the diamond operator <> and call .add() to append items.',
      targetPattern: 'ArrayList<String> list = new ArrayList<>();',
    },
    {
      concept: 'Console Input with Scanner',
      syntaxRule: 'Wrap System.in in Scanner and call .nextInt() to parse an integer token.',
      targetPattern: 'Scanner sc = new Scanner(System.in);',
    },
    {
      concept: 'Mutable StringBuilder',
      syntaxRule: 'Use StringBuilder.append() to build strings efficiently in loops without extra allocations.',
      targetPattern: 'sb.append("Rush");',
    },
    {
      concept: 'Static Method Definition',
      syntaxRule: 'Declare return type and typed parameters; return sends the result back to the caller.',
      targetPattern: 'public static int sum(int a, int b)',
    },
    {
      concept: 'Class Constructor & this',
      syntaxRule: 'Constructors share the class name; this.name distinguishes the field from the parameter.',
      targetPattern: 'Player(String name) { this.name = name; }',
    },
    {
      concept: 'Private Field & Getter',
      syntaxRule: 'Hide mutable state with private and expose read access via a public getter method.',
      targetPattern: 'private int x; public int getX() { return x; }',
    },
    {
      concept: 'Interface Implementation',
      syntaxRule: 'Classes use implements to fulfill every method contract declared on an interface.',
      targetPattern: 'class Game implements Playable',
    },
    {
      concept: 'Key-Value HashMap<K, V>',
      syntaxRule: 'Store key-value pairs using wrapper types (Integer) and insert entries with .put().',
      targetPattern: 'map.put("java", 30);',
    },
    {
      concept: 'Unique Collection (HashSet)',
      syntaxRule: 'Set<T> backed by HashSet rejects duplicates automatically in O(1) average time.',
      targetPattern: 'Set<Integer> s = new HashSet<>();',
    },
    {
      concept: 'Exception Guard (try / catch)',
      syntaxRule: 'Wrap risky parsing in try and handle specific exceptions like NumberFormatException.',
      targetPattern: 'try { ... } catch (NumberFormatException e) {}',
    },
    {
      concept: 'Lambda Comparator (->)',
      syntaxRule: 'Pass a compact lambda (a, b) -> a.compareTo(b) directly into list.sort().',
      targetPattern: 'list.sort((a, b) -> a.compareTo(b));',
    },
    {
      concept: 'Streams API (.stream & .filter)',
      syntaxRule: 'Convert a collection to a stream, filter with a predicate lambda, and collect via .toList().',
      targetPattern: 'nums.stream().filter(n -> n % 2 == 0).toList()',
    },
    {
      concept: 'Immutable Data Record',
      syntaxRule: 'Java records automatically generate constructor, getters, equals, hashCode, and toString.',
      targetPattern: 'public record RunStats(String lang, int wpm) {}',
    },
  ],
};
