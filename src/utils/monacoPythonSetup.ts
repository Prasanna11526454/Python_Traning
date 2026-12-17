import type { Monaco } from '@monaco-editor/react';
import type { editor, languages, Position } from 'monaco-editor';

export const PYTHON_EDITOR_THEMES = {
  light: 'python-world-calm-light',
  dark: 'python-world-slate-dark',
} as const;

export const PYTHON_MONACO_OPTIONS: editor.IStandaloneEditorConstructionOptions = {
  readOnly: false,
  minimap: { enabled: false },
  fontFamily: 'JetBrains Mono, monospace',
  fontLigatures: true,
  lineNumbers: 'on',
  autoIndent: 'full',
  tabSize: 4,
  insertSpaces: true,
  detectIndentation: false,
  scrollBeyondLastLine: false,
  wordWrap: 'on',
  fixedOverflowWidgets: true,
  quickSuggestions: {
    other: true,
    comments: false,
    strings: false,
  },
  quickSuggestionsDelay: 80,
  suggestOnTriggerCharacters: true,
  acceptSuggestionOnEnter: 'on',
  acceptSuggestionOnCommitCharacter: true,
  tabCompletion: 'on',
  snippetSuggestions: 'inline',
  wordBasedSuggestions: 'off',
  suggest: {
    showKeywords: true,
    showSnippets: true,
    showMethods: true,
    showFunctions: true,
    showVariables: true,
    preview: true,
    insertMode: 'replace',
    filterGraceful: true,
  },
};

const configuredMonacos = new WeakSet<object>();

const PYTHON_KEYWORDS = [
  'def',
  'class',
  'if',
  'elif',
  'else',
  'for',
  'while',
  'return',
  'import',
  'from',
  'as',
  'with',
  'try',
  'except',
  'finally',
  'raise',
  'pass',
  'break',
  'continue',
  'in',
  'not',
  'and',
  'or',
  'is',
  'lambda',
  'yield',
  'async',
  'await',
  'True',
  'False',
  'None',
];

interface BuiltinSpec {
  label: string;
  insertText: string;
  detail: string;
  documentation: string;
  snippet?: boolean;
}

const PYTHON_BUILTINS: BuiltinSpec[] = [
  {
    label: 'print',
    insertText: 'print(${1:value})',
    detail: 'builtin function',
    documentation: 'Print text or variables to Standard Output.',
    snippet: true,
  },
  {
    label: 'len',
    insertText: 'len(${1:obj})',
    detail: 'len(obj) -> int',
    documentation: 'Return the number of items in a list, string, dict, or tuple.',
    snippet: true,
  },
  {
    label: 'range',
    insertText: 'range(${1:stop})',
    detail: 'range(start?, stop, step?)',
    documentation: 'Generate a sequence of integers for loops.',
    snippet: true,
  },
  {
    label: 'enumerate',
    insertText: 'enumerate(${1:iterable}, start=${2:0})',
    detail: 'enumerate(iterable, start=0)',
    documentation: 'Loop with both an index counter and each item.',
    snippet: true,
  },
  {
    label: 'zip',
    insertText: 'zip(${1:iter1}, ${2:iter2})',
    detail: 'zip(*iterables)',
    documentation: 'Pair elements from two or more lists side by side.',
    snippet: true,
  },
  {
    label: 'type',
    insertText: 'type(${1:obj})',
    detail: 'type(obj)',
    documentation: 'Inspect the data type of an object.',
    snippet: true,
  },
  {
    label: 'isinstance',
    insertText: 'isinstance(${1:obj}, ${2:type})',
    detail: 'isinstance(obj, classinfo) -> bool',
    documentation: 'Check whether an object belongs to a given type.',
    snippet: true,
  },
  {
    label: 'sum',
    insertText: 'sum(${1:iterable})',
    detail: 'sum(iterable) -> number',
    documentation: 'Add all numeric items in a collection.',
    snippet: true,
  },
  {
    label: 'min',
    insertText: 'min(${1:iterable})',
    detail: 'min(iterable)',
    documentation: 'Return the smallest item in an iterable or arguments.',
    snippet: true,
  },
  {
    label: 'max',
    insertText: 'max(${1:iterable})',
    detail: 'max(iterable)',
    documentation: 'Return the largest item in an iterable or arguments.',
    snippet: true,
  },
  {
    label: 'sorted',
    insertText: 'sorted(${1:iterable})',
    detail: 'sorted(iterable, key=..., reverse=...)',
    documentation: 'Return a new sorted list from an iterable.',
    snippet: true,
  },
  {
    label: 'int',
    insertText: 'int(${1:value})',
    detail: 'int(x) -> integer',
    documentation: 'Convert a string or number to an integer.',
    snippet: true,
  },
  {
    label: 'str',
    insertText: 'str(${1:value})',
    detail: 'str(obj) -> string',
    documentation: 'Convert an object into its text representation.',
    snippet: true,
  },
  {
    label: 'float',
    insertText: 'float(${1:value})',
    detail: 'float(x) -> floating point',
    documentation: 'Convert a string or number to a decimal float.',
    snippet: true,
  },
  {
    label: 'bool',
    insertText: 'bool(${1:value})',
    detail: 'bool(x) -> True | False',
    documentation: 'Evaluate truthiness of a value.',
    snippet: true,
  },
  {
    label: 'list',
    insertText: 'list(${1:iterable})',
    detail: 'list(iterable) -> list',
    documentation: 'Build a mutable list.',
    snippet: true,
  },
  {
    label: 'dict',
    insertText: 'dict(${1:})',
    detail: 'dict(...) -> dictionary',
    documentation: 'Create a key-value mapping.',
    snippet: true,
  },
  {
    label: 'round',
    insertText: 'round(${1:number}, ${2:2})',
    detail: 'round(number, ndigits)',
    documentation: 'Round a number to a chosen decimal precision.',
    snippet: true,
  },
  {
    label: 'open',
    insertText: 'open(${1:"file.txt"}, "${2:r}", encoding="utf-8")',
    detail: 'open(file, mode="r")',
    documentation: 'Open a file for reading or writing.',
    snippet: true,
  },
];

