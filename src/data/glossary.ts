import { GlossaryTerm } from '@/src/types/curriculum';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'interpreter-pvm',
    term: 'Bytecode & Python Virtual Machine (PVM)',
    category: 'Python Core',
    shortDefinition: 'How Python reads your .py text file, turns it into quick step codes, and runs it one line at a time.',
    analogy: 'Like a live translator reading a recipe in English and calling out each cooking step in real time.',
    beginnerExplanation:
      'When you run a script, Python first checks your spelling (Syntax), turns your code into Bytecode (fast mini-instructions saved as .pyc files), and runs them inside the Python Virtual Machine (the engine that runs Python on your computer).',
    technicalExplanation:
      'CPython builds an Abstract Syntax Tree (a tree map of your code), saves fast Bytecode (.pyc files) inside __pycache__, and executes each step on the Python Virtual Machine (PVM).',
    syntaxExample: 'import sys\nprint("Python version:", sys.version_info.major)',
    relatedModuleId: 'module-0',
    relatedLessonId: 'm0-how-python-works',
    references: [
      {
        source: 'W3Schools',
        title: 'Python Intro & How Python Runs',
        url: 'https://www.w3schools.com/python/python_intro.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Internal Working of Python (Bytecode & PVM)',
        url: 'https://www.geeksforgeeks.org/internal-working-of-python/',
      },
    ],
  },
  {
    id: 'venv-pip',
    term: 'Virtual Environment (venv) & pip',
    category: 'Daily Tools',
    shortDefinition: 'A separate private folder for each project’s Python libraries, plus pip (Python’s package installer).',
    analogy: 'Like giving every chef their own spice rack so one recipe never messes up another recipe’s ingredients.',
    beginnerExplanation:
      'A Virtual Environment (an isolated Python workspace folder) keeps each project’s packages separate so upgrading a tool in Project A never breaks Project B. You install packages with pip (Python’s package manager) and save exact versions in requirements.txt (a shopping list of packages).',
    technicalExplanation:
      'Running python -m venv creates a project-local folder for libraries, while pip freeze > requirements.txt writes down exact package versions so teammates can recreate the exact same setup.',
    syntaxExample: 'python -m venv venv\npip install pandas\npip freeze > requirements.txt',
    relatedModuleId: 'module-0',
    relatedLessonId: 'm0-venv-pip',
    references: [
      {
        source: 'W3Schools',
        title: 'Python PIP Package Manager',
        url: 'https://www.w3schools.com/python/python_pip.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python Virtual Environment (venv) Guide',
        url: 'https://www.geeksforgeeks.org/python-virtual-environment/',
      },
    ],
  },
  {
    id: 'dynamic-typing',
    term: 'Dynamic Typing & Type Casting',
    category: 'Python Core',
    shortDefinition: 'Python guesses whether a value is text (str) or a number (int/float), and casting converts between them.',
    analogy: 'Like sticky-note labels on storage boxes—you can swap the label anytime, or pour text into a number box using float().',
    beginnerExplanation:
      'With Dynamic Typing (automatic data-type detection), you do not have to announce if a variable holds text or a number before using it. When reading logs, numbers often arrive as text like "91.8", so you use Casting (converting one type to another) like float("91.8") before doing math.',
    technicalExplanation:
      'Python checks types at run time (when the program runs) and safely mixes whole numbers (int) with decimals (float), while requiring float(), int(), or str() when converting text to numbers.',
    syntaxExample: 'raw_cpu = "91.8"        # text (str)\ncpu = float(raw_cpu)    # decimal number (float)',
    relatedModuleId: 'module-1',
    relatedLessonId: 'm1-variables',
    references: [
      {
        source: 'W3Schools',
        title: 'Python Variables & Casting',
        url: 'https://www.w3schools.com/python/python_casting.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python Variables & Data Types',
        url: 'https://www.geeksforgeeks.org/python-variables/',
      },
    ],
  },
  {
    id: 'control-flow',
    term: 'If/Else Decisions & Loops (for / while)',
    category: 'Python Core',
    shortDefinition: 'Rules that help Python pick a branch (if/elif/else) or repeat work across items (for/while, break, continue).',
    analogy: 'Like a security guard checking a checklist: skip people on break (continue), sound the alarm on danger, or stop early (break).',
    beginnerExplanation:
      'Control Flow (deciding which lines run next) uses if, elif (else-if), and else to pick actions—always checking the highest alert threshold first. Inside loops (repeating code for every item), continue skips one item and moves to the next, while break exits the loop right away.',
    technicalExplanation:
      'Combines top-down if/elif/else threshold checks, identity checks (is None to catch missing data safely), fast set lookups (in), and loop controls (continue / break).',
    syntaxExample: 'if host in maintenance or cpu is None:\n    continue\nelif cpu >= 90:\n    print("CRITICAL")',
    relatedModuleId: 'module-1',
    relatedLessonId: 'm1-control-flow',
    references: [
      {
        source: 'W3Schools',
        title: 'Python If ... Else Conditions',
        url: 'https://www.w3schools.com/python/python_conditions.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python Control Flow (if-elif-else & Loops)',
        url: 'https://www.geeksforgeeks.org/python-if-else/',
      },
    ],
  },
  {
    id: 'core-collections',
    term: 'List, Tuple, Set & Dictionary',
    category: 'Python Core',
    shortDefinition: 'Python’s four main containers for grouping items: changeable lists, locked tuples, unique sets, and key-value dicts.',
    analogy: 'List = shopping list; Tuple = locked ID card; Set = bag with zero duplicates; Dict = phonebook (name -> number).',
    beginnerExplanation:
      'Use a List [a, b] when order matters and items change; a Tuple (80, 443) to lock settings that must not change; a Set {a, b} to automatically remove duplicates; and a Dictionary {"host": "web-01"} to pair labels (keys) with values.',
    technicalExplanation:
      'Lists are ordered and mutable (editable); Tuples are ordered and immutable (locked); Sets store unique items for instant membership checks; Dicts map keys to values using safe .get(key, default) lookups.',
    syntaxExample: 'unique_hosts = sorted(set(hosts))\nregion = payload.get("region", "prod")',
    relatedModuleId: 'module-1',
    relatedLessonId: 'm1-data-structures',
    references: [
      {
        source: 'W3Schools',
        title: 'Python Lists, Tuples, Sets & Dictionaries',
        url: 'https://www.w3schools.com/python/python_dictionaries.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python Data Structures (List, Tuple, Set, Dict)',
        url: 'https://www.geeksforgeeks.org/python-data-structures/',
      },
    ],
  },
  {
    id: 'args-kwargs',
    term: 'Functions, *args, **kwargs & try/except',
    category: 'Python Core',
    shortDefinition: 'Reusable blocks of code (def) that accept flexible inputs and handle errors safely without crashing.',
    analogy: 'A function is like a coffee machine: put beans in (arguments), get coffee back (return), with a spill tray (try/except) in case something overflows.',
    beginnerExplanation:
      'A Function (a named reusable recipe built with def) uses return to hand an answer back to your program. *args collects extra unnamed inputs, **kwargs collects extra named inputs, and try/except/else/finally catches errors like missing files so your script recovers cleanly.',
    technicalExplanation:
      'Functions isolate local variables, pack extra positional inputs into a tuple (*args) and named inputs into a dict (**kwargs), and wrap file reading/writing in try/except/else/finally so files always close safely.',
    syntaxExample: 'def log(host, *tags, **meta):\n    return {"host": host, "tags": list(tags), "meta": meta}',
    relatedModuleId: 'module-1',
    relatedLessonId: 'm1-functions',
    references: [
      {
        source: 'W3Schools',
        title: 'Python Functions & Try Except',
        url: 'https://www.w3schools.com/python/python_functions.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python *args, **kwargs & Exception Handling',
        url: 'https://www.geeksforgeeks.org/args-kwargs-python/',
      },
    ],
  },
  {
    id: 'oop-polymorphism',
    term: 'Classes, Inheritance & Polymorphism (OOP)',
    category: 'OOP',
    shortDefinition: 'Organizing code into reusable blueprints (Classes) so Servers and Switches share setup while running their own checks.',
    analogy: 'A Class is a house blueprint; Objects are the real houses built from it; Inheritance passes shared traits from parent to child.',
    beginnerExplanation:
      'Object-Oriented Programming (grouping data and actions inside one blueprint called a Class) lets a parent class like InfraAsset share common details (like hostname) with child classes via super(). Polymorphism (same method name, custom behavior per object) lets one loop call .check_health() on servers and switches alike.',
    technicalExplanation:
      'Subclasses inherit shared setup with super().__init__(), guard values using @property setters (gatekeeper checks), enforce required methods via abc.ABC, and override .check_health() for clean fleet sweeps.',
    syntaxExample: 'for asset in fleet:\n    print(asset.check_health())',
    relatedModuleId: 'module-2',
    relatedLessonId: 'm2-inheritance-polymorphism',
    references: [
      {
        source: 'W3Schools',
        title: 'Python Classes, Objects & Inheritance',
        url: 'https://www.w3schools.com/python/python_inheritance.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python OOPs Concepts & Polymorphism',
        url: 'https://www.geeksforgeeks.org/python-oops-concepts/',
      },
    ],
  },
  {
    id: 'series-dataframe',
    term: 'Pandas Series, DataFrame, .loc[] & .iloc[]',
    category: 'Pandas & Data',
    shortDefinition: 'Pandas turns spreadsheets into smart Python tables (DataFrames) you can slice by name (.loc) or row number (.iloc).',
    analogy: 'A Series is one column in Excel; a DataFrame is the full spreadsheet tab with row labels and column headers.',
    beginnerExplanation:
      'In Pandas (Python’s spreadsheet library), a Series is a single labeled column and a DataFrame is a 2D table of rows and columns. Use .loc[] when picking cells by name (like "db-01" and "CPU_Pct") and .iloc[] when picking by position number (like row 0, column 1).',
    technicalExplanation:
      '.loc[] looks up rows and columns by exact label names (and includes the end label when slicing), while .iloc[] looks them up by 0-based integer position (excluding the stop index).',
    syntaxExample: 'df.loc["db-01", "CPU_Pct"]\ndf.iloc[0:2, 0:2]',
    relatedModuleId: 'module-3',
    relatedLessonId: 'm3-series-dataframes',
    references: [
      {
        source: 'W3Schools',
        title: 'Pandas DataFrames Tutorial',
        url: 'https://www.w3schools.com/python/pandas/pandas_dataframes.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Pandas DataFrame .loc[] and .iloc[] Guide',
        url: 'https://www.geeksforgeeks.org/difference-between-loc-and-iloc-in-pandas-dataframe/',
      },
    ],
  },
  {
    id: 'nan-dedup',
    term: 'Missing Data (NaN) & Removing Duplicates',
    category: 'Pandas & Data',
    shortDefinition: 'Finding blank cells (.isnull()), filling gaps (.fillna()), and removing old repeat rows (.drop_duplicates()).',
    analogy: 'Like cleaning a messy attendance sheet: fill blank scores with the class median and keep only each student’s latest sign-in.',
    beginnerExplanation:
      'Real monitoring files often have NaN (Not a Number — a blank or missing cell) and repeated rows for the same server. You find blanks with .isnull(), fill them safely with .fillna(median), and keep only the newest row per host with drop_duplicates(keep="last").',
    technicalExplanation:
      'Combines bitwise row filters (& for AND, | for OR with parentheses), median imputation (filling missing cells with the middle value), and subset deduplication keeping the latest poll.',
    syntaxExample: 'clean = df.drop_duplicates(subset=["Hostname"], keep="last")',
    relatedModuleId: 'module-3',
    relatedLessonId: 'm3-filter-clean',
    references: [
      {
        source: 'W3Schools',
        title: 'Pandas Cleaning Empty & Duplicate Data',
        url: 'https://www.w3schools.com/python/pandas/pandas_cleaning_empty_cells.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Working with Missing Data & Duplicates in Pandas',
        url: 'https://www.geeksforgeeks.org/working-with-missing-data-in-pandas/',
      },
    ],
  },
  {
    id: 'groupby-np-select',
    term: 'Grouping (.groupby) & Fast Labels (np.select)',
    category: 'Pandas & Data',
    shortDefinition: 'Tagging thousands of rows with risk levels at once (np.select) and summarizing totals per team (.groupby).',
    analogy: 'Like sorting a pile of receipts by department (groupby) and adding up each department’s average spend in seconds.',
    beginnerExplanation:
      'np.select() checks rules across an entire column at once to tag every server CRITICAL, WARNING, or OK without slow loops. Then .groupby("Env").agg(...) groups rows by environment (like Prod or Dev) and calculates averages, peaks, or counts for each group.',
    technicalExplanation:
      'Uses Vectorized (whole-column) rules via np.select() instead of slow row-by-row loops, paired with groupby(..., as_index=False).agg(...) to build flat summary tables.',
    syntaxExample: 'df.groupby("Env", as_index=False).agg(Avg_CPU=("CPU_Pct", "mean"))',
    relatedModuleId: 'module-3',
    relatedLessonId: 'm3-sort-group',
    references: [
      {
        source: 'W3Schools',
        title: 'Pandas Grouping & Correlations',
        url: 'https://www.w3schools.com/python/pandas/pandas_analyzing.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Pandas GroupBy & Aggregations Explained',
        url: 'https://www.geeksforgeeks.org/pandas-groupby/',
      },
    ],
  },
  {
    id: 'numpy-vectorization',
    term: 'NumPy Arrays, Masks & Broadcasting',
    category: 'NumPy & Math',
    shortDefinition: 'Super-fast number grids (ndarrays) that filter values and run math across thousands of numbers in one step.',
    analogy: 'Instead of checking 1,000 test papers one by one, a NumPy mask highlights every score over 85 across the whole stack instantly.',
    beginnerExplanation:
      'NumPy (Numerical Python) stores numbers in a fast grid called an ndarray (N-dimensional array). A Boolean Mask (a True/False filter like cpu > 85) picks matching numbers in one line, while Broadcasting (automatically matching array sizes) lets you add or multiply whole rows and columns together.',
    technicalExplanation:
      'Stores numbers in tightly packed C-speed memory buffers, running Vectorized math, axis=0 (down columns) or axis=1 (across rows) summaries, and automatic shape broadcasting.',
    syntaxExample: 'hot = cpu[cpu > 85.0]\np95 = np.percentile(cpu, 95)',
    relatedModuleId: 'module-4',
    relatedLessonId: 'm4-indexing-masking',
    references: [
      {
        source: 'W3Schools',
        title: 'NumPy Array Filtering & Math',
        url: 'https://www.w3schools.com/python/numpy/numpy_array_filter.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'NumPy Array Indexing, Masking & Broadcasting',
        url: 'https://www.geeksforgeeks.org/numpy-broadcasting/',
      },
    ],
  },
  {
    id: 'matplotlib-core',
    term: 'Matplotlib Charts & Alert Lines',
    category: 'Visualization',
    shortDefinition: 'Drawing line, bar, and donut charts with red threshold lines and saving them as crisp PNG images.',
    analogy: 'Like sketching a dashboard chart on graph paper with a red dashed danger line at 90% and framing it as an image.',
    beginnerExplanation:
      'Matplotlib (Python’s foundational charting library) builds line, bar, and donut charts step by step. You can add a horizontal danger line with axhline(90), give it titles and labels, and save a sharp image file with savefig().',
    technicalExplanation:
      'Builds figures using pyplot, uses the headless Agg backend (draws images without needing a popup window) on servers, overlays axhline() thresholds, and calls plt.close() to free memory.',
    syntaxExample: 'plt.axhline(90, color="#EF4444", linestyle="--")\nplt.savefig("cpu.png", dpi=150)',
    relatedModuleId: 'module-5',
    relatedLessonId: 'm5-matplotlib-core',
    references: [
      {
        source: 'W3Schools',
        title: 'Matplotlib Plotting & Bars Tutorial',
        url: 'https://www.w3schools.com/python/matplotlib_plotting.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Matplotlib Line, Bar & Threshold Guide',
        url: 'https://www.geeksforgeeks.org/matplotlib-tutorial/',
      },
    ],
  },
  {
    id: 'seaborn-melt',
    term: 'Seaborn Charts & df.melt()',
    category: 'Visualization',
    shortDefinition: 'Reshaping wide tables into tidy rows with df.melt() so Seaborn draws clean grouped charts in one line.',
    analogy: 'Like stacking wide side-by-side columns into one neat vertical list so Seaborn can color-code groups automatically.',
    beginnerExplanation:
      'Seaborn (a styling-friendly statistical chart library built on Matplotlib) loves Long-Form Data (one column for metric names and one for values). df.melt() turns wide columns like CPU and RAM into tidy rows so Seaborn can draw side-by-side bars, boxplots, and heatmaps effortlessly.',
    technicalExplanation:
      'Uses df.melt(id_vars=...) to unpivot wide metric columns into tidy Metric/Value pairs for Seaborn hue grouping, distributions, and annotated correlation heatmaps.',
    syntaxExample: 'tidy = df.melt(id_vars="Env", var_name="Metric", value_name="Value")',
    relatedModuleId: 'module-5',
    relatedLessonId: 'm5-seaborn-stats',
    references: [
      {
        source: 'W3Schools',
        title: 'Seaborn Visualization Tutorial',
        url: 'https://www.w3schools.com/python/numpy/numpy_random_seaborn.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Seaborn Tutorial & Pandas melt()',
        url: 'https://www.geeksforgeeks.org/python-seaborn-tutorial/',
      },
    ],
  },
  {
    id: 'flask-rest-api',
    term: 'Flask REST APIs & HTTP Status Codes',
    category: 'Flask & APIs',
    shortDefinition: 'Turning Python functions into web links (GET/POST endpoints) that send JSON data and status codes like 200 or 404.',
    analogy: 'Like a restaurant counter: GET asks for the menu, POST submits a new order, 200 means OK, and 404 means not found.',
    beginnerExplanation:
      'Flask (a lightweight Python web framework) connects URLs like /api/servers to Python functions using @app.route. GET requests read data, POST requests send JSON payloads (read via request.get_json()), and status codes tell the caller what happened (200 OK, 201 Created, 400 Bad Input, 404 Not Found).',
    technicalExplanation:
      'Dispatches HTTP GET/POST routes via @app.route, validates incoming JSON schemas with 400 guards, serializes responses using jsonify(), and returns explicit status tuples.',
    syntaxExample: 'return jsonify({"ticket": ticket}), 201',
    relatedModuleId: 'module-6',
    relatedLessonId: 'm6-flask-routes',
    references: [
      {
        source: 'W3Schools',
        title: 'Python JSON & Web Requests',
        url: 'https://www.w3schools.com/python/python_json.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Flask REST API Tutorial (GET & POST)',
        url: 'https://www.geeksforgeeks.org/flask-creating-first-simple-application/',
      },
    ],
  },
  {
    id: 'sqlite-parameterized',
    term: 'Parameterized SQL Queries (? / %s)',
    category: 'Database & SQL',
    shortDefinition: 'Keeping SQL commands separate from user values using ? or %s placeholders so hackers cannot break your query.',
    analogy: 'Like a fill-in-the-blank form where the user can only type inside the blank box and can never rewrite the form’s rules.',
    beginnerExplanation:
      'When querying a database, never glue variables straight into SQL text with f-strings. Instead, use a Parameterized Query (a SQL template with ? or %s placeholders) and pass values separately in a tuple like (80.0,) to block SQL Injection (a security attack where malicious input hijacks your SQL).',
    technicalExplanation:
      'Uses ? placeholders in sqlite3/pyodbc and %s in mysql-connector-python, always passing values in a tuple (note the trailing comma for a 1-item tuple like (val,)) so the database safely escapes inputs.',
    syntaxExample: 'cur.execute("SELECT * FROM servers WHERE cpu > ?", (80.0,))',
    relatedModuleId: 'module-7',
    relatedLessonId: 'm7-sql-sqlite',
    references: [
      {
        source: 'W3Schools',
        title: 'SQL Injection & Parameterized Queries',
        url: 'https://www.w3schools.com/sql/sql_injection.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'SQLite in Python (Parameterized Queries)',
        url: 'https://www.geeksforgeeks.org/python-sqlite/',
      },
    ],
  },
  {
    id: 'db-pandas-excel',
    term: 'SQL to Pandas to Styled Excel Reports',
    category: 'Excel & Files',
    shortDefinition: 'Pulling database tables straight into Pandas (read_sql_query) and saving formatted multi-tab .xlsx workbooks.',
    analogy: 'Like an automated assistant that pulls fresh numbers from the warehouse, summarizes them, and emails a color-coded Excel workbook.',
    beginnerExplanation:
      'pd.read_sql_query() runs a safe SQL query and turns the answer straight into a Pandas DataFrame. Then with pd.ExcelWriter("ops.xlsx", engine="openpyxl"), you can write multiple clean tabs into one Excel file and add bold headers or conditional colors automatically.',
    technicalExplanation:
      'Pairs parameterized pd.read_sql_query(sql, conn, params=...) with a single with pd.ExcelWriter(..., engine="openpyxl") context manager so sheets never overwrite each other.',
    syntaxExample: 'with pd.ExcelWriter("ops.xlsx", engine="openpyxl") as w:\n    df.to_excel(w, sheet_name="Summary", index=False)',
    relatedModuleId: 'module-8',
    relatedLessonId: 'm8-excelwriter-openpyxl',
    references: [
      {
        source: 'W3Schools',
        title: 'Pandas Read CSV & Export Files',
        url: 'https://www.w3schools.com/python/pandas/pandas_csv.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Pandas ExcelWriter & OpenPyXL Formatting',
        url: 'https://www.geeksforgeeks.org/how-to-write-pandas-dataframes-to-multiple-excel-sheets/',
      },
    ],
  },
  {
    id: 'pathlib-logging',
    term: 'pathlib.Path, Logging & Regex Patterns',
    category: 'IT Ops & Projects',
    shortDefinition: 'OS-safe file paths (/), timestamped log records (logging), and pattern matching to pull values out of raw logs (Regex).',
    analogy: 'Path = universal GPS address; logging = a ship’s captain logbook; Regex = a smart highlighter that finds numbers in messy text.',
    beginnerExplanation:
      'pathlib.Path lets you join folders with / cleanly on both Windows and Linux. Python’s logging module records timestamped INFO/WARNING/ERROR messages instead of plain print(), and Regex (Regular Expressions — text search patterns via re) extracts hostnames or CPU numbers from messy log lines.',
    technicalExplanation:
      'Replaces fragile string paths with Path, informal print() calls with structured logging levels, and brittle .split() chains with pre-compiled named Regex groups like (?P<cpu>...).',
    syntaxExample: 'log_path = Path("ops_logs") / f"health_{today}.json"',
    relatedModuleId: 'module-9',
    relatedLessonId: 'm9-pathlib-logging',
    references: [
      {
        source: 'W3Schools',
        title: 'Python RegEx (re Module)',
        url: 'https://www.w3schools.com/python/python_regex.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Pathlib, Logging & Regex in Python',
        url: 'https://www.geeksforgeeks.org/pathlib-module-in-python/',
      },
    ],
  },
];
