import { Lesson, PythonModule } from '@/src/types/curriculum';

interface ProjectSpec {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  objective: string;
  sourceFile: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  track: 'IT Operations' | 'Data Analysis' | 'Automation';
  whatIsIt: string;
  whyItMatters: string;
  syntaxPattern: string;
  code: string;
  lineNotes: { line: number; beginner: string; technical: string }[];
  expectedOutput: string;
  realWorldExample: string;
  mistake: string;
  fix: string;
  bestPractice: string;
  glossaryId: string;
  sandboxType: Lesson['sandboxType'];
  diagramTitle: string;
  nodes: [string, string, string, string];
  exercisePrompt: string;
  exerciseStarter: string;
  exerciseOutput: string;
  comingSoon?: boolean;
}

function buildProjectLesson(spec: ProjectSpec): Lesson {
  return {
    id: spec.id,
    moduleId: 'module-10',
    order: spec.order,
    title: spec.title,
    subtitle: spec.subtitle,
    learningObjective: spec.objective,
    estimatedMinutes: 25,
    difficulty: spec.difficulty,
    track: spec.track,
    comingSoon: spec.comingSoon,
    isSimulatedData: true,
    sourceFile: spec.sourceFile,
    whatIsIt: {
      beginner: spec.whatIsIt,
      technical: spec.whatIsIt,
    },
    whyItMatters: {
      beginner: spec.whyItMatters,
      technical: spec.whyItMatters,
    },
    whereUsed: [
      'Real-world IT Operations tasks using safe sample server data',
      'Daily monitoring, log cleanup, alerting, and automated reporting',
    ],
    detailedTheory: {
      beginner: [
        `1. Goal: ${spec.objective}`,
        '2. All data in this project is safe sample data so you can run and edit the code right in your browser.',
      ],
      technical: [
        spec.objective,
        'Keeping core logic inside small functions makes it easy to test offline and plug into live company tools later.',
      ],
    },
    syntaxPattern: spec.syntaxPattern,
    code: spec.code,
    lineExplanations: spec.lineNotes.map((n) => ({
      line: n.line,
      beginner: n.beginner,
      technical: n.technical,
    })),
    expectedOutput: spec.expectedOutput,
    internalExecution: {
      beginner: `Runs ${spec.title} from start to finish on sample server data and prints a clean report.`,
      technical: `Pipeline flow: ${spec.diagramTitle}.`,
    },
    realWorldExample: spec.realWorldExample,
    commonMistakes: [{ mistake: spec.mistake, fix: spec.fix }],
    bestPractices: [spec.bestPractice],
    summaryPoints: [
      spec.objective,
      'Keep your calculation rules separate from external databases or API connections.',
    ],
    interviewQA: [
      {
        question: `How does ${spec.title} handle bad or missing telemetry?`,
        answer: 'It checks inputs early with clear guard rules, Pandas cleaners, or parameterized SQL before printing or saving results.',
      },
    ],
    connectionToNext:
      spec.order < 10
        ? `Continue to Project ${spec.order + 1} to add the next practical tool to your Python automation toolkit.`
        : 'All 10 IT Operations projects complete! Open the Code Editor anytime to experiment and build your own tools.',
    glossaryTermIds: [spec.glossaryId],
    sandboxType: spec.sandboxType,
    architecture: {
      title: spec.diagramTitle,
      nodes: [
        { id: 'n1', label: spec.nodes[0], sublabel: 'Sample input', category: 'source', x: 20, y: 110, tooltip: 'Sample server input' },
        { id: 'n2', label: spec.nodes[1], sublabel: 'Python step', category: 'process', x: 265, y: 110, tooltip: 'Clean & read metrics' },
        { id: 'n3', label: spec.nodes[2], sublabel: 'Check / Group', category: 'data', x: 515, y: 110, tooltip: 'Apply alert or summary rules' },
        { id: 'n4', label: spec.nodes[3], sublabel: 'Final output', category: 'output', x: 750, y: 110, tooltip: 'Clean alert, JSON, or table' },
      ],
      edges: [
        { id: 'e1', source: 'n1', target: 'n2', label: 'read' },
        { id: 'e2', source: 'n2', target: 'n3', label: 'process' },
        { id: 'e3', source: 'n3', target: 'n4', label: 'output' },
      ],
      steps: [
        {
          id: `${spec.id}-s1`,
          title: 'Load & Check Sample Input',
          activeNodeIds: ['n1', 'n2'],
          activeEdgeIds: ['e1'],
          codeLines: [spec.lineNotes[0]?.line || 1],
          beginnerNote: `Loads the sample server data into ${spec.title} and checks each reading.`,
          technicalNote: 'Reads and prepares simulated infrastructure input.',
          variables: { project: spec.title, simulated_data: 'True' },
          glossaryTermId: spec.glossaryId,
        },
        {
          id: `${spec.id}-s2`,
          title: 'Apply Rules & Print Result',
          activeNodeIds: ['n3', 'n4'],
          activeEdgeIds: ['e2', 'e3'],
          codeLines: [spec.lineNotes[spec.lineNotes.length - 1]?.line || 1],
          beginnerNote: 'Runs the rules and prints the finished alerts, totals, or report.',
          technicalNote: 'Produces final structured output.',
          variables: { status: 'Complete' },
          consoleOutput: spec.expectedOutput,
        },
      ],
    },
    exercises: [
      {
        id: `ex-${spec.id}`,
        title: `Run & Extend: ${spec.title}`,
        type: 'code-challenge',
        difficulty: spec.difficulty,
        track: spec.track,
        prompt: spec.exercisePrompt,
        starterCode: spec.exerciseStarter,
        sampleInput: 'Simulated IT Ops fixture',
        solutionCode: spec.exerciseStarter,
        correctAnswer: spec.exerciseOutput,
        hint: 'Inspect the threshold or aggregation variable and run the snippet directly in the Code Editor.',
        explanation: 'Runs cleanly against simulated telemetry.',
        expectedOutput: spec.exerciseOutput,
      },
    ],
  };
}

