import { useEffect, useMemo, useRef, useState } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Download,
  Moon,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Terminal,
  Variable,
} from 'lucide-react';
import { ExecutionStep, Lesson } from '@/src/types/curriculum';
import { executePythonInBrowser, PyodideExecutionResult } from '@/src/utils/pyodideRunner';
import { inferPythonType } from '@/src/utils/executionTracer';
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
import { LiveExecutionFlowPanel, LiveFlowSpeed } from '@/src/components/LiveExecutionFlowPanel';

const FLOW_INTERVAL_MS: Record<LiveFlowSpeed, number> = {
  0.5: 2200,
  1: 1150,
  2: 550,
};

interface CodeExplorerProps {
  lesson: Lesson;
  activeStep: ExecutionStep;
  selectedLine: number | null;
  onSelectLine: (line: number) => void;
}

export function CodeExplorer({
  lesson,
  activeStep,
  selectedLine,
  onSelectLine,
}: CodeExplorerProps) {
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
  const decorationsRef = useRef<string[]>([]);
  const shouldRevealFlowLineRef = useRef(false);
  const [editorReady, setEditorReady] = useState(false);

  const [codeValue, setCodeValue] = useState(lesson.code);
  const [editorTheme, setEditorTheme] = useState<'light' | 'dark'>('light');
  const [copied, setCopied] = useState(false);
  const [execState, setExecState] = useState<'idle' | 'running' | 'done'>('idle');
  const [execResult, setExecResult] = useState<PyodideExecutionResult | null>(null);

  const [showLiveFlow, setShowLiveFlow] = useState(true);
  const [flowCollapsed, setFlowCollapsed] = useState(false);
  const [flowStepIndex, setFlowStepIndex] = useState(0);
  const [flowPlaying, setFlowPlaying] = useState(false);
  const [flowSpeed, setFlowSpeed] = useState<LiveFlowSpeed>(1);
  const [flowHighlighted, setFlowHighlighted] = useState(false);
  const [traceResult, setTraceResult] = useState<LiveTraceResult>(() =>
    tracePythonCodeLocally(lesson.code)
  );

  const prevVarsRef = useRef<Record<string, string>>({});
  const [prevVarMap, setPrevVarMap] = useState<Record<string, string>>({});
  const [changedVars, setChangedVars] = useState<string[]>([]);

  // Reset editor code & live execution result when changing lessons
  useEffect(() => {
    setCodeValue(lesson.code);
    setExecState('idle');
    setExecResult(null);
    setFlowPlaying(false);
    setFlowHighlighted(false);
    setFlowStepIndex(0);
    setTraceResult(tracePythonCodeLocally(lesson.code));
  }, [lesson.id, lesson.code]);

  // Recompute instant trace whenever user edits code in the lesson editor
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextTrace = tracePythonCodeLocally(codeValue);
      setTraceResult(nextTrace);
      setFlowPlaying(false);
      setFlowStepIndex((prev) => {
        if (nextTrace.steps.length === 0) return 0;
        return Math.min(prev, nextTrace.steps.length - 1);
      });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [codeValue]);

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
        setFlowHighlighted(true);
        return prev + 1;
      });
    }, FLOW_INTERVAL_MS[flowSpeed]);
    return () => window.clearInterval(timer);
  }, [flowPlaying, flowSpeed, showLiveFlow, flowCollapsed, traceResult.steps.length]);

  const activeFlowLine =
    showLiveFlow && flowHighlighted && traceResult.steps.length > 0
      ? traceResult.steps[Math.min(flowStepIndex, traceResult.steps.length - 1)]?.line ?? null
      : null;

  const activeLines = useMemo(() => {
    if (activeFlowLine !== null) return [activeFlowLine];
    if (selectedLine !== null) return [selectedLine];
    return activeStep?.codeLines || [];
  }, [activeFlowLine, selectedLine, activeStep]);

  const activeExplanation = useMemo(() => {
    const targetLine = selectedLine ?? activeStep?.codeLines?.[0];
    if (!targetLine) return null;
    const exact = lesson.lineExplanations.find((le) => le.line === targetLine);
    if (exact) return exact;
    return lesson.lineExplanations.find((le) => activeStep?.codeLines.includes(le.line)) || null;
  }, [selectedLine, activeStep, lesson.lineExplanations]);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    setupMonacoPython(monaco);
    setEditorReady(true);

    editor.onMouseDown((e) => {
      if (e.target.position?.lineNumber) {
        setFlowHighlighted(false);
        onSelectLine(e.target.position.lineNumber);
      }
    });
  };

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco || !editorReady) return;

    const newDecorations = activeLines.map((ln) => ({
      range: new monaco.Range(ln, 1, ln, 1),
      options: {
        isWholeLine: true,
        className: editorTheme === 'light' ? 'bg-blue-500/15' : 'bg-[#38BDF8]/18',
        linesDecorationsClassName:
          editorTheme === 'light' ? 'border-l-2 border-blue-600' : 'border-l-2 border-[#38BDF8]',
      },
    }));

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);
    if (activeLines.length > 0 && (shouldRevealFlowLineRef.current || activeFlowLine === null)) {
      shouldRevealFlowLineRef.current = false;
      editor.revealLineInCenterIfOutsideViewport(activeLines[0]);
    }
  }, [activeLines, activeFlowLine, editorReady, editorTheme]);

  const currentVariables = useMemo(() => {
    if (execResult && execResult.status === 'success' && Object.keys(execResult.variables).length > 0) {
      return execResult.variables;
    }
    return activeExplanation?.variables || activeStep?.variables || {};
  }, [execResult, activeExplanation?.variables, activeStep?.variables]);

  useEffect(() => {
    const prev = prevVarsRef.current;
    const changed = Object.keys(currentVariables).filter((k) => prev[k] !== currentVariables[k]);
    setPrevVarMap(prev);
    setChangedVars(changed);
    prevVarsRef.current = currentVariables;
  }, [currentVariables]);

  const handleRunCode = async () => {
    setExecState('running');
    const result = await executePythonInBrowser(codeValue);
    setExecResult(result);
    setExecState('done');

    if (result.traceFrames && result.traceFrames.length > 0) {
      setTraceResult(
        buildLiveTraceFromPyodide(codeValue, result.traceFrames, {
          errorLine: result.errorLine,
          stderr: result.stderr,
          truncated: result.traceTruncated,
        })
      );
      shouldRevealFlowLineRef.current = true;
      setFlowPlaying(false);
      setFlowHighlighted(true);
      setFlowStepIndex(0);
    } else if (result.status === 'error') {
      setTraceResult((prev) => ({
        ...prev,
        errorLine: result.errorLine ?? prev.errorLine,
        errorMessage: result.stderr,
      }));
    }
  };

  const handleResetCode = () => {
    setCodeValue(lesson.code);
    setExecState('idle');
    setExecResult(null);
    setFlowPlaying(false);
    setFlowHighlighted(false);
    setFlowStepIndex(0);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadPy = () => {
    const filename = lesson.sourceFile.endsWith('.py') ? lesson.sourceFile : `${lesson.id}.py`;
    const blob = new Blob([codeValue], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const consoleText = useMemo(() => {
    if (execResult?.status === 'success') {
      return execResult.stdout || '(Code ran cleanly with no stdout output)';
    }
    if (execResult?.status === 'server-only') {
      return lesson.expectedOutput;
    }
    return activeExplanation?.output || activeStep?.consoleOutput || lesson.expectedOutput;
  }, [execResult, activeExplanation?.output, activeStep?.consoleOutput, lesson.expectedOutput]);

  const statusBadge = useMemo(() => {
    if (execState === 'running') {
      return { text: 'Running via Pyodide...', cls: 'border-sky-200 bg-sky-50 text-sky-700' };
    }
    if (!execResult) {
      return { text: 'Trace Ready', cls: 'border-slate-200 bg-white text-slate-600' };
    }
    if (execResult.status === 'success') {
      return {
        text: `Executed (${execResult.durationMs}ms)`,
        cls: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      };
    }
    if (execResult.status === 'server-only') {
      return {
        text: 'Server-Only Lib (Preview Fallback)',
        cls: 'border-amber-200 bg-amber-50 text-amber-800',
      };
    }
    return {
      text: 'Runtime Error',
      cls: 'border-rose-200 bg-rose-50 text-rose-700',
    };
  }, [execState, execResult]);

  const breakdownKey = activeExplanation ? `line-${activeExplanation.line}` : `step-${activeStep.id}`;
  const isDarkCode = editorTheme === 'dark';

  return (
    <div className="flex flex-col gap-4">
      {/* Annotated Lines Quick Jump + Code Lab Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Annotated Lines:
          </span>
          {lesson.lineExplanations.map((le) => {
            const isFocused = activeLines.includes(le.line);
            return (
              <button
                key={le.line}
                type="button"
                onClick={() => {
                  setFlowHighlighted(false);
                  onSelectLine(le.line);
                }}
                className={`rounded-lg border px-2.5 py-0.5 font-mono text-xs tabular-nums transition-colors ${
                  isFocused
                    ? 'border-blue-600 bg-blue-50 font-semibold text-blue-700 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700'
                }`}
              >
                L{le.line}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLiveFlow((v) => !v)}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              showLiveFlow
                ? 'border-blue-300 bg-blue-50 text-[#1A73E8] hover:bg-blue-100/70'
                : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
            }`}
            title="Toggle side-by-side Live Execution Flow"
          >
            <Activity className="h-3.5 w-3.5" />
            <span>{showLiveFlow ? 'Live Flow On' : 'Show Live Flow'}</span>
          </button>

          <span className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] font-semibold ${statusBadge.cls}`}>
            {statusBadge.text}
          </span>
        </div>
      </div>

      {/* Monaco Code Lab + Side-by-Side Live Execution Flow */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div
          className={`flex flex-col overflow-hidden rounded-2xl border ${
            showLiveFlow ? 'xl:col-span-6' : 'xl:col-span-7'
          } ${
            isDarkCode
              ? 'border-[#334155] bg-[#111827] shadow-[0_10px_30px_rgba(2,6,23,0.35)]'
              : 'border-[#E2E8F0] bg-[#FAFBFD] shadow-[0_8px_28px_rgba(15,23,42,0.05)]'
          }`}
        >
          <div
            className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 ${
              isDarkCode ? 'border-[#334155] bg-[#1E293B]' : 'border-[#E2E8F0] bg-[#F1F5F9]'
            }`}
          >
            <div className="flex items-center gap-2 font-mono text-xs">
              <Terminal className={`h-3.5 w-3.5 ${isDarkCode ? 'text-sky-400' : 'text-[#1A73E8]'}`} />
              <span className={`font-semibold ${isDarkCode ? 'text-slate-100' : 'text-[#0F172A]'}`}>
                {lesson.sourceFile}
              </span>
              <span className={isDarkCode ? 'text-slate-600' : 'text-slate-400'}>·</span>
              <span className={`text-[11px] font-medium ${isDarkCode ? 'text-slate-400' : 'text-slate-600'}`}>
                Python 3
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleRunCode}
                disabled={execState === 'running'}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                <Play className="h-3 w-3" />
                <span>{execState === 'running' ? 'Running...' : 'Run Code'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetCode}
                className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1 text-xs transition-colors ${
                  isDarkCode
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-[#E5E7EB] bg-white text-slate-700 hover:bg-slate-100'
                }`}
                title="Reset to original lesson code"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={handleCopyCode}
                className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1 text-xs transition-colors ${
                  isDarkCode
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-[#E5E7EB] bg-white text-slate-700 hover:bg-slate-100'
                }`}
                title="Copy code"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPy}
                className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1 text-xs transition-colors ${
                  isDarkCode
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-[#E5E7EB] bg-white text-slate-700 hover:bg-slate-100'
                }`}
                title="Download .py file"
              >
                <Download className="h-3 w-3" />
                <span>.py</span>
              </button>

              <button
                type="button"
                onClick={() => setEditorTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1 text-xs transition-colors ${
                  isDarkCode
                    ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'border-[#E5E7EB] bg-white text-slate-700 hover:bg-slate-100'
                }`}
                title="Toggle Light/Dark code pane"
              >
                {isDarkCode ? (
                  <Sun className="h-3 w-3 text-amber-400" />
                ) : (
                  <Moon className="h-3 w-3 text-violet-600" />
                )}
                <span>{isDarkCode ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </div>

          <div className="h-[350px] w-full">
            <Editor
              height="350px"
              defaultLanguage="python"
              value={codeValue}
              onChange={(val) => setCodeValue(val ?? '')}
              theme={PYTHON_EDITOR_THEMES[editorTheme]}
              onMount={handleMount}
              options={{
                ...PYTHON_MONACO_OPTIONS,
                fontSize: 13,
                renderLineHighlight: 'gutter',
                padding: { top: 12, bottom: 12 },
              }}
            />
          </div>

          {/* Bottom Sparkle Output Line */}
          <div
            className={`flex items-center gap-2 border-t px-4 py-2.5 font-mono text-xs ${
              isDarkCode
                ? 'border-[#334155] bg-[#1E293B] text-slate-300'
                : 'border-[#E2E8F0] bg-[#F1F5F9] text-[#0F172A]'
            }`}
          >
            <Sparkles
              className={`h-3.5 w-3.5 shrink-0 ${isDarkCode ? 'text-sky-400' : 'text-[#1A73E8]'}`}
            />
            {execState === 'running' ? (
              <span className={isDarkCode ? 'text-sky-300' : 'text-[#1A73E8]'}>
                Running Python in your browser...
              </span>
            ) : execResult?.status === 'error' ? (
              <span
                className={`truncate ${isDarkCode ? 'text-rose-300' : 'text-rose-700'}`}
                title={execResult.stderr}
              >
                {execResult.stderr.split('\n').filter(Boolean).pop() || 'Error running script'}
              </span>
            ) : execResult?.status === 'success' ? (
              <span
                className={`truncate font-medium ${isDarkCode ? 'text-emerald-300' : 'text-emerald-700'}`}
                title={execResult.stdout}
              >
                {execResult.stdout.trim().split('\n')[0] || '(Finished cleanly with no stdout output)'}
              </span>
            ) : execResult?.status === 'server-only' ? (
              <span className={`truncate ${isDarkCode ? 'text-amber-300' : 'text-amber-800'}`}>
                Preview output shown in console ({execResult.serverOnlyPackages?.join(', ')})
              </span>
            ) : (
              <span className={`truncate ${isDarkCode ? 'text-slate-400' : 'text-slate-500'}`}>
                Edit the script above and click Run Code to see live Python output.
              </span>
            )}
          </div>
        </div>

        {/* Side-by-Side Live Execution Flow Panel */}
        {showLiveFlow && (
          <div className="xl:col-span-6">
            <LiveExecutionFlowPanel
              traceResult={traceResult}
              activeStepIndex={flowStepIndex}
              onChangeStepIndex={(idx) => {
                shouldRevealFlowLineRef.current = true;
                setFlowPlaying(false);
                setFlowHighlighted(true);
                setFlowStepIndex(idx);
              }}
              isPlaying={flowPlaying}
              onTogglePlay={() => {
                if (!flowPlaying && flowStepIndex >= traceResult.steps.length - 1) {
                  setFlowStepIndex(0);
                }
                shouldRevealFlowLineRef.current = true;
                setFlowHighlighted(true);
                setFlowPlaying((p) => !p);
              }}
              speed={flowSpeed}
              onChangeSpeed={setFlowSpeed}
              onReset={() => {
                shouldRevealFlowLineRef.current = true;
                setFlowPlaying(false);
                setFlowHighlighted(true);
                setFlowStepIndex(0);
              }}
              isCollapsed={flowCollapsed}
              onToggleCollapse={() => setFlowCollapsed((c) => !c)}
              onHide={() => {
                setFlowPlaying(false);
                setFlowHighlighted(false);
                setShowLiveFlow(false);
              }}
              runtimeResult={execResult}
            />
          </div>
        )}

        {/* Line Breakdown, Variable Inspector, Output & Error Console */}
        <div
          className={
            showLiveFlow
              ? 'grid grid-cols-1 gap-3 lg:grid-cols-3 xl:col-span-12'
              : 'flex flex-col gap-3 xl:col-span-5'
          }
        >
          <div
            className={`rounded-2xl border p-4 ${
              isDarkCode
                ? 'border-[#334155] bg-[#1E293B]'
                : 'border-[#E2E8F0] bg-[#FAFBFD] shadow-[0_2px_10px_rgba(15,23,42,0.03)]'
            }`}
          >
            <span
              className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${
                isDarkCode ? 'text-sky-300' : 'text-blue-600'
              }`}
            >
              {activeExplanation ? `Line ${activeExplanation.line} Breakdown` : activeStep.title}
            </span>
            <AnimatePresence mode="wait">
              <motion.p
                key={breakdownKey}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className={`mt-2 text-sm leading-relaxed ${
                  isDarkCode ? 'text-slate-200' : 'text-slate-700'
                }`}
              >
                {activeExplanation ? activeExplanation.technical : activeStep.technicalNote}
              </motion.p>
            </AnimatePresence>
          </div>

          <div
            className={`rounded-2xl border p-4 ${
              isDarkCode
                ? 'border-[#334155] bg-[#1E293B]'
                : 'border-[#E2E8F0] bg-[#FAFBFD] shadow-[0_2px_10px_rgba(15,23,42,0.03)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className={`flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                  isDarkCode ? 'text-indigo-300' : 'text-indigo-700'
                }`}
              >
                <Variable className="h-3.5 w-3.5" />
                <span>Variable Inspector</span>
              </div>
              <span
                className={`rounded-md border px-2 py-0.5 font-mono text-[10px] ${
                  isDarkCode
                    ? 'border-[#334155] bg-[#111827] text-slate-300'
                    : 'border-[#E2E8F0] bg-white text-slate-600'
                }`}
              >
                {execResult?.status === 'success' ? 'Live Runtime' : 'Step Trace'}
              </span>
            </div>
            <div className="mt-2.5 max-h-36 space-y-1.5 overflow-y-auto">
              {Object.keys(currentVariables).length === 0 ? (
                <div className={`text-xs ${isDarkCode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Run code or select a timeline step to inspect runtime variables.
                </div>
              ) : (
                Object.entries(currentVariables).map(([k, v]) => {
                  const isUpdated = changedVars.includes(k);
                  const prevVal = prevVarMap[k];
                  const isMutated = isUpdated && prevVal !== undefined;
                  const pyType = inferPythonType(v);
                  return (
                    <motion.div
                      key={`${k}-${v}`}
                      initial={isUpdated ? { opacity: 0.5, scale: 0.95, x: -4 } : false}
                      animate={
                        isMutated
                          ? {
                              opacity: 1,
                              scale: 1,
                              x: 0,
                              borderColor: ['#10B981', '#F59E0B', '#93C5FD'],
                            }
                          : { opacity: 1, scale: 1, x: 0 }
                      }
                      transition={{ duration: 0.35 }}
                      className={`rounded-xl border px-2.5 py-2 font-mono text-xs ${
                        isDarkCode
                          ? isUpdated
                            ? 'border-emerald-500/40 bg-emerald-950/35'
                            : 'border-[#334155] bg-[#111827]'
                          : isUpdated
                          ? 'border-emerald-300 bg-emerald-50/50'
                          : 'border-[#E2E8F0] bg-[#F1F5F9]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`flex items-center gap-1.5 font-semibold ${
                            isDarkCode ? 'text-sky-300' : 'text-blue-700'
                          }`}
                        >
                          <span>{k}</span>
                          <span
                            className={`rounded border px-1 py-0.5 text-[9px] font-semibold ${
                              isDarkCode
                                ? 'border-[#334155] bg-[#1E293B] text-slate-300'
                                : 'border-[#E2E8F0] bg-white text-slate-600'
                            }`}
                          >
                            {pyType}
                          </span>
                        </span>
                        {isUpdated && (
                          <span
                            className={`font-mono text-[9px] font-bold uppercase ${
                              isDarkCode ? 'text-amber-300' : 'text-amber-700'
                            }`}
                          >
                            {isMutated ? 'MUTATED' : 'NEW'}
                          </span>
                        )}
                      </div>
                      <div className={`mt-1 truncate ${isDarkCode ? 'text-slate-200' : 'text-slate-800'}`}>
                        {isMutated ? (
                          <span className="flex items-center gap-1">
                            <span className="text-slate-400 line-through">{prevVal}</span>
                            <ArrowRight className="h-3 w-3 shrink-0 text-amber-500" />
                            <span className={isDarkCode ? 'font-bold text-emerald-300' : 'font-bold text-emerald-700'}>
                              {v}
                            </span>
                          </span>
                        ) : (
                          v
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>

          {/* Server-Only Notice if external packages used */}
          {execResult?.status === 'server-only' && (
            <div
              className={`rounded-2xl border p-3 text-xs ${
                showLiveFlow ? 'lg:col-span-3 ' : ''
              }${
                isDarkCode
                  ? 'border-amber-500/35 bg-amber-950/35 text-amber-200'
                  : 'border-amber-200 bg-amber-50/95 text-amber-900'
              }`}
            >
              <div
                className={`flex items-center gap-1.5 font-semibold ${
                  isDarkCode ? 'text-amber-300' : 'text-amber-800'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span>
                  Server-Only Library ({execResult.serverOnlyPackages?.join(', ')})
                </span>
              </div>
              <p className={`mt-1 text-[11px] leading-relaxed ${isDarkCode ? 'text-amber-200/90' : 'text-amber-800'}`}>
                Browser Python (Pyodide) does not host TCP servers or native OS database/Excel drivers directly. Expected reference output is shown below—use the interactive simulator in &quot;Try It&quot; to test live workflows!
              </p>
            </div>
          )}

          {/* Output Console */}
          <div
            className={`flex-1 rounded-2xl border p-4 ${
              isDarkCode
                ? 'border-[#334155] bg-[#1E293B] text-slate-100'
                : 'border-[#E2E8F0] bg-[#FAFBFD] text-slate-900 shadow-[0_2px_10px_rgba(15,23,42,0.03)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                  isDarkCode ? 'text-emerald-300' : 'text-emerald-700'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>Output Console</span>
              </div>
              <span
                className={`rounded-md border px-2 py-0.5 font-mono text-[10px] ${
                  isDarkCode
                    ? 'border-[#334155] bg-[#111827] text-slate-300'
                    : 'border-[#E2E8F0] bg-white text-slate-600'
                }`}
              >
                {execResult?.status === 'success' ? 'pyodide stdout' : 'expected stdout'}
              </span>
            </div>
            <motion.pre
              key={consoleText}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.16 }}
              className={`mt-2.5 max-h-36 overflow-y-auto whitespace-pre-wrap rounded-xl border p-3 font-mono text-xs leading-relaxed ${
                isDarkCode
                  ? 'border-[#334155] bg-[#111827] text-emerald-200'
                  : 'border-[#E2E8F0] bg-[#F1F5F9] text-slate-800'
              }`}
            >
              {consoleText}
            </motion.pre>
          </div>

          {/* Error Console */}
          {execResult?.status === 'error' && execResult.stderr && (
            <div
              className={`rounded-2xl border p-3.5 ${
                showLiveFlow ? 'lg:col-span-3 ' : ''
              }${
                isDarkCode
                  ? 'border-rose-500/40 bg-rose-950/35'
                  : 'border-rose-200 bg-rose-50/90'
              }`}
            >
              <div
                className={`flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                  isDarkCode ? 'text-rose-300' : 'text-rose-700'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Error Console (stderr)</span>
              </div>
              <pre
                className={`mt-2 max-h-32 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed ${
                  isDarkCode ? 'text-rose-200' : 'text-rose-800'
                }`}
              >
                {execResult.stderr}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