const PYTHON_SNIPPETS: BuiltinSpec[] = [
  {
    label: 'for',
    insertText: 'for ${1:item} in ${2:items}:\n    ${0:pass}',
    detail: 'for loop skeleton',
    documentation: 'Iterate over each item in a sequence.',
    snippet: true,
  },
  {
    label: 'def',
    insertText: 'def ${1:function_name}(${2:params}):\n    ${0:return}',
    detail: 'function definition skeleton',
    documentation: 'Define a reusable Python function.',
    snippet: true,
  },
  {
    label: 'if',
    insertText: 'if ${1:condition}:\n    ${0:pass}',
    detail: 'if condition skeleton',
    documentation: 'Run a block only when a condition is True.',
    snippet: true,
  },
  {
    label: 'elif',
    insertText: 'elif ${1:condition}:\n    ${0:pass}',
    detail: 'elif branch skeleton',
    documentation: 'Check another condition if earlier branches were False.',
    snippet: true,
  },
  {
    label: 'else',
    insertText: 'else:\n    ${0:pass}',
    detail: 'else branch skeleton',
    documentation: 'Fallback branch when prior conditions are False.',
    snippet: true,
  },
  {
    label: 'while',
    insertText: 'while ${1:condition}:\n    ${0:pass}',
    detail: 'while loop skeleton',
    documentation: 'Repeat while a condition remains True.',
    snippet: true,
  },
  {
    label: 'try',
    insertText: 'try:\n    ${1:pass}\nexcept ${2:Exception} as ${3:err}:\n    ${0:print(err)}',
    detail: 'try / except error handler',
    documentation: 'Safely handle runtime errors without crashing.',
    snippet: true,
  },
  {
    label: 'with',
    insertText: 'with ${1:expr} as ${2:target}:\n    ${0:pass}',
    detail: 'context manager block',
    documentation: 'Automatically clean up files or database connections.',
    snippet: true,
  },
  {
    label: 'class',
    insertText: 'class ${1:ClassName}:\n    def __init__(self, ${2:name}):\n        self.${2:name} = ${2:name}$0',
    detail: 'class with __init__',
    documentation: 'Create a Python class blueprint.',
    snippet: true,
  },
];

