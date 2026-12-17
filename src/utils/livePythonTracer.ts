import { inferPythonType, PythonValueType } from '@/src/utils/executionTracer';

export type LiveStepKind =
  | 'assignment'
  | 'loop-start'
  | 'loop-iter'
  | 'loop-exit'
  | 'condition'
  | 'print'
  | 'call'
  | 'return'
  | 'import'
  | 'error'
  | 'statement';

export interface LiveTraceVariable {
  name: string;
  value: string;
  type: PythonValueType;
  isNew: boolean;
  isMutated: boolean;
  prevValue?: string;
}

export interface LiveLoopContext {
  variable: string;
  value: string;
  iteration: number;
  totalIterations?: number;
  iterableLabel: string;
}

export interface LiveConditionContext {
  keyword: 'if' | 'elif' | 'else' | 'while';
  expression: string;
  result: boolean;
  branchStatus: 'entered' | 'skipped';
}

export interface LiveTraceStep {
  id: string;
  stepNumber: number;
  line: number;
  codeText: string;
  kind: LiveStepKind;
  title: string;
  detail: string;
  loopContext?: LiveLoopContext;
  conditionContext?: LiveConditionContext;
  printOutput?: string;
  variables: LiveTraceVariable[];
  consoleLines: string[];
  executedLines: number[];
}

export interface LiveTraceResult {
  steps: LiveTraceStep[];
  source: 'local' | 'pyodide';
  truncated: boolean;
  errorLine?: number;
  errorMessage?: string;
  partialNote?: string;
}

export interface PyodideTraceFrame {
  line: number;
  event: 'line' | 'call' | 'return' | 'exception';
  variables: Record<string, { value: string; type: string }>;
  stdout: string;
}

const MAX_STEPS = 140;
const MAX_LOOP_ITERS = 60;

type PyVal =
  | number
  | string
  | boolean
  | null
  | PyVal[]
  | { __pyType: 'dict'; entries: [string, PyVal][] }
  | { __pyType: 'tuple'; items: PyVal[] }
  | { __pyType: 'set'; items: PyVal[] }
  | { __pyType: 'func'; name: string; params: string[]; body: BlockNode[] }
  | { __pyType: 'opaque'; repr: string };

function isDict(v: PyVal): v is { __pyType: 'dict'; entries: [string, PyVal][] } {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && '__pyType' in v && v.__pyType === 'dict';
}

function isTuple(v: PyVal): v is { __pyType: 'tuple'; items: PyVal[] } {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && '__pyType' in v && v.__pyType === 'tuple';
}

function isSet(v: PyVal): v is { __pyType: 'set'; items: PyVal[] } {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && '__pyType' in v && v.__pyType === 'set';
}

function isFunc(v: PyVal): v is { __pyType: 'func'; name: string; params: string[]; body: BlockNode[] } {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && '__pyType' in v && v.__pyType === 'func';
}

function isOpaque(v: PyVal): v is { __pyType: 'opaque'; repr: string } {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && '__pyType' in v && v.__pyType === 'opaque';
}

function formatPyVal(val: PyVal, forPrint = false): string {
  if (val === null) return 'None';
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'string') return forPrint ? val : JSON.stringify(val);
  if (Array.isArray(val)) {
    const inner = val.map((item) => formatPyVal(item, false)).join(', ');
    const full = `[${inner}]`;
    return full.length > 72 ? `${full.slice(0, 69)}...]` : full;
  }
  if (isTuple(val)) {
    const inner = val.items.map((item) => formatPyVal(item, false)).join(', ');
    return val.items.length === 1 ? `(${inner},)` : `(${inner})`;
  }
  if (isSet(val)) {
    if (val.items.length === 0) return 'set()';
    return `{${val.items.map((i) => formatPyVal(i, false)).join(', ')}}`;
  }
  if (isDict(val)) {
    const inner = val.entries.map(([k, v]) => `${JSON.stringify(k)}: ${formatPyVal(v, false)}`).join(', ');
    const full = `{${inner}}`;
    return full.length > 72 ? `${full.slice(0, 69)}...}` : full;
  }
  if (isFunc(val)) return `<function ${val.name}>`;
  if (isOpaque(val)) return val.repr;
  return String(val);
}

function getPyTypeName(val: PyVal): PythonValueType {
  if (val === null) return 'NoneType';
  if (typeof val === 'boolean') return 'bool';
  if (typeof val === 'number') return Number.isInteger(val) ? 'int' : 'float';
  if (typeof val === 'string') return 'str';
  if (Array.isArray(val)) return 'list';
  if (isTuple(val)) return 'tuple';
  if (isSet(val)) return 'set';
  if (isDict(val)) return 'dict';
  if (isOpaque(val)) return inferPythonType(val.repr);
  return 'object';
}

function isTruthy(val: PyVal): boolean {
  if (val === null || val === false || val === 0 || val === '') return false;
  if (Array.isArray(val)) return val.length > 0;
  if (isTuple(val) || isSet(val)) return val.items.length > 0;
  if (isDict(val)) return val.entries.length > 0;
  return true;
}

function toIterable(val: PyVal): PyVal[] | null {
  if (Array.isArray(val)) return val;
  if (isTuple(val) || isSet(val)) return val.items;
  if (typeof val === 'string') return val.split('');
  if (isDict(val)) return val.entries.map(([k]) => k);
  return null;
}

// ---------- Logical Statement & Block Tree Parser ----------

interface LogicalLine {
  line: number;
  indent: number;
  text: string;
}

type BlockNode =
  | {
      kind: 'simple';
      line: number;
      text: string;
    }
  | {
      kind: 'for';
      line: number;
      text: string;
      target: string;
      iterExpr: string;
      body: BlockNode[];
    }
  | {
      kind: 'while';
      line: number;
      text: string;
      condExpr: string;
      body: BlockNode[];
    }
  | {
      kind: 'if_chain';
      branches: {
        kind: 'if' | 'elif' | 'else';
        line: number;
        text: string;
        expr: string;
        body: BlockNode[];
      }[];
    }
  | {
      kind: 'def';
      line: number;
      text: string;
      name: string;
      params: string[];
      body: BlockNode[];
    }
  | {
      kind: 'try';
      line: number;
      text: string;
      body: BlockNode[];
      excepts: { line: number; text: string; body: BlockNode[] }[];
    }
  | {
      kind: 'with';
      line: number;
      text: string;
      header: string;
      body: BlockNode[];
    };

function stripInlineComment(line: string): string {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote && line[i - 1] !== '\\') quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '#') {
      return line.slice(0, i);
    }
  }
  return line;
}