const PROJECTS: ProjectSpec[] = [
  {
    id: 'm10-proj-cpu-monitor',
    order: 1,
    title: 'Project 01: CPU Utilization Monitor',
    subtitle: 'Average 4 CPU readings per server and flag sustained >85% spikes cleanly',
    objective: 'Calculate average and peak CPU per server to catch real overloads instead of tiny 1-second blips.',
    sourceFile: 'proj01_cpu_monitor.py',
    difficulty: 'Beginner',
    track: 'IT Operations',
    whatIsIt: 'A simple patrol script that checks 4 CPU readings per server and alerts only when the average stays high (>=85%) or peak hits 95%.',
    whyItMatters: 'Tiny 1-second CPU spikes happen all the time—checking the average prevents waking people up for false alarms.',
    syntaxPattern: 'avg = sum(samples) / len(samples)\nstatus = "CRITICAL" if avg >= 85 or max(samples) >= 95 else "OK"',
    code: `# Simulated infrastructure CPU telemetry
telemetry = {
    "web-01": [61.0, 64.5, 68.0, 63.0],
    "db-01": [88.0, 92.4, 95.1, 91.0],
    "cache-01": [78.0, 82.0, 80.5, 79.5],
}

for host, samples in telemetry.items():
    avg_cpu = sum(samples) / len(samples)
    peak_cpu = max(samples)
    state = "CRITICAL" if (avg_cpu >= 85 or peak_cpu >= 95) else "WARNING" if avg_cpu >= 75 else "OK"
    print(f"{host:10s} | Avg={avg_cpu:5.1f}% | Peak={peak_cpu:5.1f}% | {state}")`,
    lineNotes: [
      { line: 2, beginner: 'Dictionary storing 4 recent CPU readings for each server.', technical: 'Maps hostname -> float readings list.' },
      { line: 8, beginner: 'Loops through each server and calculates its average and peak CPU.', technical: 'Computes mean and max per host.' },
      { line: 11, beginner: 'Picks CRITICAL, WARNING, or OK and prints a neatly lined-up summary.', technical: 'Applies threshold rules and aligned f-string.' },
    ],
    expectedOutput: `web-01     | Avg= 64.1% | Peak= 68.0% | OK
db-01      | Avg= 91.6% | Peak= 95.1% | CRITICAL
cache-01   | Avg= 80.0% | Peak= 82.0% | WARNING`,
    realWorldExample: 'An hourly health check script scoring server CPU before paging the on-call engineer.',
    mistake: 'Alerting on a single momentary spike.',
    fix: 'Check both the rolling average (`avg_cpu`) and extreme peak (`peak_cpu`).',
    bestPractice: 'Format columns neatly (`{host:10s}`) so reports are easy to scan at a glance.',
    glossaryId: 'control-flow',
    sandboxType: 'fundamentals-trace',
    diagramTitle: 'CPU Readings -> Average & Peak -> Alert Rules -> Host Table',
    nodes: ['CPU Samples', 'Avg & Peak Math', '85% / 95% Rules', 'Host Alert Table'],
    exercisePrompt: 'Adjust the threshold or run the CPU monitor check for `worker-01` with samples `[89, 91, 90]`.',
    exerciseStarter: 'samples = [89, 91, 90]\navg = round(sum(samples)/len(samples), 1)\nprint("CRITICAL" if avg >= 85 else "OK", avg)',
    exerciseOutput: 'CRITICAL 90.0',
  },
  {
    id: 'm10-proj-memory-analysis',
    order: 2,
    title: 'Project 02: Memory Usage Analysis',
    subtitle: 'Use NumPy to calculate RAM % and spot steady upward memory leaks',
    objective: 'Compute memory % across servers and catch any server whose RAM climbs every single hour.',
    sourceFile: 'proj02_memory_analysis.py',
    difficulty: 'Intermediate',
    track: 'Data Analysis',
    whatIsIt: 'A NumPy grid checker that divides used RAM by total RAM and spots servers whose memory grows non-stop every hour (a memory leak).',
    whyItMatters: 'Memory leaks slowly crash apps—catching a steady upward climb early gives you hours to restart safely.',
    syntaxPattern: 'pct = (used_gb / total_gb) * 100\nslope = np.diff(mem_series) > 0',
    code: `import numpy as np

# Simulated GB RAM snapshots across 4 hours
hosts = ["web-01", "java-app-01", "db-01"]
used_gb = np.array([
    [10.2, 10.4, 10.1, 10.3],    # web-01 (stable)
    [22.0, 26.5, 31.0, 35.8],    # java-app-01 (leaking!)
    [52.0, 52.4, 52.1, 52.3],    # db-01 (high but stable)
])
capacity_gb = np.array([[32.0], [40.0], [64.0]])
pct = np.round((used_gb / capacity_gb) * 100, 1)

for idx, host in enumerate(hosts):
    growing = bool(np.all(np.diff(used_gb[idx]) > 0))
    print(f"{host:12s} | Latest={pct[idx, -1]:5.1f}% | LeakTrend={growing}")`,
    lineNotes: [
      { line: 5, beginner: '2D NumPy grid holding 4 hourly GB readings for 3 servers.', technical: 'float64 ndarray of shape (3, 4).' },
      { line: 10, beginner: 'Divides used GB by each server’s total RAM using Broadcasting.', technical: 'Divides (3, 4) by (3, 1) cleanly.' },
      { line: 14, beginner: 'Uses np.diff() to check if RAM went up every single hour in a row.', technical: 'Detects strictly rising memory leak trend.' },
    ],
    expectedOutput: `web-01       | Latest= 32.2% | LeakTrend=False
java-app-01  | Latest= 89.5% | LeakTrend=True
db-01        | Latest= 81.7% | LeakTrend=False`,
    realWorldExample: 'Catching a Java app memory leak hours before the server runs out of RAM and crashes.',
    mistake: 'Only alerting at 95% RAM and missing steady hourly climbs.',
    fix: 'Check both latest percentage AND consecutive upward steps (`np.diff() > 0`).',
    bestPractice: 'Store each server’s capacity in a `(N, 1)` array so NumPy divides the whole grid at once.',
    glossaryId: 'numpy-vectorization',
    sandboxType: 'numpy-metrics',
    diagramTitle: 'RAM Grid -> Broadcast Capacity % -> np.diff() Leak Check -> Alert',
    nodes: ['RAM Snapshots', 'Broadcast (3,1)', 'np.diff() Climb', 'Leak Flag'],
    exercisePrompt: 'Check if `[12.0, 14.5, 17.0, 19.8]` shows a strict upward leak trend using `np.diff()`.',
    exerciseStarter: 'import numpy as np\ns = np.array([12.0, 14.5, 17.0, 19.8])\nprint(bool(np.all(np.diff(s) > 0)))',
    exerciseOutput: 'True',
  },
  {
    id: 'm10-proj-server-availability',
    order: 3,
    title: 'Project 03: Server Availability Checker',
    subtitle: 'Check mixed servers with OOP objects and compute Fleet Uptime SLA %',
    objective: 'Sweep a list of device objects to see which are UP or DOWN and compute overall uptime %.',
    sourceFile: 'proj03_availability_checker.py',
    difficulty: 'Intermediate',
    track: 'IT Operations',
    whatIsIt: 'An Object-Oriented script using `AssetProbe` objects to print each device’s status and calculate total fleet uptime percentage.',
    whyItMatters: 'Teams report overall uptime % (like 99.9% SLA) alongside individual offline device alerts.',
    syntaxPattern: 'uptime_pct = (sum(a.is_up for a in fleet) / len(fleet)) * 100',
    code: `class AssetProbe:
    def __init__(self, host: str, up: bool, latency_ms: int):
        self.host = host
        self.is_up = up
        self.latency_ms = latency_ms

    def status(self) -> str:
        return f"UP ({self.latency_ms}ms)" if self.is_up else "DOWN (timeout)"

fleet = [
    AssetProbe("web-01", True, 14),
    AssetProbe("db-01", True, 22),
    AssetProbe("edge-fw-01", False, 0),
    AssetProbe("app-01", True, 18),
]

for node in fleet:
    print(f"{node.host:12s} -> {node.status()}")
uptime = (sum(1 for n in fleet if n.is_up) / len(fleet)) * 100
print(f"Fleet Availability SLA: {uptime:.1f}%")`,
    lineNotes: [
      { line: 1, beginner: 'Defines an AssetProbe blueprint holding host, up flag, and speed in ms.', technical: 'Class wrapping probe state and .status().' },
      { line: 10, beginner: 'Creates 4 device probes where edge-fw-01 is offline (False).', technical: 'List of AssetProbe objects.' },
      { line: 19, beginner: 'Counts how many are UP out of 4 and prints 75.0% availability.', technical: 'Calculates fleet uptime %.' },
    ],
    expectedOutput: `web-01       -> UP (14ms)
db-01        -> UP (22ms)
edge-fw-01   -> DOWN (timeout)
app-01       -> UP (18ms)
Fleet Availability SLA: 75.0%`,
    realWorldExample: 'An automated heartbeat check computing regional uptime every 5 minutes.',
    mistake: 'Dividing by zero if an empty server list arrives.',
    fix: 'Check `if not fleet: return 0.0` before dividing.',
    bestPractice: 'Keep error handling inside each probe so one offline server never stops checking the rest.',
    glossaryId: 'oop-polymorphism',
    sandboxType: 'oop-server',
    diagramTitle: 'Device List -> AssetProbe Objects -> Up/Down Check -> SLA 75.0%',
    nodes: ['Device List', 'AssetProbe()', 'Up / Timeout', 'SLA 75.0%'],
    exercisePrompt: 'Compute availability % for 5 servers where 4 are UP (`is_up=True`).',
    exerciseStarter: 'statuses = [True, True, False, True, True]\nsla = (sum(statuses) / len(statuses)) * 100\nprint(f"{sla:.1f}%")',
    exerciseOutput: '80.0%',
  },
  {
    id: 'm10-proj-log-parser',
    order: 4,
    title: 'Project 04: Log-File Parser',
    subtitle: 'Pull ERROR and WARN messages out of raw log lines cleanly with Regex',
    objective: 'Extract timestamps, service names, and messages from messy logs while skipping INFO noise.',
    sourceFile: 'proj04_log_parser.py',
    difficulty: 'Intermediate',
    track: 'Automation',
    whatIsIt: 'A Regex log parser that ignores routine INFO lines and broken lines, turning only real ERROR and WARN events into clean JSON.',
    whyItMatters: 'Plain-text logs cannot be filtered or charted in Excel or SQL until you pull out structured fields.',
    syntaxPattern: 'pat = re.compile(r"^(?P<ts>\\S+)\\s+(?P<level>ERROR|WARN)\\s+(?P<svc>\\S+):\\s+(?P<msg>.+)$")',
    code: `import re, json

PAT = re.compile(r"^(?P<ts>\\S+)\\s+(?P<level>ERROR|WARN)\\s+(?P<svc>\\S+):\\s+(?P<msg>.+)$")
logs = [
    "2026-12-16T06:10Z INFO nginx: healthcheck ok",
    "2026-12-16T06:11Z ERROR postgres: connection pool exhausted",
    "corrupt line missing fields",
    "2026-12-16T06:12Z WARN redis: memory hit 84%",
]

parsed = [m.groupdict() for line in logs if (m := PAT.search(line))]
print(json.dumps(parsed, indent=2))`,
    lineNotes: [
      { line: 3, beginner: 'Regex pattern that matches only ERROR and WARN lines cleanly.', technical: 'Pre-compiled pattern with named capture groups.' },
      { line: 11, beginner: 'Scans every line and collects matching dictionaries into parsed.', technical: 'Uses := walrus operator to skip non-matching lines.' },
    ],
    expectedOutput: `[
  {
    "ts": "2026-12-16T06:11Z",
    "level": "ERROR",
    "svc": "postgres",
    "msg": "connection pool exhausted"
  },
  {
    "ts": "2026-12-16T06:12Z",
    "level": "WARN",
    "svc": "redis",
    "msg": "memory hit 84%"
  }
]`,
    realWorldExample: 'Pulling important ERROR and WARN events out of huge web and database log files.',
    mistake: 'Using `.split(" ")` on log lines—which breaks error messages that contain spaces.',
    fix: 'Capture the entire trailing message with `(?P<msg>.+)$`.',
    bestPractice: 'Filter out noisy `INFO` lines right inside your Regex pattern.',
    glossaryId: 'pathlib-logging',
    sandboxType: 'venv-cli',
    diagramTitle: 'Raw Logs -> Named Regex -> Skip INFO -> Clean JSON',
    nodes: ['Log Lines', 're.compile()', 'ERROR/WARN Only', 'JSON Events'],
    exercisePrompt: 'Run the log parser and count how many ERROR/WARN events were extracted (`len(parsed)`).',
    exerciseStarter: 'import re\nPAT = re.compile(r"^(?P<level>ERROR|WARN)\\s+(?P<msg>.+)$")\nlogs = ["INFO ok", "ERROR disk full", "WARN high mem"]\nparsed = [m.groupdict() for l in logs if (m := PAT.search(l))]\nprint(len(parsed))',
    exerciseOutput: '2',
  },
  {
    id: 'm10-proj-alert-classifier',
    order: 5,
    title: 'Project 05: Alert Classifier',
    subtitle: 'Score alerts into P1, P2, or P3 based on CPU, disk, and Prod vs. Dev importance',
    objective: 'Combine CPU, disk, and environment tier to send alerts to the right team queue.',
    sourceFile: 'proj05_alert_classifier.py',
    difficulty: 'Intermediate',
    track: 'IT Operations',
    whatIsIt: 'A smart alert router that checks both resource usage and whether the server is live `Prod` or test `Dev` before picking P1, P2, or P3.',
    whyItMatters: 'A 94% spike on a test Dev machine is not an emergency, while 93% on a live Prod database should wake up On-Call immediately.',
    syntaxPattern: 'if tier == "Prod" and (cpu >= 90 or disk >= 95): return "P1"',
    code: `def classify_alert(host: str, tier: str, cpu: float, disk: float) -> dict:
    if tier == "Prod" and (cpu >= 90 or disk >= 95):
        priority, queue = "P1", "OnCall-Pager"
    elif cpu >= 85 or disk >= 85:
        priority, queue = "P2", "NOC-Triage"
    else:
        priority, queue = "P3", "Backlog"
    return {"host": host, "tier": tier, "priority": priority, "queue": queue}

alerts = [
    ("db-prod-01", "Prod", 93.0, 70.0),
    ("dev-box-02", "Dev", 94.0, 60.0),
    ("web-prod-04", "Prod", 78.0, 88.0),
]
for a in alerts:
    print(classify_alert(*a))`,
    lineNotes: [
      { line: 1, beginner: 'Function checking tier, CPU, and disk together to pick a priority.', technical: 'Pure classifier returning ticket dict.' },
      { line: 2, beginner: 'Only live Prod emergencies trigger P1 OnCall-Pager.', technical: 'Tier-weighted P1 rule.' },
      { line: 16, beginner: 'Tests 3 alerts and prints how Prod db gets P1 while Dev gets P2.', technical: 'Unpacks each tuple into classify_alert().' },
    ],
    expectedOutput: `{'host': 'db-prod-01', 'tier': 'Prod', 'priority': 'P1', 'queue': 'OnCall-Pager'}
{'host': 'dev-box-02', 'tier': 'Dev', 'priority': 'P2', 'queue': 'NOC-Triage'}
{'host': 'web-prod-04', 'tier': 'Prod', 'priority': 'P2', 'queue': 'NOC-Triage'}`,
    realWorldExample: 'Routing monitoring alerts automatically into the right ServiceNow team queue.',
    mistake: 'Treating test Dev boxes the exact same way as live Production servers.',
    fix: 'Check `tier == "Prod"` before sending P1 pages.',
    bestPractice: 'Keep alert rules inside a clean pure function so every case is easy to test.',
    glossaryId: 'control-flow',
    sandboxType: 'fundamentals-trace',
    diagramTitle: 'Alert Metrics -> Prod/Dev Check -> P1/P2/P3 -> Team Queue',
    nodes: ['Alert Event', 'Prod/Dev Check', 'Priority Rules', 'Team Queue'],
    exercisePrompt: 'Classify `("auth-prod-01", "Prod", 70.0, 96.0)` and verify priority is `P1`.',
    exerciseStarter: 'def classify(tier, cpu, disk):\n    return "P1" if tier == "Prod" and (cpu >= 90 or disk >= 95) else "P2"\nprint(classify("Prod", 70.0, 96.0))',
    exerciseOutput: 'P1',
  },
  {
    id: 'm10-proj-incident-report',
    order: 6,
    title: 'Project 06: Incident Report Generator',
    subtitle: 'Calculate average fix time (MTTR) and print a clean shift-handover summary',
    objective: 'Separate fixed tickets from open tickets and calculate Mean Time To Resolve (MTTR).',
    sourceFile: 'proj06_incident_report.py',
    difficulty: 'Intermediate',
    track: 'IT Operations',
    whatIsIt: 'Automates shift-handover notes by counting closed vs. still-open tickets and finding the average fix time (MTTR) in minutes.',
    whyItMatters: 'Saves engineers 20 minutes of manual note-writing at the end of every shift with zero math mistakes.',
    syntaxPattern: 'mttr = round(sum(durations) / len(durations), 1)',
    code: `incidents = [
    {"id": "INC-101", "host": "db-01", "status": "Resolved", "mins": 28},
    {"id": "INC-102", "host": "web-03", "status": "Resolved", "mins": 14},
    {"id": "INC-103", "host": "vpn-01", "status": "Open", "mins": 45},
]

resolved = [i for i in incidents if i["status"] == "Resolved"]
open_tix = [i for i in incidents if i["status"] != "Resolved"]
mttr = sum(i["mins"] for i in resolved) / len(resolved)

print(f"# Shift Handover Summary")
print(f"- Resolved: {len(resolved)} | MTTR: {mttr:.1f} mins")
print(f"- Open Tickets: {[i['id'] + ' (' + i['host'] + ')' for i in open_tix]}")`,
    lineNotes: [
      { line: 7, beginner: 'Splits the list into Resolved tickets and still-Open tickets.', technical: 'Partitions incidents using list comprehensions.' },
      { line: 9, beginner: 'Calculates average fix time (21.0 mins) across Resolved tickets.', technical: 'Computes MTTR over closed records only.' },
    ],
    expectedOutput: `# Shift Handover Summary
- Resolved: 2 | MTTR: 21.0 mins
- Open Tickets: ['INC-103 (vpn-01)']`,
    realWorldExample: 'Posting an automatic end-of-shift summary straight into Microsoft Teams or Slack.',
    mistake: 'Averaging still-open tickets into MTTR.',
    fix: 'Only calculate MTTR on tickets where `status == "Resolved"`.',
    bestPractice: 'List both the MTTR average and any still-open tickets clearly.',
    glossaryId: 'core-collections',
    sandboxType: 'oop-server',
    diagramTitle: 'Tickets -> Split Open/Closed -> MTTR Average -> Handover Note',
    nodes: ['Ticket List', 'Open vs Closed', 'MTTR Average', 'Handover Note'],
    exercisePrompt: 'Compute MTTR for resolved durations `[18, 24, 30]`.',
    exerciseStarter: 'durations = [18, 24, 30]\nprint(round(sum(durations) / len(durations), 1))',
    exerciseOutput: '24.0',
  },
  {
    id: 'm10-proj-csv-inventory',
    order: 7,
    title: 'Project 07: CSV Inventory Analyzer',
    subtitle: 'Clean duplicate rows and blank numbers in a CSV, then summarize by Environment',
    objective: 'Clean a raw CSV export and build an environment summary table with Pandas.',
    sourceFile: 'proj07_csv_inventory.py',
    difficulty: 'Intermediate',
    track: 'Data Analysis',
    whatIsIt: 'Loads a sample CSV inventory, drops old duplicate host rows, fills blank CPU cells with the median, and prints an environment summary.',
    whyItMatters: 'Turns messy exported spreadsheets into trustworthy team numbers in 4 lines of Python.',
    syntaxPattern: 'df.drop_duplicates(subset=["Hostname"], keep="last").groupby("Env", as_index=False)...',
    code: `import io, pandas as pd

csv_text = """Hostname,Env,CPU_Pct,Status
web-01,Prod,72.0,Running
web-01,Prod,88.0,Running
db-01,Prod,,Running
qa-01,Staging,41.0,Stopped
"""
df = pd.read_csv(io.StringIO(csv_text)).drop_duplicates(subset=["Hostname"], keep="last")
df["CPU_Pct"] = df["CPU_Pct"].fillna(df["CPU_Pct"].median())
summary = df.groupby("Env", as_index=False).agg(Hosts=("Hostname", "count"), Avg_CPU=("CPU_Pct", "mean"))
print(summary.to_string(index=False))`,
    lineNotes: [
      { line: 9, beginner: 'Reads CSV and keeps only the newest row per Hostname.', technical: 'Deduplicates keeping last row.' },
      { line: 10, beginner: 'Fills db-01’s blank CPU using the column median (64.5%).', technical: 'Fills NaN fairly with median.' },
      { line: 11, beginner: 'Counts hosts and averages CPU per Environment.', technical: 'Named groupby().agg() summary.' },
    ],
    expectedOutput: `    Env  Hosts  Avg_CPU
   Prod      2    76.25
Staging      1    41.00`,
    realWorldExample: 'Weekly server inventory cleanup and capacity report script.',
    mistake: 'Averaging rows before removing duplicate server entries.',
    fix: 'Run `.drop_duplicates(subset=["Hostname"], keep="last")` before `.groupby()`.',
    bestPractice: 'Check row counts before and after dropping duplicates.',
    glossaryId: 'nan-dedup',
    sandboxType: 'pandas-explorer',
    diagramTitle: 'Raw CSV -> Drop Duplicates -> Fill Blanks -> Env Summary',
    nodes: ['CSV Export', 'drop_duplicates', 'fillna(median)', 'Env Summary'],
    exercisePrompt: 'Run `df["Status"].value_counts()` on the deduplicated inventory.',
    exerciseStarter: 'import pandas as pd\ndf = pd.DataFrame({"Status": ["Running", "Running", "Stopped"]})\nprint(df["Status"].value_counts().to_dict())',
    exerciseOutput: "{'Running': 2, 'Stopped': 1}",
  },
  {
    id: 'm10-proj-excel-automation',
    order: 8,
    title: 'Project 08: Excel Reporting Automation',
    subtitle: 'Prepare All_Servers, High_CPU_Alerts, and Env_Summary tabs for a multi-sheet .xlsx file',
    objective: 'Split one DataFrame into three clear views ready for multi-tab Excel export.',
    sourceFile: 'proj08_excel_automation.py',
    difficulty: 'Intermediate',
    track: 'Automation',
    whatIsIt: 'Prepares three separate DataFrames (`All_Servers`, `High_CPU_Alerts`, `Env_Summary`) ready to write into one formatted Excel workbook.',
    whyItMatters: 'Saves teams from manually filtering and copying tabs into weekly leadership Excel files.',
    syntaxPattern: 'with pd.ExcelWriter("weekly_ops.xlsx", engine="openpyxl") as w:\n    df.to_excel(w, sheet_name="All_Servers", index=False)',
    code: `import pandas as pd

df = pd.DataFrame([
    {"Hostname": "web-01", "Env": "Prod", "CPU_Pct": 78.0},
    {"Hostname": "db-01", "Env": "Prod", "CPU_Pct": 94.5},
    {"Hostname": "dev-01", "Env": "Dev", "CPU_Pct": 24.0},
])
alerts = df[df["CPU_Pct"] >= 85]
summary = df.groupby("Env", as_index=False).agg(Count=("Hostname", "count"), Peak=("CPU_Pct", "max"))

sheets = {"All_Servers": df, "High_CPU_Alerts": alerts, "Env_Summary": summary}
for name, table in sheets.items():
    print(f"Prepared Sheet [{name}] -> {len(table)} rows")`,
    lineNotes: [
      { line: 8, beginner: 'Pulls out servers at 85% CPU or higher for the Alerts tab.', technical: 'Filters alert rows.' },
      { line: 11, beginner: 'Pairs tab names with each DataFrame ready for ExcelWriter.', technical: 'Builds dictionary of 3 sheets.' },
    ],
    expectedOutput: `Prepared Sheet [All_Servers] -> 3 rows
Prepared Sheet [High_CPU_Alerts] -> 1 rows
Prepared Sheet [Env_Summary] -> 2 rows`,
    realWorldExample: 'Building weekly 3-tab Excel reports automatically every Monday morning.',
    mistake: 'Calling `.to_excel()` multiple times without `ExcelWriter`.',
    fix: 'Write every tab inside one `with pd.ExcelWriter(...) as writer:` block.',
    bestPractice: 'Always include a clean summary tab alongside raw data.',
    glossaryId: 'db-pandas-excel',
    sandboxType: 'sql-pipeline',
    diagramTitle: 'DataFrame -> Filter & Group -> 3-Tab Map -> .xlsx Workbook',
    nodes: ['Server Table', 'Filter & Group', 'Sheet Map', '.xlsx Output'],
    exercisePrompt: 'Print the total row count across all 3 prepared sheets.',
    exerciseStarter: 'counts = [3, 1, 2]\nprint("Total exported rows:", sum(counts))',
    exerciseOutput: 'Total exported rows: 6',
  },
  {
    id: 'm10-proj-flask-webhook',
    order: 9,
    title: 'Project 09: Flask Incident Webhook API',
    subtitle: 'Check incoming alert JSON, assign P1/P2 priority, and send to a ServiceNow helper stub',
    objective: 'Validate webhook JSON cleanly and keep external ticketing tools in a separate helper function.',
    sourceFile: 'proj09_flask_webhook.py',
    difficulty: 'Advanced',
    track: 'Automation',
    whatIsIt: 'A webhook handler that checks incoming alert JSON (sending 400 if incomplete), picks P1/P2 priority, and passes the ticket to a clean ServiceNow stub.',
    whyItMatters: 'Keeping ServiceNow or Jira calls inside a small separate helper function makes your API super easy to test offline.',
    syntaxPattern: '@app.route("/api/v1/webhook", methods=["POST"])\ndef webhook(): ...',
    code: `# Modular Optional Adapter Stubs + Webhook Handler
def send_to_servicenow_stub(ticket: dict) -> str:
    # Simulated adapter stub (replace with requests.post in production)
    return f"SNOW-{ticket['host'].upper()}-001"

def handle_alert_webhook(payload: dict) -> tuple[int, dict]:
    if not payload or "host" not in payload or "cpu" not in payload:
        return 400, {"error": "Missing 'host' or 'cpu'"}
    cpu = float(payload["cpu"])
    priority = "P1" if cpu >= 90 else "P2"
    ticket = {"host": payload["host"], "cpu": cpu, "priority": priority}
    ticket["external_ref"] = send_to_servicenow_stub(ticket)
    return 201, ticket

print(handle_alert_webhook({"host": "db-01", "cpu": 94.2}))`,
    lineNotes: [
      { line: 2, beginner: 'Clean placeholder function showing where a real ServiceNow API call plugs in.', technical: 'Modular external adapter stub.' },
      { line: 6, beginner: 'Checks payload (400 if incomplete), picks P1/P2, and returns 201 receipt.', technical: 'Pure testable webhook function.' },
    ],
    expectedOutput: `(201, {'host': 'db-01', 'cpu': 94.2, 'priority': 'P1', 'external_ref': 'SNOW-DB-01-001'})`,
    realWorldExample: 'Test live GET and POST alert messages right inside the `Try It` Flask API Simulator.',
    mistake: 'Mixing raw `requests.post(...)` SaaS calls directly inside threshold code.',
    fix: 'Put external API calls in small helper adapters so offline tests always pass.',
    bestPractice: 'Return HTTP 201 with an external ticket ID for clear audit tracking.',
    glossaryId: 'flask-rest-api',
    sandboxType: 'flask-api',
    diagramTitle: 'Alert Webhook -> Check JSON (400) -> Priority P1 -> Adapter + 201',
    nodes: ['Alert Webhook', 'JSON Check (400)', 'P1 Priority', 'Adapter + 201'],
    exercisePrompt: 'Test `handle_alert_webhook({"host": "web-01"})` and confirm it returns status `400`.',
    exerciseStarter: 'def handle(p):\n    return (400, {"error": "bad"}) if "cpu" not in p else (201, p)\nprint(handle({"host": "web-01"}))',
    exerciseOutput: "(400, {'error': 'bad'})",
  },
  {
    id: 'm10-proj-sql-pipeline',
    order: 10,
    title: 'Project 10: SQL Reporting Pipeline & Adapters',
    subtitle: 'Full pipeline: VMware sample data -> SQLite table -> pd.read_sql_query() -> Alert list',
    objective: 'Connect database saving, Pandas querying, and clean company tool adapters into one neat workflow.',
    sourceFile: 'proj10_sql_pipeline.py',
    difficulty: 'Advanced',
    track: 'IT Operations',
    whatIsIt: 'Saves sample VMware host metrics into SQLite, queries hot hosts (>=80%) straight into Pandas with `pd.read_sql_query()`, and formats LogicMonitor alert lines.',
    whyItMatters: 'Shows how real automation teams connect data sources, databases, Pandas, and alerts without writing messy spaghetti code.',
    syntaxPattern: 'df = pd.read_sql_query("SELECT * FROM telemetry WHERE cpu >= ?", conn, params=(80,))',
    code: `import sqlite3
import pandas as pd

# Optional Enterprise Adapter Stubs (Simulated Telemetry)
def fetch_vmware_hosts_stub():
    return [("esxi-db-01", "Prod", 93.4), ("esxi-web-01", "Prod", 68.0), ("esxi-qa-01", "Staging", 86.0)]

def fetch_logicmonitor_alerts_stub(df: pd.DataFrame) -> list[str]:
    return [f"LM-ALERT:{row.host}:{row.cpu}%" for row in df.itertuples() if row.cpu >= 85]

with sqlite3.connect(":memory:") as conn:
    conn.execute("CREATE TABLE telemetry (host TEXT, env TEXT, cpu REAL)")
    conn.executemany("INSERT INTO telemetry VALUES (?, ?, ?)", fetch_vmware_hosts_stub())
    hot_df = pd.read_sql_query("SELECT host, env, cpu FROM telemetry WHERE cpu >= ? ORDER BY cpu DESC", conn, params=(80.0,))

print(hot_df.to_string(index=False))
print("LogicMonitor Triggers:", fetch_logicmonitor_alerts_stub(hot_df))`,
    lineNotes: [
      { line: 5, beginner: 'Sample VMware adapter returning 3 host telemetry tuples.', technical: 'Modular input source stub.' },
      { line: 8, beginner: 'Sample LogicMonitor helper formatting alert tags for hosts >= 85%.', technical: 'Downstream alert formatter stub.' },
      { line: 12, beginner: 'Saves hosts into SQLite and queries >= 80% straight into a Pandas table.', technical: 'Parameterized pd.read_sql_query() pipeline.' },
    ],
    expectedOutput: `      host     env  cpu
esxi-db-01    Prod 93.4
esxi-qa-01 Staging 86.0
LogicMonitor Triggers: ['LM-ALERT:esxi-db-01:93.4%', 'LM-ALERT:esxi-qa-01:86.0%']`,
    realWorldExample: 'Full SQL -> Pandas -> Multi-Tab Excel pipeline runnable inside the `Try It` Simulator.',
    mistake: 'Mixing API calls, raw SQL, and Excel formatting inside one giant 500-line script.',
    fix: 'Separate input helpers, database saving, and Pandas reporting into clean functions.',
    bestPractice: 'Keep sample stubs easy to swap out for real API clients later.',
    glossaryId: 'db-pandas-excel',
    sandboxType: 'sql-pipeline',
    diagramTitle: 'VMware Stub -> SQLite DB -> pd.read_sql_query() -> Alert List',
    nodes: ['VMware Stub', 'SQLite Table', 'pd.read_sql_query()', 'Alerts & Table'],
    exercisePrompt: 'Modify the SQL parameter from `80.0` to `90.0` to verify only `esxi-db-01` triggers.',
    exerciseStarter: 'import sqlite3, pandas as pd\nwith sqlite3.connect(":memory:") as c:\n    c.execute("CREATE TABLE t (host TEXT, cpu REAL)")\n    c.executemany("INSERT INTO t VALUES (?, ?)", [("db-01", 93.4), ("qa-01", 86.0)])\n    df = pd.read_sql_query("SELECT * FROM t WHERE cpu >= ?", c, params=(90.0,))\nprint(list(df["host"]))',
    exerciseOutput: "['db-01']",
  },
];

