import { ExecutionStep, Lesson } from '@/src/types/curriculum';

export type PythonValueType =
  | 'int'
  | 'float'
  | 'str'
  | 'bool'
  | 'list'
  | 'dict'
  | 'tuple'
  | 'set'
  | 'NoneType'
  | 'object';

export interface TraceVariable {
  name: string;
  value: string;
  prevValue?: string;
  type: PythonValueType;
  isNew: boolean;
  isMutated: boolean;
}

export interface BranchEvaluation {
  line: number;
  result: boolean;
  label: string;
}

export interface TraceConsoleLine {
  id: string;
  text: string;
  isNew: boolean;
}

export interface TraceStep {
  id: string;
  stepNumber: number;
  title: string;
  activeLine: number;
  executedLines: number[];
  explanation: string;
  beginnerExplanation: string;
  branchEvaluation?: BranchEvaluation;
  variables: TraceVariable[];
  consoleLines: TraceConsoleLine[];
  glossaryTermId?: string;
  activeNodeIds: string[];
  activeEdgeIds: string[];
}

export function inferPythonType(rawVal: string): PythonValueType {
  const val = rawVal.trim();
  if (!val) return 'object';

  // Handle annotated values like "91.8 (float)"
  const explicitMatch = val.match(/\((int|float|str|bool|list|dict|tuple|set|NoneType)\)\s*$/i);
  if (explicitMatch) {
    const t = explicitMatch[1];
    if (t.toLowerCase() === 'nonetype') return 'NoneType';
    return t.toLowerCase() as PythonValueType;
  }

  if (val === 'None' || val === 'NoneType') return 'NoneType';
  if (val === 'True' || val === 'False') return 'bool';
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    return 'str';
  }
  if (/^-?\d+$/.test(val)) return 'int';
  if (/^-?\d+\.\d+$/.test(val)) return 'float';
  if (val.startsWith('[') && val.endsWith(']')) return 'list';
  if (val.startsWith('(') && val.endsWith(')')) return 'tuple';
  if (val.startsWith('{') && val.endsWith('}')) {
    if (val.includes(':')) return 'dict';
    return 'set';
  }
  if (val.startsWith('dict') || val.startsWith('DataFrame')) return 'dict';
  if (val.startsWith('set(')) return 'set';
  if (val.startsWith('[')) return 'list';
  if (val.startsWith('{')) return val.includes(':') ? 'dict' : 'set';

  // Common string labels in step snapshots
  if (/^(OK|CRITICAL|WARNING|HEALTHY|continue|break|Printed|200|201|400|404)$/i.test(val)) {
    return /^\d+$/.test(val) ? 'int' : 'str';
  }
  return 'object';
}

function getIndentation(lineText: string): number {
  const match = lineText.match(/^(\s*)/);
  return match ? match[1].length : 0;
}