function updateBracketsAndTripleQuotes(
  text: string,
  state: { depth: number; triple: '"""' | "'''" | null }
) {
  let quote: '"' | "'" | null = null;
  let i = 0;
  while (i < text.length) {
    if (state.triple) {
      if (text.slice(i, i + 3) === state.triple) {
        state.triple = null;
        i += 3;
        continue;
      }
      i += 1;
      continue;
    }
    const ch = text[i];
    if (quote) {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (text.slice(i, i + 3) === '"""') {
      state.triple = '"""';
      i += 3;
      continue;
    }
    if (text.slice(i, i + 3) === "'''") {
      state.triple = "'''";
      i += 3;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '#') {
      break;
    } else if (ch === '(' || ch === '[' || ch === '{') {
      state.depth += 1;
    } else if (ch === ')' || ch === ']' || ch === '}') {
      state.depth = Math.max(0, state.depth - 1);
    }
    i += 1;
  }
}

function buildLogicalLines(code: string): LogicalLine[] {
  const rawLines = code.split('\n');
  const result: LogicalLine[] = [];
  const state: { depth: number; triple: '"""' | "'''" | null } = { depth: 0, triple: null };

  let buffer = '';
  let startLine = 1;
  let startIndent = 0;

  for (let i = 0; i < rawLines.length; i++) {
    const raw = rawLines[i];
    const clean = state.triple ? raw : stripInlineComment(raw);

    if (!buffer) {
      if (!clean.trim()) continue;
      startLine = i + 1;
      startIndent = (raw.match(/^(\s*)/)?.[1].length) ?? 0;
      buffer = clean.trim();
    } else {
      buffer += '\n' + clean.trim();
    }

    updateBracketsAndTripleQuotes(clean, state);

    if (state.depth === 0 && state.triple === null) {
      result.push({
        line: startLine,
        indent: startIndent,
        text: buffer.replace(/\n+/g, ' ').trim(),
      });
      buffer = '';
    }
  }

  if (buffer.trim()) {
    result.push({
      line: startLine,
      indent: startIndent,
      text: buffer.replace(/\n+/g, ' ').trim(),
    });
  }

  return result;
}

function parseBlock(lines: LogicalLine[], startIdx: number, minIndent: number): [BlockNode[], number] {
  const nodes: BlockNode[] = [];
  let idx = startIdx;

  while (idx < lines.length) {
    const curr = lines[idx];
    if (curr.indent < minIndent) break;

    const text = curr.text;

    const forMatch = text.match(/^for\s+(.+?)\s+in\s+(.+):$/);
    if (forMatch) {
      const nextIndent = lines[idx + 1]?.indent ?? curr.indent;
      const [body, nextIdx] =
        nextIndent > curr.indent ? parseBlock(lines, idx + 1, nextIndent) : [[], idx + 1];
      nodes.push({
        kind: 'for',
        line: curr.line,
        text,
        target: forMatch[1].trim(),
        iterExpr: forMatch[2].trim(),
        body,
      });
      idx = nextIdx;
      continue;
    }

    const whileMatch = text.match(/^while\s+(.+):$/);
    if (whileMatch) {
      const nextIndent = lines[idx + 1]?.indent ?? curr.indent;
      const [body, nextIdx] =
        nextIndent > curr.indent ? parseBlock(lines, idx + 1, nextIndent) : [[], idx + 1];
      nodes.push({
        kind: 'while',
        line: curr.line,
        text,
        condExpr: whileMatch[1].trim(),
        body,
      });
      idx = nextIdx;
      continue;
    }

    const ifMatch = text.match(/^if\s+(.+):$/);
    if (ifMatch) {
      const branches: {
        kind: 'if' | 'elif' | 'else';
        line: number;
        text: string;
        expr: string;
        body: BlockNode[];
      }[] = [];

      const firstNextIndent = lines[idx + 1]?.indent ?? curr.indent;
      const [firstBody, afterFirst] =
        firstNextIndent > curr.indent ? parseBlock(lines, idx + 1, firstNextIndent) : [[], idx + 1];
      branches.push({
        kind: 'if',
        line: curr.line,
        text,
        expr: ifMatch[1].trim(),
        body: firstBody,
      });
      idx = afterFirst;

      while (idx < lines.length && lines[idx].indent === curr.indent) {
        const nextText = lines[idx].text;
        const elifMatch = nextText.match(/^elif\s+(.+):$/);
        if (elifMatch) {
          const bIndent = lines[idx + 1]?.indent ?? curr.indent;
          const [bBody, afterB] =
            bIndent > curr.indent ? parseBlock(lines, idx + 1, bIndent) : [[], idx + 1];
          branches.push({
            kind: 'elif',
            line: lines[idx].line,
            text: nextText,
            expr: elifMatch[1].trim(),
            body: bBody,
          });
          idx = afterB;
          continue;
        }
        if (/^else\s*:$/.test(nextText)) {
          const bIndent = lines[idx + 1]?.indent ?? curr.indent;
          const [bBody, afterB] =
            bIndent > curr.indent ? parseBlock(lines, idx + 1, bIndent) : [[], idx + 1];
          branches.push({
            kind: 'else',
            line: lines[idx].line,
            text: nextText,
            expr: 'else',
            body: bBody,
          });
          idx = afterB;
          break;
        }
        break;
      }

      nodes.push({ kind: 'if_chain', branches });
      continue;
    }

    const defMatch = text.match(/^(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\((.*?)\)\s*(?:->\s*.+)?\s*:$/);
    if (defMatch) {
      const nextIndent = lines[idx + 1]?.indent ?? curr.indent;
      const [body, nextIdx] =
        nextIndent > curr.indent ? parseBlock(lines, idx + 1, nextIndent) : [[], idx + 1];
      const params = defMatch[2]
        .split(',')
        .map((p) => p.split('=')[0].split(':')[0].trim())
        .filter((p) => p && p !== 'self');
      nodes.push({
        kind: 'def',
        line: curr.line,
        text,
        name: defMatch[1],
        params,
        body,
      });
      idx = nextIdx;
      continue;
    }

    if (/^try\s*:$/.test(text)) {
      const nextIndent = lines[idx + 1]?.indent ?? curr.indent;
      const [body, afterTry] =
        nextIndent > curr.indent ? parseBlock(lines, idx + 1, nextIndent) : [[], idx + 1];
      idx = afterTry;
      const excepts: { line: number; text: string; body: BlockNode[] }[] = [];
      while (idx < lines.length && lines[idx].indent === curr.indent && /^(except|else|finally)\b.*:$/.test(lines[idx].text)) {
        const exIndent = lines[idx + 1]?.indent ?? curr.indent;
        const [exBody, afterEx] =
          exIndent > curr.indent ? parseBlock(lines, idx + 1, exIndent) : [[], idx + 1];
        excepts.push({ line: lines[idx].line, text: lines[idx].text, body: exBody });
        idx = afterEx;
      }
      nodes.push({ kind: 'try', line: curr.line, text, body, excepts });
      continue;
    }

    const withMatch = text.match(/^with\s+(.+):$/);
    if (withMatch) {
      const nextIndent = lines[idx + 1]?.indent ?? curr.indent;
      const [body, nextIdx] =
        nextIndent > curr.indent ? parseBlock(lines, idx + 1, nextIndent) : [[], idx + 1];
      nodes.push({ kind: 'with', line: curr.line, text, header: withMatch[1].trim(), body });
      idx = nextIdx;
      continue;
    }

    nodes.push({ kind: 'simple', line: curr.line, text });
    idx += 1;
  }

  return [nodes, idx];
}

// ---------- Safe Expression Evaluator ----------

function splitTopLevel(expr: string, sep: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: '"' | "'" | null = null;
  let start = 0;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '(' || ch === '[' || ch === '{') {
      depth += 1;
    } else if (ch === ')' || ch === ']' || ch === '}') {
      depth = Math.max(0, depth - 1);
    } else if (depth === 0 && expr.slice(i, i + sep.length) === sep) {
      parts.push(expr.slice(start, i).trim());
      start = i + sep.length;
      i += sep.length - 1;
    }
  }
  const tail = expr.slice(start).trim();
  if (tail || parts.length > 0) parts.push(tail);
  return parts;
}

