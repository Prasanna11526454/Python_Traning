import { PythonModule } from '@/src/types/curriculum';

export const MODULE_1: PythonModule = {
  id: 'module-1',
  number: 1,
  slug: 'python-fundamentals',
  title: 'Python Fundamentals',
  shortTitle: 'Fundamentals',
  tagline: 'Variables, data types, if/else decisions, loops, lists/dicts, reusable functions, and safe file handling.',
  description:
    'Learn core Python step by step using clear server monitoring examples: store values in variables, make decisions with if/else, organize lists and dictionaries, and write functions that never crash on missing files.',
  difficulty: 'Beginner',
  track: 'IT Operations',
  estimatedTime: '90 min',
  accentColor: '#4388FF',
  spineColor: '#2563EB',
  iconName: 'Code2',
  phase: 'Core Foundations',
  sourceFiles: ['01_telemetry_types.py', '02_alert_control_flow.py', '03_collections_and_io.py'],
  objectives: [
    'Store text (str), whole numbers (int), decimals (float), True/False flags (bool), and empty values (None)',
    'Convert text numbers into real numbers with float() and int() so math never crashes',
    'Route server alerts using ordered if/elif/else checks and control loops with break and continue',
    'Clean raw log lines and pick Lists, Tuples, Sets, or Dictionaries for the right job',
    'Write reusable functions with return values and protect file saves with try/except/else/finally',
  ],
  lessons: [
    {
      id: 'm1-variables',
      moduleId: 'module-1',
      order: 1,
      title: 'Variables, Data Types & Type Conversion',
      subtitle: 'int, float, str, bool, None, checking types, and converting text to numbers with float()',
      learningObjective: 'Store server details in variables and convert incoming text numbers safely before doing math.',
      estimatedMinutes: 20,
      difficulty: 'Beginner',
      track: 'IT Operations',
      isSimulatedData: true,
      sourceFile: '01_telemetry_types.py',
      whatIsIt: {
        beginner:
          'A Variable (a named storage box) holds a piece of data like a server name ("web-01"), CPU count (16), CPU percentage (87.4), True/False status, or None (empty/no value yet).',
        technical:
          'Python automatically tracks each Variable’s Data Type (str for text, int for whole numbers, float for decimals, bool for True/False, NoneType for None) and lets you convert types explicitly with float(), int(), or str().',
      },
      whyItMatters: {
        beginner:
          'Server logs often give you numbers wrapped in quotes like "91.8" (text). Turning that text into a real number with float() stops crashes when you try to subtract or compare.',
        technical:
          'Python refuses to mix text (str) with numbers (int/float) in math or > comparisons, so casting at the start keeps scripts reliable.',
      },
      whereUsed: [
        'Saving server_name, cpu_cores, and cpu_usage in scripts',
        'Turning text numbers from CSV files or terminal commands into real decimals',
        'Marking a missing incident ID cleanly with None',
      ],
      detailedTheory: {
        beginner: [
          '1. Five everyday types: str ("srv-prod-web01" text), int (16 whole number), float (87.4 decimal), bool (True/False), None (nothing yet).',
          '2. Check any variable’s type anytime with `type(value).__name__`.',
          '3. Automatic widening: adding or subtracting `int` and `float` (like `100 - 91.8`) gives a `float` automatically.',
          '4. Manual conversion (Casting): use `float()`, `int()`, or `str()` when switching between text and numbers.',
        ],
        technical: [
          'Combining `int` and `float` automatically promotes the answer to a `float` (decimal).',
          '`None` means "no value assigned"—it is different from `0`, `False`, or an empty string `""`.',
        ],
      },
      syntaxPattern: 'cpu_usage = float("91.8")   # turn text into decimal\nheadroom = 100 - cpu_usage   # whole number - decimal = decimal',
      code: `server_name = "srv-prod-web01"      # str
cpu_cores = 16                      # int
cpu_usage = 87.4                    # float
is_healthy = True                   # bool
last_incident = None                # NoneType

raw_cpu_input = "91.8"
parsed_cpu = float(raw_cpu_input)   # Explicit str -> float
headroom = 100 - parsed_cpu         # Implicit int - float -> float

print(type(server_name).__name__, type(last_incident).__name__)
print(f"{server_name}: CPU={parsed_cpu:.1f}% | Headroom={headroom:.1f}% | Healthy={is_healthy}")`,
      lineExplanations: [
        { line: 1, beginner: 'Creates a text (str) variable for the server name.', technical: 'Stores "srv-prod-web01" as a str.' },
        { line: 2, beginner: 'Stores a whole number (int) for how many CPU cores exist.', technical: 'Binds cpu_cores to integer 16.' },
        { line: 3, beginner: 'Stores a decimal number (float) for CPU percentage.', technical: 'Binds cpu_usage to float 87.4.' },
        { line: 4, beginner: 'Stores a True/False flag (bool) showing server health.', technical: 'Binds is_healthy to boolean True.' },
        { line: 5, beginner: 'Sets last_incident to None because no outage has happened yet.', technical: 'Assigns None (NoneType) as a clean empty placeholder.' },
        { line: 7, beginner: 'Pretends a monitoring tool sent "91.8" as text inside quotes.', technical: 'Simulates raw string telemetry.' },
        { line: 8, beginner: 'Turns text "91.8" into the decimal number 91.8 using float().', technical: 'Explicitly casts str to float.', variables: { parsed_cpu: '91.8 (float)' } },
        { line: 9, beginner: 'Subtracts 91.8 from 100 to find remaining spare CPU (8.2).', technical: 'Python widens 100 (int) - 91.8 (float) to 8.2 (float).', variables: { headroom: '8.2 (float)' } },
        { line: 11, beginner: 'Prints the exact type names ("str" and "NoneType").', technical: 'Checks runtime types with type(...).__name__.' },
        { line: 12, beginner: 'Prints one clean summary line formatted to 1 decimal place.', technical: 'Uses an f-string with :.1f formatting.', output: 'srv-prod-web01: CPU=91.8% | Headroom=8.2% | Healthy=True' },
      ],
      expectedOutput: `str NoneType
srv-prod-web01: CPU=91.8% | Headroom=8.2% | Healthy=True`,
      internalExecution: {
        beginner: 'Python stores five labeled boxes, turns "91.8" from text into a number, subtracts it from 100 to get 8.2, and prints the server summary.',
        technical: 'Binds 5 variables -> casts "91.8" to float -> computes 100 - 91.8 -> formats f-string output.',
      },
      realWorldExample: 'A daily health script reads raw text like "91.8" from a probe, turns it into a float, computes spare CPU capacity, and prints a clean status report.',
      commonMistakes: [
        { mistake: 'Writing `"91.8" > 90` without converting the text first', fix: 'Always convert with `float()` or `int()` first—Python raises a `TypeError` if you compare text to a number.' },
        { mistake: 'Using `int("91.8")` on text that has a decimal point', fix: 'Use `float("91.8")` first, because `int()` crashes on decimal dots inside strings.' },
      ],
      bestPractices: [
        'Use `None` when a value is missing instead of fake text like `"N/A"`.',
        'Convert incoming text inputs to `float` or `int` right away before doing math.',
      ],
      summaryPoints: [
        'Python’s five basic types are `str`, `int`, `float`, `bool`, and `None`.',
        'Use `float()`, `int()`, and `str()` to convert between text and numbers.',
        'Mixing `int` and `float` in math gives a `float` automatically.',
      ],
      interviewQA: [
        { question: 'Why does `"91.8" > 90` crash in Python 3?', answer: 'Python never guesses when comparing text (`str`) to a number (`int`)—it raises a `TypeError` until you convert `"91.8"` with `float()`.' },
      ],
      connectionToNext: 'Now that your server metrics have the right types, Lesson 2 shows how to make alert decisions with `if/elif/else` and `for`/`while` loops.',
      glossaryTermIds: ['dynamic-typing'],
      sandboxType: 'fundamentals-trace',
      architecture: {
        title: 'Raw Input -> Convert Text (float) -> Math -> Clean Output',
        nodes: [
          { id: 'raw', label: 'Server Variables', sublabel: 'str, int, float, bool, None', category: 'source', x: 20, y: 110, tooltip: 'Five basic Python data types' },
          { id: 'cast', label: 'Convert Text', sublabel: 'float("91.8")', category: 'process', x: 265, y: 110, tooltip: 'Turns text into a decimal number' },
          { id: 'math', label: 'Find Headroom', sublabel: '100 - 91.8 = 8.2', category: 'data', x: 505, y: 110, tooltip: 'Whole number + decimal gives decimal' },
          { id: 'out', label: 'Status Report', sublabel: 'Formatted f-string', category: 'output', x: 740, y: 110, tooltip: 'Prints clean telemetry line' },
        ],
        edges: [
          { id: 'e1', source: 'raw', target: 'cast', label: 'raw text' },
          { id: 'e2', source: 'cast', target: 'math', label: 'float 91.8' },
          { id: 'e3', source: 'math', target: 'out', label: 'f-string' },
        ],
        steps: [
          {
            id: 'v1',
            title: 'Create Five Server Variables',
            activeNodeIds: ['raw'],
            activeEdgeIds: [],
            codeLines: [1, 2, 3, 4, 5],
            beginnerNote: 'Stores the server name (text), cores (int), CPU (float), health (bool), and empty incident (None).',
            technicalNote: 'Binds server_name, cpu_cores, cpu_usage, is_healthy, and last_incident.',
            variables: { server_name: '"srv-prod-web01"', cpu_cores: '16', last_incident: 'None' },
            glossaryTermId: 'dynamic-typing',
          },
          {
            id: 'v2',
            title: 'Turn "91.8" into a Number & Subtract',
            activeNodeIds: ['cast', 'math'],
            activeEdgeIds: ['e1', 'e2'],
            codeLines: [7, 8, 9],
            beginnerNote: 'Converts text "91.8" into decimal 91.8, then subtracts it from 100 to get 8.2.',
            technicalNote: 'float("91.8") -> 91.8; 100 - 91.8 widens to float 8.2.',
            variables: { parsed_cpu: '91.8', headroom: '8.2' },
          },
          {
            id: 'v3',
            title: 'Print Data Types & Summary',
            activeNodeIds: ['out'],
            activeEdgeIds: ['e3'],
            codeLines: [11, 12],
            beginnerNote: 'Prints the data type names and the neat one-line server health report.',
            technicalNote: 'Prints "str NoneType" and formatted telemetry string.',
            variables: { status: 'Printed' },
            consoleOutput: 'str NoneType\nsrv-prod-web01: CPU=91.8% | Headroom=8.2% | Healthy=True',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m1-cast',
          title: 'Calculate Free Memory from String Metric',
          type: 'code-challenge',
          difficulty: 'Beginner',
          track: 'IT Operations',
          prompt: 'Convert `used_gb_str = "24.5"` to a float and print the free memory out of `total_gb = 64`.',
          starterCode: 'total_gb = 64\nused_gb_str = "24.5"\nfree_gb = total_gb - float(used_gb_str)\nprint(f"Free RAM: {free_gb:.1f} GB")',
          sampleInput: 'total_gb = 64, used_gb_str = "24.5"',
          solutionCode: 'total_gb = 64\nused_gb_str = "24.5"\nfree_gb = total_gb - float(used_gb_str)\nprint(f"Free RAM: {free_gb:.1f} GB")',
          correctAnswer: 'Free RAM: 39.5 GB',
          hint: 'Wrap used_gb_str inside float(...) before subtracting from total_gb.',
          explanation: 'Casting "24.5" with float() widens the subtraction to 39.5.',
          expectedOutput: 'Free RAM: 39.5 GB',
        },
      ],
    },
    {
      id: 'm1-control-flow',
      moduleId: 'module-1',
      order: 2,
      title: 'Operators & Control Flow',
      subtitle: 'if / elif / else decisions, checking None safely, for/while loops, continue & break',
      learningObjective: 'Decide which alert level a server gets and skip or stop loops cleanly with continue and break.',
      estimatedMinutes: 22,
      difficulty: 'Beginner',
      track: 'IT Operations',
      isSimulatedData: true,
      sourceFile: '02_alert_control_flow.py',
      whatIsIt: {
        beginner:
          'Control Flow (deciding which lines of code run next) uses `if / elif / else` to pick CRITICAL vs. WARNING alerts and `for` loops to check every server in a list.',
        technical:
          'Combines comparison operators (>), membership checks (`in`), None checks (`is None`), descending `if/elif/else` ladders, and `continue` / `break` loop controls.',
      },
      whyItMatters: {
        beginner:
          'Putting checks in the wrong order can label a 94% outage as a mild WARNING, and forgetting to skip maintenance servers wakes up engineers for nothing.',
        technical:
          'Checking the highest threshold first (`> 90` before `> 75`) and putting `continue` guards at the top keeps monitoring loops fast and accurate.',
      },
      whereUsed: [
        'Sorting alerts into CRITICAL (CPU > 90%) and WARNING (CPU > 75%)',
        'Skipping servers during scheduled maintenance or missing metrics',
        'Retrying a failed connection up to 3 times with a while loop',
      ],
      detailedTheory: {
        beginner: [
          '1. Always check highest numbers first: write `if cpu > 90:` before `elif cpu > 75:`.',
          '2. Use `is None` to check for missing values, and `in` to check if a name is inside a list or set.',
          '3. `continue` skips the rest of the current item and jumps to the next server; `break` stops the whole loop right away.',
        ],
        technical: [
          'With `or`, Python stops checking as soon as the first part is True (called Short-Circuiting).',
          'Always give `while` loops a max counter so they never loop forever.',
        ],
      },
      syntaxPattern: 'if host in maintenance or cpu is None:\n    continue\nif cpu > 90:\n    print("CRITICAL")',
      code: `servers = [
    ("web-01", 62),
    ("cache-01", None),
    ("db-01", 94),
    ("worker-01", 81),
]
maintenance = {"cache-01"}

for host, cpu in servers:
    if host in maintenance or cpu is None:
        print(f"SKIP {host}: maintenance or missing metric")
        continue
    if cpu > 90:
        print(f"CRITICAL {host}: CPU={cpu}% (>90%)")
        break
    elif cpu > 75:
        print(f"WARNING {host}: CPU={cpu}% (>75%)")
    else:
        print(f"OK {host}: CPU={cpu}%")`,
      lineExplanations: [
        { line: 1, beginner: 'A small list of 4 servers paired with their CPU numbers.', technical: 'List of (hostname, cpu) tuples, with None for cache-01.' },
        { line: 7, beginner: 'A set holding servers currently turned off for maintenance.', technical: 'Hash set allowing instant `in` checks.' },
        { line: 9, beginner: 'Loops through each server one by one, unpacking host and cpu.', technical: 'For-loop unpacking each (host, cpu) pair.' },
        { line: 10, beginner: 'Checks if this server is in maintenance OR has a missing (None) reading.', technical: 'Safety guard using `in` membership and `is None`.' },
        { line: 12, beginner: 'Skips cache-01 and moves straight to the next server in the list.', technical: '`continue` jumps back to line 9 for db-01.' },
        { line: 13, beginner: 'Checks the highest alert rule first: is CPU above 90%?', technical: 'Matches db-01 (94%) and marks it CRITICAL.' },
        { line: 15, beginner: 'Stops the loop immediately so worker-01 is never checked.', technical: '`break` exits the for-loop right after printing CRITICAL.' },
        { line: 16, beginner: 'Otherwise, checks if CPU is above 75% (between 76% and 90%).', technical: 'Runs only when CPU is 90% or lower.' },
        { line: 18, beginner: 'If none of the alerts matched, prints OK.', technical: 'Default `else` branch for healthy CPU <= 75%.' },
      ],
      expectedOutput: `OK web-01: CPU=62%
SKIP cache-01: maintenance or missing metric
CRITICAL db-01: CPU=94% (>90%)`,
      internalExecution: {
        beginner: 'web-01 prints OK, cache-01 hits continue and skips, db-01 triggers CRITICAL and hits break so the loop stops before worker-01.',
        technical: 'For-loop unpacks tuples -> guard skips cache-01 -> db-01 matches >90 and breaks out of the loop.',
      },
      realWorldExample: 'A server patrol script skips machines in maintenance using `continue` and stops the rollout with `break` the moment any database crosses 90% CPU.',
      commonMistakes: [
        { mistake: 'Putting `if cpu > 75` before `elif cpu > 90`', fix: '94% is also > 75, so it would stop at WARNING! Always check the biggest number (`> 90`) first.' },
        { mistake: 'Writing `cpu == None` instead of `cpu is None`', fix: 'Always use `is None` or `is not None`—it is cleaner and safer in Python.' },
      ],
      bestPractices: [
        'Put skip rules (`continue`) at the very top of your loop so the rest stays easy to read.',
        'Always add a max-retry limit to `while` loops so failed network checks do not hang forever.',
      ],
      summaryPoints: [
        'Check biggest thresholds first inside `if / elif / else`.',
        'Use `is None` for empty checks and `in` to search lists or sets.',
        '`continue` skips one item; `break` stops the whole loop.',
      ],
      interviewQA: [
        { question: 'What happens if `elif cpu > 75` comes before `elif cpu > 90`?', answer: 'Any CPU over 90 passes the `> 75` check first, so the `> 90` CRITICAL branch can never run.' },
      ],
      connectionToNext: 'Lesson 3 cleans messy log text and stores server data using Python’s four main containers: Lists, Tuples, Sets, and Dictionaries.',
      glossaryTermIds: ['control-flow'],
      sandboxType: 'fundamentals-trace',
      architecture: {
        title: 'Server List -> Skip Check -> Threshold Ladder -> Alert',
        nodes: [
          { id: 'fleet', label: 'Server List', sublabel: '4 servers to scan', category: 'source', x: 20, y: 110, tooltip: 'List of (host, cpu) pairs' },
          { id: 'guard', label: 'Skip Check', sublabel: 'maintenance or None?', category: 'process', x: 265, y: 110, tooltip: 'continue skips this server' },
          { id: 'tier', label: 'Alert Ladder', sublabel: '>90 CRIT / >75 WARN', category: 'data', x: 510, y: 110, tooltip: 'Highest rule checked first' },
          { id: 'halt', label: 'Stop & Alert', sublabel: 'CRITICAL db-01', category: 'output', x: 740, y: 110, tooltip: 'break exits loop early' },
        ],
        edges: [
          { id: 'e1', source: 'fleet', target: 'guard', label: 'for host, cpu' },
          { id: 'e2', source: 'guard', target: 'tier', label: 'active host' },
          { id: 'e3', source: 'tier', target: 'halt', label: 'cpu > 90' },
        ],
        steps: [
          {
            id: 'cf1',
            title: 'Check web-01 (62% CPU)',
            activeNodeIds: ['fleet', 'guard', 'tier'],
            activeEdgeIds: ['e1', 'e2'],
            codeLines: [9, 10, 18, 19],
            beginnerNote: 'web-01 is active and 62% is under 75%, so it lands on else and prints OK.',
            technicalNote: 'Guard check is False; falls through to else branch.',
            variables: { host: '"web-01"', cpu: '62', alert: '"OK"' },
            consoleOutput: 'OK web-01: CPU=62%',
          },
          {
            id: 'cf2',
            title: 'Skip cache-01 with continue',
            activeNodeIds: ['guard'],
            activeEdgeIds: ['e1'],
            codeLines: [10, 11, 12],
            beginnerNote: 'cache-01 is in maintenance and has cpu=None, so continue skips it and moves to db-01.',
            technicalNote: 'Guard is True, printing SKIP and executing continue.',
            variables: { host: '"cache-01"', cpu: 'None', action: 'continue' },
            consoleOutput: 'SKIP cache-01: maintenance or missing metric',
            glossaryTermId: 'control-flow',
          },
          {
            id: 'cf3',
            title: 'Alert on db-01 (94%) & Stop Loop',
            activeNodeIds: ['tier', 'halt'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [13, 14, 15],
            beginnerNote: 'db-01 is over 90%, so it prints CRITICAL and uses break to stop scanning early.',
            technicalNote: 'cpu > 90 triggers first; break exits loop before worker-01.',
            variables: { host: '"db-01"', cpu: '94', action: 'break' },
            consoleOutput: 'CRITICAL db-01: CPU=94% (>90%)',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m1-while-retry',
          title: 'Bounded Ping Retry Loop',
          type: 'code-challenge',
          difficulty: 'Beginner',
          track: 'IT Operations',
          prompt: 'Use a while loop to try connecting up to 3 times (`attempt <= 3`), stopping with `break` on attempt 2 when `ping_ok` becomes True.',
          starterCode: 'attempt = 1\nwhile attempt <= 3:\n    ping_ok = (attempt == 2)\n    print(f"Attempt {attempt}: ok={ping_ok}")\n    if ping_ok:\n        break\n    attempt += 1',
          sampleInput: 'Max 3 attempts, succeeds on attempt 2',
          solutionCode: 'attempt = 1\nwhile attempt <= 3:\n    ping_ok = (attempt == 2)\n    print(f"Attempt {attempt}: ok={ping_ok}")\n    if ping_ok:\n        break\n    attempt += 1',
          correctAnswer: 'Attempt 1: ok=False\nAttempt 2: ok=True',
          hint: 'Increment `attempt += 1` if `ping_ok` is False and call `break` when True.',
          explanation: 'Bounded while loops prevent runaway retries while stopping early on success.',
          expectedOutput: 'Attempt 1: ok=False\nAttempt 2: ok=True',
        },
      ],
    },
    {
      id: 'm1-data-structures',
      moduleId: 'module-1',
      order: 3,
      title: 'Strings & Core Collections',
      subtitle: '.strip(), .split(), .join(), Lists [], Tuples (), Sets set(), and Dictionaries {}',
      learningObjective: 'Clean messy log text and pick the right Python container (List, Tuple, Set, or Dictionary).',
      estimatedMinutes: 24,
      difficulty: 'Beginner',
      track: 'IT Operations',
      isSimulatedData: true,
      sourceFile: '03_collections_and_io.py',
      whatIsIt: {
        beginner:
          'String methods trim and split log text, Lists [] hold ordered items you can edit, Tuples () lock fixed settings, Sets remove duplicates automatically, and Dictionaries {} match names (keys) to values.',
        technical:
          'Combines string helpers (.strip, .split, .join, slicing) with Python’s four containers: mutable list, immutable tuple, unique hash set, and key-value dict.',
      },
      whyItMatters: {
        beginner:
          'Real log lines often have extra spaces and repeated server names. Using a `set()` drops duplicates in one word, and `dict.get()` stops crashes when a field is missing.',
        technical:
          'Picking locked tuples for fixed ports, sets for deduplication, and `.get()` for optional JSON keys keeps scripts clean and crash-proof.',
      },
      whereUsed: [
        'Trimming spaces and splitting pipe-separated logs with .strip() and .split("|")',
        'Removing duplicate hostnames automatically using set()',
        'Reading optional JSON fields safely using dict.get(key, default)',
      ],
      detailedTheory: {
        beginner: [
          '1. String helpers make clean copies: `.strip()` removes outer spaces, `.split("|")` breaks text into a list, `", ".join(items)` glues text back together.',
          '2. List `["a", "b"]`: keeps order and can be edited anytime.',
          '3. Tuple `(80, 443)`: keeps order and is locked (Immutable — cannot be edited by mistake).',
          '4. Set `set()`: removes duplicates automatically. Note: use `set()` for an empty set, because `{}` makes an empty dict!',
          '5. Dictionary `{"key": "value"}`: looks up values by name; `.get("region", "prod")` returns a backup value instead of crashing.',
        ],
        technical: [
          'Remember: `{}` always creates an empty `dict`; you must call `set()` to create an empty `set`.',
          'Sets also let you compare lists quickly with `-` (difference) or `&` (overlap).',
        ],
      },
      syntaxPattern: 'parts = raw.strip().split("|")\nunique_hosts = sorted(set(inventory))\npayload.get("region", "prod")',
      code: `raw_log = "  CRITICAL | web-01,db-01,web-01 | cpu=94%  "
level, hosts_csv, metric = [p.strip() for p in raw_log.split("|")]
inventory = hosts_csv.split(",")
locked_ports = (80, 443)
unique_hosts = sorted(set(inventory))

alert_payload = {
    "severity": level,
    "hosts": ", ".join(unique_hosts),
    "ports": locked_ports,
    "metric_prefix": metric[:3],
}
print(f"[{alert_payload['severity']}] {alert_payload['hosts']} ({alert_payload.get('region', 'prod')})")`,
      lineExplanations: [
        { line: 1, beginner: 'A messy log line with extra spaces and web-01 listed twice.', technical: 'Raw telemetry string needing cleanup.' },
        { line: 2, beginner: 'Splits the text at each "|" bar and trims extra spaces around each piece.', technical: 'Unpacks level, hosts_csv, and metric cleanly.' },
        { line: 3, beginner: 'Breaks "web-01,db-01,web-01" at commas into a Python List.', technical: 'Creates list ["web-01", "db-01", "web-01"].', variables: { inventory: '["web-01", "db-01", "web-01"]' } },
        { line: 4, beginner: 'Locks ports 80 and 443 inside a Tuple so they cannot be changed.', technical: 'Creates immutable tuple (80, 443).' },
        { line: 5, beginner: 'Removes the duplicate "web-01" using set() and sorts alphabetically.', technical: 'Deduplicates with set() and returns a sorted list.', variables: { unique_hosts: '["db-01", "web-01"]' } },
        { line: 7, beginner: 'Packs the clean alert pieces into a Dictionary with named keys.', technical: 'Maps severity, joined hosts string, ports, and sliced "cpu".' },
        { line: 13, beginner: 'Prints the clean alert using .get("region", "prod") so missing keys never crash.', technical: 'Uses safe .get() fallback because "region" is not in the dict.', output: '[CRITICAL] db-01, web-01 (prod)' },
      ],
      expectedOutput: `[CRITICAL] db-01, web-01 (prod)`,
      internalExecution: {
        beginner: 'Python splits and trims the log text, removes the extra web-01 using a set, builds a dictionary with locked ports, and prints the clean alert.',
        technical: 'split/strip -> list -> set deduplication -> dict with .join() and .get().',
      },
      realWorldExample: 'Cleaning noisy monitoring logs that list the same server twice into one neat Slack notification.',
      commonMistakes: [
        { mistake: 'Writing `seen = {}` thinking it makes an empty set', fix: '`{}` always makes an empty dictionary. Always write `seen = set()` for an empty set.' },
        { mistake: 'Calling `raw.strip()` without saving it (`clean = raw.strip()`)', fix: 'Strings cannot change in place—always save the cleaned result into a variable.' },
      ],
      bestPractices: [
        'Use `dict.get(key, default)` whenever reading optional keys from web payloads.',
        'Use `", ".join(list_of_words)` to glue strings together cleanly.',
      ],
      summaryPoints: [
        'Use `.strip()`, `.split()`, `.join()`, and slicing (`[:3]`) to clean text.',
        'Pick List `[]` for changeable lists, Tuple `()` for locked settings, Set `set()` for unique items, and Dict `{}` for key-value data.',
      ],
      interviewQA: [
        { question: 'How do you create an empty set vs. an empty dictionary?', answer: '`{}` always creates an empty `dict`; you must call `set()` to create an empty `set`.' },
      ],
      connectionToNext: 'Lesson 4 packages cleanup code into reusable functions and wraps file saving inside crash-proof error handling.',
      glossaryTermIds: ['core-collections'],
      sandboxType: 'fundamentals-trace',
      architecture: {
        title: 'Raw Log -> Split & Trim -> Remove Duplicates -> Clean Alert Dict',
        nodes: [
          { id: 'str', label: 'Raw Log Text', sublabel: '.strip() .split("|")', category: 'source', x: 20, y: 110, tooltip: 'Cleans spaces and splits fields' },
          { id: 'col', label: 'List & Set', sublabel: 'Drop duplicate hosts', category: 'process', x: 265, y: 110, tooltip: 'set() removes repeat web-01' },
          { id: 'cfg', label: 'Locked Tuple', sublabel: '(80, 443)', category: 'data', x: 505, y: 110, tooltip: 'Fixed web ports' },
          { id: 'dict', label: 'Alert Dict', sublabel: '.join() + .get()', category: 'output', x: 740, y: 110, tooltip: 'Clean final alert' },
        ],
        edges: [
          { id: 'e1', source: 'str', target: 'col', label: 'hosts_csv' },
          { id: 'e2', source: 'col', target: 'dict', label: 'unique_hosts' },
          { id: 'e3', source: 'cfg', target: 'dict', label: 'ports' },
        ],
        steps: [
          {
            id: 'ds1',
            title: 'Trim Spaces & Split Raw Log Text',
            activeNodeIds: ['str'],
            activeEdgeIds: [],
            codeLines: [1, 2],
            beginnerNote: 'Splits the raw text on "|" and strips extra spaces off each piece.',
            technicalNote: 'Unpacks level, hosts_csv, and metric.',
            variables: { level: '"CRITICAL"', hosts_csv: '"web-01,db-01,web-01"' },
          },
          {
            id: 'ds2',
            title: 'Drop Duplicates with set() & Lock Tuple',
            activeNodeIds: ['col', 'cfg'],
            activeEdgeIds: ['e1'],
            codeLines: [3, 4, 5],
            beginnerNote: 'Removes the duplicate web-01 using set() and locks ports (80, 443) in a tuple.',
            technicalNote: 'sorted(set(inventory)) -> ["db-01", "web-01"].',
            variables: { unique_hosts: '["db-01", "web-01"]', locked_ports: '(80, 443)' },
            glossaryTermId: 'core-collections',
          },
          {
            id: 'ds3',
            title: 'Build Alert Dictionary & Print Safely',
            activeNodeIds: ['dict'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [7, 8, 9, 10, 11, 13],
            beginnerNote: 'Joins hostnames with ", " and uses .get("region", "prod") so missing keys never crash.',
            technicalNote: 'Builds dict payload and prints formatted alert.',
            variables: { metric_prefix: '"cpu"' },
            consoleOutput: '[CRITICAL] db-01, web-01 (prod)',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m1-set-diff',
          title: 'Find Unpatched Servers Using Set Difference',
          type: 'code-challenge',
          difficulty: 'Beginner',
          track: 'IT Operations',
          prompt: 'Find servers present in `all_hosts` that are missing from `patched_hosts`, sorted alphabetically.',
          starterCode: 'all_hosts = {"web-01", "db-01", "cache-01", "app-01"}\npatched_hosts = {"web-01", "app-01"}\nunpatched = sorted(all_hosts - patched_hosts)\nprint(unpatched)',
          sampleInput: '4 total hosts, 2 patched',
          solutionCode: 'all_hosts = {"web-01", "db-01", "cache-01", "app-01"}\npatched_hosts = {"web-01", "app-01"}\nunpatched = sorted(all_hosts - patched_hosts)\nprint(unpatched)',
          correctAnswer: "['cache-01', 'db-01']",
          hint: 'Use the `-` set difference operator and wrap in `sorted(...)`.',
          explanation: 'Set subtraction computes missing hosts cleanly without nested loops.',
          expectedOutput: "['cache-01', 'db-01']",
        },
      ],
    },
    {
      id: 'm1-functions',
      moduleId: 'module-1',
      order: 4,
      title: 'Functions, Modules, try/except & File I/O',
      subtitle: 'def & return, *args/**kwargs, built-in tools (math, datetime, os, json), and safe file saves',
      learningObjective: 'Group reusable steps inside functions and protect file saves from crashes using try/except/else/finally.',
      estimatedMinutes: 24,
      difficulty: 'Intermediate',
      track: 'Automation',
      isSimulatedData: true,
      sourceFile: '03_collections_and_io.py',
      whatIsIt: {
        beginner:
          'A Function (`def`) is a named reusable recipe that hands an answer back with `return`, while `try/except/else/finally` catches disk or JSON errors so your script handles mistakes gracefully.',
        technical:
          'Combines reusable functions (`*args` for extra positional values, `**kwargs` for extra named values) with safe file handling (`with open(...)`) inside `try/except/else/finally`.',
      },
      whyItMatters: {
        beginner:
          'Using `return` instead of only `print()` lets the rest of your program save data into JSON files, and `try/except` stops overnight scripts from crashing if a folder is locked.',
        technical:
          'Keeping variables local inside functions prevents accidental overwrites, and `with open(...)` closes files automatically even if an error happens.',
      },
      whereUsed: [
        'Returning clean incident dictionaries for JSON files or APIs',
        'Accepting extra tags (*args) and extra key-value details (**kwargs)',
        'Saving JSON audit logs safely inside try/except/else/finally',
      ],
      detailedTheory: {
        beginner: [
          '1. `return` hands data back to the caller; `print()` only shows text on screen and hands back `None`.',
          '2. `*args` collects extra unnamed items into a tuple; `**kwargs` collects extra named items into a dict.',
          '3. Error handling: `try` runs risky code, `except` catches errors, `else` runs ONLY if everything succeeded, and `finally` ALWAYS runs at the end.',
        ],
        technical: [
          'Python searches variables in LEGB order: Local -> Enclosing -> Global -> Built-in.',
          'Always catch specific errors like `except OSError:` instead of a blank `except:` that hides typos.',
        ],
      },
      syntaxPattern: 'try:\n    with open(path, "w") as fh: json.dump(record, fh)\nexcept OSError as err:\n    print(err)\nfinally:\n    print("Audit step finished.")',
      code: `import os, math, json
from datetime import datetime, timezone

def build_incident(host, *tags, severity="WARNING", **meta):
    sla_minutes = math.ceil(meta.get("cpu", 80) / 10)
    return {
        "host": host,
        "severity": severity,
        "tags": list(tags),
        "sla_minutes": sla_minutes,
        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
    }

record = build_incident("db-01", "prod", "storage", severity="CRITICAL", cpu=93.2)
log_file = os.path.join("logs", "incident.json")
try:
    os.makedirs("logs", exist_ok=True)
    with open(log_file, "w", encoding="utf-8") as fh:
        json.dump(record, fh, indent=2)
except OSError as err:
    print("Write failed:", err)
else:
    print(f"Saved SLA={record['sla_minutes']}m for {record['host']} -> {log_file}")
finally:
    print("Audit step finished.")`,
      lineExplanations: [
        { line: 1, beginner: 'Loads built-in os (folders), math (rounding), and json (saving JSON files) tools.', technical: 'Imports os, math, and json modules.' },
        { line: 2, beginner: 'Loads UTC date and time helpers.', technical: 'Imports datetime and timezone.' },
        { line: 4, beginner: 'Defines a reusable function taking host, extra *tags, severity, and extra **meta details.', technical: 'Packs extra positional inputs into tuple `tags` and named extras into dict `meta`.' },
        { line: 5, beginner: 'Uses math.ceil() to round SLA minutes up to the next whole number (9.32 -> 10).', technical: 'Computes ceiling SLA minutes from meta["cpu"].', variables: { sla_minutes: '10' } },
        { line: 6, beginner: 'Hands the finished incident dictionary back with return.', technical: 'Returns a JSON-ready dictionary.' },
        { line: 14, beginner: 'Calls build_incident and saves the returned dictionary in record.', technical: 'Passes "db-01", two tags, severity, and cpu=93.2.', variables: { severity: '"CRITICAL"', sla_minutes: '10' } },
        { line: 16, beginner: 'Starts a safety-net try block around creating folders and saving the JSON file.', technical: 'Guards directory creation and file writing inside try/except.' },
        { line: 23, beginner: 'Runs ONLY if saving the JSON file worked with zero errors.', technical: 'Happy-path else branch prints save confirmation.', output: 'Saved SLA=10m for db-01 -> logs/incident.json' },
        { line: 25, beginner: 'Runs at the very end no matter what happened.', technical: 'Unconditional finally block prints finishing message.' },
      ],
      expectedOutput: `Saved SLA=10m for db-01 -> logs/incident.json
Audit step finished.`,
      internalExecution: {
        beginner: 'build_incident returns a clean JSON dictionary, try/with open() saves it into logs/incident.json, else confirms success, and finally prints the finishing line.',
        technical: 'Function computes SLA -> returns dict -> context manager saves JSON -> else + finally run.',
      },
      realWorldExample: 'Calculating response SLAs automatically and writing audit JSON logs safely even if a server disk occasionally fills up.',
      commonMistakes: [
        { mistake: 'Using `print()` instead of `return` inside a helper function', fix: 'Return the dictionary so `json.dump(record, fh)` receives real data instead of `None`.' },
        { mistake: 'Writing a bare `except:` without naming the error', fix: 'Catch specific errors like `except OSError as err:` so real code bugs are not hidden.' },
      ],
      bestPractices: [
        'Always open files with `with open(..., encoding="utf-8")` so Python closes them for you.',
        'Pass inputs into functions and `return` answers instead of changing global variables.',
      ],
      summaryPoints: [
        '`return` sends data back; `*args` and `**kwargs` accept flexible extra inputs.',
        '`try / except / else / finally` keeps file saves safe and separates error handling from success steps.',
      ],
      interviewQA: [
        { question: 'When does `else` run in `try/except/else/finally`?', answer: 'Only when the `try` block finishes with zero errors.' },
      ],
      connectionToNext: 'Module 02 groups repeated server data and health-check rules into tidy blueprints called Classes (OOP).',
      glossaryTermIds: ['args-kwargs'],
      sandboxType: 'fundamentals-trace',
      architecture: {
        title: 'Function + Built-in Tools -> Safe File Save -> else / finally',
        nodes: [
          { id: 'fn', label: 'build_incident()', sublabel: '*args, **kwargs, return', category: 'source', x: 20, y: 110, tooltip: 'Builds clean incident dict' },
          { id: 'std', label: 'Built-in Tools', sublabel: 'math, datetime, json', category: 'process', x: 265, y: 110, tooltip: 'Rounds SLA & adds date' },
          { id: 'io', label: 'try / with open()', sublabel: 'logs/incident.json', category: 'data', x: 510, y: 110, tooltip: 'Saves JSON safely' },
          { id: 'fin', label: 'else & finally', sublabel: 'Confirm + finish', category: 'output', x: 740, y: 110, tooltip: 'Always prints final line' },
        ],
        edges: [
          { id: 'e1', source: 'fn', target: 'std', label: 'local values' },
          { id: 'e2', source: 'std', target: 'io', label: 'save JSON' },
          { id: 'e3', source: 'io', target: 'fin', label: 'zero errors' },
        ],
        steps: [
          {
            id: 'fn1',
            title: 'Run Function with *args & **kwargs',
            activeNodeIds: ['fn', 'std'],
            activeEdgeIds: ['e1'],
            codeLines: [4, 5, 6, 14],
            beginnerNote: 'Collects tags and cpu=93.2, rounds SLA up to 10 minutes, and returns the dictionary.',
            technicalNote: 'Computes sla_minutes=10 in local scope and returns dict.',
            variables: { tags: '["prod", "storage"]', sla_minutes: '10' },
            glossaryTermId: 'args-kwargs',
          },
          {
            id: 'fn2',
            title: 'Save JSON Safely Inside try / with open()',
            activeNodeIds: ['io'],
            activeEdgeIds: ['e2'],
            codeLines: [16, 17, 18, 19],
            beginnerNote: 'Creates the logs/ folder if needed and saves the dictionary as clean JSON.',
            technicalNote: 'with open() flushes and closes the file safely.',
            variables: { log_file: '"logs/incident.json"' },
          },
          {
            id: 'fn3',
            title: 'Run else & finally Blocks',
            activeNodeIds: ['fin'],
            activeEdgeIds: ['e3'],
            codeLines: [22, 23, 24, 25],
            beginnerNote: 'else confirms the file saved cleanly, and finally prints the guaranteed finishing message.',
            technicalNote: 'else runs on zero errors, followed by finally.',
            variables: { status: 'Saved cleanly' },
            consoleOutput: 'Saved SLA=10m for db-01 -> logs/incident.json\nAudit step finished.',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m1-safe-cast',
          title: 'Safe CPU String Parser Function',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Automation',
          prompt: 'Write `safe_cpu(val)` that returns `float(val)` if valid, or `None` if a `ValueError` occurs.',
          starterCode: 'def safe_cpu(val):\n    try:\n        return float(val)\n    except (ValueError, TypeError):\n        return None\n\nprint(safe_cpu("88.4"), safe_cpu("N/A"))',
          sampleInput: '"88.4", "N/A"',
          solutionCode: 'def safe_cpu(val):\n    try:\n        return float(val)\n    except (ValueError, TypeError):\n        return None\n\nprint(safe_cpu("88.4"), safe_cpu("N/A"))',
          correctAnswer: '88.4 None',
          hint: 'Wrap `float(val)` inside `try:` and return `None` in `except (ValueError, TypeError):`.',
          explanation: 'Defensive helper functions keep batch log loops from crashing on corrupt sensor values.',
          expectedOutput: '88.4 None',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-m1-1',
      kind: 'predict-output',
      difficulty: 'Beginner',
      track: 'IT Operations',
      question: 'What is printed by the code below?',
      codeSnippet: 'x = "92"\nprint(type(int(x) + 0.5).__name__)',
      options: ['float', 'int', 'str', 'TypeError'],
      correctIndex: 0,
      beginnerExplanation: '`int("92")` becomes integer 92, and adding `0.5` (a float) automatically widens the result to `float`.',
      technicalExplanation: 'Explicit `str -> int` followed by implicit `int + float -> float` promotion.',
    },
    {
      id: 'q-m1-2',
      kind: 'error-id',
      difficulty: 'Beginner',
      track: 'IT Operations',
      question: 'Why does `items = {}; items.add("web-01")` fail with `AttributeError`?',
      options: [
        '`{}` creates an empty dictionary, not an empty set.',
        'Strings cannot be added to sets in Python.',
        'The method is called `.append()` on sets.',
        'Sets are immutable like tuples.',
      ],
      correctIndex: 0,
      beginnerExplanation: 'In Python, `{}` is always an empty dictionary. Use `items = set()` to create an empty set.',
      technicalExplanation: 'Literal `{}` parses to `dict`, which has no `.add()` method.',
    },
    {
      id: 'q-m1-3',
      kind: 'mcq',
      difficulty: 'Intermediate',
      track: 'Automation',
      question: 'Inside a `try / except / else / finally` block, when does the `else` block run?',
      options: [
        'Only when the `try` block finishes without raising any exception.',
        'Every single time, even after an exception.',
        'Only when an exception is caught by `except`.',
        'Only if `return` is omitted.',
      ],
      correctIndex: 0,
      beginnerExplanation: '`else` runs strictly on the no-error path, keeping follow-up logic out of the `try` block.',
      technicalExplanation: 'The `else` suite executes after `try` succeeds with zero exceptions before `finally`.',
    },
  ],
};
