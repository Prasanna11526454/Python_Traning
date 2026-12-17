import { PythonModule } from '@/src/types/curriculum';

export const MODULE_7: PythonModule = {
  id: 'module-7',
  number: 7,
  slug: 'sql-server-and-database-connectivity',
  title: 'SQL Server & Database Connectivity',
  shortTitle: 'SQL & Databases',
  tagline: 'Saving and querying data safely in SQLite & SQL Server using ? placeholders and pd.read_sql_query().',
  description:
    'Connect Python to databases cleanly: run safe SQL queries with ? placeholders (to stop SQL injection), batch-save rows with sqlite3, connect to SQL Server with pyodbc, and load tables straight into Pandas.',
  difficulty: 'Intermediate',
  track: 'IT Operations',
  estimatedTime: '70 min',
  accentColor: '#0EA5E9',
  spineColor: '#0284C7',
  iconName: 'Database',
  phase: 'APIs & Databases',
  sourceFiles: ['13_sqlite_parameterized_crud.py', '14_sqlserver_pyodbc_pandas.py'],
  objectives: [
    'Follow the clean database workflow: connect -> cursor -> run SQL -> fetch -> commit -> close',
    'Stop SQL injection attacks by passing ? (sqlite3/pyodbc) or %s (MySQL) placeholders instead of f-strings',
    'Connect to SQL Server with pyodbc (using environment variables) and load results straight into Pandas',
  ],
  lessons: [
    {
      id: 'm7-sql-sqlite',
      moduleId: 'module-7',
      order: 1,
      title: 'Relational SQL & Parameterized sqlite3 CRUD',
      subtitle: 'Built-in sqlite3 tables, safe ? placeholders, executemany(), GROUP BY & closing connections',
      learningObjective: 'Create tables, insert rows in bulk, and run safe SQL queries in Python’s built-in sqlite3.',
      estimatedMinutes: 30,
      difficulty: 'Intermediate',
      track: 'IT Operations',
      isSimulatedData: true,
      sourceFile: '13_sqlite_parameterized_crud.py',
      whatIsIt: {
        beginner:
          'Python’s built-in `sqlite3` lets your script store server tables inside a single database file and search them with SQL (`SELECT`, `INSERT`, `GROUP BY`) using safe `?` blanks.',
        technical:
          'Uses Python’s standard DB-API with `executemany()` for fast multi-row inserts, `?` bound tuples to stop SQL injection, and `finally: conn.close()` to always clean up.',
      },
      whyItMatters: {
        beginner:
          'Gluing user text straight into SQL (`f"... WHERE host = \'{host}\'"`) lets malicious text hijack your database (SQL Injection). Passing `?` blanks keeps data safely separate.',
        technical:
          'Parameterized `?` queries let the database safely escape every value and speed up repeated `executemany()` inserts.',
      },
      whereUsed: [
        'Saving server health records and alert history locally',
        'Counting or averaging rows inside SQL (`GROUP BY`) before loading into Python',
      ],
      detailedTheory: {
        beginner: [
          '1. Always use `?` blanks: `cur.execute("SELECT ... WHERE host = ?", (host,))` (notice the trailing comma inside `(host,)`!).',
          '2. Use `executemany()` when inserting many rows at once instead of looping `execute()`.',
          '3. Always wrap database code in `try / except sqlite3.Error` and close with `finally: conn.close()`.',
        ],
        technical: [
          'Note: `with conn:` saves or cancels changes automatically, but you still want `conn.close()` when finished.',
        ],
      },
      syntaxPattern: 'cur.execute("SELECT hostname, cpu FROM servers WHERE cpu > ?", (80.0,))\nconn.commit()',
      code: `import sqlite3

conn = sqlite3.connect(":memory:")
try:
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE servers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            hostname TEXT UNIQUE NOT NULL,
            env TEXT NOT NULL,
            cpu REAL NOT NULL
        )
    """)
    batch = [("web-01", "Prod", 68.0), ("db-01", "Prod", 93.4), ("qa-01", "Staging", 52.0)]
    cur.executemany("INSERT INTO servers (hostname, env, cpu) VALUES (?, ?, ?)", batch)
    conn.commit()

    threshold = 80.0
    hot = cur.execute("SELECT hostname, cpu FROM servers WHERE cpu > ?", (threshold,)).fetchall()
    summary = cur.execute("SELECT env, COUNT(*), ROUND(AVG(cpu), 1) FROM servers GROUP BY env").fetchall()
    print("Hot (>80%):", hot)
    print("Env Summary:", summary)
except sqlite3.Error as err:
    print("DB Error:", err)
finally:
    conn.close()`,
      lineExplanations: [
        { line: 3, beginner: 'Opens a temporary SQLite database in memory (zero setup needed).', technical: 'Creates in-memory SQLite connection.' },
        { line: 6, beginner: 'Creates a servers table with auto-numbered ID and unique hostname.', technical: 'Runs CREATE TABLE DDL.' },
        { line: 15, beginner: 'Inserts all 3 servers safely in one step using ? blanks and executemany().', technical: 'Batch parameterized INSERT + commit.', variables: { rows_inserted: '3' } },
        { line: 19, beginner: 'Finds servers over 80% passing (threshold,) with a trailing comma so it stays a tuple.', technical: 'Bound ? SELECT query returning matching tuples.', variables: { hot: "[('db-01', 93.4)]" } },
        { line: 20, beginner: 'Uses SQL GROUP BY to count servers and average CPU per environment.', technical: 'Aggregates COUNT and AVG in SQL.', output: "Hot (>80%): [('db-01', 93.4)]\nEnv Summary: [('Prod', 2, 80.7), ('Staging', 1, 52.0)]" },
      ],
      expectedOutput: `Hot (>80%): [('db-01', 93.4)]
Env Summary: [('Prod', 2, 80.7), ('Staging', 1, 52.0)]`,
      internalExecution: {
        beginner: 'Python opens SQLite, creates the table, batch-inserts 3 servers safely using ?, runs a >80% search and GROUP BY summary, and closes the connection.',
        technical: 'connect -> CREATE TABLE -> executemany(?) -> commit -> parameterized SELECT + GROUP BY -> close.',
      },
      realWorldExample: 'Testing safe INSERT, UPDATE, and DELETE SQL queries interactively in the SQLite & Excel Lab.',
      commonMistakes: [
        { mistake: 'Writing `(threshold)` without a comma instead of `(threshold,)`', fix: 'In Python, `(80.0)` is just a number—always add the comma `(80.0,)` so SQLite receives a 1-item tuple!' },
        { mistake: 'Building SQL strings with f-strings (`f"... WHERE host = \'{h}\'"`)', fix: 'Always pass `(h,)` as the second argument to `.execute(...)` to stop SQL injection.' },
      ],
      bestPractices: [
        'Let SQL filter and group big tables (`WHERE`, `GROUP BY`) before pulling rows into Python.',
      ],
      summaryPoints: [
        'Always use `?` placeholders (never f-strings) for safe SQL queries.',
        'Include a trailing comma on 1-item tuples: `(val,)`.',
      ],
      interviewQA: [
        { question: 'Why is `(threshold,)` valid while `(threshold)` raises `ProgrammingError`?', answer: 'Without the comma, `(threshold)` is just a plain number, not a tuple—`execute()` requires a tuple or list of values.' },
      ],
      connectionToNext: 'Lesson 2 connects to enterprise Microsoft SQL Server (`pyodbc`) and loads SQL tables straight into Pandas.',
      glossaryTermIds: ['sqlite-parameterized'],
      sandboxType: 'sql-pipeline',
      architecture: {
        title: 'Python -> sqlite3 Driver (?) -> SQLite Table -> Query Result',
        nodes: [
          { id: 'py', label: 'Python Data', sublabel: 'batch + (threshold,)', category: 'source', x: 20, y: 110, tooltip: 'Rows and filter values' },
          { id: 'drv', label: 'sqlite3 Driver', sublabel: 'Safe ? blanks', category: 'process', x: 265, y: 110, tooltip: 'Stops SQL injection' },
          { id: 'db', label: 'SQLite Database', sublabel: 'CREATE / INSERT / GROUP BY', category: 'data', x: 515, y: 110, tooltip: 'Stores & queries rows' },
          { id: 'res', label: 'Result Rows', sublabel: '[("db-01", 93.4)]', category: 'output', x: 750, y: 110, tooltip: 'Fetched tuples' },
        ],
        edges: [
          { id: 'e1', source: 'py', target: 'drv', label: 'execute(?)' },
          { id: 'e2', source: 'drv', target: 'db', label: 'safe SQL' },
          { id: 'e3', source: 'db', target: 'res', label: 'fetchall()' },
        ],
        steps: [
          {
            id: 'sq1',
            title: 'Create Table & Batch Insert Rows Safely',
            activeNodeIds: ['py', 'drv', 'db'],
            activeEdgeIds: ['e1', 'e2'],
            codeLines: [3, 6, 14, 15, 16],
            beginnerNote: 'Creates the servers table and inserts 3 rows cleanly using ? placeholders.',
            technicalNote: 'executemany() inserts batch and commits.',
            variables: { committed_rows: '3' },
            glossaryTermId: 'sqlite-parameterized',
          },
          {
            id: 'sq2',
            title: 'Run Safe Filter & GROUP BY Summary',
            activeNodeIds: ['db', 'res'],
            activeEdgeIds: ['e3'],
            codeLines: [18, 19, 20, 21, 22],
            beginnerNote: 'Finds db-01 over 80% and calculates Prod vs. Staging averages right in SQL.',
            technicalNote: 'Returns hot hosts and grouped summary tuples.',
            variables: { hot_count: '1', Prod_Avg: '80.7' },
            consoleOutput: "Hot (>80%): [('db-01', 93.4)]\nEnv Summary: [('Prod', 2, 80.7), ('Staging', 1, 52.0)]",
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m7-sqlite-param',
          title: 'Parameterized SQLite Filter Query',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'IT Operations',
          prompt: 'Query hostnames in `Prod` using a `?` placeholder (`WHERE env = ?`) and print the sorted host list.',
          starterCode: 'import sqlite3\nconn = sqlite3.connect(":memory:")\ncur = conn.cursor()\ncur.execute("CREATE TABLE srv (host TEXT, env TEXT)")\ncur.executemany("INSERT INTO srv VALUES (?, ?)", [("web-01", "Prod"), ("qa-01", "Dev"), ("db-01", "Prod")])\nrows = cur.execute("SELECT host FROM srv WHERE env = ? ORDER BY host", ("Prod",)).fetchall()\nprint([r[0] for r in rows])\nconn.close()',
          sampleInput: 'env = "Prod"',
          solutionCode: 'import sqlite3\nconn = sqlite3.connect(":memory:")\ncur = conn.cursor()\ncur.execute("CREATE TABLE srv (host TEXT, env TEXT)")\ncur.executemany("INSERT INTO srv VALUES (?, ?)", [("web-01", "Prod"), ("qa-01", "Dev"), ("db-01", "Prod")])\nrows = cur.execute("SELECT host FROM srv WHERE env = ? ORDER BY host", ("Prod",)).fetchall()\nprint([r[0] for r in rows])\nconn.close()',
          correctAnswer: "['db-01', 'web-01']",
          hint: 'Remember the trailing comma in `("Prod",)`.',
          explanation: 'Parameterized queries protect production tables cleanly.',
          expectedOutput: "['db-01', 'web-01']",
        },
      ],
    },
    {
      id: 'm7-sqlserver-pandas',
      moduleId: 'module-7',
      order: 2,
      title: 'SQL Server (pyodbc), MySQL & pd.read_sql_query()',
      subtitle: 'Keeping passwords out of code (os.getenv), MySQL %s blanks, and SQL-to-Pandas loading',
      learningObjective: 'Connect safely to enterprise databases and load SQL query tables straight into Pandas DataFrames.',
      estimatedMinutes: 30,
      difficulty: 'Intermediate',
      track: 'IT Operations',
      isSimulatedData: true,
      sourceFile: '14_sqlserver_pyodbc_pandas.py',
      whatIsIt: {
        beginner:
          'Company teams connect Python to SQL Server (`pyodbc`) or MySQL (`mysql-connector-python`) and pour SQL answers straight into a Pandas table using `pd.read_sql_query()`.',
        technical:
          'Reads server names and passwords from environment variables (`os.getenv`) and runs safe queries via `pd.read_sql_query(sql, conn, params=...)`.',
      },
      whyItMatters: {
        beginner:
          'Never type real passwords directly inside `.py` files! Reading `os.getenv()` keeps secrets safe out of Git, and `pd.read_sql_query()` turns SQL rows into a DataFrame in one line.',
        technical:
          'Passing `params=(70.0,)` inside `pd.read_sql_query()` keeps SQL injection protection intact while feeding straight into Pandas charts and Excel.',
      },
      whereUsed: [
        'Pulling nightly health rows from Microsoft SQL Server with `pyodbc`',
        'Feeding SQL tables directly into Excel and Matplotlib reports',
      ],
      detailedTheory: {
        beginner: [
          '1. `sqlite3` and `pyodbc` use `?` placeholders; `mysql-connector-python` uses `%s`.',
          '2. Load secrets with `os.getenv("DB_PASS")` or Windows `Trusted_Connection=yes`.',
          '3. `df = pd.read_sql_query(sql, conn, params=(70.0,))` loads SQL answers straight into Pandas.',
        ],
        technical: [
          'Browser Python runs `sqlite3` + `pd.read_sql_query` natively; live `pyodbc` drivers run on your local computer or company server.',
        ],
      },
      syntaxPattern: 'conn = pyodbc.connect(conn_str)   # uses os.getenv("DB_PASS")\ndf = pd.read_sql_query("SELECT * FROM servers WHERE cpu > ?", conn, params=(80,))',
      code: `import os
import sqlite3
import pandas as pd

# Enterprise SQL Server example (requires ODBC driver on server):
# import pyodbc
# conn = pyodbc.connect(
#     f"DRIVER={{ODBC Driver 18 for SQL Server}};SERVER={os.getenv('SQL_HOST')};"
#     f"DATABASE=IT_Ops;Trusted_Connection=yes;"
# )

# Runnable DB-API -> Pandas pattern via sqlite3:
with sqlite3.connect(":memory:") as conn:
    conn.execute("CREATE TABLE metrics (host TEXT, env TEXT, cpu REAL)")
    conn.executemany(
        "INSERT INTO metrics VALUES (?, ?, ?)",
        [("web-01", "Prod", 74.0), ("db-01", "Prod", 92.5), ("dev-01", "Dev", 31.0)],
    )
    df = pd.read_sql_query(
        "SELECT host, env, cpu FROM metrics WHERE cpu >= ? ORDER BY cpu DESC",
        conn,
        params=(70.0,),
    )
print(df.to_string(index=False))`,
      lineExplanations: [
        { line: 6, beginner: 'Shows how pyodbc connects to SQL Server safely using environment variables.', technical: 'ODBC Driver 18 template with os.getenv() and Trusted_Connection.' },
        { line: 13, beginner: 'Runs the exact same pd.read_sql_query() workflow using built-in sqlite3.', technical: 'Creates in-memory SQLite table and inserts 3 servers.' },
        { line: 19, beginner: 'Runs the SQL query with safe params=(70.0,) and loads rows straight into a DataFrame.', technical: 'Parameterized pd.read_sql_query() returning db-01 and web-01.', variables: { rows_loaded: '2' } },
        { line: 24, beginner: 'Prints the clean DataFrame loaded straight from SQL.', technical: 'Displays db-01 and web-01 sorted highest CPU first.', output: '  host  env  cpu\ndb-01 Prod 92.5\nweb-01 Prod 74.0' },
      ],
      expectedOutput: `  host  env  cpu
 db-01 Prod 92.5
web-01 Prod 74.0`,
      internalExecution: {
        beginner: 'SQL filters servers >= 70.0 using safe params=(70.0,) and pours db-01 and web-01 straight into a Pandas DataFrame.',
        technical: 'DB-API execute(?) -> pd.read_sql_query() -> sorted 2-row DataFrame.',
      },
      realWorldExample: 'Pulling busy production servers from SQL Server straight into Pandas so Python can build styled Excel tabs automatically.',
      commonMistakes: [
        { mistake: 'Typing real database passwords directly inside `.py` files', fix: 'Always read them via `os.getenv("DB_PASS")` or use Windows `Trusted_Connection=yes`.' },
      ],
      bestPractices: [
        'Use `params=(...)` inside `pd.read_sql_query()` instead of pasting variables with f-strings.',
      ],
      summaryPoints: [
        'Use `pyodbc` for SQL Server, `mysql-connector` for MySQL, and `sqlite3` for local files.',
        '`pd.read_sql_query(sql, conn, params=...)` connects SQL straight to Pandas in one call.',
      ],
      interviewQA: [
        { question: 'How do placeholders differ between `sqlite3`/`pyodbc` and `mysql-connector-python`?', answer: '`sqlite3` and `pyodbc` use `?`, while `mysql-connector-python` uses `%s`.' },
      ],
      connectionToNext: 'Module 08 takes DataFrames from CSV or SQL and builds multi-tab styled `.xlsx` Excel reports.',
      glossaryTermIds: ['db-pandas-excel'],
      sandboxType: 'sql-pipeline',
      architecture: {
        title: 'Safe Config -> SQL Query -> pd.read_sql_query() -> Pandas DataFrame',
        nodes: [
          { id: 'env', label: 'os.getenv() Config', sublabel: 'No hardcoded passwords', category: 'source', x: 20, y: 110, tooltip: 'Reads host safely' },
          { id: 'drv', label: 'pyodbc / sqlite3', sublabel: 'Safe ? SQL filter', category: 'process', x: 265, y: 110, tooltip: 'Runs filtered query' },
          { id: 'pd', label: 'pd.read_sql_query()', sublabel: 'params=(70.0,)', category: 'data', x: 520, y: 110, tooltip: 'Loads rows into DataFrame' },
          { id: 'out', label: 'Clean DataFrame', sublabel: 'db-01, web-01 ready', category: 'output', x: 750, y: 110, tooltip: 'Ready for Excel & Charts' },
        ],
        edges: [
          { id: 'e1', source: 'env', target: 'drv', label: 'connect()' },
          { id: 'e2', source: 'drv', target: 'pd', label: 'SQL rows' },
          { id: 'e3', source: 'pd', target: 'out', label: 'DataFrame' },
        ],
        steps: [
          {
            id: 'sp1',
            title: 'Connect Safely & Seed Sample Metrics',
            activeNodeIds: ['env', 'drv'],
            activeEdgeIds: ['e1'],
            codeLines: [13, 14, 15],
            beginnerNote: 'Opens a clean database connection and inserts 3 sample server rows.',
            technicalNote: 'Initializes DB-API connection with zero hardcoded secrets.',
            variables: { rows_in_db: '3' },
            glossaryTermId: 'db-pandas-excel',
          },
          {
            id: 'sp2',
            title: 'Load Query Straight Into Pandas',
            activeNodeIds: ['pd', 'out'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [19, 20, 21, 22, 24],
            beginnerNote: 'Loads servers >= 70% CPU directly into a Pandas DataFrame using safe params=(70.0,).',
            technicalNote: 'pd.read_sql_query() creates sorted DataFrame.',
            variables: { rows_loaded: '2' },
            consoleOutput: '  host  env  cpu\ndb-01 Prod 92.5\nweb-01 Prod 74.0',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m7-readsql',
          title: 'Load SQL Aggregation into Pandas',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'IT Operations',
          prompt: 'Use `pd.read_sql_query` with `GROUP BY env` to load `Avg_CPU` per environment into a DataFrame.',
          starterCode: 'import sqlite3, pandas as pd\nconn = sqlite3.connect(":memory:")\nconn.execute("CREATE TABLE m (env TEXT, cpu REAL)")\nconn.executemany("INSERT INTO m VALUES (?, ?)", [("Prod", 80), ("Prod", 90), ("Dev", 40)])\ndf = pd.read_sql_query("SELECT env, AVG(cpu) AS Avg_CPU FROM m GROUP BY env ORDER BY Avg_CPU DESC", conn)\nprint(df.to_string(index=False))\nconn.close()',
          sampleInput: 'Prod: [80, 90], Dev: [40]',
          solutionCode: 'import sqlite3, pandas as pd\nconn = sqlite3.connect(":memory:")\nconn.execute("CREATE TABLE m (env TEXT, cpu REAL)")\nconn.executemany("INSERT INTO m VALUES (?, ?)", [("Prod", 80), ("Prod", 90), ("Dev", 40)])\ndf = pd.read_sql_query("SELECT env, AVG(cpu) AS Avg_CPU FROM m GROUP BY env ORDER BY Avg_CPU DESC", conn)\nprint(df.to_string(index=False))\nconn.close()',
          correctAnswer: ' env  Avg_CPU\nProd     85.0\n Dev     40.0',
          hint: 'Alias the aggregated column with `AS Avg_CPU` inside SQL.',
          explanation: 'SQL pushes heavy grouping into the database engine before Pandas renders reports.',
          expectedOutput: ' env  Avg_CPU\nProd     85.0\n Dev     40.0',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-m7-1',
      kind: 'error-id',
      difficulty: 'Intermediate',
      track: 'IT Operations',
      question: 'Why does `cur.execute("SELECT * FROM servers WHERE cpu > ?", (80))` raise a `ValueError` or `ProgrammingError` in sqlite3?',
      options: [
        '`(80)` is just an integer; a 1-item tuple requires a trailing comma: `(80,)`.',
        'SQLite does not support floating-point comparisons.',
        '`?` only works for string columns.',
        'You must use `%s` in sqlite3.',
      ],
      correctIndex: 0,
      beginnerExplanation: 'In Python, `(80)` evaluates to `80`—always write `(80,)` so `execute()` receives a tuple.',
      technicalExplanation: 'DB-API `execute()` expects a sequence/mapping of bind parameters; `(80,)` creates a 1-tuple.',
    },
    {
      id: 'q-m7-2',
      kind: 'mcq',
      difficulty: 'Intermediate',
      track: 'IT Operations',
      question: 'What is the safest way to supply credentials to a `pyodbc` or MySQL script stored in Git?',
      options: [
        'Read them at runtime from environment variables (`os.getenv`) or Trusted Authentication.',
        'Store them in a comment above `connect()`.',
        'Base64-encode them inside the `.py` file.',
        'Put them inside `requirements.txt`.',
      ],
      correctIndex: 0,
      beginnerExplanation: 'Environment variables or Integrated Authentication keep secrets completely out of source control.',
      technicalExplanation: '12-factor environment injection prevents credential leaks in version history.',
    },
  ],
};