function findTopLevelOp(expr: string, ops: string[]): { index: number; op: string } | null {
  let depth = 0;
  let quote: '"' | "'" | null = null;

  // Scan right-to-left for left-associative binary ops
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    if (quote) {
      if (ch === quote && expr[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === ')' || ch === ']' || ch === '}') {
      depth += 1;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth !== 0) continue;

    for (const op of ops) {
      const start = i - op.length + 1;
      if (start < 0) continue;
      if (expr.slice(start, i + 1) !== op) continue;

      if (/^[a-z]/.test(op)) {
        const before = start === 0 ? ' ' : expr[start - 1];
        const after = i + 1 >= expr.length ? ' ' : expr[i + 1];
        if (/[A-Za-z0-9_]/.test(before) || /[A-Za-z0-9_]/.test(after)) continue;
      }

      // Avoid treating unary + / - or scientific notation as binary
      if ((op === '+' || op === '-') && start > 0) {
        const prevNonSpace = expr.slice(0, start).trimEnd().slice(-1);
        if (!prevNonSpace || /[+\-*/%(=,[{:<>=!]/.test(prevNonSpace)) continue;
      }
      if (op === '*' && (expr[start - 1] === '*' || expr[i + 1] === '*')) continue;
      if (op === '/' && (expr[start - 1] === '/' || expr[i + 1] === '/')) continue;
      if ((op === '<' || op === '>') && expr[i + 1] === '=') continue;
      if (op === '=' && (expr[start - 1] === '=' || expr[i + 1] === '=')) continue;

      return { index: start, op };
    }
  }
  return null;
}

function stripOuterParens(expr: string): string {
  let s = expr.trim();
  while (s.startsWith('(') && s.endsWith(')')) {
    let depth = 0;
    let quote: '"' | "'" | null = null;
    let wrapsWhole = true;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (quote) {
        if (ch === '\\') {
          i += 1;
          continue;
        }
        if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '(' || ch === '[' || ch === '{') depth += 1;
      else if (ch === ')' || ch === ']' || ch === '}') {
        depth -= 1;
        if (depth === 0 && i < s.length - 1) {
          wrapsWhole = false;
          break;
        }
      }
    }
    if (!wrapsWhole) break;
    s = s.slice(1, -1).trim();
  }
  return s;
}

class ReturnSignal {
  constructor(public value: PyVal) {}
}
class BreakSignal {}
class ContinueSignal {}

interface TracerRuntime {
  globals: Map<string, PyVal>;
  localsStack: Map<string, PyVal>[];
  steps: LiveTraceStep[];
  consoleLines: string[];
  executedLines: number[];
  prevVars: Record<string, string>;
  truncated: boolean;
  callDepth: number;
}

function lookupVar(rt: TracerRuntime, name: string): { found: boolean; value: PyVal } {
  for (let i = rt.localsStack.length - 1; i >= 0; i--) {
    if (rt.localsStack[i].has(name)) {
      return { found: true, value: rt.localsStack[i].get(name) ?? null };
    }
  }
  if (rt.globals.has(name)) {
    return { found: true, value: rt.globals.get(name) ?? null };
  }
  return { found: false, value: null };
}

function setVar(rt: TracerRuntime, name: string, value: PyVal) {
  if (rt.localsStack.length > 0) {
    rt.localsStack[rt.localsStack.length - 1].set(name, value);
  } else {
    rt.globals.set(name, value);
  }
}

function snapshotVars(rt: TracerRuntime): LiveTraceVariable[] {
  const merged = new Map<string, PyVal>();
  rt.globals.forEach((v, k) => {
    if (!isFunc(v) && !k.startsWith('__')) merged.set(k, v);
  });
  for (const scope of rt.localsStack) {
    scope.forEach((v, k) => {
      if (!isFunc(v) && !k.startsWith('__')) merged.set(k, v);
    });
  }

  const nextVars: Record<string, string> = {};
  const list: LiveTraceVariable[] = [];

  merged.forEach((val, name) => {
    const formatted = formatPyVal(val, false);
    nextVars[name] = formatted;
    const hadPrev = name in rt.prevVars;
    const prevValue = rt.prevVars[name];
    const isNew = !hadPrev;
    const isMutated = hadPrev && prevValue !== formatted;
    list.push({
      name,
      value: formatted,
      type: getPyTypeName(val),
      isNew,
      isMutated,
      prevValue: isMutated ? prevValue : undefined,
    });
  });

  rt.prevVars = nextVars;
  return list;
}

function evalFString(inner: string, rt: TracerRuntime): string {
  let out = '';
  let i = 0;
  while (i < inner.length) {
    if (inner[i] === '{') {
      if (inner[i + 1] === '{') {
        out += '{';
        i += 2;
        continue;
      }
      let depth = 1;
      let j = i + 1;
      let q: '"' | "'" | null = null;
      while (j < inner.length && depth > 0) {
        const ch = inner[j];
        if (q) {
          if (ch === q && inner[j - 1] !== '\\') q = null;
        } else if (ch === '"' || ch === "'") q = ch;
        else if (ch === '{') depth += 1;
        else if (ch === '}') depth -= 1;
        j += 1;
      }
      const exprBody = inner.slice(i + 1, j - 1);
      // Split optional format specifier outside brackets/quotes
      let colonIdx = -1;
      let bd = 0;
      let bq: '"' | "'" | null = null;
      for (let k = 0; k < exprBody.length; k++) {
        const ch = exprBody[k];
        if (bq) {
          if (ch === bq && exprBody[k - 1] !== '\\') bq = null;
        } else if (ch === '"' || ch === "'") bq = ch;
        else if (ch === '[' || ch === '(' || ch === '{') bd += 1;
        else if (ch === ']' || ch === ')' || ch === '}') bd = Math.max(0, bd - 1);
        else if (ch === ':' && bd === 0) {
          colonIdx = k;
          break;
        }
      }
      const rawExpr = colonIdx >= 0 ? exprBody.slice(0, colonIdx).trim() : exprBody.trim();
      const fmtSpec = colonIdx >= 0 ? exprBody.slice(colonIdx + 1).trim() : '';
      const val = evalExpr(rawExpr, rt);
      let rendered = formatPyVal(val, true);
      if (fmtSpec) {
        const decMatch = fmtSpec.match(/^\.(\d+)f$/);
        const widthMatch = fmtSpec.match(/^(\d+)$/);
        if (decMatch && typeof val === 'number') {
          rendered = val.toFixed(Number(decMatch[1]));
        } else if (widthMatch) {
          rendered = rendered.padEnd(Number(widthMatch[1]), ' ');
        }
      }
      out += rendered;
      i = j;
    } else if (inner[i] === '}' && inner[i + 1] === '}') {
      out += '}';
      i += 2;
    } else if (inner[i] === '\\' && i + 1 < inner.length) {
      const nextCh = inner[i + 1];
      if (nextCh === 'n') out += '\n';
      else if (nextCh === 't') out += '\t';
      else out += nextCh;
      i += 2;
    } else {
      out += inner[i];
      i += 1;
    }
  }
  return out;
}

function unescapePyString(s: string): string {
  return s
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

function evalComparison(op: string, left: PyVal, right: PyVal): boolean {
  if (op === '==') return formatPyVal(left, false) === formatPyVal(right, false);
  if (op === '!=') return formatPyVal(left, false) !== formatPyVal(right, false);
  if (op === 'is') return left === right;
  if (op === 'is not') return left !== right;
  if (op === 'in') {
    if (typeof right === 'string' && typeof left === 'string') return right.includes(left);
    if (isDict(right)) return right.entries.some(([k]) => k === String(left));
    const list = toIterable(right);
    return list ? list.some((x) => formatPyVal(x, false) === formatPyVal(left, false)) : false;
  }
  if (op === 'not in') {
    return !evalComparison('in', left, right);
  }
  if (typeof left === 'number' && typeof right === 'number') {
    if (op === '<') return left < right;
    if (op === '<=') return left <= right;
    if (op === '>') return left > right;
    if (op === '>=') return left >= right;
  }
  if (typeof left === 'string' && typeof right === 'string') {
    if (op === '<') return left < right;
    if (op === '<=') return left <= right;
    if (op === '>') return left > right;
    if (op === '>=') return left >= right;
  }
  return false;
}

function callMethodOrBuiltin(
  target: PyVal | null,
  name: string,
  args: PyVal[],
  rt: TracerRuntime
): PyVal {
  if (target === null) {
    // Built-in functions
    switch (name) {
      case 'range': {
        const nums = args.map((a) => Number(a) || 0);
        let start = 0;
        let stop = 0;
        let step = 1;
        if (nums.length === 1) stop = nums[0];
        else if (nums.length === 2) [start, stop] = nums;
        else if (nums.length >= 3) [start, stop, step] = nums;
        if (step === 0) return [];
        const arr: number[] = [];
        if (step > 0) {
          for (let i = start; i < stop && arr.length < MAX_LOOP_ITERS; i += step) arr.push(i);
        } else {
          for (let i = start; i > stop && arr.length < MAX_LOOP_ITERS; i += step) arr.push(i);
        }
        return arr;
      }
      case 'len': {
        const v = args[0];
        if (typeof v === 'string' || Array.isArray(v)) return v.length;
        if (isTuple(v) || isSet(v)) return v.items.length;
        if (isDict(v)) return v.entries.length;
        return 0;
      }
      case 'enumerate': {
        const items = toIterable(args[0]) || [];
        const start = typeof args[1] === 'number' ? args[1] : 0;
        return items.map((item, idx) => ({ __pyType: 'tuple' as const, items: [start + idx, item] }));
      }
      case 'zip': {
        const lists = args.map((a) => toIterable(a) || []);
        const minLen = lists.length ? Math.min(...lists.map((l) => l.length)) : 0;
        const out: PyVal[] = [];
        for (let i = 0; i < minLen; i++) {
          out.push({ __pyType: 'tuple', items: lists.map((l) => l[i]) });
        }
        return out;
      }
      case 'sum': {
        const items = toIterable(args[0]) || [];
        return items.reduce<number>((acc, x) => acc + (typeof x === 'number' ? x : 0), 0);
      }
      case 'min': {
        const items = args.length === 1 ? toIterable(args[0]) || args : args;
        const nums = items.filter((x): x is number => typeof x === 'number');
        return nums.length ? Math.min(...nums) : null;
      }
      case 'max': {
        const items = args.length === 1 ? toIterable(args[0]) || args : args;
        const nums = items.filter((x): x is number => typeof x === 'number');
        return nums.length ? Math.max(...nums) : null;
      }
      case 'abs':
        return typeof args[0] === 'number' ? Math.abs(args[0]) : 0;
      case 'round': {
        const n = typeof args[0] === 'number' ? args[0] : 0;
        const d = typeof args[1] === 'number' ? args[1] : 0;
        const factor = Math.pow(10, d);
        return Math.round(n * factor) / factor;
      }
      case 'int':
        return parseInt(String(args[0] ?? 0), 10) || 0;
      case 'float':
        return parseFloat(String(args[0] ?? 0)) || 0;
      case 'str':
        return formatPyVal(args[0] ?? '', true);
      case 'bool':
        return isTruthy(args[0] ?? null);
      case 'list':
        return toIterable(args[0] ?? []) || [];
      case 'sorted': {
        const items = [...(toIterable(args[0]) || [])];
        return items.sort((a, b) => (a === b ? 0 : String(a) < String(b) ? -1 : 1));
      }
      case 'type':
        return { __pyType: 'opaque', repr: `<class '${getPyTypeName(args[0] ?? null)}'>` };
      case 'any':
        return (toIterable(args[0]) || []).some(isTruthy);
      case 'all':
        return (toIterable(args[0]) || []).every(isTruthy);
      default: {
        const fn = lookupVar(rt, name);
        if (fn.found && isFunc(fn.value) && rt.callDepth < 8) {
          const scope = new Map<string, PyVal>();
          fn.value.params.forEach((p, idx) => scope.set(p, args[idx] ?? null));
          rt.localsStack.push(scope);
          rt.callDepth += 1;
          let retVal: PyVal = null;
          try {
            execBlock(fn.value.body, rt);
          } catch (sig) {
            if (sig instanceof ReturnSignal) {
              retVal = sig.value;
            } else {
              throw sig;
            }
          } finally {
            rt.callDepth -= 1;
            rt.localsStack.pop();
          }
          return retVal;
        }
        return { __pyType: 'opaque', repr: `${name}(${args.map((a) => formatPyVal(a, false)).join(', ')})` };
      }
    }
  }

  // Methods on target values
  if (Array.isArray(target)) {
    if (name === 'append') {
      target.push(args[0] ?? null);
      return null;
    }
    if (name === 'pop') {
      const idx = typeof args[0] === 'number' ? args[0] : target.length - 1;
      return target.splice(idx, 1)[0] ?? null;
    }
    if (name === 'extend') {
      const more = toIterable(args[0]) || [];
      target.push(...more);
      return null;
    }
    if (name === 'sort') {
      target.sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))));
      return null;
    }
    if (name === 'count') {
      const needle = formatPyVal(args[0] ?? null, false);
      return target.filter((x) => formatPyVal(x, false) === needle).length;
    }
    if (name === 'clear') {
      target.length = 0;
      return null;
    }
    if (name === 'copy') return [...target];
  }

  if (isDict(target)) {
    if (name === 'keys') return target.entries.map(([k]) => k);
    if (name === 'values') return target.entries.map(([, v]) => v);
    if (name === 'items') {
      return target.entries.map(([k, v]) => ({ __pyType: 'tuple' as const, items: [k, v] }));
    }
    if (name === 'get') {
      const key = String(args[0] ?? '');
      const hit = target.entries.find(([k]) => k === key);
      return hit ? hit[1] : args[1] ?? null;
    }
    if (name === 'pop') {
      const key = String(args[0] ?? '');
      const idx = target.entries.findIndex(([k]) => k === key);
      if (idx >= 0) return target.entries.splice(idx, 1)[0][1];
      return args[1] ?? null;
    }
  }

  if (typeof target === 'string') {
    if (name === 'strip') return target.trim();
    if (name === 'lower') return target.toLowerCase();
    if (name === 'upper') return target.toUpperCase();
    if (name === 'split') {
      const sep = typeof args[0] === 'string' ? args[0] : null;
      return sep !== null ? target.split(sep) : target.trim().split(/\s+/).filter(Boolean);
    }
    if (name === 'join') {
      const items = toIterable(args[0]) || [];
      return items.map((x) => formatPyVal(x, true)).join(target);
    }
    if (name === 'replace') {
      return target.split(String(args[0] ?? '')).join(String(args[1] ?? ''));
    }
    if (name === 'startswith') return target.startsWith(String(args[0] ?? ''));
    if (name === 'endswith') return target.endsWith(String(args[0] ?? ''));
    if (name === 'splitlines') return target.split(/\r?\n/);
  }

  return {
    __pyType: 'opaque',
    repr: `${formatPyVal(target, false)}.${name}(${args.map((a) => formatPyVal(a, false)).join(', ')})`,
  };
}

