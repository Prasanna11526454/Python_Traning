import { PythonModule } from '@/src/types/curriculum';

export const MODULE_9: PythonModule = {
  id: 'module-9',
  number: 9,
  slug: 'it-operations-automation',
  title: 'IT Operations Automation',
  shortTitle: 'IT Ops Automation',
  tagline: 'Cross-platform file paths (pathlib), structured logging, and pulling values from logs with Regex.',
  description:
    'Combine Python’s built-in automation tools cleanly: build Windows/Linux-safe file paths with pathlib.Path, record clear INFO/WARNING logs, and pull metrics out of messy syslogs using Regex.',
  difficulty: 'Intermediate',
  track: 'Automation',
  estimatedTime: '65 min',
  accentColor: '#F59E0B',
  spineColor: '#D97706',
  iconName: 'Activity',
  phase: 'Automation & Projects',
  sourceFiles: ['17_pathlib_logging_ops.py', '18_regex_threshold_triage.py'],
  objectives: [
    'Replace fragile Windows/Linux folder strings with pathlib.Path and create folders safely',
    'Print timestamped INFO/WARNING/ERROR records using Python’s logging module instead of plain print()',
    'Pull host, CPU, and status out of messy log lines using named Regex patterns',
    'Chain log reading -> threshold check -> P1 incident summary automatically',
  ],
  lessons: [
    {
      id: 'm9-pathlib-logging',
      moduleId: 'module-9',
      order: 1,
      title: 'pathlib.Path, Structured logging & datetime',
      subtitle: 'Joining folders cleanly with /, Path.mkdir(), logging levels, and UTC date stamps',
      learningObjective: 'Create dated file paths cleanly on any OS with pathlib.Path and emit clear INFO/WARNING logs.',
      estimatedMinutes: 30,
      difficulty: 'Intermediate',
      track: 'Automation',
      isSimulatedData: true,
      sourceFile: '17_pathlib_logging_ops.py',
      whatIsIt: {
        beginner:
          '`pathlib.Path` builds file paths that work on both Windows and Linux using `/`, while `logging` prints organized `INFO`, `WARNING`, and `ERROR` lines instead of plain `print()`.',
        technical:
          'Pairs `pathlib.Path` (`mkdir(parents=True, exist_ok=True)`, `write_text()`) with `logging` severity tags and UTC `datetime` stamps.',
      },
      whyItMatters: {
        beginner:
          'Typing `"C:\\ops\\logs"` breaks on Linux servers, and plain `print()` messages have no severity tags when hunting through overnight logs.',
        technical:
          '`Path.mkdir(parents=True, exist_ok=True)` never crashes if the folder already exists, and `logging` lets you filter noisy messages easily.',
      },
      whereUsed: [
        'Saving daily health snapshots dated by UTC day (`health_2026-12-16.json`)',
        'Recording clean INFO and WARNING events in scheduled jobs',
      ],
      detailedTheory: {
        beginner: [
          '1. `out = Path("ops_logs") / f"health_{day}.json"` works identically on Windows, Mac, and Linux.',
          '2. `out.parent.mkdir(parents=True, exist_ok=True)` creates missing folders without crashing if they already exist.',
          '3. Use `logging.info()`, `logging.warning()`, and `logging.error()` so alerts stand out clearly.',
        ],
        technical: [
          'Passing `%s` placeholders to `logging.warning("Host %s at %d%%", host, cpu)` skips formatting text unless that log level is active.',
        ],
      },
      syntaxPattern: 'out = Path("ops_logs") / f"{date_str}.json"\nout.parent.mkdir(parents=True, exist_ok=True)\nlogging.warning("High CPU on %s (%d%%)", host, cpu)',
      code: `from pathlib import Path
from datetime import datetime, timezone
import logging, json

logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(message)s")

day_stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d")
out_file = Path("ops_logs") / f"health_{day_stamp}.json"
out_file.parent.mkdir(parents=True, exist_ok=True)

snapshot = {"date": day_stamp, "host": "db-01", "cpu": 93, "status": "CRITICAL"}
out_file.write_text(json.dumps(snapshot, indent=2), encoding="utf-8")

logging.info("Audit snapshot written to %s", out_file.as_posix())
logging.warning("Threshold breached on %s (%d%% CPU)", snapshot["host"], snapshot["cpu"])`,
      lineExplanations: [
        { line: 5, beginner: 'Sets logging to show INFO and above with a clean "LEVEL | message" format.', technical: 'Configures root logger format.' },
        { line: 7, beginner: 'Gets today’s UTC date formatted like "2026-12-16".', technical: 'Formats timezone-aware UTC date string.' },
        { line: 8, beginner: 'Joins folder and dated filename cleanly using Path and /.', technical: 'Constructs Path("ops_logs/health_YYYY-MM-DD.json").' },
        { line: 9, beginner: 'Creates the ops_logs folder if it does not exist yet.', technical: 'Idempotent mkdir(parents=True, exist_ok=True).' },
        { line: 12, beginner: 'Writes the JSON dictionary straight into the file in one line.', technical: 'Path.write_text() handles open, write, and close.' },
        { line: 15, beginner: 'Records an INFO confirmation and a WARNING alert.', technical: 'Emits structured INFO and WARNING log lines.', output: 'INFO | Audit snapshot written to ops_logs/health_...\nWARNING | Threshold breached on db-01 (93% CPU)' },
      ],
      expectedOutput: `INFO | Audit snapshot written to ops_logs/health_2026-12-16.json
WARNING | Threshold breached on db-01 (93% CPU)`,
      internalExecution: {
        beginner: 'Python builds a dated Path inside ops_logs/, creates the folder safely, writes the JSON file in one call, and emits INFO + WARNING logs.',
        technical: 'UTC date -> Path join -> mkdir -> write_text -> logging handlers.',
      },
      realWorldExample: 'Nightly server scripts saving dated JSON health files safely without crashing on missing folders.',
      commonMistakes: [
        { mistake: 'Hardcoding Windows backslashes like `"ops_logs\\\\report.json"`', fix: 'Use `Path("ops_logs") / "report.json"` so your script works everywhere.' },
      ],
      bestPractices: [
        'Use `datetime.now(timezone.utc)` for server timestamps so teams in different time zones never get confused.',
      ],
      summaryPoints: [
        '`pathlib.Path` joins paths safely with `/` on every OS.',
        '`logging` labels messages cleanly (`INFO`, `WARNING`, `ERROR`).',
      ],
      interviewQA: [
        { question: 'Why pass `parents=True, exist_ok=True` to `Path.mkdir()`?', answer: '`parents=True` builds any missing outer folders too, and `exist_ok=True` avoids errors when the folder is already there.' },
      ],
      connectionToNext: 'Lesson 2 extracts values out of messy log lines using `re` (Regular Expressions) and flags P1 alerts.',
      glossaryTermIds: ['pathlib-logging'],
      sandboxType: 'venv-cli',
      architecture: {
        title: 'UTC Date + Path -> Create Folder & Save JSON -> INFO / WARNING Logs',
        nodes: [
          { id: 'dt', label: 'UTC Date + Path', sublabel: 'ops_logs/health_*.json', category: 'source', x: 20, y: 110, tooltip: 'Builds dated file path' },
          { id: 'dir', label: 'mkdir() + write_text()', sublabel: 'Safe JSON save', category: 'process', x: 265, y: 110, tooltip: 'Creates folder & saves file' },
          { id: 'log', label: 'logging.warning()', sublabel: 'Structured alert tag', category: 'data', x: 515, y: 110, tooltip: 'Flags 93% CPU warning' },
          { id: 'inc', label: 'Audit Trail', sublabel: 'INFO + WARNING', category: 'output', x: 745, y: 110, tooltip: 'Clear operations log' },
        ],
        edges: [
          { id: 'e1', source: 'dt', target: 'dir', label: 'Path /' },
          { id: 'e2', source: 'dir', target: 'log', label: 'cpu >= 90' },
          { id: 'e3', source: 'log', target: 'inc', label: 'emit' },
        ],
        steps: [
          {
            id: 'pl1',
            title: 'Create Folder & Save Dated JSON',
            activeNodeIds: ['dt', 'dir'],
            activeEdgeIds: ['e1'],
            codeLines: [7, 8, 9, 11, 12],
            beginnerNote: 'Builds today’s filename, creates ops_logs/ safely, and saves the JSON snapshot.',
            technicalNote: 'Path.mkdir + write_text.',
            variables: { out_file: 'ops_logs/health_*.json' },
            glossaryTermId: 'pathlib-logging',
          },
          {
            id: 'pl2',
            title: 'Print Clean INFO & WARNING Logs',
            activeNodeIds: ['log', 'inc'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [5, 14, 15],
            beginnerNote: 'Logs where the file was saved (INFO) and highlights the 93% CPU warning (WARNING).',
            technicalNote: 'Emits INFO and WARNING records.',
            variables: { host: '"db-01"', cpu: '93' },
            consoleOutput: 'INFO | Audit snapshot written\nWARNING | Threshold breached on db-01 (93% CPU)',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m9-path',
          title: 'Inspect Path Suffix and Parent with pathlib',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Automation',
          prompt: 'Create `p = Path("var") / "log" / "ops_alert.json"` and print `p.parent.as_posix()` and `p.suffix`.',
          starterCode: 'from pathlib import Path\np = Path("var") / "log" / "ops_alert.json"\nprint(p.parent.as_posix(), p.suffix)',
          sampleInput: 'var/log/ops_alert.json',
          solutionCode: 'from pathlib import Path\np = Path("var") / "log" / "ops_alert.json"\nprint(p.parent.as_posix(), p.suffix)',
          correctAnswer: 'var/log .json',
          hint: 'Access `.parent.as_posix()` and `.suffix` attributes directly on `Path`.',
          explanation: '`Path` parses filenames, suffixes, and parent directories reliably across platforms.',
          expectedOutput: 'var/log .json',
        },
      ],
    },
    {
      id: 'm9-regex-healthchecks',
      moduleId: 'module-9',
      order: 2,
      title: 'Regex Log Parsing & Automated Alert Workflow',
      subtitle: 'Smart search patterns (Regex) with named fields (?P<host>...) and automatic P1 alert rules',
      learningObjective: 'Pull host, CPU, and status out of unstructured log text with Regex and flag P1 incidents.',
      estimatedMinutes: 35,
      difficulty: 'Intermediate',
      track: 'Automation',
      isSimulatedData: true,
      sourceFile: '18_regex_threshold_triage.py',
      whatIsIt: {
        beginner:
          'Regex (Regular Expressions — smart text search patterns via `re`) acts like a template that pulls `host`, `cpu`, and `status` cleanly out of plain-text server logs.',
        technical:
          'Pre-compiles named-group patterns (`(?P<host>...)`) with `re.compile()` and turns each match into a clean dictionary via `.groupdict()`.',
      },
      whyItMatters: {
        beginner:
          'Real server logs are plain text, not neat spreadsheets. Regex pulls out exact numbers even when messages vary.',
        technical:
          'Named groups (`(?P<host>...)`) let you read `row["host"]` by name instead of counting fragile group numbers like `group(1)`.',
      },
      whereUsed: [
        'Pulling CPU numbers or error codes out of Linux syslog and Nginx logs',
        'Turning raw text log lines into JSON P1 incident summaries',
      ],
      detailedTheory: {
        beginner: [
          '1. Put `r"..."` (a raw string) in front of Regex patterns so backslashes like `\\d+` (digits) work properly.',
          '2. Compile once with `re.compile(...)` before looping over lots of log lines.',
          '3. Always check `if m:` before calling `m.groupdict()`—because non-matching lines return `None`!',
        ],
        technical: [
          'Skipping unmatched noise lines safely with `if not m: continue` stops `AttributeError` crashes.',
        ],
      },
      syntaxPattern: 'pat = re.compile(r"host=(?P<host>\\S+)\\s+cpu=(?P<cpu>\\d+)")\nm = pat.search(line)\nif m: data = m.groupdict()',
      code: `import re, json

LOG_PATTERN = re.compile(
    r"host=(?P<host>\\S+)\\s+cpu=(?P<cpu>\\d+)\\s+status=(?P<status>\\w+)"
)

raw_lines = [
    "2026-12-16T07:00Z INFO host=web-01 cpu=64 status=UP",
    "2026-12-16T07:01Z ALERT host=db-01 cpu=94 status=UP",
    "2026-12-16T07:02Z WARN host=cache-01 cpu=42 status=DOWN",
]

incidents = []
for line in raw_lines:
    m = LOG_PATTERN.search(line)
    if not m:
        continue
    row = m.groupdict()
    cpu = int(row["cpu"])
    if row["status"] == "DOWN" or cpu >= 90:
        sev = "P1-CRITICAL"
        incidents.append({"host": row["host"], "cpu": cpu, "status": row["status"], "severity": sev})

print(json.dumps(incidents, indent=2))`,
      lineExplanations: [
        { line: 3, beginner: 'Builds a reusable Regex template with named slots for host, cpu, and status.', technical: 'Compiled Pattern using ?P<host>, ?P<cpu>, and ?P<status>.' },
        { line: 15, beginner: 'Searches each line and safely skips any line that does not match.', technical: 'Checks if m is None before reading fields.' },
        { line: 18, beginner: 'Turns the matched pieces straight into a clean dictionary.', technical: 'match.groupdict() returns named string fields.', variables: { row: "{'host': 'db-01', 'cpu': '94', 'status': 'UP'}" } },
        { line: 20, beginner: 'Flags P1-CRITICAL whenever status is DOWN or CPU is 90% or higher.', technical: 'Evaluates availability and CPU rule.' },
        { line: 24, beginner: 'Prints the two P1 incidents (db-01 high CPU, cache-01 DOWN) as JSON.', technical: 'Outputs 2 incident records.', output: '[{"host": "db-01", "cpu": 94, ...}, {"host": "cache-01", "status": "DOWN", ...}]' },
      ],
      expectedOutput: `[
  {
    "host": "db-01",
    "cpu": 94,
    "status": "UP",
    "severity": "P1-CRITICAL"
  },
  {
    "host": "cache-01",
    "cpu": 42,
    "status": "DOWN",
    "severity": "P1-CRITICAL"
  }
]`,
      internalExecution: {
        beginner: 'Compiled Regex pulls host, cpu, and status from each log line; web-01 (64%, UP) passes fine, while db-01 (94%) and cache-01 (DOWN) become P1 incidents.',
        technical: 're.compile -> search() -> groupdict() -> int(cpu) -> P1 rule -> JSON output.',
      },
      realWorldExample: 'Test live log parsing and alert rules inside the `Try It` Log Parser Simulator.',
      commonMistakes: [
        { mistake: 'Writing `LOG_PATTERN.search(line).groupdict()` without checking `if m:` first', fix: 'Lines that do not match return `None`, which crashes with `AttributeError`!' },
      ],
      bestPractices: [
        'Use named groups `(?P<name>...)` and compile Regex patterns once before loops.',
      ],
      summaryPoints: [
        '`re.compile(r"...")` with named groups turns messy log text into dictionaries.',
        'Always check `if m:` before calling `.groupdict()`.',
      ],
      interviewQA: [
        { question: 'Why prefix Python regex strings with `r"..."`?', answer: 'Putting `r` in front creates a Raw String so Python leaves `\\d`, `\\s`, and `\\w` intact for the Regex engine.' },
      ],
      connectionToNext: 'Module 10 brings every skill together into 10 complete real-world IT Operations projects.',
      glossaryTermIds: ['pathlib-logging'],
      sandboxType: 'venv-cli',
      architecture: {
        title: 'Raw Log Lines -> Regex Extract -> Alert Rules -> P1 Incident JSON',
        nodes: [
          { id: 'logs', label: 'Raw Syslogs', sublabel: 'Plain-text lines', category: 'source', x: 20, y: 110, tooltip: 'Unstructured log lines' },
          { id: 're', label: 'Regex Template', sublabel: 'search() + groupdict()', category: 'process', x: 265, y: 110, tooltip: 'Pulls host, cpu, status' },
          { id: 'eval', label: 'Alert Rules', sublabel: 'DOWN or cpu >= 90', category: 'data', x: 515, y: 110, tooltip: 'Flags P1-CRITICAL' },
          { id: 'inc', label: 'Incident JSON', sublabel: '2 P1 alerts ready', category: 'output', x: 750, y: 110, tooltip: 'Clean JSON incident list' },
        ],
        edges: [
          { id: 'e1', source: 'logs', target: 're', label: 'scan line' },
          { id: 'e2', source: 're', target: 'eval', label: 'dict' },
          { id: 'e3', source: 'eval', target: 'inc', label: 'P1 alert' },
        ],
        steps: [
          {
            id: 'rh1',
            title: 'Pull Host, CPU & Status with Regex',
            activeNodeIds: ['logs', 're'],
            activeEdgeIds: ['e1'],
            codeLines: [3, 15, 18, 19],
            beginnerNote: 'Extracts host, cpu, and status cleanly from each log line into a dictionary.',
            technicalNote: 'Compiled pattern skips unmatched noise safely.',
            variables: { host: '"db-01"', cpu: '94', status: '"UP"' },
          },
          {
            id: 'rh2',
            title: 'Check Alert Rules & Print P1 JSON',
            activeNodeIds: ['eval', 'inc'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [20, 21, 22, 24],
            beginnerNote: 'Catches db-01 (94% CPU) and cache-01 (DOWN) as P1-CRITICAL and prints JSON.',
            technicalNote: 'Appends 2 incidents and prints JSON output.',
            variables: { incident_count: '2' },
            consoleOutput: 'P1 Incidents: db-01 (94% UP), cache-01 (42% DOWN)',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m9-regex',
          title: 'Extract Latency Milliseconds with Named Regex',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Automation',
          prompt: 'Use `re.search(r"latency=(?P<ms>\\d+)ms", line)` to extract and print the integer milliseconds.',
          starterCode: 'import re\nline = "endpoint=/api/health status=200 latency=142ms"\nm = re.search(r"latency=(?P<ms>\\d+)ms", line)\nif m:\n    print(int(m.group("ms")))',
          sampleInput: 'latency=142ms',
          solutionCode: 'import re\nline = "endpoint=/api/health status=200 latency=142ms"\nm = re.search(r"latency=(?P<ms>\\d+)ms", line)\nif m:\n    print(int(m.group("ms")))',
          correctAnswer: '142',
          hint: 'Use `m.group("ms")` and cast with `int(...)`.',
          explanation: 'Named regex capture groups simplify log metric extraction.',
          expectedOutput: '142',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-m9-1',
      kind: 'mcq',
      difficulty: 'Intermediate',
      track: 'Automation',
      question: 'What happens if you call `re.search(r"cpu=(\\d+)", "healthy ok").group(1)` directly without checking for `None`?',
      options: [
        'Python raises `AttributeError: "NoneType" object has no attribute "group"`.',
        'It returns `0` cleanly.',
        'It returns an empty string `""`.',
        'It raises `KeyError`.',
      ],
      correctIndex: 0,
      beginnerExplanation: 'When a pattern does not match, `re.search()` returns `None`—always check `if match:` first.',
      technicalExplanation: 'Dereferencing `.group()` on `None` raises `AttributeError`.',
    },
    {
      id: 'q-m9-2',
      kind: 'error-id',
      difficulty: 'Intermediate',
      track: 'Automation',
      question: 'Why should IT Ops scripts pass `shell=False` with a list of arguments to `subprocess.run(["ping", "-c", "1", host])` instead of `shell=True` with string interpolation?',
      options: [
        'Preventing command injection if a hostname string contains malicious shell metacharacters.',
        'Because `subprocess.run` rejects lists when `shell=False`.',
        'Because `shell=True` disables `stdout` capture.',
        'To automatically elevate root privileges.',
      ],
      correctIndex: 0,
      beginnerExplanation: 'Passing an argument list avoids executing unexpected shell commands hidden in untrusted input.',
      technicalExplanation: 'Argument-vector execution (`execve` semantics with `shell=False`) eliminates shell-metacharacter injection.',
    },
  ],
};