export const MODULE_10: PythonModule = {
  id: 'module-10',
  number: 10,
  slug: 'real-world-python-projects',
  title: 'Real-World Python Projects',
  shortTitle: '10 Ops Projects',
  tagline: '10 complete real-world IT projects: monitors, log parsers, alert routers, CSV/Excel & SQL pipelines.',
  description:
    'Put everything you learned into practice across 10 guided Python automation projects using safe sample server data and clean, modular helper functions.',
  difficulty: 'Advanced',
  track: 'IT Operations',
  estimatedTime: '3 hrs',
  accentColor: '#F43F5E',
  spineColor: '#E11D48',
  iconName: 'Rocket',
  phase: 'Automation & Projects',
  sourceFiles: ['proj01_cpu_monitor.py ... proj10_sql_pipeline.py'],
  objectives: [
    'Build CPU, Memory, Availability, Log Parser, Alert Classifier, and Shift Handover scripts',
    'Run CSV Inventory, Excel Multi-Tab, Flask Webhook API, and SQL Reporting pipelines',
    'Connect clean modular stubs for ServiceNow, LogicMonitor, and VMware integrations',
  ],
  lessons: [
    ...PROJECTS.map(buildProjectLesson),
    buildProjectLesson({
      id: 'm10-enterprise-oauth-deepdive',
      order: 11,
      title: 'Enterprise Live Auth Connectors (Deep Dive)',
      subtitle: 'Refreshing OAuth2 login tokens and paging through large live REST APIs',
      objective: 'Preview how live company connectors refresh OAuth2 tokens and fetch multi-page API results.',
      sourceFile: 'coming_soon_enterprise_adapters.py',
      difficulty: 'Advanced',
      track: 'Automation',
      comingSoon: true,
      whatIsIt: 'A preview showing how live ServiceNow, LogicMonitor, and VMware connectors refresh OAuth2 tokens and read paginated REST APIs.',
      whyItMatters: 'Real company APIs split thousands of servers across pages and expire access tokens every 30 minutes.',
      syntaxPattern: '# Preview of modular ServiceNow / LogicMonitor / VMware connector contract',
      code: `# Upcoming Deep-Dive Preview (Coming Soon)
ADAPTERS = ["ServiceNow Incident REST", "LogicMonitor HMAC Collector", "VMware vSphere Session"]
for adapter in ADAPTERS:
    print(f"Adapter Stub Ready: {adapter}")`,
      lineNotes: [
        { line: 2, beginner: 'Lists the 3 enterprise connector blueprints included as stubs in Module 10.', technical: 'Lists modular SaaS/hypervisor connectors.' },
      ],
      expectedOutput: `Adapter Stub Ready: ServiceNow Incident REST
Adapter Stub Ready: LogicMonitor HMAC Collector
Adapter Stub Ready: VMware vSphere Session`,
      realWorldExample: 'Swapping sample project stubs for live ServiceNow, VMware, or LogicMonitor APIs in production.',
      mistake: 'Pasting temporary API tokens straight into script files.',
      fix: 'Use dedicated token-refresh helpers fed by environment variables.',
      bestPractice: 'Always loop through API pages safely and retry gently if the network blips.',
      glossaryId: 'flask-rest-api',
      sandboxType: 'flask-api',
      diagramTitle: 'Env Keys -> Token Helper -> Paged REST -> Clean Server Data',
      nodes: ['Env Keys', 'Token Helper', 'REST Adapter', 'Ops Pipeline'],
      exercisePrompt: 'Run the preview script listing all 3 enterprise adapter blueprints.',
      exerciseStarter: 'adapters = ["ServiceNow", "LogicMonitor", "VMware"]\nprint(", ".join(adapters))',
      exerciseOutput: 'ServiceNow, LogicMonitor, VMware',
    }),
  ],
  quiz: [
    {
      id: 'q-m10-1',
      kind: 'mcq',
      difficulty: 'Advanced',
      track: 'IT Operations',
      question: 'Why should IT Ops scripts isolate external tools (ServiceNow, LogicMonitor, VMware) behind small adapter functions instead of calling `requests.post` directly inside threshold logic?',
      options: [
        'So threshold & classification logic stays testable with simulated data and connectors can be swapped cleanly.',
        'Because Flask forbids calling `requests`.',
        'Because Python cannot import `requests` inside functions.',
        'It makes the file smaller on disk.',
      ],
      correctIndex: 0,
      beginnerExplanation: 'Clean adapter boundaries let you test alert rules offline and swap simulated fixtures for real APIs seamlessly.',
      technicalExplanation: 'Hexagonal/adapter separation decouples domain logic from external transport/authentication side effects.',
    },
    {
      id: 'q-m10-2',
      kind: 'fill-blank',
      difficulty: 'Advanced',
      track: 'Data Analysis',
      question: 'Fill in the Pandas method name used to execute a parameterized SQL SELECT query and return a DataFrame directly:',
      codeSnippet: 'df = pd.______(sql, conn, params=(80.0,))',
      options: ['read_sql_query', 'read_csv', 'to_sql', 'read_json'],
      correctIndex: 0,
      fillBlankAnswer: 'read_sql_query',
      beginnerExplanation: '`pd.read_sql_query()` executes parameterized SQL on an open connection and returns a DataFrame.',
      technicalExplanation: '`pandas.read_sql_query(sql, con, params=...)` streams bound query results straight into columnar DataFrame memory.',
    },
  ],
};