function evalExpr(rawExpr: string, rt: TracerRuntime): PyVal {
  const expr = stripOuterParens(rawExpr);
  if (!expr) return null;

  // Ternary: a if cond else b
  const ifPos = findTopLevelOp(expr, ['if']);
  if (ifPos) {
    const afterIf = expr.slice(ifPos.index + 2);
    const elsePos = findTopLevelOp(afterIf, ['else']);
    if (elsePos) {
      const trueBranch = expr.slice(0, ifPos.index).trim();
      const condExpr = afterIf.slice(0, elsePos.index).trim();
      const falseBranch = afterIf.slice(elsePos.index + 4).trim();
      return isTruthy(evalExpr(condExpr, rt)) ? evalExpr(trueBranch, rt) : evalExpr(falseBranch, rt);
    }
  }

  // Boolean operators: or, and
  const orOp = findTopLevelOp(expr, ['or']);
  if (orOp) {
    const left = evalExpr(expr.slice(0, orOp.index), rt);
    return isTruthy(left) ? left : evalExpr(expr.slice(orOp.index + 2), rt);
  }
  const andOp = findTopLevelOp(expr, ['and']);
  if (andOp) {
    const left = evalExpr(expr.slice(0, andOp.index), rt);
    return !isTruthy(left) ? left : evalExpr(expr.slice(andOp.index + 3), rt);
  }

  // Unary not
  if (/^not\s+/.test(expr)) {
    return !isTruthy(evalExpr(expr.slice(3).trim(), rt));
  }

  // Comparisons
  const cmpOp = findTopLevelOp(expr, ['not in', 'is not', '==', '!=', '<=', '>=', '<', '>', 'in', 'is']);
  if (cmpOp) {
    const left = evalExpr(expr.slice(0, cmpOp.index), rt);
    const right = evalExpr(expr.slice(cmpOp.index + cmpOp.op.length), rt);
    return evalComparison(cmpOp.op, left, right);
  }

  // Addition / Subtraction
  const addOp = findTopLevelOp(expr, ['+', '-']);
  if (addOp) {
    const left = evalExpr(expr.slice(0, addOp.index), rt);
    const right = evalExpr(expr.slice(addOp.index + 1), rt);
    if (addOp.op === '+') {
      if (typeof left === 'number' && typeof right === 'number') return left + right;
      if (typeof left === 'string' && typeof right === 'string') return left + right;
      if (Array.isArray(left) && Array.isArray(right)) return [...left, ...right];
      return `${formatPyVal(left, true)}${formatPyVal(right, true)}`;
    }
    return (Number(left) || 0) - (Number(right) || 0);
  }

  // Multiplication / Division / Modulo
  const mulOp = findTopLevelOp(expr, ['//', '*', '/', '%']);
  if (mulOp) {
    const left = evalExpr(expr.slice(0, mulOp.index), rt);
    const right = evalExpr(expr.slice(mulOp.index + mulOp.op.length), rt);
    if (mulOp.op === '*') {
      if (typeof left === 'string' && typeof right === 'number') return left.repeat(Math.max(0, right));
      if (typeof left === 'number' && typeof right === 'number') return left * right;
      return 0;
    }
    const a = Number(left) || 0;
    const b = Number(right) || 0;
    if (b === 0) throw new Error('ZeroDivisionError: division by zero');
    if (mulOp.op === '/') return a / b;
    if (mulOp.op === '//') return Math.floor(a / b);
    if (mulOp.op === '%') return ((a % b) + b) % b;
  }

  // Unary +/-
  if (expr.startsWith('-') && expr.length > 1) {
    const inner = evalExpr(expr.slice(1), rt);
    return typeof inner === 'number' ? -inner : 0;
  }

  // Power
  const powOp = findTopLevelOp(expr, ['**']);
  if (powOp) {
    const left = Number(evalExpr(expr.slice(0, powOp.index), rt)) || 0;
    const right = Number(evalExpr(expr.slice(powOp.index + 2), rt)) || 0;
    return Math.pow(left, right);
  }

  // Literals: booleans, None, numbers
  if (expr === 'True') return true;
  if (expr === 'False') return false;
  if (expr === 'None') return null;
  if (/^\d+(\.\d+)?$/.test(expr)) return Number(expr);

  // Triple-quoted or single/double quoted strings & f-strings
  const fStrDouble = expr.match(/^[fF][rR]?"([\s\S]*)"$/);
  if (fStrDouble) return evalFString(fStrDouble[1], rt);
  const fStrSingle = expr.match(/^[fF][rR]?'([\s\S]*)'$/);
  if (fStrSingle) return evalFString(fStrSingle[1], rt);

  const plainDouble = expr.match(/^[rRuU]?"([\s\S]*)"$/);
  if (plainDouble && !splitTopLevel(expr, '+').some((_, idx) => idx > 0)) {
    return expr.startsWith('r') || expr.startsWith('R') ? plainDouble[1] : unescapePyString(plainDouble[1]);
  }
  const plainSingle = expr.match(/^[rRuU]?'([\s\S]*)'$/);
  if (plainSingle && !splitTopLevel(expr, '+').some((_, idx) => idx > 0)) {
    return expr.startsWith('r') || expr.startsWith('R') ? plainSingle[1] : unescapePyString(plainSingle[1]);
  }

  // List literal or simple list comprehension
  if (expr.startsWith('[') && expr.endsWith(']')) {
    const inner = expr.slice(1, -1).trim();
    if (!inner) return [];
    const compMatch = inner.match(/^(.+?)\s+for\s+([A-Za-z_]\w*)\s+in\s+(.+?)(?:\s+if\s+(.+))?$/);
    if (compMatch) {
      const [, mapExpr, varName, iterExpr, filterExpr] = compMatch;
      const items = toIterable(evalExpr(iterExpr, rt)) || [];
      const res: PyVal[] = [];
      const compScope = new Map<string, PyVal>();
      rt.localsStack.push(compScope);
      try {
        for (const item of items.slice(0, MAX_LOOP_ITERS)) {
          compScope.set(varName, item);
          if (filterExpr && !isTruthy(evalExpr(filterExpr, rt))) continue;
          res.push(evalExpr(mapExpr, rt));
        }
      } finally {
        rt.localsStack.pop();
      }
      return res;
    }
    return splitTopLevel(inner, ',').filter(Boolean).map((p) => evalExpr(p, rt));
  }

  // Dict or Set literal
  if (expr.startsWith('{') && expr.endsWith('}')) {
    const inner = expr.slice(1, -1).trim();
    if (!inner) return { __pyType: 'dict', entries: [] };
    const parts = splitTopLevel(inner, ',').filter(Boolean);
    const hasColon = parts.some((p) => findTopLevelOp(p, [':']) !== null);
    if (hasColon) {
      const entries: [string, PyVal][] = [];
      for (const part of parts) {
        const colon = findTopLevelOp(part, [':']);
        if (colon) {
          const kVal = evalExpr(part.slice(0, colon.index), rt);
          const vVal = evalExpr(part.slice(colon.index + 1), rt);
          entries.push([formatPyVal(kVal, true), vVal]);
        }
      }
      return { __pyType: 'dict', entries };
    }
    return { __pyType: 'set', items: parts.map((p) => evalExpr(p, rt)) };
  }

  // Tuple (via top-level comma)
  const tupleParts = splitTopLevel(expr, ',');
  if (tupleParts.length > 1) {
    return {
      __pyType: 'tuple',
      items: tupleParts.filter(Boolean).map((p) => evalExpr(p, rt)),
    };
  }

  // Simple variable identifier
  if (/^[A-Za-z_]\w*$/.test(expr)) {
    const found = lookupVar(rt, expr);
    return found.found ? found.value : { __pyType: 'opaque', repr: expr };
  }

  // Postfix chain: indexing `[...]`, attribute `.attr`, or call `(...)`
  // Find the last postfix token at depth 0
  let depth = 0;
  let quote: '"' | "'" | null = null;
  let lastSuffixStart = -1;
  let lastSuffixKind: 'call' | 'index' | 'attr' | null = null;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(' || ch === '[' || ch === '{') {
      if (depth === 0 && i > 0) {
        lastSuffixStart = i;
        lastSuffixKind = ch === '(' ? 'call' : ch === '[' ? 'index' : null;
      }
      depth += 1;
    } else if (ch === ')' || ch === ']' || ch === '}') {
      depth = Math.max(0, depth - 1);
    } else if (depth === 0 && ch === '.') {
      lastSuffixStart = i;
      lastSuffixKind = 'attr';
    }
  }

  if (lastSuffixStart > 0 && lastSuffixKind === 'call' && expr.endsWith(')')) {
    const calleeRaw = expr.slice(0, lastSuffixStart).trim();
    const argsRaw = expr.slice(lastSuffixStart + 1, -1).trim();
    const argParts = argsRaw ? splitTopLevel(argsRaw, ',').filter(Boolean) : [];
    const positionalArgs = argParts
      .filter((a) => !/^[A-Za-z_]\w*\s*=[^=]/.test(a))
      .map((a) => evalExpr(a, rt));

    const dotPos = findTopLevelOp(calleeRaw, ['.']);
    if (dotPos) {
      const obj = evalExpr(calleeRaw.slice(0, dotPos.index), rt);
      const methodName = calleeRaw.slice(dotPos.index + 1).trim();
      return callMethodOrBuiltin(obj, methodName, positionalArgs, rt);
    }
    return callMethodOrBuiltin(null, calleeRaw, positionalArgs, rt);
  }

  if (lastSuffixStart > 0 && lastSuffixKind === 'index' && expr.endsWith(']')) {
    const obj = evalExpr(expr.slice(0, lastSuffixStart), rt);
    const keyRaw = expr.slice(lastSuffixStart + 1, -1).trim();
    const keyVal = evalExpr(keyRaw, rt);
    if (Array.isArray(obj) || isTuple(obj) || typeof obj === 'string') {
      const arr = Array.isArray(obj) ? obj : isTuple(obj) ? obj.items : obj.split('');
      const idx = typeof keyVal === 'number' ? (keyVal < 0 ? arr.length + keyVal : keyVal) : 0;
      return arr[idx] ?? null;
    }
    if (isDict(obj)) {
      const hit = obj.entries.find(([k]) => k === formatPyVal(keyVal, true));
      return hit ? hit[1] : null;
    }
  }

  if (lastSuffixStart > 0 && lastSuffixKind === 'attr') {
    const obj = evalExpr(expr.slice(0, lastSuffixStart), rt);
    const attrName = expr.slice(lastSuffixStart + 1).trim();
    return { __pyType: 'opaque', repr: `${formatPyVal(obj, false)}.${attrName}` };
  }

  return { __pyType: 'opaque', repr: expr };
}

function recordStep(
  rt: TracerRuntime,
  partial: Omit<LiveTraceStep, 'id' | 'stepNumber' | 'variables' | 'consoleLines' | 'executedLines'>
) {
  if (rt.steps.length >= MAX_STEPS) {
    rt.truncated = true;
    return;
  }
  const executedBefore = [...rt.executedLines];
  if (!rt.executedLines.includes(partial.line)) {
    rt.executedLines.push(partial.line);
  }
  const vars = snapshotVars(rt);
  rt.steps.push({
    ...partial,
    id: `step-${rt.steps.length + 1}-L${partial.line}`,
    stepNumber: rt.steps.length + 1,
    variables: vars,
    consoleLines: [...rt.consoleLines],
    executedLines: executedBefore,
  });
}

function assignTarget(rt: TracerRuntime, targetExpr: string, val: PyVal) {
  const targets = splitTopLevel(targetExpr, ',').map((t) => t.trim()).filter(Boolean);
  if (targets.length > 1) {
    const items = toIterable(val) || [val];
    targets.forEach((t, idx) => {
      if (/^[A-Za-z_]\w*$/.test(t)) {
        setVar(rt, t, items[idx] ?? null);
      }
    });
    return;
  }

  const single = targets[0] || targetExpr.trim();
  const idxMatch = single.match(/^([A-Za-z_]\w*)\[(.+)\]$/);
  if (idxMatch) {
    const container = lookupVar(rt, idxMatch[1]);
    const keyVal = evalExpr(idxMatch[2], rt);
    if (container.found && isDict(container.value)) {
      const k = formatPyVal(keyVal, true);
      const existing = container.value.entries.find(([entryK]) => entryK === k);
      if (existing) existing[1] = val;
      else container.value.entries.push([k, val]);
      return;
    }
    if (container.found && Array.isArray(container.value) && typeof keyVal === 'number') {
      container.value[keyVal] = val;
      return;
    }
  }
  if (/^[A-Za-z_]\w*$/.test(single)) {
    setVar(rt, single, val);
  }
}

function execBlock(nodes: BlockNode[], rt: TracerRuntime) {
  for (const node of nodes) {
    if (rt.steps.length >= MAX_STEPS) {
      rt.truncated = true;
      return;
    }

    if (node.kind === 'def') {
      setVar(rt, node.name, {
        __pyType: 'func',
        name: node.name,
        params: node.params,
        body: node.body,
      });
      recordStep(rt, {
        line: node.line,
        codeText: node.text,
        kind: 'statement',
        title: `Define function ${node.name}()`,
        detail: `Registers function ${node.name}(${node.params.join(', ')}) in memory so it can be called later.`,
      });
      continue;
    }

    if (node.kind === 'for') {
      const iterableVal = evalExpr(node.iterExpr, rt);
      const items = toIterable(iterableVal) || [];
      const total = items.length;
      let iterIndex = 0;

      for (const item of items.slice(0, MAX_LOOP_ITERS)) {
        if (rt.steps.length >= MAX_STEPS) {
          rt.truncated = true;
          break;
        }
        iterIndex += 1;
        assignTarget(rt, node.target, item);
        const displayVal = formatPyVal(item, false);
        recordStep(rt, {
          line: node.line,
          codeText: node.text,
          kind: 'loop-iter',
          title: `For Loop · Iteration ${iterIndex} of ${total}`,
          detail: `Pulls item #${iterIndex} from ${node.iterExpr} → sets ${node.target} = ${displayVal} and enters loop body.`,
          loopContext: {
            variable: node.target,
            value: displayVal,
            iteration: iterIndex,
            totalIterations: total,
            iterableLabel: node.iterExpr,
          },
        });

        try {
          execBlock(node.body, rt);
        } catch (sig) {
          if (sig instanceof ContinueSignal) {
            continue;
          }
          if (sig instanceof BreakSignal) {
            recordStep(rt, {
              line: node.line,
              codeText: node.text,
              kind: 'loop-exit',
              title: 'Loop Stopped Early (break)',
              detail: `Exited the for loop early during iteration ${iterIndex}.`,
            });
            iterIndex = -1;
            break;
          }
          throw sig;
        }
      }

      if (iterIndex >= 0 && rt.steps.length < MAX_STEPS) {
        recordStep(rt, {
          line: node.line,
          codeText: node.text,
          kind: 'loop-exit',
          title: total === 0 ? 'Loop Skipped (Empty Sequence)' : 'Loop Completed',
          detail:
            total === 0
              ? `${node.iterExpr} has 0 items, so the loop body did not run.`
              : `Finished all ${iterIndex} iteration${iterIndex === 1 ? '' : 's'} of ${node.iterExpr}.`,
        });
      }
      continue;
    }

    if (node.kind === 'while') {
      let guard = 0;
      while (guard < MAX_LOOP_ITERS && rt.steps.length < MAX_STEPS) {
        const condResult = isTruthy(evalExpr(node.condExpr, rt));
        guard += 1;
        recordStep(rt, {
          line: node.line,
          codeText: node.text,
          kind: 'condition',
          title: condResult ? `While Loop · Check #${guard} (True)` : 'While Loop Exited (False)',
          detail: condResult
            ? `Condition "${node.condExpr}" is True — runs loop body iteration #${guard}.`
            : `Condition "${node.condExpr}" became False — exits while loop.`,
          conditionContext: {
            keyword: 'while',
            expression: node.condExpr,
            result: condResult,
            branchStatus: condResult ? 'entered' : 'skipped',
          },
        });
        if (!condResult) break;
        try {
          execBlock(node.body, rt);
        } catch (sig) {
          if (sig instanceof ContinueSignal) continue;
          if (sig instanceof BreakSignal) break;
          throw sig;
        }
      }
      continue;
    }

    if (node.kind === 'if_chain') {
      let matched = false;
      for (const br of node.branches) {
        if (matched) break;
        if (br.kind === 'else') {
          matched = true;
          recordStep(rt, {
            line: br.line,
            codeText: br.text,
            kind: 'condition',
            title: 'Else Branch Entered',
            detail: 'All earlier conditions were False, so Python runs the fallback else block.',
            conditionContext: {
              keyword: 'else',
              expression: 'Fallback branch',
              result: true,
              branchStatus: 'entered',
            },
          });
          execBlock(br.body, rt);
        } else {
          const res = isTruthy(evalExpr(br.expr, rt));
          if (res) matched = true;
          recordStep(rt, {
            line: br.line,
            codeText: br.text,
            kind: 'condition',
            title: `${br.kind.toUpperCase()} Check · ${res ? 'True ✓' : 'False ✕'}`,
            detail: res
              ? `Tests "${br.expr}" → True. Enters this branch.`
              : `Tests "${br.expr}" → False. Skips this block.`,
            conditionContext: {
              keyword: br.kind,
              expression: br.expr,
              result: res,
              branchStatus: res ? 'entered' : 'skipped',
            },
          });
          if (res) {
            execBlock(br.body, rt);
          }
        }
      }
      continue;
    }

    if (node.kind === 'try') {
      recordStep(rt, {
        line: node.line,
        codeText: node.text,
        kind: 'statement',
        title: 'Enter try Block',
        detail: 'Runs protected code inside try; jumps to except if an error happens.',
      });
      execBlock(node.body, rt);
      continue;
    }

    if (node.kind === 'with') {
      const asMatch = node.header.match(/^(.+?)\s+as\s+([A-Za-z_]\w*)$/);
      if (asMatch) {
        const res = evalExpr(asMatch[1], rt);
        setVar(rt, asMatch[2], res);
      }
      recordStep(rt, {
        line: node.line,
        codeText: node.text,
        kind: 'statement',
        title: 'Open Context Manager',
        detail: `Opens "${node.header}" and ensures automatic cleanup when the block exits.`,
      });
      execBlock(node.body, rt);
      continue;
    }

    // Simple statement
    const t = node.text;

    if (t === 'pass') {
      recordStep(rt, {
        line: node.line,
        codeText: t,
        kind: 'statement',
        title: 'Pass (No-Op)',
        detail: 'Placeholder statement that does nothing and continues.',
      });
      continue;
    }

    if (t === 'continue') {
      recordStep(rt, {
        line: node.line,
        codeText: t,
        kind: 'statement',
        title: 'Continue to Next Iteration',
        detail: 'Skips the rest of the loop body and jumps straight to the next item.',
      });
      throw new ContinueSignal();
    }

    if (t === 'break') {
      recordStep(rt, {
        line: node.line,
        codeText: t,
        kind: 'statement',
        title: 'Break Out of Loop',
        detail: 'Stops the enclosing loop immediately.',
      });
      throw new BreakSignal();
    }

    if (t.startsWith('return')) {
      const rhs = t.slice(6).trim();
      const val = rhs ? evalExpr(rhs, rt) : null;
      recordStep(rt, {
        line: node.line,
        codeText: t,
        kind: 'return',
        title: `Return ${formatPyVal(val, false)}`,
        detail: `Returns ${formatPyVal(val, false)} back to the caller.`,
      });
      throw new ReturnSignal(val);
    }

    if (/^(import|from)\s+/.test(t)) {
      recordStep(rt, {
        line: node.line,
        codeText: t,
        kind: 'import',
        title: 'Import Module',
        detail: `Loads ${t.replace(/^(import|from)\s+/, '')} into scope.`,
      });
      continue;
    }

    // print(...) statement
    const printMatch = t.match(/^print\s*\((.*)\)$/);
    if (printMatch) {
      const argsRaw = printMatch[1].trim();
      const argParts = argsRaw ? splitTopLevel(argsRaw, ',').filter(Boolean) : [];
      const sepArg = argParts.find((a) => /^sep\s*=/.test(a));
      const sep = sepArg ? String(evalExpr(sepArg.split('=').slice(1).join('='), rt)) : ' ';
      const printableArgs = argParts.filter((a) => !/^(sep|end)\s*=/.test(a));
      const rendered = printableArgs.map((a) => formatPyVal(evalExpr(a, rt), true)).join(sep);

      const newLines = rendered.split('\n');
      for (const ln of newLines) {
        rt.consoleLines.push(ln);
      }

      recordStep(rt, {
        line: node.line,
        codeText: t,
        kind: 'print',
        title: 'Print to Console',
        detail: `Evaluates arguments and writes "${rendered}" to Standard Output.`,
        printOutput: rendered,
      });
      continue;
    }

    // Augmented assignment (+=, -=, *=, /=)
    const augMatch = t.match(/^([A-Za-z_]\w*(?:\[[^\]]+\])?)\s*(\+=|-=|\*=|\/=)\s*(.+)$/);
    if (augMatch) {
      const [, lhs, op, rhs] = augMatch;
      const curVal = evalExpr(lhs, rt);
      const delta = evalExpr(rhs, rt);
      let nextVal: PyVal = curVal;
      if (op === '+=') {
        if (typeof curVal === 'number' && typeof delta === 'number') nextVal = curVal + delta;
        else if (typeof curVal === 'string') nextVal = curVal + formatPyVal(delta, true);
        else if (Array.isArray(curVal) && Array.isArray(delta)) nextVal = [...curVal, ...delta];
      } else if (op === '-=') {
        nextVal = (Number(curVal) || 0) - (Number(delta) || 0);
      } else if (op === '*=') {
        nextVal = (Number(curVal) || 0) * (Number(delta) || 0);
      } else if (op === '/=') {
        const d = Number(delta) || 0;
        if (d === 0) throw new Error('ZeroDivisionError: division by zero');
        nextVal = (Number(curVal) || 0) / d;
      }
      assignTarget(rt, lhs, nextVal);
      recordStep(rt, {
        line: node.line,
        codeText: t,
        kind: 'assignment',
        title: `Update ${lhs} = ${formatPyVal(nextVal, false)}`,
        detail: `Updates ${lhs} (${formatPyVal(curVal, false)} ${op} ${formatPyVal(delta, false)}) → ${formatPyVal(nextVal, false)}.`,
      });
      continue;
    }

    // Standard assignment (avoiding ==)
    const assignMatch = t.match(/^([^=<>!]+?)\s*=\s*(?!=)(.+)$/);
    if (assignMatch && !assignMatch[1].includes('(')) {
      const [, lhs, rhs] = assignMatch;
      const val = evalExpr(rhs, rt);
      assignTarget(rt, lhs, val);
      const trimmedLhs = lhs.trim();
      recordStep(rt, {
        line: node.line,
        codeText: t,
        kind: 'assignment',
        title: `Assign ${trimmedLhs} = ${formatPyVal(val, false)}`,
        detail: `Stores ${formatPyVal(val, false)} (${getPyTypeName(val)}) in ${trimmedLhs}.`,
      });
      continue;
    }

    // Fallback: function/method call or expression
    evalExpr(t, rt);
    const callNameMatch = t.match(/^([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)\s*\(/);
    recordStep(rt, {
      line: node.line,
      codeText: t,
      kind: callNameMatch ? 'call' : 'statement',
      title: callNameMatch ? `Call ${callNameMatch[1]}()` : `Execute Line ${node.line}`,
      detail: callNameMatch
        ? `Calls ${callNameMatch[1]}() and updates state in place.`
        : `Executes statement on line ${node.line}.`,
    });
  }
}

export function tracePythonCodeLocally(code: string): LiveTraceResult {
  if (!code.trim()) {
    return {
      steps: [],
      source: 'local',
      truncated: false,
    };
  }

  const logicalLines = buildLogicalLines(code);
  const [ast] = parseBlock(logicalLines, 0, logicalLines[0]?.indent ?? 0);

  const rt: TracerRuntime = {
    globals: new Map(),
    localsStack: [],
    steps: [],
    consoleLines: [],
    executedLines: [],
    prevVars: {},
    truncated: false,
    callDepth: 0,
  };

  try {
    execBlock(ast, rt);
    return {
      steps: rt.steps,
      source: 'local',
      truncated: rt.truncated,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const lastLine = rt.steps[rt.steps.length - 1]?.line ?? 1;
    recordStep(rt, {
      line: lastLine,
      codeText: code.split('\n')[lastLine - 1]?.trim() || '',
      kind: 'error',
      title: 'Execution Stopped (Error)',
      detail: msg,
    });
    return {
      steps: rt.steps,
      source: 'local',
      truncated: rt.truncated,
      errorLine: lastLine,
      errorMessage: msg,
    };
  }
}

// ---------- Pyodide sys.settrace -> Enriched LiveTraceResult ----------

function findRawBlockEnd(rawLines: string[], headerIdx: number, headerIndent: number): number {
  let lastBodyLine = headerIdx + 1;
  for (let i = headerIdx + 1; i < rawLines.length; i++) {
    const raw = rawLines[i];
    const trimmed = stripInlineComment(raw).trim();
    if (!trimmed) continue;
    const ind = raw.match(/^(\s*)/)?.[1].length ?? 0;
    if (ind > headerIndent) {
      lastBodyLine = i + 1;
    } else {
      break;
    }
  }
  return lastBodyLine;
}

export function buildLiveTraceFromPyodide(
  code: string,
  frames: PyodideTraceFrame[],
  errorInfo?: { errorLine?: number; stderr?: string; truncated?: boolean }
): LiveTraceResult {
  const rawLines = code.split('\n');
  const steps: LiveTraceStep[] = [];
  const executedLines: number[] = [];
  let prevVars: Record<string, string> = {};
  let prevStdout = '';
  const loopCounts = new Map<number, number>();

  for (let idx = 0; idx < frames.length; idx++) {
    const frame = frames[idx];
    const nextFrame = frames[idx + 1];
    const lineNum = Math.max(1, Math.min(rawLines.length, frame.line));
    const rawLine = rawLines[lineNum - 1] || '';
    const trimmed = stripInlineComment(rawLine).trim();
    const lineIndent = rawLine.match(/^(\s*)/)?.[1].length ?? 0;
    const blockEnd = findRawBlockEnd(rawLines, lineNum - 1, lineIndent);

    // Diff stdout
    const nextStdout = frame.stdout || '';
    let newOutput = '';
    if (nextStdout.length > prevStdout.length && nextStdout.startsWith(prevStdout)) {
      newOutput = nextStdout.slice(prevStdout.length).replace(/\n$/, '');
    }
    prevStdout = nextStdout;
    const consoleLines = nextStdout ? nextStdout.replace(/\n$/, '').split('\n') : [];

    // Diff variables
    const nextVarsMap: Record<string, string> = {};
    const variables: LiveTraceVariable[] = Object.entries(frame.variables || {}).map(([name, info]) => {
      nextVarsMap[name] = info.value;
      const hadPrev = name in prevVars;
      const prevValue = prevVars[name];
      const isNew = !hadPrev;
      const isMutated = hadPrev && prevValue !== info.value;
      return {
        name,
        value: info.value,
        type: inferPythonType(`(${info.type})`),
        isNew,
        isMutated,
        prevValue: isMutated ? prevValue : undefined,
      };
    });
    prevVars = nextVarsMap;

    const executedBefore = [...executedLines];
    if (!executedLines.includes(lineNum)) executedLines.push(lineNum);

    let kind: LiveStepKind = 'statement';
    let title = `Execute Line ${lineNum}`;
    let detail = `Runs \`${trimmed || rawLine.trim()}\`.`;
    let loopContext: LiveLoopContext | undefined;
    let conditionContext: LiveConditionContext | undefined;

    const forMatch = trimmed.match(/^for\s+(.+?)\s+in\s+(.+):$/);
    const ifMatch = trimmed.match(/^(if|elif)\s+(.+):$/);
    const whileMatch = trimmed.match(/^while\s+(.+):$/);

    if (forMatch) {
      const target = forMatch[1].trim();
      const iterExpr = forMatch[2].trim();
      const entersBody =
        nextFrame !== undefined && nextFrame.line > lineNum && nextFrame.line <= blockEnd;

      if (entersBody) {
        const count = (loopCounts.get(lineNum) ?? 0) + 1;
        loopCounts.set(lineNum, count);
        const loopVarName = target.split(',')[0].trim();
        const loopVal = nextFrame?.variables?.[loopVarName]?.value ?? frame.variables?.[loopVarName]?.value ?? 'item';
        kind = 'loop-iter';
        title = `For Loop · Iteration ${count}`;
        detail = `Sets ${target} = ${loopVal} from ${iterExpr} and enters loop body.`;
        loopContext = {
          variable: target,
          value: loopVal,
          iteration: count,
          iterableLabel: iterExpr,
        };
      } else {
        kind = 'loop-exit';
        title = 'For Loop Completed';
        detail = `Finished iterating over ${iterExpr} — continuing after loop.`;
      }
    } else if (ifMatch) {
      const kw = ifMatch[1] as 'if' | 'elif';
      const expr = ifMatch[2].trim();
      const entered =
        nextFrame !== undefined && nextFrame.line > lineNum && nextFrame.line <= blockEnd;
      kind = 'condition';
      title = `${kw.toUpperCase()} Check · ${entered ? 'True ✓' : 'False ✕'}`;
      detail = entered
        ? `Condition "${expr}" evaluated to True — enters this branch.`
        : `Condition "${expr}" evaluated to False — skips this branch.`;
      conditionContext = {
        keyword: kw,
        expression: expr,
        result: entered,
        branchStatus: entered ? 'entered' : 'skipped',
      };
    } else if (whileMatch) {
      const expr = whileMatch[1].trim();
      const entered =
        nextFrame !== undefined && nextFrame.line > lineNum && nextFrame.line <= blockEnd;
      kind = 'condition';
      title = entered ? 'While Check · True ✓' : 'While Loop Exited · False ✕';
      detail = entered
        ? `Condition "${expr}" is True — runs loop body.`
        : `Condition "${expr}" is False — exits loop.`;
      conditionContext = {
        keyword: 'while',
        expression: expr,
        result: entered,
        branchStatus: entered ? 'entered' : 'skipped',
      };
    } else if (/^print\s*\(/.test(trimmed) || newOutput) {
      kind = 'print';
      title = 'Print to Console';
      detail = newOutput ? `Outputs "${newOutput}" to Standard Output.` : `Evaluates print statement on line ${lineNum}.`;
    } else if (/^(import|from)\s+/.test(trimmed)) {
      kind = 'import';
      title = 'Import Module';
      detail = `Loads ${trimmed.replace(/^(import|from)\s+/, '')}.`;
    } else if (/^return\b/.test(trimmed)) {
      kind = 'return';
      title = 'Return from Function';
      detail = `Returns control to caller (${trimmed}).`;
    } else if (/^[^=<>!]+?\s*(\+=|-=|\*=|\/=|=)\s*(?!=)/.test(trimmed)) {
      kind = 'assignment';
      const lhs = trimmed.split(/\+=|-=|\*=|\/=|=/)[0].trim();
      const curVal = nextFrame?.variables?.[lhs]?.value ?? frame.variables?.[lhs]?.value;
      title = curVal ? `Assign ${lhs} = ${curVal}` : `Assign ${lhs}`;
      detail = curVal ? `Updates ${lhs} to ${curVal}.` : `Evaluates assignment on line ${lineNum}.`;
    } else if (frame.event === 'exception') {
      kind = 'error';
      title = 'Runtime Exception';
      detail = errorInfo?.stderr?.split('\n').filter(Boolean).pop() || 'An exception occurred on this line.';
    }

    steps.push({
      id: `py-step-${idx + 1}-L${lineNum}`,
      stepNumber: idx + 1,
      line: lineNum,
      codeText: trimmed,
      kind,
      title,
      detail,
      loopContext,
      conditionContext,
      printOutput: newOutput || undefined,
      variables,
      consoleLines,
      executedLines: executedBefore,
    });
  }

  return {
    steps,
    source: 'pyodide',
    truncated: Boolean(errorInfo?.truncated),
    errorLine: errorInfo?.errorLine,
    errorMessage: errorInfo?.stderr,
  };
}
