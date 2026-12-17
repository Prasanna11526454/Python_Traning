import { useEffect, useMemo, useRef, useState } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  Check,
  Code2,
  Copy,
  Download,
  Eraser,
  FileCode2,
  Lightbulb,
  Moon,
  Play,
  RotateCcw,
  Sun,
  Terminal,
  Type,
  Variable,
} from 'lucide-react';
import { executePythonInBrowser, PyodideExecutionResult } from '@/src/utils/pyodideRunner';
import {
  PYTHON_EDITOR_THEMES,
  PYTHON_MONACO_OPTIONS,
  setupMonacoPython,
} from '@/src/utils/monacoPythonSetup';
import {
  buildLiveTraceFromPyodide,
  LiveTraceResult,
  tracePythonCodeLocally,
} from '@/src/utils/livePythonTracer';
import { getBeginnerErrorTip } from '@/src/utils/pythonHelpers';
import { LiveExecutionFlowPanel, LiveFlowSpeed } from '@/src/components/LiveExecutionFlowPanel';

interface StarterTemplate {
  id: string;
  label: string;
  filename: string;
  description: string;
  code: string;
}

const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'it-health',
    label: 'IT Server Health Check',
    filename: 'server_health_check.py',
    description: 'Check simulated production CPU & memory thresholds and print structured status alerts.',
    code: `# Simulated IT Operations Server Health Check
servers = [
    {"host": "web-prod-01", "cpu": 42.5, "mem": 61.0, "up": True},
    {"host": "db-prod-01",  "cpu": 93.2, "mem": 88.4, "up": True},
    {"host": "cache-02",    "cpu": 18.0, "mem": 34.0, "up": False},
]

alerts = []
for srv in servers:
    if not srv["up"]:
        severity = "P1-DOWN"
    elif srv["cpu"] >= 90 or srv["mem"] >= 85:
        severity = "P1-HIGH-LOAD"
    elif srv["cpu"] >= 75:
        severity = "P2-WARNING"
    else:
        severity = "OK"

    print(f"[{severity:12}] {srv['host']} | CPU={srv['cpu']}% | MEM={srv['mem']}%")
    if severity != "OK":
        alerts.append({"host": srv["host"], "severity": severity})

print(f"\\nActive alerts: {len(alerts)}")
`,
  },
  {
    id: 'log-parser',
    label: 'Log Parser',
    filename: 'syslog_parser.py',
    description: 'Extract timestamp, host, status, and latency from raw system logs using regex.',
    code: `import re

raw_logs = [
    "2026-12-16T07:05:11Z host=api-01 status=200 latency=42ms",
    "2026-12-16T07:05:14Z host=auth-02 status=503 latency=1290ms",
    "2026-12-16T07:05:18Z host=db-01 status=500 latency=845ms",
    "2026-12-16T07:05:22Z host=api-01 status=200 latency=39ms",
]

pattern = re.compile(r"host=(?P<host>\\S+)\\s+status=(?P<status>\\d+)\\s+latency=(?P<ms>\\d+)ms")
errors = []

for line in raw_logs:
    match = pattern.search(line)
    if not match:
        continue
    host = match.group("host")
    status = int(match.group("status"))
    latency_ms = int(match.group("ms"))
    if status >= 500:
        errors.append((host, status, latency_ms))

print(f"Scanned lines: {len(raw_logs)}")
print(f"HTTP 5xx incidents: {len(errors)}")
for host, code, ms in errors:
    print(f" -> {host} returned {code} in {ms}ms")
`,
  },
  {
    id: 'pandas-demo',
    label: 'Pandas DataFrame Demo',
    filename: 'pandas_cmdb_demo.py',
    description: 'Clean simulated server inventory rows and summarize CPU averages by environment.',
    code: `import io
import pandas as pd

csv_data = """Hostname,Env,CPU_Pct,Status
web-01,Prod,72.5,Running
db-01,Prod,94.0,Running
db-01,Prod,94.0,Running
qa-01,Staging,41.0,Running
dev-02,Dev,,Stopped
"""

df = pd.read_csv(io.StringIO(csv_data)).drop_duplicates(subset=["Hostname"])
df["CPU_Pct"] = df["CPU_Pct"].fillna(df["CPU_Pct"].median())

summary = df.groupby("Env", as_index=False).agg(
    Host_Count=("Hostname", "count"),
    Avg_CPU=("CPU_Pct", "mean"),
    Peak_CPU=("CPU_Pct", "max"),
)

print("=== Cleaned Inventory ===")
print(df.to_string(index=False))
print("\\n=== Environment Summary ===")
print(summary.to_string(index=False))
`,
  },
  {
    id: 'sqlite-demo',
    label: 'SQLite Query Demo',
    filename: 'sqlite_telemetry_demo.py',
    description: 'Create an in-memory SQLite table, insert telemetry rows, and run parameterized SQL.',
    code: `import sqlite3

with sqlite3.connect(":memory:") as conn:
    conn.execute("""
        CREATE TABLE server_metrics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            hostname TEXT NOT NULL,
            env TEXT NOT NULL,
            cpu_pct REAL NOT NULL
        )
    """)

    rows = [
        ("web-prod-01", "Prod", 64.5),
        ("db-prod-01", "Prod", 93.8),
        ("cache-prod-01", "Prod", 88.1),
        ("qa-app-01", "Staging", 31.2),
    ]
    conn.executemany(
        "INSERT INTO server_metrics (hostname, env, cpu_pct) VALUES (?, ?, ?)",
        rows,
    )

    threshold = 80.0
    hot_hosts = conn.execute(
        "SELECT hostname, env, cpu_pct FROM server_metrics WHERE cpu_pct >= ? ORDER BY cpu_pct DESC",
        (threshold,),
    ).fetchall()

print(f"Hosts >= {threshold}% CPU:")
for host, env, cpu in hot_hosts:
    print(f" - {host} ({env}): {cpu}%")
`,
  },
  {
    id: 'blank',
    label: 'Blank Script',
    filename: 'script.py',
    description: 'Start from an empty Python 3 file and experiment freely.',
    code: `# Write your Python 3 code below and click Run Code
print("Hello from Python World Code Editor!")
`,
  },
];

