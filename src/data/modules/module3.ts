import { PythonModule } from '@/src/types/curriculum';

export const MODULE_3: PythonModule = {
  id: 'module-3',
  number: 3,
  slug: 'pandas-data-analysis',
  title: 'Pandas',
  shortTitle: 'Pandas',
  tagline: 'Turning server lists into smart tables (Series & DataFrames), cleaning blank cells, and grouping reports.',
  description:
    'Work with spreadsheet-style tables in Python using Pandas: look up rows by name (.loc) or number (.iloc), spot blank cells, remove old duplicates, and group averages in one line.',
  difficulty: 'Intermediate',
  track: 'Data Analysis',
  estimatedTime: '95 min',
  accentColor: '#10B981',
  spineColor: '#059669',
  iconName: 'Table2',
  phase: 'Data & Analytics',
  sourceFiles: ['06_pandas_tables.py', '07_pandas_cleaning_groupby.py'],
  objectives: [
    'Tell a 1-column Series apart from a 2D DataFrame table and slice cells by name (.loc[]) or position (.iloc[])',
    'Inspect messy CSV/Excel files with .shape, .dtypes, .isnull().sum(), and .value_counts()',
    'Fill blank numbers safely with .fillna() and drop old duplicate server polls with drop_duplicates()',
    'Tag rows quickly with np.select() and build environment summaries using .groupby().agg()',
  ],
  lessons: [
    {
      id: 'm3-series-dataframes',
      moduleId: 'module-3',
      order: 1,
      title: 'Series, DataFrames & .loc[] vs. .iloc[]',
      subtitle: '1-column Series vs. full DataFrame tables, and picking cells by label (.loc) or position (.iloc)',
      learningObjective: 'Turn Python lists of dictionaries into Pandas tables and pick exact rows or columns with .loc[] and .iloc[].',
      estimatedMinutes: 20,
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      isSimulatedData: true,
      sourceFile: '06_pandas_tables.py',
      whatIsIt: {
        beginner:
          'A `pd.Series` is like a single column in Excel, while a `pd.DataFrame` is a full spreadsheet table with rows and column names.',
        technical:
          'You can look up cells by name with `.loc[]` (row name, column name) or by 0-based number position with `.iloc[]` (row position, column position).',
      },
      whyItMatters: {
        beginner:
          'Web APIs often send data as lists of dictionaries. Putting them into a DataFrame lets you look up `"db-01"` by name anytime, even if rows get re-sorted.',
        technical:
          'Using `.loc[row, col]` avoids accidental copy warnings and keeps your lookups safe even when row order changes.',
      },
      whereUsed: [
        'Turning JSON lists from APIs straight into tables with pd.DataFrame(records)',
        'Setting Hostname as the row label so lookups by server name take one step',
      ],
      detailedTheory: {
        beginner: [
          '1. `pd.Series` = one column; `pd.DataFrame` = full 2D table of rows and columns.',
          '2. `.loc[row_name, col_name]` searches by **label** (and includes the end item when slicing).',
          '3. `.iloc[row_num, col_num]` searches by **position** starting at 0 (and stops right before the end number).',
        ],
        technical: [
          'Pulling one column like `df["CPU_Pct"]` gives back a `pd.Series` that shares the table’s row index.',
        ],
      },
      syntaxPattern: 'df = pd.DataFrame(records).set_index("Hostname")\ndf.loc["db-01", "CPU_Pct"]   # pick by name\ndf.iloc[0:2, 0:2]            # pick by position',
      code: `import pandas as pd

cpu_series = pd.Series([88.5, 42.0, 94.1], index=["web-01", "app-01", "db-01"])
records = [
    {"Hostname": "web-01", "Env": "Prod", "CPU_Pct": 88.5},
    {"Hostname": "app-01", "Env": "Staging", "CPU_Pct": 42.0},
    {"Hostname": "db-01", "Env": "Prod", "CPU_Pct": 94.1},
]
df = pd.DataFrame(records).set_index("Hostname")

print(df.loc["db-01", ["Env", "CPU_Pct"]].to_dict())
print(df.iloc[0:2, 0:2].shape)`,
      lineExplanations: [
        { line: 3, beginner: 'Builds a 1-column Series of CPU numbers labeled by server name.', technical: 'Creates a float64 Series with custom string labels.' },
        { line: 4, beginner: 'A small list of server dictionaries, just like a JSON response.', technical: 'List of 3 row dictionaries.' },
        { line: 9, beginner: 'Turns the list into a 2D table and uses Hostname as the row label.', technical: 'Builds DataFrame and sets Hostname as index.', variables: { 'df.shape': '(3, 2)' } },
        { line: 11, beginner: 'Uses .loc[] to fetch Env and CPU_Pct for "db-01" by name.', technical: 'Label lookup via .loc["db-01", ...].', output: "{'Env': 'Prod', 'CPU_Pct': 94.1}" },
        { line: 12, beginner: 'Uses .iloc[] to grab the first 2 rows and 2 columns by position.', technical: 'Positional slice .iloc[0:2, 0:2] returns shape (2, 2).', output: '(2, 2)' },
      ],
      expectedOutput: `{'Env': 'Prod', 'CPU_Pct': 94.1}
(2, 2)`,
      internalExecution: {
        beginner: 'Pandas turns the 3 server dicts into a table indexed by Hostname, grabs "db-01" by label with .loc[], and slices a 2x2 corner by position with .iloc[].',
        technical: 'Builds DataFrame -> looks up "db-01" via .loc[] -> slices rows 0..1 and cols 0..1 via .iloc[].',
      },
      realWorldExample: 'Indexing a server inventory table by `Hostname` so alert scripts can instantly grab details with `df.loc[host]`.',
      commonMistakes: [
        { mistake: 'Thinking `df.iloc[0:2]` includes row 2', fix: '`.iloc` stops just before the end number (gives rows 0 and 1), while `.loc["a":"c"]` includes `"c"`.' },
      ],
      bestPractices: [
        'Use `df.loc[filter, "col"] = new_val` when updating table cells cleanly.',
      ],
      summaryPoints: [
        '`pd.Series` is 1 column; `pd.DataFrame` is a full table.',
        '`.loc[]` picks by label name; `.iloc[]` picks by 0-based number.',
      ],
      interviewQA: [
        { question: 'How do `.loc` and `.iloc` differ when slicing?', answer: '`.loc` uses names and includes the end name; `.iloc` uses integer positions and stops one before the end number.' },
      ],
      connectionToNext: 'Lesson 2 shows how to load CSV/Excel tables and check for blank cells or wrong data types.',
      glossaryTermIds: ['series-dataframe'],
      sandboxType: 'pandas-explorer',
      architecture: {
        title: 'Server List -> DataFrame Table -> .loc[] & .iloc[] -> Result',
        nodes: [
          { id: 'rec', label: 'Server Records', sublabel: 'List of dicts', category: 'source', x: 20, y: 110, tooltip: 'Raw server list' },
          { id: 'df', label: 'DataFrame Table', sublabel: 'Rows = Hostname', category: 'process', x: 265, y: 110, tooltip: 'Spreadsheet-like 2D table' },
          { id: 'loc', label: '.loc[] By Name', sublabel: 'df.loc["db-01"]', category: 'data', x: 515, y: 45, tooltip: 'Looks up by label' },
          { id: 'iloc', label: '.iloc[] By Position', sublabel: 'df.iloc[0:2, 0:2]', category: 'output', x: 515, y: 175, tooltip: 'Slices by row/col number' },
        ],
        edges: [
          { id: 'e1', source: 'rec', target: 'df', label: 'pd.DataFrame()' },
          { id: 'e2', source: 'df', target: 'loc', label: 'name' },
          { id: 'e3', source: 'df', target: 'iloc', label: 'number' },
        ],
        steps: [
          {
            id: 'pd1',
            title: 'Turn Server List into DataFrame Table',
            activeNodeIds: ['rec', 'df'],
            activeEdgeIds: ['e1'],
            codeLines: [3, 4, 9],
            beginnerNote: 'Loads 3 server dicts into a table and uses Hostname as the row name.',
            technicalNote: 'Creates 3x2 DataFrame with Hostname index.',
            variables: { 'df.shape': '(3, 2)' },
            glossaryTermId: 'series-dataframe',
          },
          {
            id: 'pd2',
            title: 'Pick Cells with .loc[] vs. .iloc[]',
            activeNodeIds: ['loc', 'iloc'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [11, 12],
            beginnerNote: '.loc["db-01"] grabs db-01 by name; .iloc[0:2, 0:2] slices the first 2 rows and 2 columns.',
            technicalNote: 'Resolves label lookup and 2x2 positional slice.',
            variables: { loc_cpu: '94.1', iloc_shape: '(2, 2)' },
            consoleOutput: "{'Env': 'Prod', 'CPU_Pct': 94.1}\n(2, 2)",
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m3-loc',
          title: 'Select Single Metric via .loc[]',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Data Analysis',
          prompt: 'Select `CPU_Pct` for `web-01` using `.loc[]` and print it.',
          starterCode: 'import pandas as pd\ndf = pd.DataFrame([{"Hostname": "web-01", "CPU_Pct": 88.5}, {"Hostname": "db-01", "CPU_Pct": 94.1}]).set_index("Hostname")\nprint(df.loc["web-01", "CPU_Pct"])',
          sampleInput: '2 servers indexed by Hostname',
          solutionCode: 'import pandas as pd\ndf = pd.DataFrame([{"Hostname": "web-01", "CPU_Pct": 88.5}, {"Hostname": "db-01", "CPU_Pct": 94.1}]).set_index("Hostname")\nprint(df.loc["web-01", "CPU_Pct"])',
          correctAnswer: '88.5',
          hint: 'Pass `"web-01"` as row label and `"CPU_Pct"` as column label inside `df.loc[...]`.',
          explanation: 'Label lookup returns scalar 88.5.',
          expectedOutput: '88.5',
        },
      ],
    },
    {
      id: 'm3-read-inspect',
      moduleId: 'module-3',
      order: 2,
      title: 'Reading & Inspecting Datasets',
      subtitle: 'Checking table size (.shape), column types (.dtypes), missing values (.isnull().sum()), and counts',
      learningObjective: 'Inspect any loaded dataset right away to spot blank cells, wrong data types, and status counts.',
      estimatedMinutes: 22,
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      isSimulatedData: true,
      sourceFile: '06_pandas_tables.py',
      whatIsIt: {
        beginner:
          'Before trusting any data file, Pandas lets you inspect it with `.shape` (how many rows and columns), `.dtypes` (text vs. number columns), `.isnull().sum()` (missing blanks), and `.value_counts()` (category totals).',
        technical:
          'Uses `read_csv` / `read_excel` options (`usecols`, `dtype`) and quick audit checks to catch missing values or text-formatted numbers early.',
      },
      whyItMatters: {
        beginner:
          'If a CPU column accidentally loads as text or hides blank cells, averages and charts can silently go wrong unless you check first.',
        technical:
          'Loading only needed columns (`usecols`) saves memory, and `.isnull().sum()` reveals missing gaps across thousands of rows in one glance.',
      },
      whereUsed: [
        'Checking daily CSV server exports before creating management reports',
        'Reading a specific Excel tab with `sheet_name=`',
      ],
      detailedTheory: {
        beginner: [
          '1. `pd.read_csv(..., usecols=[...], nrows=100)` loads only the columns you actually need.',
          '2. `.shape` tells you `(rows, columns)`; `.dtypes` shows if numbers loaded cleanly as `float64` or `int64`.',
          '3. `.isnull().sum()` counts blank cells per column; `.value_counts()` counts how often each label appears.',
        ],
        technical: [
          'Use `dtype={"Asset_ID": str}` so IDs with leading zeros like `"0042"` keep their zeros.',
        ],
      },
      syntaxPattern: 'df = pd.read_csv("servers.csv", usecols=["Hostname", "Env", "CPU_Pct"])\nprint(df.isnull().sum())',
      code: `import pandas as pd

df = pd.DataFrame({
    "Hostname": ["web-01", "db-01", "app-01", "dev-01"],
    "Env": ["Prod", "Prod", "Staging", None],
    "CPU_Pct": [84.2, 93.8, None, 22.0],
    "Status": ["Running", "Running", "Running", "Stopped"],
})

print("Shape:", df.shape)
print(df.dtypes.to_dict())
print("Nulls:", df.isnull().sum().to_dict())
print("Statuses:", df["Status"].value_counts().to_dict())`,
      lineExplanations: [
        { line: 3, beginner: 'A 4-row sample table with two missing (None) gaps.', technical: 'Creates DataFrame containing one blank Env and one NaN CPU.' },
        { line: 10, beginner: 'Prints table size: 4 rows and 4 columns.', technical: 'Prints tuple (4, 4).' },
        { line: 11, beginner: 'Shows the data type of each column (CPU_Pct is float64).', technical: 'Converts dtypes summary to dictionary.' },
        { line: 12, beginner: 'Counts how many blank cells exist in each column.', technical: 'Finds 1 missing Env and 1 missing CPU_Pct.', variables: { nulls: '{Env: 1, CPU_Pct: 1}' } },
        { line: 13, beginner: 'Counts how many servers are Running (3) vs. Stopped (1).', technical: 'Tallies Status counts with value_counts().', output: "Statuses: {'Running': 3, 'Stopped': 1}" },
      ],
      expectedOutput: `Shape: (4, 4)
{'Hostname': dtype('O'), 'Env': dtype('O'), 'CPU_Pct': dtype('float64'), 'Status': dtype('O')}
Nulls: {'Hostname': 0, 'Env': 1, 'CPU_Pct': 1, 'Status': 0}
Statuses: {'Running': 3, 'Stopped': 1}`,
      internalExecution: {
        beginner: 'Pandas checks table dimensions (4, 4), confirms CPU_Pct holds floats, spots 2 missing blanks, and counts 3 Running vs. 1 Stopped hosts.',
        technical: 'Reads shape & dtypes -> counts nulls per column -> tallies Status values.',
      },
      realWorldExample: 'Running a quick health check on a messy server CSV before building daily uptime reports.',
      commonMistakes: [
        { mistake: 'Looking only at `df.head(5)` and assuming the rest of the file has zero blanks', fix: 'Always run `df.isnull().sum()` to scan every single row in the table.' },
      ],
      bestPractices: [
        'Use `usecols` and explicit `dtype` rules on large files so tables load fast and IDs keep leading zeros.',
      ],
      summaryPoints: [
        'Check size and types with `.shape`, `.dtypes`, and `.info()`.',
        'Spot missing data with `.isnull().sum()` and count labels with `.value_counts()`.',
      ],
      interviewQA: [
        { question: 'Why use `df.value_counts(dropna=False)`?', answer: 'Passing `dropna=False` shows how many blank `NaN` values exist instead of hiding them.' },
      ],
      connectionToNext: 'Lesson 3 fixes those missing cells and removes duplicate server rows.',
      glossaryTermIds: ['nan-dedup'],
      sandboxType: 'pandas-explorer',
      architecture: {
        title: 'Load Table -> Check Size & Types -> Spot Blanks -> Count Labels',
        nodes: [
          { id: 'in', label: 'Load Table', sublabel: 'read_csv / DataFrame', category: 'source', x: 20, y: 110, tooltip: 'Loads server table' },
          { id: 'meta', label: 'Shape & Types', sublabel: '(4, 4), float64', category: 'process', x: 265, y: 110, tooltip: 'Checks row/col counts & types' },
          { id: 'null', label: 'Find Blanks', sublabel: '.isnull().sum()', category: 'data', x: 510, y: 110, tooltip: 'Spots 2 missing values' },
          { id: 'vc', label: 'Count Groups', sublabel: '.value_counts()', category: 'output', x: 740, y: 110, tooltip: 'Running: 3, Stopped: 1' },
        ],
        edges: [
          { id: 'e1', source: 'in', target: 'meta', label: 'inspect' },
          { id: 'e2', source: 'meta', target: 'null', label: 'find blanks' },
          { id: 'e3', source: 'null', target: 'vc', label: 'count status' },
        ],
        steps: [
          {
            id: 'ri1',
            title: 'Check Size & Column Types',
            activeNodeIds: ['in', 'meta'],
            activeEdgeIds: ['e1'],
            codeLines: [3, 10, 11],
            beginnerNote: 'Confirms the table has 4 rows, 4 columns, and CPU_Pct holds decimal numbers (float64).',
            technicalNote: 'Inspects .shape and .dtypes.',
            variables: { shape: '(4, 4)', CPU_Pct: 'float64' },
          },
          {
            id: 'ri2',
            title: 'Count Missing Blanks & Statuses',
            activeNodeIds: ['null', 'vc'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [12, 13],
            beginnerNote: 'Spots 1 missing Env and 1 missing CPU_Pct, plus 3 Running and 1 Stopped host.',
            technicalNote: 'Runs .isnull().sum() and .value_counts().',
            variables: { nulls_total: '2', Running: '3' },
            consoleOutput: "Nulls: {'Hostname': 0, 'Env': 1, 'CPU_Pct': 1, 'Status': 0}\nStatuses: {'Running': 3, 'Stopped': 1}",
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m3-nulls',
          title: 'Count Total Missing Cells in DataFrame',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Data Analysis',
          prompt: 'Compute the grand total of all missing values across the entire DataFrame using `.isnull().sum().sum()`.',
          starterCode: 'import pandas as pd\ndf = pd.DataFrame({"Host": ["a", "b"], "CPU": [80.0, None], "Env": [None, "Prod"]})\nprint(int(df.isnull().sum().sum()))',
          sampleInput: 'DataFrame with 2 NaN/None cells',
          solutionCode: 'import pandas as pd\ndf = pd.DataFrame({"Host": ["a", "b"], "CPU": [80.0, None], "Env": [None, "Prod"]})\nprint(int(df.isnull().sum().sum()))',
          correctAnswer: '2',
          hint: 'Chaining `.sum()` twice reduces column counts into one scalar integer.',
          explanation: 'Useful for quick automated data-quality assertions.',
          expectedOutput: '2',
        },
      ],
    },
    {
      id: 'm3-filter-clean',
      moduleId: 'module-3',
      order: 3,
      title: 'Filtering, Cleaning NaNs & Deduplication',
      subtitle: 'Combining filters with & / |, filling blank numbers (.fillna), and keeping newest rows (.drop_duplicates)',
      learningObjective: 'Remove duplicate server rows, fill blank numbers fairly with median, and filter urgent rows accurately.',
      estimatedMinutes: 25,
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      isSimulatedData: true,
      sourceFile: '07_pandas_cleaning_groupby.py',
      whatIsIt: {
        beginner:
          'Cleaning drops old repeat rows (`drop_duplicates`), fills missing numbers safely (`fillna`), and filters rows that match two rules at once using `&` (AND) or `|` (OR).',
        technical:
          'Uses `drop_duplicates(subset=["Hostname"], keep="last")` to keep the newest reading, median imputation for missing numbers, and parenthesized `&` / `|` filters.',
      },
      whyItMatters: {
        beginner:
          'Repeat rows double-count alerts, and replacing blanks with `0` falsely lowers your average CPU. Keeping the latest row and filling with the middle value (median) keeps numbers honest.',
        technical:
          'Sorting by timestamp before `keep="last"` guarantees only the freshest poll remains per server.',
      },
      whereUsed: [
        'Keeping only the newest health check per Hostname',
        'Filling missing sensor numbers with the column median instead of zero',
        'Filtering Production servers running above 80% CPU',
      ],
      detailedTheory: {
        beginner: [
          '1. Always wrap each filter rule in parentheses `(...)` and join with `&` (AND), `|` (OR), or `~` (NOT).',
          '2. Use `df["CPU"].fillna(df["CPU"].median())` to fill missing numbers without pulling the average down to zero.',
          '3. Use `drop_duplicates(subset=["Hostname"], keep="last")` to keep only each server’s newest row.',
        ],
        technical: [
          'Never use Python’s `and` / `or` inside Pandas table brackets—Pandas requires `&` and `|` with parentheses.',
        ],
      },
      syntaxPattern: 'df = df.drop_duplicates(subset=["Hostname"], keep="last")\nhot = df[(df["CPU_Pct"] > 80) & (df["Env"] == "Prod")]',
      code: `import pandas as pd

raw = pd.DataFrame([
    {"Hostname": "web-01", "Env": "Prod", "CPU_Pct": 72.0},
    {"Hostname": "web-01", "Env": "Prod", "CPU_Pct": 89.4},
    {"Hostname": "db-01", "Env": "Prod", "CPU_Pct": None},
    {"Hostname": "dev-01", "Env": "Dev", "CPU_Pct": 95.0},
])

clean = raw.drop_duplicates(subset=["Hostname"], keep="last").copy()
clean["CPU_Pct"] = clean["CPU_Pct"].fillna(clean["CPU_Pct"].median())
prod_hot = clean[(clean["Env"] == "Prod") & (clean["CPU_Pct"] > 80)]

print(prod_hot[["Hostname", "CPU_Pct"]].to_dict(orient="records"))`,
      lineExplanations: [
        { line: 3, beginner: 'A 4-row raw batch where web-01 appears twice and db-01 has a blank CPU.', technical: 'Simulated table with one duplicate host and one NaN.' },
        { line: 10, beginner: 'Drops the older web-01 row (72.0) and keeps the latest one (89.4).', technical: 'Deduplicates by Hostname with keep="last".', variables: { clean_rows: '3' } },
        { line: 11, beginner: 'Fills db-01’s blank CPU using the column’s middle value (median = 92.2).', technical: 'Fills NaN with median of [89.4, 95.0] -> 92.2.', variables: { filled_median: '92.2' } },
        { line: 12, beginner: 'Filters rows where Env is Prod AND CPU_Pct is over 80%.', technical: 'Applies parenthesized & boolean mask.' },
        { line: 14, beginner: 'Prints the matching hot Prod servers cleanly.', technical: 'Outputs web-01 (89.4%) and db-01 (92.2%).', output: "[{'Hostname': 'web-01', 'CPU_Pct': 89.4}, {'Hostname': 'db-01', 'CPU_Pct': 92.2}]" },
      ],
      expectedOutput: `[{'Hostname': 'web-01', 'CPU_Pct': 89.4}, {'Hostname': 'db-01', 'CPU_Pct': 92.2}]`,
      internalExecution: {
        beginner: 'Pandas drops the older 72.0% web-01 row, fills db-01’s blank with median 92.2%, and picks Prod hosts over 80%.',
        technical: 'drop_duplicates(keep="last") -> fillna(median) -> & filter -> print records.',
      },
      realWorldExample: 'Cleaning repeat monitoring polls and sensor dropouts inside the interactive Pandas Explorer.',
      commonMistakes: [
        { mistake: 'Writing `and` instead of `&`, or forgetting parentheses around `(df["Env"] == "Prod")`', fix: 'Always wrap each condition in `(...)` and connect them with `&`, `|`, or `~`.' },
      ],
      bestPractices: [
        'Add `.copy()` after filtering or deduplicating so Pandas knows you are editing a fresh table.',
      ],
      summaryPoints: [
        'Use `drop_duplicates(subset=[...], keep="last")` to keep newest snapshots.',
        'Fill missing numbers with `.median()` or `.mean()` instead of blind zeros.',
        'Combine table filters with `&`, `|`, `~` and parentheses.',
      ],
      interviewQA: [
        { question: 'Why does `(df["Env"] == "Prod") & (df["CPU_Pct"] > 80)` need parentheses?', answer: 'In Python, `&` runs before `==` and `>`, so skipping parentheses causes a `TypeError`.' },
      ],
      connectionToNext: 'Lesson 4 groups cleaned rows by environment and adds risk labels across thousands of rows in one step.',
      glossaryTermIds: ['nan-dedup'],
      sandboxType: 'pandas-explorer',
      architecture: {
        title: 'Raw Rows -> Drop Duplicates -> Fill Blanks -> Filter Hot Prod Hosts',
        nodes: [
          { id: 'raw', label: 'Raw Table', sublabel: '4 rows (1 dup, 1 blank)', category: 'source', x: 20, y: 110, tooltip: 'Unfiltered server rows' },
          { id: 'dedup', label: 'drop_duplicates()', sublabel: 'keep="last"', category: 'process', x: 265, y: 110, tooltip: 'Removes old web-01 poll' },
          { id: 'fill', label: 'fillna(median)', sublabel: 'Fill db-01 blank', category: 'data', x: 510, y: 110, tooltip: 'Fills None with 92.2' },
          { id: 'filt', label: 'Prod CPU > 80%', sublabel: '2 hot servers', category: 'output', x: 740, y: 110, tooltip: 'Final filtered list' },
        ],
        edges: [
          { id: 'e1', source: 'raw', target: 'dedup', label: 'by Hostname' },
          { id: 'e2', source: 'dedup', target: 'fill', label: 'median()' },
          { id: 'e3', source: 'fill', target: 'filt', label: '& filter' },
        ],
        steps: [
          {
            id: 'fc1',
            title: 'Drop Old Duplicate Server Rows',
            activeNodeIds: ['raw', 'dedup'],
            activeEdgeIds: ['e1'],
            codeLines: [3, 10],
            beginnerNote: 'Keeps the newer web-01 (89.4%) row and removes the older 72.0% row.',
            technicalNote: 'Deduplicates on Hostname leaving 3 unique rows.',
            variables: { clean_rows: '3' },
            glossaryTermId: 'nan-dedup',
          },
          {
            id: 'fc2',
            title: 'Fill Blank Cell & Filter Prod > 80%',
            activeNodeIds: ['fill', 'filt'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [11, 12, 14],
            beginnerNote: 'Fills db-01’s blank with median 92.2% and picks Prod servers over 80%.',
            technicalNote: 'Returns web-01 (89.4) and db-01 (92.2).',
            variables: { prod_hot_count: '2' },
            consoleOutput: "[{'Hostname': 'web-01', 'CPU_Pct': 89.4}, {'Hostname': 'db-01', 'CPU_Pct': 92.2}]",
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m3-filter',
          title: 'Filter Critical or Stopped Servers',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Data Analysis',
          prompt: 'Filter rows where `CPU_Pct >= 90` OR `Status == "Stopped"`.',
          starterCode: 'import pandas as pd\ndf = pd.DataFrame([\n    {"Hostname": "web-01", "CPU_Pct": 65, "Status": "Running"},\n    {"Hostname": "db-01", "CPU_Pct": 93, "Status": "Running"},\n    {"Hostname": "dev-01", "CPU_Pct": 10, "Status": "Stopped"},\n])\nalerts = df[(df["CPU_Pct"] >= 90) | (df["Status"] == "Stopped")]\nprint(list(alerts["Hostname"]))',
          sampleInput: '3 servers',
          solutionCode: 'import pandas as pd\ndf = pd.DataFrame([\n    {"Hostname": "web-01", "CPU_Pct": 65, "Status": "Running"},\n    {"Hostname": "db-01", "CPU_Pct": 93, "Status": "Running"},\n    {"Hostname": "dev-01", "CPU_Pct": 10, "Status": "Stopped"},\n])\nalerts = df[(df["CPU_Pct"] >= 90) | (df["Status"] == "Stopped")]\nprint(list(alerts["Hostname"]))',
          correctAnswer: "['db-01', 'dev-01']",
          hint: 'Combine conditions with `|` and parentheses.',
          explanation: 'Bitwise OR selects both high CPU and stopped hosts cleanly.',
          expectedOutput: "['db-01', 'dev-01']",
        },
      ],
    },
    {
      id: 'm3-sort-group',
      moduleId: 'module-3',
      order: 4,
      title: 'Sorting, groupby().agg() & np.select()',
      subtitle: 'Labeling thousands of rows at once (np.select) and building group summaries (.groupby)',
      learningObjective: 'Create clean summary tables by environment using groupby().agg() and label risk tiers fast with np.select().',
      estimatedMinutes: 28,
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      isSimulatedData: true,
      sourceFile: '07_pandas_cleaning_groupby.py',
      whatIsIt: {
        beginner:
          '`np.select()` stamps every row with a label like CRITICAL, WARNING, or OK all at once, while `.groupby("Env").agg(...)` rolls rows up into neat summary totals per team.',
        technical:
          'Pairs Vectorized (whole-column) rules via `np.select()` with named `groupby(..., as_index=False).agg()` summaries and `.sort_values()`.',
      },
      whyItMatters: {
        beginner:
          'Managers want a 3-line summary table (Server Count, Average CPU, Peak CPU) rather than scrolling through 5,000 raw rows.',
        technical:
          '`np.select()` and `.groupby().agg()` run across whole columns at C speed—much faster than looping row by row.',
      },
      whereUsed: [
        'Summary tables grouped by Environment (Prod, Staging, Dev)',
        'Tagging thousands of server rows with Risk_Tier labels in one step',
      ],
      detailedTheory: {
        beginner: [
          '1. `np.select([rule1, rule2], ["CRITICAL", "WARNING"], default="OK")` labels an entire column in one line.',
          '2. `df.groupby("Env", as_index=False).agg(Servers=("Hostname", "count"), Avg_CPU=("CPU_Pct", "mean"))` computes clean group summaries.',
        ],
        technical: [
          'Writing `Out_Name=("Source_Col", "func")` inside `.agg(...)` gives clean, flat column names ready for Excel.',
        ],
      },
      syntaxPattern: 'df["Tier"] = np.select([df["CPU"] > 90, df["CPU"] > 75], ["CRIT", "WARN"], default="OK")\nsummary = df.groupby("Env", as_index=False).agg(Servers=("Hostname", "count"), Avg_CPU=("CPU", "mean"))',
      code: `import numpy as np
import pandas as pd

df = pd.DataFrame([
    {"Hostname": "db-01", "Env": "Prod", "CPU_Pct": 94.0},
    {"Hostname": "web-01", "Env": "Prod", "CPU_Pct": 82.0},
    {"Hostname": "qa-01", "Env": "Staging", "CPU_Pct": 68.0},
])

conditions = [df["CPU_Pct"] > 90, df["CPU_Pct"] > 75]
df["Tier"] = np.select(conditions, ["CRITICAL", "WARNING"], default="OK")

summary = (
    df.groupby("Env", as_index=False)
    .agg(Servers=("Hostname", "count"), Avg_CPU=("CPU_Pct", "mean"), Peak_CPU=("CPU_Pct", "max"))
    .sort_values("Avg_CPU", ascending=False)
)
print(summary.to_string(index=False))`,
      lineExplanations: [
        { line: 4, beginner: 'A clean 3-server table across Prod and Staging.', technical: '3-row DataFrame.' },
        { line: 10, beginner: 'Sets the two threshold rules: > 90% and > 75%.', technical: 'List of boolean Series rules for np.select().' },
        { line: 11, beginner: 'Tags every row CRITICAL, WARNING, or OK without a for-loop.', technical: 'Assigns Tier column using vectorized np.select().' },
        { line: 14, beginner: 'Groups rows by Env and computes count, average, and highest CPU.', technical: 'Named groupby().agg() keeping Env as a normal column.', variables: { prod_avg: '88.0', staging_avg: '68.0' } },
        { line: 18, beginner: 'Sorts highest Avg_CPU first and prints a neat table.', technical: 'Prints sorted summary without index numbers.', output: '    Env  Servers  Avg_CPU  Peak_CPU\n   Prod        2     88.0      94.0\nStaging        1     68.0      68.0' },
      ],
      expectedOutput: `    Env  Servers  Avg_CPU  Peak_CPU
   Prod        2     88.0      94.0
Staging        1     68.0      68.0`,
      internalExecution: {
        beginner: 'np.select labels db-01 CRITICAL, web-01 WARNING, and qa-01 OK, then groupby("Env").agg() summarizes Prod vs. Staging averages.',
        technical: 'np.select() assigns Tier -> groupby("Env").agg() computes count/mean/max -> sorts descending.',
      },
      realWorldExample: 'Building the `Environment_Summary` tab inside an automated executive infrastructure report.',
      commonMistakes: [
        { mistake: 'Using slow `df.iterrows()` loops to label thousands of rows', fix: 'Use `np.select()` or `np.where()`—it checks the entire column at once.' },
      ],
      bestPractices: [
        'Include `as_index=False` in `.groupby(...)` so your group column stays a regular column for charts and Excel.',
      ],
      summaryPoints: [
        '`np.select()` tags whole columns fast with zero Python loops.',
        '`groupby(..., as_index=False).agg(...)` creates clean summary tables.',
      ],
      interviewQA: [
        { question: 'Why pass `as_index=False` to `df.groupby()`?', answer: 'It keeps the group name (`Env`) as a normal table column instead of turning it into a special row index.' },
      ],
      connectionToNext: 'Now that you used `np.select()`, Module 04 explores NumPy grids, fast math, and broadcasting.',
      glossaryTermIds: ['groupby-np-select'],
      sandboxType: 'pandas-explorer',
      architecture: {
        title: 'Clean Table -> np.select() Labels -> groupby().agg() -> Summary',
        nodes: [
          { id: 'df', label: 'Clean Table', sublabel: '3 servers', category: 'source', x: 20, y: 110, tooltip: 'Deduplicated server rows' },
          { id: 'np', label: 'np.select()', sublabel: 'CRITICAL / WARN / OK', category: 'process', x: 265, y: 110, tooltip: 'Labels entire column at once' },
          { id: 'grp', label: 'groupby("Env").agg()', sublabel: 'count, mean, max', category: 'data', x: 515, y: 110, tooltip: 'Groups by Environment' },
          { id: 'out', label: 'Summary Table', sublabel: 'Prod avg 88.0%', category: 'output', x: 745, y: 110, tooltip: 'Sorted KPI table' },
        ],
        edges: [
          { id: 'e1', source: 'df', target: 'np', label: 'tag rows' },
          { id: 'e2', source: 'np', target: 'grp', label: 'group & avg' },
          { id: 'e3', source: 'grp', target: 'out', label: 'sort_values()' },
        ],
        steps: [
          {
            id: 'sg1',
            title: 'Tag Risk Tiers with np.select()',
            activeNodeIds: ['df', 'np'],
            activeEdgeIds: ['e1'],
            codeLines: [4, 10, 11],
            beginnerNote: 'Labels db-01 as CRITICAL, web-01 as WARNING, and qa-01 as OK in one instant step.',
            technicalNote: 'Vectorized np.select populates Tier column.',
            variables: { 'db-01': 'CRITICAL', 'web-01': 'WARNING' },
            glossaryTermId: 'groupby-np-select',
          },
          {
            id: 'sg2',
            title: 'Group & Sort Environment Summary',
            activeNodeIds: ['grp', 'out'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [13, 14, 15, 16, 18],
            beginnerNote: 'Summarizes Prod (2 servers, 88.0% avg) and Staging (1 server, 68.0% avg) sorted highest first.',
            technicalNote: 'Named groupby().agg() sorted descending by Avg_CPU.',
            variables: { Prod_Avg: '88.0', Prod_Peak: '94.0' },
            consoleOutput: 'Prod (2 servers, Avg 88.0%, Peak 94.0%)\nStaging (1 server, Avg 68.0%, Peak 68.0%)',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m3-groupby',
          title: 'Compute Max CPU per Environment',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Data Analysis',
          prompt: 'Group by `Env` and compute `Peak_CPU=("CPU", "max")` sorted descending.',
          starterCode: 'import pandas as pd\ndf = pd.DataFrame({"Env": ["Prod", "Prod", "Dev"], "CPU": [78, 95, 40]})\nres = df.groupby("Env", as_index=False).agg(Peak_CPU=("CPU", "max")).sort_values("Peak_CPU", ascending=False)\nprint(res.to_string(index=False))',
          sampleInput: 'Prod: [78, 95], Dev: [40]',
          solutionCode: 'import pandas as pd\ndf = pd.DataFrame({"Env": ["Prod", "Prod", "Dev"], "CPU": [78, 95, 40]})\nres = df.groupby("Env", as_index=False).agg(Peak_CPU=("CPU", "max")).sort_values("Peak_CPU", ascending=False)\nprint(res.to_string(index=False))',
          correctAnswer: 'Env  Peak_CPU\nProd        95\n Dev        40',
          hint: 'Use `df.groupby("Env", as_index=False).agg(Peak_CPU=("CPU", "max"))`.',
          explanation: 'Named aggregation creates flat columns sorted cleanly.',
          expectedOutput: ' Env  Peak_CPU\nProd        95\n Dev        40',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-m3-1',
      kind: 'mcq',
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      question: 'When deduplicating repeated server snapshots, why sort by timestamp before `df.drop_duplicates(subset=["Hostname"], keep="last")`?',
      options: [
        'So `keep="last"` retains the chronologically newest reading for every host.',
        'Because `drop_duplicates()` refuses to run unless sorted.',
        'It automatically converts strings to float64.',
        'It removes all NaN cells automatically.',
      ],
      correctIndex: 0,
      beginnerExplanation: '`keep="last"` keeps the bottom-most duplicate row—sorting by timestamp puts the newest snapshot last.',
      technicalExplanation: 'Ordering chronologically before `keep="last"` guarantees deterministic newest-record retention.',
    },
    {
      id: 'q-m3-2',
      kind: 'error-id',
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      question: 'Why does `df[df["Env"] == "Prod" and df["CPU"] > 80]` raise a `ValueError`?',
      options: [
        'Pandas Series require bitwise `&` with parentheses around each condition instead of Python `and`.',
        'Strings cannot be compared with `==` inside a DataFrame.',
        '`CPU` must be cast to `int` first.',
        'Square brackets can only take 1 condition.',
      ],
      correctIndex: 0,
      beginnerExplanation: 'Use `(df["Env"] == "Prod") & (df["CPU"] > 80)` when combining row masks in Pandas.',
      technicalExplanation: 'Series boolean alignment uses overloaded `&`, `|`, `~` operators rather than scalar short-circuit `and`.',
    },
  ],
};
