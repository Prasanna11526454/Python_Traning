export interface BeginnerErrorTip {
  title: string;
  tip: string;
}

export function getBeginnerErrorTip(stderr: string): BeginnerErrorTip | null {
  if (!stderr) return null;
  if (/IndentationError/i.test(stderr)) {
    return {
      title: 'Check your spaces (IndentationError)',
      tip: 'Python uses 4 spaces at the start of lines inside loops, functions, and if/else blocks. Make sure all lines inside the same block line up evenly.',
    };
  }
  if (/SyntaxError/i.test(stderr)) {
    return {
      title: 'Check punctuation or spelling (SyntaxError)',
      tip: 'Look for a missing colon ":" at the end of an if/for/def line, an unclosed quote, or a missing closing parenthesis ")".',
    };
  }
  if (/NameError/i.test(stderr)) {
    const match = stderr.match(/name '([^']+)' is not defined/);
    const varName = match?.[1];
    return {
      title: varName ? `"${varName}" is not defined yet (NameError)` : 'Unknown name (NameError)',
      tip: varName
        ? `Check the spelling of "${varName}" (Python is case-sensitive), or make sure you assign "${varName} = ..." before using it.`
        : 'Make sure every variable or function name is spelled accurately and created before you use it.',
    };
  }
  if (/TypeError/i.test(stderr)) {
    return {
      title: 'Data types do not match (TypeError)',
      tip: 'You may be combining incompatible types (like adding text + number directly, or calling something that is not a function). Try str(...) or int(...) to convert first.',
    };
  }
  if (/KeyError/i.test(stderr)) {
    const match = stderr.match(/KeyError:\s*([^\n]+)/);
    return {
      title: 'Missing dictionary key (KeyError)',
      tip: match?.[1]
        ? `The key ${match[1].trim()} was not found in the dictionary. Use dict.get(key, default) if a key might be missing.`
        : 'That key does not exist in the dictionary. Use .get(key, default) to avoid crashing.',
    };
  }
  if (/IndexError/i.test(stderr)) {
    return {
      title: 'List position out of range (IndexError)',
      tip: 'Python counts list positions starting at 0. Remember the last valid index of a list with 3 items is 2 (or -1).',
    };
  }
  if (/ZeroDivisionError/i.test(stderr)) {
    return {
      title: 'Cannot divide by zero (ZeroDivisionError)',
      tip: 'A calculation tried to divide by 0. Add an "if denominator != 0:" check before dividing.',
    };
  }
  if (/ValueError/i.test(stderr)) {
    return {
      title: 'Unexpected value (ValueError)',
      tip: 'The data type was right, but the value itself could not be used (for example, turning "abc" into an int).',
    };
  }
  if (/AttributeError/i.test(stderr)) {
    return {
      title: 'Method or property not found (AttributeError)',
      tip: 'Double-check the object type—for example, .append() works on a list, while .strip() works on a string.',
    };
  }
  return {
    title: 'How to read this error',
    tip: 'Start at the bottom line of the traceback—it tells you what went wrong—and check the line number right above it in your code.',
  };
}

const PY_KEYWORDS = new Set([
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
]);

const PY_BUILTINS = new Set([
  'print',
  'len',
  'range',
  'int',
  'float',
  'str',
  'bool',
  'list',
  'dict',
  'set',
  'tuple',
  'type',
  'sorted',
  'sum',
  'min',
  'max',
  'enumerate',
  'zip',
  'open',
  'round',
  'isinstance',
]);

export interface PythonToken {
  text: string;
  kind: 'plain' | 'keyword' | 'builtin' | 'string' | 'number' | 'comment' | 'operator';
}

export function tokenizePythonLine(lineText: string): PythonToken[] {
  if (!lineText) return [{ text: ' ', kind: 'plain' }];

  let inQuote: '"' | "'" | null = null;
  let commentStart = -1;
  for (let i = 0; i < lineText.length; i++) {
    const ch = lineText[i];
    if (inQuote) {
      if (ch === inQuote && lineText[i - 1] !== '\\') inQuote = null;
    } else if (ch === '"' || ch === "'") {
      inQuote = ch;
    } else if (ch === '#') {
      commentStart = i;
      break;
    }
  }

  const codePart = commentStart >= 0 ? lineText.slice(0, commentStart) : lineText;
  const commentPart = commentStart >= 0 ? lineText.slice(commentStart) : '';

  const tokens: PythonToken[] = [];
  const tokenRegex =
    /([fFrRuUbB]{0,2}"(?:[^"\\]|\\.)*"|[fFrRuUbB]{0,2}'(?:[^'\\]|\\.)*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b|[=+\-*/%<>!]+|\s+|.)/g;
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(codePart)) !== null) {
    const tok = match[0];
    if (/^[fFrRuUbB]{0,2}["']/.test(tok)) {
      tokens.push({ text: tok, kind: 'string' });
    } else if (/^\d/.test(tok)) {
      tokens.push({ text: tok, kind: 'number' });
    } else if (PY_KEYWORDS.has(tok)) {
      tokens.push({ text: tok, kind: 'keyword' });
    } else if (PY_BUILTINS.has(tok)) {
      tokens.push({ text: tok, kind: 'builtin' });
    } else if (/^[=+\-*/%<>!]+$/.test(tok)) {
      tokens.push({ text: tok, kind: 'operator' });
    } else {
      tokens.push({ text: tok, kind: 'plain' });
    }
  }

  if (commentPart) {
    tokens.push({ text: commentPart, kind: 'comment' });
  }

  return tokens;
}