const FONT_SIZES = [12, 14, 16, 18] as const;

const FLOW_INTERVAL_MS: Record<LiveFlowSpeed, number> = {
  0.5: 2200,
  1: 1150,
  2: 550,
};

export function CodeEditorPage() {
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
  const decorationsRef = useRef<string[]>([]);
  const shouldRevealFlowLineRef = useRef(false);
  const [editorReady, setEditorReady] = useState(false);

  const [templateId, setTemplateId] = useState<string>(STARTER_TEMPLATES[0].id);
  const [code, setCode] = useState<string>(STARTER_TEMPLATES[0].code);
  const [fontSize, setFontSize] = useState<number>(14);
  const [editorTheme, setEditorTheme] = useState<'light' | 'dark'>('light');
  const [copied, setCopied] = useState(false);
  const [execState, setExecState] = useState<'idle' | 'running' | 'done'>('idle');
  const [execResult, setExecResult] = useState<PyodideExecutionResult | null>(null);

  const [showLiveFlow, setShowLiveFlow] = useState(true);
  const [flowCollapsed, setFlowCollapsed] = useState(false);
  const [flowStepIndex, setFlowStepIndex] = useState(0);
  const [flowPlaying, setFlowPlaying] = useState(false);
  const [flowSpeed, setFlowSpeed] = useState<LiveFlowSpeed>(1);
  const [traceResult, setTraceResult] = useState<LiveTraceResult>(() =>
    tracePythonCodeLocally(STARTER_TEMPLATES[0].code)
  );

  const activeTemplate = useMemo(
    () => STARTER_TEMPLATES.find((t) => t.id === templateId) || STARTER_TEMPLATES[0],
    [templateId]
  );

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    setupMonacoPython(monaco);
    setEditorReady(true);
  };

  // Recompute instant trace whenever editor code changes (debounced 180ms)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextTrace = tracePythonCodeLocally(code);
      setTraceResult(nextTrace);
      setFlowPlaying(false);
      setFlowStepIndex((prev) => {
        if (nextTrace.steps.length === 0) return 0;
        return Math.min(prev, nextTrace.steps.length - 1);
      });
    }, 180);

    return () => window.clearTimeout(timer);
  }, [code]);

  // Playback timer for Live Execution Flow
  useEffect(() => {
    if (!flowPlaying || !showLiveFlow || flowCollapsed) return;
    if (traceResult.steps.length === 0) {
      setFlowPlaying(false);
      return;
    }

    const timer = window.setInterval(() => {
      setFlowStepIndex((prev) => {
        if (prev >= traceResult.steps.length - 1) {
          setFlowPlaying(false);
          return prev;
        }
        shouldRevealFlowLineRef.current = true;
        return prev + 1;
      });
    }, FLOW_INTERVAL_MS[flowSpeed]);

    return () => window.clearInterval(timer);
  }, [flowPlaying, flowSpeed, showLiveFlow, flowCollapsed, traceResult.steps.length]);

  // Highlight active executing line inside Monaco Editor
  const activeFlowLine =
    showLiveFlow && traceResult.steps.length > 0
      ? traceResult.steps[Math.min(flowStepIndex, traceResult.steps.length - 1)]?.line ?? null
      : null;

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco || !editorReady) return;

    if (!activeFlowLine) {
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, []);
      return;
    }

    const newDecorations = [
      {
        range: new monaco.Range(activeFlowLine, 1, activeFlowLine, 1),
        options: {
          isWholeLine: true,
          className: editorTheme === 'light' ? 'bg-blue-500/12' : 'bg-[#38BDF8]/18',
          linesDecorationsClassName:
            editorTheme === 'light' ? 'border-l-2 border-blue-600' : 'border-l-2 border-[#38BDF8]',
        },
      },
    ];

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);
    if (shouldRevealFlowLineRef.current) {
      shouldRevealFlowLineRef.current = false;
      editor.revealLineInCenterIfOutsideViewport(activeFlowLine);
    }
  }, [activeFlowLine, editorReady, editorTheme]);

  const handleTemplateChange = (nextId: string) => {
    const found = STARTER_TEMPLATES.find((t) => t.id === nextId);
    if (!found) return;
    setTemplateId(nextId);
    setCode(found.code);
    setExecState('idle');
    setExecResult(null);
    setFlowPlaying(false);
    setFlowStepIndex(0);
  };

  const handleRun = async () => {
    setExecState('running');
    const result = await executePythonInBrowser(code);
    setExecResult(result);
    setExecState('done');

    if (result.traceFrames && result.traceFrames.length > 0) {
      setTraceResult(
        buildLiveTraceFromPyodide(code, result.traceFrames, {
          errorLine: result.errorLine,
          stderr: result.stderr,
          truncated: result.traceTruncated,
        })
      );
      shouldRevealFlowLineRef.current = true;
      setFlowPlaying(false);
      setFlowStepIndex(0);
    } else if (result.status === 'error') {
      setTraceResult((prev) => ({
        ...prev,
        errorLine: result.errorLine ?? prev.errorLine,
        errorMessage: result.stderr,
      }));
    }
  };

  const handleClear = () => {
    setCode('');
    setExecState('idle');
    setExecResult(null);
    editorRef.current?.focus();
  };

  const handleReset = () => {
    setCode(activeTemplate.code);
    setExecState('idle');
    setExecResult(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeTemplate.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const cycleFontSize = () => {
    const idx = FONT_SIZES.indexOf(fontSize as (typeof FONT_SIZES)[number]);
    const next = FONT_SIZES[(idx + 1) % FONT_SIZES.length];
    setFontSize(next);
  };

  const statusMeta = useMemo(() => {
    if (execState === 'running') {
      return {
        label: 'Running via Pyodide...',
        badgeClass: 'border-sky-200 bg-sky-50 text-sky-700',
      };
    }
    if (!execResult) {
      return {
        label: 'Ready',
        badgeClass: 'border-slate-200 bg-white text-slate-600',
      };
    }
    if (execResult.status === 'success') {
      return {
        label: `Executed in ${execResult.durationMs}ms`,
        badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      };
    }
    if (execResult.status === 'server-only') {
      return {
        label: `Server-Only Lib (${execResult.serverOnlyPackages?.join(', ')})`,
        badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
      };
    }
    return {
      label: `Error (${execResult.durationMs}ms)`,
      badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
    };
  }, [execState, execResult]);

  const variableEntries = useMemo(() => {
    if (!execResult || execResult.status !== 'success') return [];
    if (execResult.variableDetails && Object.keys(execResult.variableDetails).length > 0) {
      return Object.entries(execResult.variableDetails).map(([name, info]) => ({
        name,
        type: info.type,
        value: info.value,
      }));
    }
    return Object.entries(execResult.variables).map(([name, raw]) => ({
      name,
      type: 'object',
      value: raw,
    }));
  }, [execResult]);

  const isDarkCode = editorTheme === 'dark';

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1440px] space-y-5">
        {/* Page Header */}
        <div className="flex flex-col gap-4 border-b border-slate-200/90 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-blue-600">
              <Code2 className="h-4 w-4" />
              <span>Standalone Browser Python 3 IDE</span>
            </div>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900">
              Python <span className="gemini-gradient-text">Code Editor</span>
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              Write, test, and inspect real Python 3 scripts directly in your browser using Pyodide—complete with live stdout, tracebacks, and variable type diagnostics.
            </p>
          </div>

          <span
            className={`inline-flex w-fit items-center rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold shadow-sm ${statusMeta.badgeClass}`}
          >
            {statusMeta.label}
          </span>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex flex-wrap items-center gap-2.5">
            <label
              htmlFor="starter-template-select"
              className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              <FileCode2 className="h-3.5 w-3.5 text-blue-600" />
              <span>Template:</span>
            </label>
            <select
              id="starter-template-select"
              value={templateId}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none"
            >
              {STARTER_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.label}
                </option>
              ))}
            </select>
            <span className="hidden text-xs text-slate-500 xl:inline">
              {activeTemplate.description}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRun}
              disabled={execState === 'running' || !code.trim()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-emerald-700 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{execState === 'running' ? 'Running...' : 'Run Code'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-slate-50"
              title="Reset to selected starter template"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
              title="Clear editor"
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-slate-50"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download .py</span>
            </button>

            <button
              type="button"
              onClick={cycleFontSize}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-slate-50"
              title="Cycle editor font size"
            >
              <Type className="h-3.5 w-3.5 text-blue-600" />
              <span>{fontSize}px</span>
            </button>

              <button
                type="button"
                onClick={() => setShowLiveFlow((v) => !v)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  showLiveFlow
                    ? 'border-blue-300 bg-blue-50 text-[#1A73E8] hover:bg-blue-100/70'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50'
                }`}
                title="Show or hide side-by-side Live Execution Flow"
              >
                <Activity className="h-3.5 w-3.5" />
                <span>{showLiveFlow ? 'Live Flow On' : 'Show Live Flow'}</span>
              </button>

              <button
                type="button"
                onClick={() => setEditorTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-violet-300 hover:bg-slate-50"
                title="Toggle Light/Dark code pane"
              >
                {isDarkCode ? (
                  <Sun className="h-3.5 w-3.5 text-amber-500" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-violet-600" />
                )}
                <span>{isDarkCode ? 'Light Pane' : 'Dark Pane'}</span>
              </button>
            </div>
          </div>

          {/* Split IDE Layout: Editor Pane + Side-by-Side Live Execution Flow (or Diagnostics when Flow hidden) */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Left: Monaco Editor Pane */}
            <div
              className={`overflow-hidden rounded-2xl border ${
                showLiveFlow ? 'xl:col-span-6' : 'xl:col-span-7'
              } ${
                isDarkCode
                  ? 'border-[#334155] bg-[#111827] shadow-[0_10px_30px_rgba(2,6,23,0.35)]'
                  : 'border-[#E2E8F0] bg-[#FAFBFD] shadow-[0_8px_28px_rgba(15,23,42,0.05)]'
              }`}
            >
            <div
              className={`flex items-center justify-between border-b px-4 py-2.5 ${
                isDarkCode
                  ? 'border-[#334155] bg-[#1E293B]'
                  : 'border-[#E2E8F0] bg-[#F1F5F9]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`font-mono text-xs font-semibold ${
                    isDarkCode ? 'text-slate-100' : 'text-slate-800'
                  }`}
                >
                  {activeTemplate.filename}
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    isDarkCode
                      ? 'border-indigo-400/30 bg-indigo-500/15 text-indigo-200'
                      : 'border-indigo-200 bg-indigo-50 text-indigo-700'
                  }`}
                >
                  Python 3 · Autocomplete
                </span>
              </div>
              <span
                className={`font-mono text-[11px] ${
                  isDarkCode ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Tab / Enter to accept
              </span>
            </div>

            <div className="h-[520px] w-full">
              <Editor
                height="520px"
                defaultLanguage="python"
                value={code}
                onChange={(val) => setCode(val ?? '')}
                theme={PYTHON_EDITOR_THEMES[editorTheme]}
                onMount={handleMount}
                options={{
                  ...PYTHON_MONACO_OPTIONS,
                  fontSize,
                  renderLineHighlight: 'all',
                  padding: { top: 14, bottom: 14 },
                }}
              />
            </div>
          </div>

          {/* Right: Dedicated Side-by-Side Live Execution Flow Panel (when visible) */}
          {showLiveFlow && (
            <div className="xl:col-span-6">
              <LiveExecutionFlowPanel
                traceResult={traceResult}
                activeStepIndex={flowStepIndex}
                onChangeStepIndex={(idx) => {
                  shouldRevealFlowLineRef.current = true;
                  setFlowPlaying(false);
                  setFlowStepIndex(idx);
                }}
                isPlaying={flowPlaying}
                onTogglePlay={() => {
                  if (!flowPlaying && flowStepIndex >= traceResult.steps.length - 1) {
                    setFlowStepIndex(0);
                  }
                  shouldRevealFlowLineRef.current = true;
                  setFlowPlaying((p) => !p);
                }}
                speed={flowSpeed}
                onChangeSpeed={setFlowSpeed}
                onReset={() => {
                  shouldRevealFlowLineRef.current = true;
                  setFlowPlaying(false);
                  setFlowStepIndex(0);
                }}
                isCollapsed={flowCollapsed}
                onToggleCollapse={() => setFlowCollapsed((c) => !c)}
                onHide={() => {
                  setFlowPlaying(false);
                  setShowLiveFlow(false);
                }}
                runtimeResult={execResult}
              />
            </div>
          )}

          {/* Output & Diagnostics Pane: 3-column strip below when Live Flow is visible, or xl:col-span-5 beside Editor when hidden */}
          <div
            className={
              showLiveFlow
                ? 'grid grid-cols-1 gap-4 lg:grid-cols-3 xl:col-span-12'
                : 'flex flex-col gap-4 xl:col-span-5'
            }
          >
            {/* Server-Only Notice if external packages imported */}
            {execResult?.status === 'server-only' && (
              <div
                className={`rounded-2xl border p-4 text-xs shadow-xs ${
                  showLiveFlow ? 'lg:col-span-3' : ''
                } ${
                  isDarkCode
                    ? 'border-amber-500/35 bg-amber-950/35 text-amber-200'
                    : 'border-amber-200 bg-amber-50/90 text-amber-900'
                }`}
              >
                <div
                  className={`flex items-center gap-2 font-semibold ${
                    isDarkCode ? 'text-amber-300' : 'text-amber-800'
                  }`}
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                  <span>
                    Server-Only Library Detected ({execResult.serverOnlyPackages?.join(', ')})
                  </span>
                </div>
                <p
                  className={`mt-1.5 text-[11px] leading-relaxed ${
                    isDarkCode ? 'text-amber-200/90' : 'text-amber-800'
                  }`}
                >
                  Browser Python (Pyodide) supports pure Python, `sqlite3`, `pandas`, `numpy`, and `matplotlib`, but cannot open OS network sockets or native database/Excel server drivers directly. Run local scripts with `flask`, `pyodbc`, `mysql`, `openpyxl`, `seaborn`, or `requests` in your local Python `venv`.
                </p>
              </div>
            )}

            {/* Standard Output Console */}
            <div
              className={`rounded-2xl border p-4 ${
                isDarkCode
                  ? 'border-[#334155] bg-[#1E293B]'
                  : 'border-[#E2E8F0] bg-[#FAFBFD] shadow-[0_4px_16px_rgba(15,23,42,0.03)]'
              }`}
            >
              <div
                className={`flex items-center justify-between border-b pb-2.5 ${
                  isDarkCode ? 'border-[#334155]' : 'border-[#E2E8F0]'
                }`}
              >
                <div
                  className={`flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                    isDarkCode ? 'text-emerald-300' : 'text-emerald-700'
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Standard Output (stdout)</span>
                </div>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                    isDarkCode
                      ? 'border-[#334155] bg-[#111827] text-slate-300'
                      : 'border-[#E2E8F0] bg-white text-slate-600'
                  }`}
                >
                  {execResult ? `${execResult.durationMs}ms` : 'idle'}
                </span>
              </div>

              <motion.pre
                key={execResult ? `out-${execResult.durationMs}-${execResult.stdout}` : 'out-idle'}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.16 }}
                className={`mt-3 max-h-48 min-h-[96px] overflow-y-auto whitespace-pre-wrap rounded-xl border p-3 font-mono text-xs leading-relaxed ${
                  isDarkCode
                    ? 'border-[#334155] bg-[#111827] text-emerald-200'
                    : 'border-[#E2E8F0] bg-[#F1F5F9] text-slate-800'
                }`}
              >
                {execState === 'running'
                  ? 'Executing Python in browser (Pyodide)...'
                  : execResult?.status === 'success'
                  ? execResult.stdout || '(Program finished cleanly with no stdout output.)'
                  : execResult?.status === 'error'
                  ? execResult.stdout || '(Execution stopped due to an error. Inspect Error Console below.)'
                  : 'Click "Run Code" to execute real Python 3 and inspect stdout here.'}
              </motion.pre>
            </div>

            {/* Error / Traceback Console */}
            <div
              className={`rounded-2xl border p-4 ${
                execResult?.status === 'error'
                  ? isDarkCode
                    ? 'border-rose-500/40 bg-rose-950/35'
                    : 'border-rose-200 bg-rose-50/80'
                  : isDarkCode
                  ? 'border-[#334155] bg-[#1E293B]'
                  : 'border-[#E2E8F0] bg-[#FAFBFD] shadow-[0_4px_16px_rgba(15,23,42,0.03)]'
              }`}
            >
              <div
                className={`flex items-center justify-between border-b pb-2.5 ${
                  isDarkCode ? 'border-[#334155]' : 'border-[#E2E8F0]'
                }`}
              >
                <div
                  className={`flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                    execResult?.status === 'error'
                      ? isDarkCode
                        ? 'text-rose-300'
                        : 'text-rose-700'
                      : isDarkCode
                      ? 'text-slate-300'
                      : 'text-slate-600'
                  }`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Error / Traceback Console (stderr)</span>
                </div>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[10px] ${
                    execResult?.status === 'error'
                      ? isDarkCode
                        ? 'border-rose-500/40 bg-rose-950/60 text-rose-200'
                        : 'border-rose-200 bg-white text-rose-700'
                      : isDarkCode
                      ? 'border-[#334155] bg-[#111827] text-slate-400'
                      : 'border-[#E2E8F0] bg-white text-slate-500'
                  }`}
                >
                  {execResult?.status === 'error' ? 'traceback captured' : 'no errors'}
                </span>
              </div>

              {execResult?.status === 'error' && execResult.stderr && (() => {
                const tip = getBeginnerErrorTip(execResult.stderr);
                if (!tip) return null;
                return (
                  <div
                    className={`mt-3 rounded-xl border p-3 ${
                      isDarkCode
                        ? 'border-amber-500/35 bg-amber-950/40 text-amber-100'
                        : 'border-amber-200 bg-white text-slate-800'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-1.5 text-xs font-bold ${
                        isDarkCode ? 'text-amber-300' : 'text-amber-700'
                      }`}
                    >
                      <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                      <span>{tip.title}</span>
                    </div>
                    <p className={`mt-1 text-xs leading-relaxed ${isDarkCode ? 'text-amber-100/90' : 'text-slate-700'}`}>
                      {tip.tip}
                    </p>
                  </div>
                );
              })()}

              <pre
                className={`mt-3 max-h-40 min-h-[56px] overflow-y-auto whitespace-pre-wrap rounded-xl border p-3 font-mono text-xs leading-relaxed ${
                  execResult?.status === 'error'
                    ? isDarkCode
                      ? 'border-rose-500/30 bg-[#111827] text-rose-200'
                      : 'border-rose-200 bg-white text-rose-800'
                    : isDarkCode
                    ? 'border-[#334155] bg-[#111827] text-slate-400'
                    : 'border-[#E2E8F0] bg-[#F1F5F9] text-slate-500'
                }`}
              >
                {execResult?.status === 'error'
                  ? execResult.stderr
                  : 'Syntax and runtime tracebacks will appear here if an exception occurs.'}
              </pre>
            </div>

            {/* Live Variable Inspector */}
            <div
              className={`flex-1 rounded-2xl border p-4 ${
                isDarkCode
                  ? 'border-[#334155] bg-[#1E293B]'
                  : 'border-[#E2E8F0] bg-[#FAFBFD] shadow-[0_4px_16px_rgba(15,23,42,0.03)]'
              }`}
            >
              <div
                className={`flex items-center justify-between border-b pb-2.5 ${
                  isDarkCode ? 'border-[#334155]' : 'border-[#E2E8F0]'
                }`}
              >
                <div
                  className={`flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                    isDarkCode ? 'text-indigo-300' : 'text-indigo-700'
                  }`}
                >
                  <Variable className="h-3.5 w-3.5" />
                  <span>Live Variable Inspector</span>
                </div>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                    isDarkCode
                      ? 'border-[#334155] bg-[#111827] text-slate-300'
                      : 'border-[#E2E8F0] bg-white text-slate-600'
                  }`}
                >
                  {variableEntries.length} active
                </span>
              </div>

              <div className="mt-3 max-h-48 space-y-1.5 overflow-y-auto">
                {variableEntries.length === 0 ? (
                  <p className={`text-xs ${isDarkCode ? 'text-slate-400' : 'text-slate-500'}`}>
                    Run your script to inspect active top-level variables, data types, and current values.
                  </p>
                ) : (
                  variableEntries.map((item) => (
                    <div
                      key={item.name}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 font-mono text-xs ${
                        isDarkCode
                          ? 'border-[#334155] bg-[#111827]'
                          : 'border-[#E2E8F0] bg-[#F1F5F9]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`font-semibold ${
                            isDarkCode ? 'text-sky-300' : 'text-blue-700'
                          }`}
                        >
                          {item.name}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                            isDarkCode
                              ? 'border-indigo-400/30 bg-indigo-500/15 text-indigo-200'
                              : 'border-indigo-200 bg-indigo-50 text-indigo-700'
                          }`}
                        >
                          {item.type}
                        </span>
                      </div>
                      <span
                        className={`truncate ${
                          isDarkCode ? 'text-slate-200' : 'text-slate-800'
                        }`}
                        title={item.value}
                      >
                        {item.value}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