interface MethodSpec {
  label: string;
  insertText: string;
  detail: string;
  documentation: string;
  group: 'collection' | 'dict' | 'string' | 'pandas' | 'sqlite3' | 'json' | 'regex';
}

const GENERAL_DOT_METHODS: MethodSpec[] = [
  // Collection / list methods
  {
    label: 'append',
    insertText: 'append(${1:item})',
    detail: 'list.append(item)',
    documentation: 'Add one item to the end of a list.',
    group: 'collection',
  },
  {
    label: 'pop',
    insertText: 'pop(${1:})',
    detail: 'list/dict.pop(index?)',
    documentation: 'Remove and return an item from a list or dict.',
    group: 'collection',
  },
  {
    label: 'extend',
    insertText: 'extend(${1:iterable})',
    detail: 'list.extend(iterable)',
    documentation: 'Append multiple items from another list.',
    group: 'collection',
  },
  {
    label: 'sort',
    insertText: 'sort()',
    detail: 'list.sort(key=..., reverse=False)',
    documentation: 'Sort a list in place.',
    group: 'collection',
  },
  // Dict methods
  {
    label: 'keys',
    insertText: 'keys()',
    detail: 'dict.keys()',
    documentation: 'Return a view of all keys in the dictionary.',
    group: 'dict',
  },
  {
    label: 'values',
    insertText: 'values()',
    detail: 'dict.values()',
    documentation: 'Return a view of all values in the dictionary.',
    group: 'dict',
  },
  {
    label: 'items',
    insertText: 'items()',
    detail: 'dict.items()',
    documentation: 'Loop over (key, value) pairs in a dictionary.',
    group: 'dict',
  },
  {
    label: 'get',
    insertText: 'get("${1:key}", ${2:None})',
    detail: 'dict.get(key, default=None)',
    documentation: 'Safely look up a key without raising KeyError.',
    group: 'dict',
  },
  // String / log parsing methods
  {
    label: 'split',
    insertText: 'split("${1: }")',
    detail: 'str.split(sep=None)',
    documentation: 'Split a string into a list of tokens.',
    group: 'string',
  },
  {
    label: 'join',
    insertText: 'join(${1:iterable})',
    detail: 'str.join(iterable)',
    documentation: 'Combine a list of strings using this separator.',
    group: 'string',
  },
  {
    label: 'strip',
    insertText: 'strip()',
    detail: 'str.strip()',
    documentation: 'Remove leading and trailing whitespace.',
    group: 'string',
  },
  {
    label: 'replace',
    insertText: 'replace("${1:old}", "${2:new}")',
    detail: 'str.replace(old, new)',
    documentation: 'Replace matching substrings in text.',
    group: 'string',
  },
  {
    label: 'lower',
    insertText: 'lower()',
    detail: 'str.lower()',
    documentation: 'Convert text to lowercase.',
    group: 'string',
  },
  {
    label: 'upper',
    insertText: 'upper()',
    detail: 'str.upper()',
    documentation: 'Convert text to uppercase.',
    group: 'string',
  },
  {
    label: 'startswith',
    insertText: 'startswith("${1:prefix}")',
    detail: 'str.startswith(prefix) -> bool',
    documentation: 'Check if text begins with a prefix.',
    group: 'string',
  },
  {
    label: 'endswith',
    insertText: 'endswith("${1:suffix}")',
    detail: 'str.endswith(suffix) -> bool',
    documentation: 'Check if text ends with a suffix.',
    group: 'string',
  },
];