function isConditionOrLoopLine(trimmed: string): boolean {
  return (
    /^if\s+.+:\s*(#.*)?$/.test(trimmed) ||
    /^elif\s+.+:\s*(#.*)?$/.test(trimmed) ||
    /^for\s+.+:\s*(#.*)?$/.test(trimmed) ||
    /^while\s+.+:\s*(#.*)?$/.test(trimmed)
  );
}

function isPrintLine(trimmed: string): boolean {
  return /\bprint\s*\(/.test(trimmed);
}

function isBranchSkipLine(trimmed: string): boolean {
  return /^(continue|break)\b/.test(trimmed);
}

function findBlockEndLine(codeLines: string[], headerIndex: number): number {
  const headerIndent = getIndentation(codeLines[headerIndex] || '');
  let lastBodyIdx = headerIndex;
  for (let i = headerIndex + 1; i < codeLines.length; i++) {
    const raw = codeLines[i];
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (getIndentation(raw) > headerIndent) {
      lastBodyIdx = i;
    } else {
      break;
    }
  }
  return lastBodyIdx + 1; // 1-based line number
}

function evaluateBranchForLine(
  codeLines: string[],
  currentLineNum: number,
  nextLineNum: number | null,
  step: ExecutionStep
): BranchEvaluation | undefined {
  const raw = codeLines[currentLineNum - 1];
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!isConditionOrLoopLine(trimmed)) return undefined;

  const blockEnd = findBlockEndLine(codeLines, currentLineNum - 1);

  // Check if next executed line falls inside this block's body
  let result: boolean;
  if (nextLineNum !== null && nextLineNum > currentLineNum && nextLineNum <= blockEnd) {
    result = true;
  } else if (nextLineNum !== null && nextLineNum > blockEnd) {
    result = false;
  } else {
    // Fallback: check notes/variables for hints when nextLine is null (e.g. end of trace)
    const noteText = `${step.technicalNote} ${step.beginnerNote}`.toLowerCase();
    if (noteText.includes('false') || noteText.includes('skip') || noteText.includes('falls through')) {
      result = false;
    } else {
      result = true;
    }
  }

  return {
    line: currentLineNum,
    result,
    label: result ? 'True ✓' : 'False ✕',
  };
}

function extractAssignmentValue(codeLines: string[], lineIndex: number): [string, string] | null {
  const lineText = codeLines[lineIndex] || '';
  const clean = lineText.replace(/#.*$/, '').trim();
  if (
    !clean ||
    clean.startsWith('if ') ||
    clean.startsWith('elif ') ||
    clean.startsWith('for ') ||
    clean.startsWith('while ') ||
    clean.startsWith('def ') ||
    clean.startsWith('class ')
  ) {
    return null;
  }
  const m = clean.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
  if (!m) return null;
  const [, varName, rhs] = m;
  const trimmedRhs = rhs.trim();

  if (trimmedRhs === '[' || trimmedRhs === '{' || trimmedRhs === '(') {
    const closeChar = trimmedRhs === '[' ? ']' : trimmedRhs === '{' ? '}' : ')';
    const parts: string[] = [];
    for (let i = lineIndex + 1; i < Math.min(codeLines.length, lineIndex + 8); i++) {
      const inner = (codeLines[i] || '').replace(/#.*$/, '').trim();
      if (!inner) continue;
      if (inner.startsWith(closeChar)) break;
      parts.push(inner.replace(/,$/, ''));
    }
    const joined = `${trimmedRhs}${parts.join(', ')}${closeChar}`;
    const compact = joined.length > 56 ? `${joined.slice(0, 53)}...${closeChar}` : joined;
    return [varName, compact];
  }

  return [varName, trimmedRhs];
}

export function buildLessonTrace(lesson: Lesson): TraceStep[] {
  const codeLines = lesson.code.split('\n');
  const rawSteps = lesson.architecture.steps || [];

  // Map line explanations for crisp per-line details
  const explanationByLine = new Map(
    lesson.lineExplanations.map((le) => [le.line, le])
  );

  // Build ordered raw line events from architecture.steps
  interface LineEvent {
    line: number;
    step: ExecutionStep;
    isLastInMacroStep: boolean;
  }

  const events: LineEvent[] = [];

  // Check if there are explained setup lines before the very first step's line
  const firstStepLine = rawSteps[0]?.codeLines?.[0] ?? 1;
  if (firstStepLine > 1) {
    const setupLines = lesson.lineExplanations
      .filter((le) => le.line < firstStepLine && codeLines[le.line - 1]?.trim())
      .map((le) => le.line);

    if (setupLines.length > 0) {
      const setupVars: Record<string, string> = {};
      for (const ln of setupLines) {
        const parsed = extractAssignmentValue(codeLines, ln - 1);
        if (parsed) setupVars[parsed[0]] = parsed[1];
      }
      const setupStep: ExecutionStep = {
        id: 'setup-init',
        title: 'Initialize Inputs & Config',
        activeNodeIds: rawSteps[0]?.activeNodeIds || [],
        activeEdgeIds: [],
        codeLines: setupLines,
        beginnerNote: 'Sets up the initial inputs and configuration before running the main logic.',
        technicalNote: 'Initializes module-scope bindings and data structures.',
        variables: setupVars,
      };
      setupLines.forEach((ln, idx) => {
        events.push({
          line: ln,
          step: setupStep,
          isLastInMacroStep: idx === setupLines.length - 1,
        });
      });
    }
  }

  for (const step of rawSteps) {
    const lines = step.codeLines && step.codeLines.length > 0 ? step.codeLines : [1];
    lines.forEach((ln, idx) => {
      const clampedLine = Math.max(1, Math.min(codeLines.length, ln));
      events.push({
        line: clampedLine,
        step,
        isLastInMacroStep: idx === lines.length - 1,
      });
    });
  }

  // Transform LineEvents into rich TraceSteps with cumulative memory, mutation diffs, branch badges & stdout stream
  const traceSteps: TraceStep[] = [];
  const cumulativeMemory: Record<string, string> = {};
  const cumulativeExecutedLines: number[] = [];
  const cumulativeConsole: string[] = [];

  events.forEach((ev, idx) => {
    const nextEv = events[idx + 1];
    const nextLineNum = nextEv ? nextEv.line : null;
    const lineText = codeLines[ev.line - 1] || '';
    const trimmed = lineText.trim();
    const lineExp = explanationByLine.get(ev.line);

    // Determine variables active up to this line
    const prevMemorySnapshot = { ...cumulativeMemory };
    const stepVarsToApply: Record<string, string> = {};

    // Apply setup/line-level variables if available
    if (lineExp?.variables) {
      Object.assign(stepVarsToApply, lineExp.variables);
    }

    // Apply macro-step variables progressively so variables bind naturally when their step begins or updates
    const isFirstLineOfMacroStep = idx === 0 || events[idx - 1].step.id !== ev.step.id;
    if (isFirstLineOfMacroStep && ev.step.variables) {
      Object.assign(stepVarsToApply, ev.step.variables);
    } else if (ev.isLastInMacroStep && ev.step.variables) {
      Object.assign(stepVarsToApply, ev.step.variables);
    }

    // Also inspect simple assignments on the active line if not overridden by step snapshot
    const inlineAssign = extractAssignmentValue(codeLines, ev.line - 1);
    if (inlineAssign && !(inlineAssign[0] in stepVarsToApply) && !(inlineAssign[0] in (ev.step.variables || {}))) {
      stepVarsToApply[inlineAssign[0]] = inlineAssign[1];
    }

    for (const [k, v] of Object.entries(stepVarsToApply)) {
      cumulativeMemory[k] = v;
    }

    const traceVariables: TraceVariable[] = Object.entries(cumulativeMemory).map(([name, value]) => {
      const hadPrev = name in prevMemorySnapshot;
      const prevValue = prevMemorySnapshot[name];
      const isNew = !hadPrev;
      const isMutated = hadPrev && prevValue !== value;
      return {
        name,
        value,
        prevValue: isMutated ? prevValue : undefined,
        type: inferPythonType(value),
        isNew,
        isMutated,
      };
    });

    // Determine branch outcome (True ✓ / False ✕) on if/elif/for/while lines
    const branchEvaluation = evaluateBranchForLine(codeLines, ev.line, nextLineNum, ev.step);

    // Emit console output lines when hitting a print() line or at the end of a step with consoleOutput
    const emittedThisStep: string[] = [];
    const hasPrintOnLaterLineInSameStep = events
      .slice(idx + 1)
      .some((later) => later.step.id === ev.step.id && isPrintLine((codeLines[later.line - 1] || '').trim()));

    if (lineExp?.output && isPrintLine(trimmed)) {
      const linesOut = lineExp.output.split('\n').filter((l) => l.length > 0);
      emittedThisStep.push(...linesOut);
    } else if (ev.step.consoleOutput && isPrintLine(trimmed) && !hasPrintOnLaterLineInSameStep) {
      const linesOut = ev.step.consoleOutput.split('\n').filter((l) => l.length > 0);
      emittedThisStep.push(...linesOut);
    } else if (
      ev.step.consoleOutput &&
      ev.isLastInMacroStep &&
      !events.slice(0, idx + 1).some((prev) => prev.step.id === ev.step.id && isPrintLine((codeLines[prev.line - 1] || '').trim()))
    ) {
      const linesOut = ev.step.consoleOutput.split('\n').filter((l) => l.length > 0);
      emittedThisStep.push(...linesOut);
    }

    const newConsoleCount = emittedThisStep.length;
    for (const outLine of emittedThisStep) {
      if (cumulativeConsole[cumulativeConsole.length - 1] !== outLine) {
        cumulativeConsole.push(outLine);
      }
    }

    const consoleLines: TraceConsoleLine[] = cumulativeConsole.map((text, cIdx) => ({
      id: `stdout-${cIdx}-${text.slice(0, 18)}`,
      text,
      isNew: newConsoleCount > 0 && cIdx >= cumulativeConsole.length - newConsoleCount,
    }));

    const executedBefore = [...cumulativeExecutedLines];
    if (!cumulativeExecutedLines.includes(ev.line)) {
      cumulativeExecutedLines.push(ev.line);
    }

    const stepExplanation =
      lineExp?.technical ||
      (isBranchSkipLine(trimmed)
        ? trimmed.startsWith('continue')
          ? 'Skips the rest of this iteration with `continue` and advances to the next item.'
          : 'Exits the loop immediately with `break`.'
        : ev.step.technicalNote);

    const beginnerNote = lineExp?.beginner || ev.step.beginnerNote;

    traceSteps.push({
      id: `${ev.step.id}-l${ev.line}-${idx}`,
      stepNumber: idx + 1,
      title: ev.step.title,
      activeLine: ev.line,
      executedLines: executedBefore,
      explanation: stepExplanation,
      beginnerExplanation: beginnerNote,
      branchEvaluation,
      variables: traceVariables,
      consoleLines,
      glossaryTermId: ev.step.glossaryTermId,
      activeNodeIds: ev.step.activeNodeIds,
      activeEdgeIds: ev.step.activeEdgeIds,
    });
  });

  return traceSteps;
}
