import { useEffect, useMemo, useRef, useState } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  Download,
  Lightbulb,
  Moon,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Terminal,
} from 'lucide-react';
import { ExecutionStep, Lesson } from '@/src/types/curriculum';
import { LESSON_W3_GFG_GUIDES } from '@/src/data/w3gfgReference';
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

  const [flowStepIndex, setFlowStepIndex] = useState(0);
  const [flowPlaying, setFlowPlaying] = useState(false);
  const [flowSpeed, setFlowSpeed] = useState<LiveFlowSpeed>(1);
  const [flowHighlighted, setFlowHighlighted] = useState(true);
  const [traceResult, setTraceResult] = useState<LiveTraceResult>(() =>
    tracePythonCodeLocally(lesson.code)
  );
  const traceStepsRef = useRef(traceResult.steps);
  traceStepsRef.current = traceResult.steps;

  const guide = LESSON_W3_GFG_GUIDES[lesson.id];

  // Reset editor code & live demo state when changing lessons
  useEffect(() => {
    setCodeValue(lesson.code);
    setExecState('idle');
    setExecResult(null);
    setFlowPlaying(false);
    setFlowHighlighted(true);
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

  // Playback timer for Live Line-by-Line Demo
  useEffect(() => {
    if (!flowPlaying) return;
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
  }, [flowPlaying, flowSpeed, traceResult.steps.length]);

  const lineCount = useMemo(() => Math.max(1, codeValue.split('\n').length), [codeValue]);
  const editorHeight = useMemo(
    () => Math.max(480, Math.min(640, lineCount * 23 + 64)),
    [lineCount]
  );

  const activeFlowLine =
    flowHighlighted && traceResult.steps.length > 0
      ? traceResult.steps[Math.min(flowStepIndex, traceResult.steps.length - 1)]?.line ?? null
      : null;

  const activeLines = useMemo(() => {
    if (activeFlowLine !== null) return [activeFlowLine];
    if (selectedLine !== null) return [selectedLine];
    return activeStep?.codeLines || [];
  }, [activeFlowLine, selectedLine, activeStep]);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    setupMonacoPython(monaco);
    setEditorReady(true);

    editor.onMouseDown((e) => {
      if (e.target.position?.lineNumber) {
        const clickedLine = e.target.position.lineNumber;
        setFlowHighlighted(false);
        onSelectLine(clickedLine);
        const matchingTraceIdx = traceStepsRef.current.findIndex((s) => s.line === clickedLine);
        if (matchingTraceIdx >= 0) {
          setFlowPlaying(false);
          setFlowStepIndex(matchingTraceIdx);
        }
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
    setFlowHighlighted(true);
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
    return lesson.expectedOutput;
  }, [execResult, lesson.expectedOutput]);

  const errorTip = useMemo(() => {
    if (execResult?.status === 'error' && execResult.stderr) {
      return getBeginnerErrorTip(execResult.stderr);
    }
    return null;
  }, [execResult]);

  const isDarkCode = editorTheme === 'dark';

  return (
    <div className="flex flex-col gap-5">
      {/* TIER 1: Side-by-Side Proper Code Editor (50%) + Live Line-by-Line Demo (50%) */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left Panel: Proper Code Editor */}
        <div
          className={`flex flex-col overflow-hidden rounded-2xl border lg:col-span-6 ${
            isDarkCode
              ? 'border-[#334155] bg-[#111827] shadow-[0_10px_30px_rgba(2,6,23,0.35)]'
              : 'border-[#E5E7EB] bg-[#FAFBFD] shadow-[0_8px_28px_rgba(15,23,42,0.05)]'
          }`}
        >
          {/* Editor Top Bar */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 ${
              isDarkCode ? 'border-[#334155] bg-[#1E293B]' : 'border-[#E5E7EB] bg-[#F8FAFC]'
            }`}
          >
            <div className="flex items-center gap-2 font-mono text-xs">
              <Terminal className={`h-4 w-4 ${isDarkCode ? 'text-sky-400' : 'text-[#1A73E8]'}`} />
              <span className={`font-bold ${isDarkCode ? 'text-slate-100' : 'text-[#0F172A]'}`}>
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
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{execState === 'running' ? 'Running...' : 'Run Code'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetCode}
                className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isDarkCode
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-[#E5E7EB] bg-white text-slate-700 hover:bg-slate-100'
                }`}
                title="Reset to original lesson code"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={handleCopyCode}
                className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isDarkCode
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-[#E5E7EB] bg-white text-slate-700 hover:bg-slate-100'
                }`}
                title="Copy code"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPy}
                className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                  isDarkCode
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-[#E5E7EB] bg-white text-slate-700 hover:bg-slate-100'
                }`}
                title="Download .py file"
              >
                <Download className="h-3.5 w-3.5" />
                <span>.py</span>
              </button>

              <button
                type="button"
                onClick={() => setEditorTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                  isDarkCode
                    ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'border-[#E5E7EB] bg-white text-slate-700 hover:bg-slate-100'
                }`}
                title="Toggle Light/Dark code pane"
              >
                {isDarkCode ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-violet-600" />
                )}
                <span>{isDarkCode ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </div>

          {/* Spacious Monaco Editor */}
          <div style={{ height: `${editorHeight}px` }} className="w-full">
            <Editor
              height={`${editorHeight}px`}
              defaultLanguage="python"
              value={codeValue}
              onChange={(val) => setCodeValue(val ?? '')}
              theme={PYTHON_EDITOR_THEMES[editorTheme]}
              onMount={handleMount}
              options={{
                ...PYTHON_MONACO_OPTIONS,
                fontSize: 13.5,
                lineHeight: 22,
                lineNumbersMinChars: 3,
                renderLineHighlight: 'all',
                padding: { top: 18, bottom: 18 },
              }}
            />
          </div>

          {/* Clean 1-Line Sparkle Output Status */}
          <div
            className={`flex items-center gap-2 border-t px-4 py-2.5 font-mono text-xs ${
              isDarkCode
                ? 'border-[#334155] bg-[#1E293B] text-slate-300'
                : 'border-[#E5E7EB] bg-[#F8FAFC] text-[#0F172A]'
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
                Preview output shown below ({execResult.serverOnlyPackages?.join(', ')})
              </span>
            ) : (
              <span className={`truncate ${isDarkCode ? 'text-slate-400' : 'text-slate-500'}`}>
                Edit code above and click Run Code, or step through the Live Demo on the right.
              </span>
            )}
          </div>
        </div>

        {/* Right Panel: Dedicated Live Line-by-Line Demo */}
        <div className="lg:col-span-6">
          <LiveExecutionFlowPanel
            title="Live Line-by-Line Demo"
            prevLabel="Prev"
            nextLabel="Next"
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
            runtimeResult={execResult}
          />
        </div>
      </div>

      {/* TIER 2: Essential Bottom Section (Live Console Output + What This Code Does & Line Notes) */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Live Console Output (stdout) + Error Hint if error */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {execResult?.status === 'server-only' && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/95 p-4 text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-semibold text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span>Server-Only Library ({execResult.serverOnlyPackages?.join(', ')})</span>
              </div>
              <p className="mt-1 leading-relaxed text-amber-800">
                Browser Python cannot open network sockets or native OS drivers directly, so expected output is shown below.
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                <Terminal className="h-3.5 w-3.5" />
                <span>Live Console Output (stdout)</span>
              </div>
              <span className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[10px] text-slate-600">
                {execResult?.status === 'success'
                  ? `Ran in ${execResult.durationMs}ms`
                  : execResult?.status === 'error'
                  ? 'Error'
                  : 'Expected Output'}
              </span>
            </div>

            <motion.pre
              key={consoleText}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.16 }}
              className="mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 font-mono text-xs leading-relaxed text-slate-800"
            >
              {consoleText}
            </motion.pre>
          </div>

          {execResult?.status === 'error' && execResult.stderr && (
            <div className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50/85 p-4">
              {errorTip && (
                <div className="rounded-xl border border-amber-200 bg-white p-3 text-slate-800">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                    <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                    <span>{errorTip.title}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">{errorTip.tip}</p>
                </div>
              )}

              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-700">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Error Details</span>
                </div>
                <pre className="mt-2 max-h-36 overflow-y-auto whitespace-pre-wrap rounded-xl border border-rose-200 bg-white p-3 font-mono text-[11px] leading-relaxed text-rose-800">
                  {execResult.stderr}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Short "What This Code Does" Summary + Concise Line Notes */}
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.03)] lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
            <BookOpen className="h-4 w-4 text-[#1A73E8]" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              What This Code Does
            </h3>
          </div>

          <div className="mt-3 rounded-xl border border-blue-100 bg-[#F8FAFC] p-3.5">
            <p className="text-xs leading-relaxed text-slate-800 sm:text-[13px]">
              {lesson.whatIsIt.beginner}
            </p>
            {guide?.analogy && (
              <p className="mt-2 border-t border-slate-200/80 pt-2 text-xs leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-800">Analogy: </span>
                {guide.analogy}
              </p>
            )}
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Key Line Notes
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {lesson.lineExplanations.map((le) => {
                const isSelected = activeLines.includes(le.line);
                return (
                  <button
                    key={le.line}
                    type="button"
                    onClick={() => {
                      shouldRevealFlowLineRef.current = true;
                      setFlowHighlighted(false);
                      onSelectLine(le.line);
                      const matchingTraceIdx = traceResult.steps.findIndex((s) => s.line === le.line);
                      if (matchingTraceIdx >= 0) {
                        setFlowPlaying(false);
                        setFlowStepIndex(matchingTraceIdx);
                      }
                    }}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      isSelected
                        ? 'border-blue-400 bg-blue-50/75'
                        : 'border-[#E5E7EB] bg-[#FAFBFD] hover:border-blue-200 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                          isSelected
                            ? 'bg-[#1A73E8] text-white'
                            : 'bg-slate-200/75 text-slate-700'
                        }`}
                      >
                        Line {le.line}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {le.beginner}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