const PANDAS_METHODS: MethodSpec[] = [
  {
    label: 'read_csv',
    insertText: 'read_csv(${1:source})',
    detail: 'pd.read_csv(filepath_or_buffer)',
    documentation: 'Load CSV rows into a Pandas DataFrame.',
    group: 'pandas',
  },
  {
    label: 'DataFrame',
    insertText: 'DataFrame(${1:data})',
    detail: 'pd.DataFrame(data)',
    documentation: 'Build a 2D table DataFrame from lists or dicts.',
    group: 'pandas',
  },
  {
    label: 'head',
    insertText: 'head(${1:5})',
    detail: 'df.head(n=5)',
    documentation: 'Preview the first n rows of a DataFrame.',
    group: 'pandas',
  },
  {
    label: 'info',
    insertText: 'info()',
    detail: 'df.info()',
    documentation: 'Display column names, non-null counts, and dtypes.',
    group: 'pandas',
  },
  {
    label: 'describe',
    insertText: 'describe()',
    detail: 'df.describe()',
    documentation: 'Compute summary statistics for numeric columns.',
    group: 'pandas',
  },
  {
    label: 'groupby',
    insertText: 'groupby("${1:col}", as_index=False)',
    detail: 'df.groupby(by)',
    documentation: 'Group rows by a column to compute aggregations.',
    group: 'pandas',
  },
  {
    label: 'agg',
    insertText: 'agg(${1:Count=("col", "count")})',
    detail: 'grouped.agg(...)',
    documentation: 'Aggregate grouped columns with mean, max, count, etc.',
    group: 'pandas',
  },
  {
    label: 'fillna',
    insertText: 'fillna(${1:0})',
    detail: 'df.fillna(value)',
    documentation: 'Fill missing NaN cells with a default value.',
    group: 'pandas',
  },
  {
    label: 'drop_duplicates',
    insertText: 'drop_duplicates(subset=["${1:col}"])',
    detail: 'df.drop_duplicates()',
    documentation: 'Remove duplicate rows from a DataFrame.',
    group: 'pandas',
  },
  {
    label: 'sort_values',
    insertText: 'sort_values(by="${1:col}", ascending=${2:False})',
    detail: 'df.sort_values(by=...)',
    documentation: 'Sort rows by one or more column values.',
    group: 'pandas',
  },
  {
    label: 'to_string',
    insertText: 'to_string(index=False)',
    detail: 'df.to_string(index=False)',
    documentation: 'Format DataFrame cleanly for console printing.',
    group: 'pandas',
  },
  {
    label: 'mean',
    insertText: 'mean()',
    detail: 'Series.mean()',
    documentation: 'Calculate arithmetic average.',
    group: 'pandas',
  },
  {
    label: 'median',
    insertText: 'median()',
    detail: 'Series.median()',
    documentation: 'Calculate median value.',
    group: 'pandas',
  },
];

const SQLITE_METHODS: MethodSpec[] = [
  {
    label: 'connect',
    insertText: 'connect("${1::memory:}")',
    detail: 'sqlite3.connect(database)',
    documentation: 'Open a SQLite database connection.',
    group: 'sqlite3',
  },
  {
    label: 'execute',
    insertText: 'execute("${1:SELECT * FROM table}", (${2:}))',
    detail: 'conn.execute(sql, params?)',
    documentation: 'Run a parameterized SQL query safely.',
    group: 'sqlite3',
  },
  {
    label: 'executemany',
    insertText: 'executemany("${1:INSERT INTO table VALUES (?, ?)}", ${2:rows})',
    detail: 'conn.executemany(sql, seq_of_params)',
    documentation: 'Bulk-insert or update multiple rows safely.',
    group: 'sqlite3',
  },
  {
    label: 'fetchall',
    insertText: 'fetchall()',
    detail: 'cursor.fetchall()',
    documentation: 'Fetch all remaining query result rows.',
    group: 'sqlite3',
  },
  {
    label: 'fetchone',
    insertText: 'fetchone()',
    detail: 'cursor.fetchone()',
    documentation: 'Fetch the next single query row.',
    group: 'sqlite3',
  },
  {
    label: 'commit',
    insertText: 'commit()',
    detail: 'conn.commit()',
    documentation: 'Save pending database changes.',
    group: 'sqlite3',
  },
];

const JSON_METHODS: MethodSpec[] = [
  {
    label: 'loads',
    insertText: 'loads(${1:json_str})',
    detail: 'json.loads(s)',
    documentation: 'Parse a JSON string into a Python dict or list.',
    group: 'json',
  },
  {
    label: 'dumps',
    insertText: 'dumps(${1:data}, indent=2)',
    detail: 'json.dumps(obj, indent=2)',
    documentation: 'Serialize a Python dict or list into formatted JSON.',
    group: 'json',
  },
  {
    label: 'load',
    insertText: 'load(${1:file_obj})',
    detail: 'json.load(fp)',
    documentation: 'Read JSON directly from an open file.',
    group: 'json',
  },
  {
    label: 'dump',
    insertText: 'dump(${1:data}, ${2:file_obj}, indent=2)',
    detail: 'json.dump(obj, fp)',
    documentation: 'Write formatted JSON directly to a file.',
    group: 'json',
  },
];

const REGEX_METHODS: MethodSpec[] = [
  {
    label: 'compile',
    insertText: 'compile(r"${1:pattern}")',
    detail: 're.compile(pattern)',
    documentation: 'Pre-compile a regular expression pattern for reuse.',
    group: 'regex',
  },
  {
    label: 'search',
    insertText: 'search(${1:text})',
    detail: 're/pattern.search(text)',
    documentation: 'Find the first match anywhere inside a string.',
    group: 'regex',
  },
  {
    label: 'findall',
    insertText: 'findall(r"${1:pattern}", ${2:text})',
    detail: 're.findall(pattern, text)',
    documentation: 'Return all matching substrings as a list.',
    group: 'regex',
  },
  {
    label: 'group',
    insertText: 'group("${1:name}")',
    detail: 'match.group(name_or_index)',
    documentation: 'Extract a captured group from a regex match.',
    group: 'regex',
  },
];

function extractDocumentIdentifiers(code: string): string[] {
  const found = new Set<string>();
  const assignRegex = /^\s*(?:def|class)\s+([A-Za-z_]\w*)|^\s*([A-Za-z_]\w*)\s*(?:=|\+=|-=)/gm;
  let m: RegExpExecArray | null;
  while ((m = assignRegex.exec(code)) !== null) {
    const name = m[1] || m[2];
    if (name && !PYTHON_KEYWORDS.includes(name)) {
      found.add(name);
    }
  }
  const forRegex = /\bfor\s+([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s+in\b/g;
  while ((m = forRegex.exec(code)) !== null) {
    for (const part of m[1].split(',')) {
      const cleaned = part.trim();
      if (cleaned && /^[A-Za-z_]\w*$/.test(cleaned)) {
        found.add(cleaned);
      }
    }
  }
  return Array.from(found);
}

export function setupMonacoPython(monaco: Monaco) {
  if (configuredMonacos.has(monaco as object)) return;
  configuredMonacos.add(monaco as object);

  // 1. Calm, low-glare Light & Deep Slate-Indigo Dark themes
  monaco.editor.defineTheme(PYTHON_EDITOR_THEMES.light, {
    base: 'vs',
    inherit: true,
    rules: [
      { token: '', foreground: '1E293B', background: 'FAFBFD' },
      { token: 'comment', foreground: '64748B', fontStyle: 'italic' },
      { token: 'keyword', foreground: '4338CA', fontStyle: 'bold' },
      { token: 'predefined', foreground: '0284C7' },
      { token: 'support.function', foreground: '1D4ED8' },
      { token: 'string', foreground: '047857' },
      { token: 'string.escape', foreground: '0D9488', fontStyle: 'bold' },
      { token: 'number', foreground: 'B45309' },
      { token: 'tag', foreground: '6D28D9' },
      { token: 'delimiter.brace', foreground: '2563EB', fontStyle: 'bold' },
      { token: 'delimiter', foreground: '475569' },
      { token: 'operator', foreground: '334155' },
      { token: 'identifier', foreground: '1E293B' },
    ],
    colors: {
      'editor.background': '#FAFBFD',
      'editor.foreground': '#1E293B',
      'editor.lineHighlightBackground': '#F1F5F9',
      'editor.lineHighlightBorder': '#E2E8F0',
      'editorLineNumber.foreground': '#94A3B8',
      'editorLineNumber.activeForeground': '#2563EB',
      'editorCursor.foreground': '#1A73E8',
      'editor.selectionBackground': '#DBEAFE',
      'editor.inactiveSelectionBackground': '#E2E8F0',
      'editorGutter.background': '#F8FAFC',
      'editorIndentGuide.background': '#E2E8F0',
      'editorIndentGuide.activeBackground': '#CBD5E1',
      'editorSuggestWidget.background': '#FFFFFF',
      'editorSuggestWidget.border': '#E2E8F0',
      'editorSuggestWidget.foreground': '#1E293B',
      'editorSuggestWidget.selectedBackground': '#EFF6FF',
      'editorSuggestWidget.selectedForeground': '#1D4ED8',
      'editorSuggestWidget.highlightForeground': '#1A73E8',
      'editorHoverWidget.background': '#FFFFFF',
      'editorHoverWidget.border': '#E2E8F0',
    },
  });

  monaco.editor.defineTheme(PYTHON_EDITOR_THEMES.dark, {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: 'E2E8F0', background: '111827' },
      { token: 'comment', foreground: '94A3B8', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'A5B4FC', fontStyle: 'bold' },
      { token: 'predefined', foreground: '7DD3FC' },
      { token: 'support.function', foreground: '93C5FD' },
      { token: 'string', foreground: '6EE7B7' },
      { token: 'string.escape', foreground: '5EEAD4', fontStyle: 'bold' },
      { token: 'number', foreground: 'FCD34D' },
      { token: 'tag', foreground: 'C4B5FD' },
      { token: 'delimiter.brace', foreground: '7DD3FC', fontStyle: 'bold' },
      { token: 'delimiter', foreground: '94A3B8' },
      { token: 'operator', foreground: 'CBD5E1' },
      { token: 'identifier', foreground: 'E2E8F0' },
    ],
    colors: {
      'editor.background': '#111827',
      'editor.foreground': '#E2E8F0',
      'editor.lineHighlightBackground': '#1E293B',
      'editor.lineHighlightBorder': '#334155',
      'editorLineNumber.foreground': '#64748B',
      'editorLineNumber.activeForeground': '#60A5FA',
      'editorCursor.foreground': '#60A5FA',
      'editor.selectionBackground': '#1E3A8A',
      'editor.inactiveSelectionBackground': '#1E293B',
      'editorGutter.background': '#0F172A',
      'editorIndentGuide.background': '#1E293B',
      'editorIndentGuide.activeBackground': '#334155',
      'editorSuggestWidget.background': '#1E293B',
      'editorSuggestWidget.border': '#334155',
      'editorSuggestWidget.foreground': '#E2E8F0',
      'editorSuggestWidget.selectedBackground': '#1E3A8A',
      'editorSuggestWidget.selectedForeground': '#FFFFFF',
      'editorSuggestWidget.highlightForeground': '#7DD3FC',
      'editorHoverWidget.background': '#1E293B',
      'editorHoverWidget.border': '#334155',
    },
  });

  // 2. Python Language Configuration & Balanced Monarch Tokenizer (f-strings, calls, comments)
  monaco.languages.setLanguageConfiguration('python', {
    comments: {
      lineComment: '#',
    },
    brackets: [
      ['{', '}'],
      ['[', ']'],
      ['(', ')'],
    ],
    autoClosingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
      { open: '"', close: '"', notIn: ['string'] },
      { open: "'", close: "'", notIn: ['string', 'comment'] },
    ],
    surroundingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    onEnterRules: [
      {
        beforeText: /^\s*(?:def|class|for|if|elif|else|while|try|except|finally|with|async\s+def).*:\s*(?:#.*)?$/,
        action: { indentAction: monaco.languages.IndentAction.Indent },
      },
    ],
  });

  monaco.languages.setMonarchTokensProvider('python', {
    defaultToken: '',
    tokenPostfix: '.python',
    keywords: PYTHON_KEYWORDS,
    builtins: PYTHON_BUILTINS.map((b) => b.label),
    brackets: [
      { open: '{', close: '}', token: 'delimiter.curly' },
      { open: '[', close: ']', token: 'delimiter.bracket' },
      { open: '(', close: ')', token: 'delimiter.parenthesis' },
    ],
    tokenizer: {
      root: [
        { include: '@whitespace' },
        { include: '@numbers' },
        { include: '@strings' },
        [/[:,.;]/, 'delimiter'],
        [/[{}()\[\]]/, '@brackets'],
        [/@[a-zA-Z_]\w*/, 'tag'],
        [/[a-zA-Z_]\w*(?=\s*\()/, {
          cases: {
            '@keywords': 'keyword',
            '@builtins': 'predefined',
            '@default': 'support.function',
          },
        }],
        [/[a-zA-Z_]\w*/, {
          cases: {
            '@keywords': 'keyword',
            '@builtins': 'predefined',
            '@default': 'identifier',
          },
        }],
        [/[+\-*/%=<>!&|^~]+/, 'operator'],
      ],
      whitespace: [
        [/\s+/, 'white'],
        [/(#.*$)/, 'comment'],
      ],
      numbers: [
        [/-?0x([abcdef]|[ABCDEF]|\d)+[lL]?/, 'number.hex'],
        [/-?(\d*\.)?\d+([eE][+\-]?\d+)?[jJ]?[lL]?/, 'number'],
      ],
      strings: [
        [/[fFrR]{1,2}"""/, { token: 'string', next: '@fstring_triple_double' }],
        [/[fFrR]{1,2}'''/, { token: 'string', next: '@fstring_triple_single' }],
        [/[fF][rR]?"/, { token: 'string', next: '@fstring_double' }],
        [/[fF][rR]?'/, { token: 'string', next: '@fstring_single' }],
        [/[rRuUbB]?"""/, { token: 'string', next: '@triple_double' }],
        [/[rRuUbB]?'''/, { token: 'string', next: '@triple_single' }],
        [/[rRuUbB]?"([^"\\]|\\.)*"/, 'string'],
        [/[rRuUbB]?'([^'\\]|\\.)*'/, 'string'],
      ],
      triple_double: [
        [/"""/, { token: 'string', next: '@pop' }],
        [/\\./, 'string.escape'],
        [/[^"\\]+/, 'string'],
        [/"/, 'string'],
      ],
      triple_single: [
        [/'''/, { token: 'string', next: '@pop' }],
        [/\\./, 'string.escape'],
        [/[^'\\]+/, 'string'],
        [/'/, 'string'],
      ],
      fstring_triple_double: [
        [/"""/, { token: 'string', next: '@pop' }],
        [/\{\{|\}\}/, 'string.escape'],
        [/\{/, { token: 'delimiter.brace', next: '@fstring_expr' }],
        [/\\./, 'string.escape'],
        [/[^"\\{}]+/, 'string'],
        [/"/, 'string'],
      ],
      fstring_triple_single: [
        [/'''/, { token: 'string', next: '@pop' }],
        [/\{\{|\}\}/, 'string.escape'],
        [/\{/, { token: 'delimiter.brace', next: '@fstring_expr' }],
        [/\\./, 'string.escape'],
        [/[^'\\{}]+/, 'string'],
        [/'/, 'string'],
      ],
      fstring_double: [
        [/"/, { token: 'string', next: '@pop' }],
        [/$/, { token: 'string', next: '@pop' }],
        [/\{\{|\}\}/, 'string.escape'],
        [/\{/, { token: 'delimiter.brace', next: '@fstring_expr' }],
        [/\\./, 'string.escape'],
        [/[^"\\{}]+/, 'string'],
      ],
      fstring_single: [
        [/'/, { token: 'string', next: '@pop' }],
        [/$/, { token: 'string', next: '@pop' }],
        [/\{\{|\}\}/, 'string.escape'],
        [/\{/, { token: 'delimiter.brace', next: '@fstring_expr' }],
        [/\\./, 'string.escape'],
        [/[^'\\{}]+/, 'string'],
      ],
      fstring_expr: [
        [/\}/, { token: 'delimiter.brace', next: '@pop' }],
        [/\s+/, 'white'],
        [/'[^']*'/, 'string'],
        [/"[^"]*"/, 'string'],
        [/\d+(\.\d+)?/, 'number'],
        [/[a-zA-Z_]\w*(?=\s*\()/, 'support.function'],
        [/[a-zA-Z_]\w*/, 'identifier'],
        [/[+\-*/%=<>!:.,\[\]()]+/, 'delimiter'],
      ],
    },
  });

  // 3. Lightweight VS Code-Style Contextual Completion Provider
  monaco.languages.registerCompletionItemProvider('python', {
    triggerCharacters: ['.'],
    provideCompletionItems: (model: editor.ITextModel, position: Position) => {
      const fullText = model.getValue();
      const lineUntilCursor = model.getLineContent(position.lineNumber).slice(0, position.column - 1);

      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      const dotMatch = lineUntilCursor.match(/([A-Za-z_][A-Za-z0-9_]*)\.[A-Za-z0-9_]*$/);
      const suggestions: languages.CompletionItem[] = [];

      if (dotMatch) {
        const targetObj = dotMatch[1];
        const hasPandas = /\bimport\s+pandas\b|\bfrom\s+pandas\b/.test(fullText) || /^(pd|df|summary|table)$/i.test(targetObj);
        const hasSqlite = /\bimport\s+sqlite3\b/.test(fullText) || /^(sqlite3|conn|cur|cursor)$/i.test(targetObj);
        const hasJson = /\bimport\s+json\b/.test(fullText) || targetObj === 'json';
        const hasRegex = /\bimport\s+re\b/.test(fullText) || /^(re|pattern|match)$/i.test(targetObj);

        const pushMethod = (m: MethodSpec, sortPrefix: string) => {
          suggestions.push({
            label: m.label,
            kind: monaco.languages.CompletionItemKind.Method,
            insertText: m.insertText,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: m.detail,
            documentation: m.documentation,
            sortText: `${sortPrefix}_${m.label}`,
            range,
          });
        };

        if (hasPandas && (targetObj === 'pd' || targetObj === 'pandas' || targetObj === 'df' || targetObj === 'summary')) {
          PANDAS_METHODS.forEach((m) => pushMethod(m, '01'));
        }
        if (hasSqlite && (targetObj === 'sqlite3' || targetObj === 'conn' || targetObj === 'cur' || targetObj === 'cursor')) {
          SQLITE_METHODS.forEach((m) => pushMethod(m, '01'));
        }
        if (hasJson && targetObj === 'json') {
          JSON_METHODS.forEach((m) => pushMethod(m, '01'));
        }
        if (hasRegex && (targetObj === 're' || targetObj === 'pattern' || targetObj === 'match')) {
          REGEX_METHODS.forEach((m) => pushMethod(m, '01'));
        }

        // Always include standard data/IT-ops Python methods cleanly after contextual library ones
        GENERAL_DOT_METHODS.forEach((m) => pushMethod(m, '02'));
        if (hasPandas && !(targetObj === 'pd' || targetObj === 'df' || targetObj === 'summary')) {
          PANDAS_METHODS.forEach((m) => pushMethod(m, '03'));
        }
        if (hasSqlite && !(targetObj === 'sqlite3' || targetObj === 'conn')) {
          SQLITE_METHODS.forEach((m) => pushMethod(m, '03'));
        }
        if (hasJson && targetObj !== 'json') {
          JSON_METHODS.forEach((m) => pushMethod(m, '03'));
        }

        return { suggestions };
      }

      // Snippets (for loop, def function, if, etc.)
      PYTHON_SNIPPETS.forEach((s) => {
        suggestions.push({
          label: s.label,
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: s.insertText,
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          detail: s.detail,
          documentation: s.documentation,
          sortText: `01_${s.label}`,
          range,
        });
      });

      // Built-in functions
      PYTHON_BUILTINS.forEach((b) => {
        suggestions.push({
          label: b.label,
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: b.insertText,
          insertTextRules: b.snippet
            ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
            : undefined,
          detail: b.detail,
          documentation: b.documentation,
          sortText: `02_${b.label}`,
          range,
        });
      });

      // Keywords (skip ones already covered as richer snippets above? keep all keywords with clean sortText)
      const snippetNames = new Set(PYTHON_SNIPPETS.map((s) => s.label));
      PYTHON_KEYWORDS.filter((kw) => !snippetNames.has(kw)).forEach((kw) => {
        suggestions.push({
          label: kw,
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: kw,
          detail: 'Python keyword',
          sortText: `03_${kw}`,
          range,
        });
      });

      // Active document variables/functions
      const docVars = extractDocumentIdentifiers(fullText);
      docVars.forEach((name) => {
        suggestions.push({
          label: name,
          kind: monaco.languages.CompletionItemKind.Variable,
          insertText: name,
          detail: 'local symbol',
          sortText: `04_${name}`,
          range,
        });
      });

      return { suggestions };
    },
  });
}
