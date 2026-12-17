import { PythonModule } from '@/src/types/curriculum';

export const MODULE_8: PythonModule = {
  id: 'module-8',
  number: 8,
  slug: 'excel-and-csv-automation',
  title: 'Excel & CSV Automation',
  shortTitle: 'Excel & CSV',
  tagline: 'Cleaning messy CSV exports automatically and building multi-tab, styled .xlsx workbooks.',
  description:
    'Stop copying and pasting spreadsheets by hand: clean ragged spaces and broken "N/A" text in CSV files, write multiple tabs into one Excel file with pd.ExcelWriter, and style headers with openpyxl.',
  difficulty: 'Intermediate',
  track: 'Automation',
  estimatedTime: '60 min',
  accentColor: '#22C55E',
  spineColor: '#16A34A',
  iconName: 'FileSpreadsheet',
  phase: 'APIs & Databases',
  sourceFiles: ['15_csv_normalizer.py', '16_excel_multi_tab_writer.py'],
  objectives: [
    'Clean extra spaces, mixed UPPER/lower text, and broken "N/A" numbers in CSV exports automatically',
    'Put All_Servers, High_CPU_Alerts, and Env_Summary tabs inside one .xlsx file using pd.ExcelWriter',
    'Add colored bold headers, frozen top rows, and auto-sized column widths using openpyxl',
  ],
  lessons: [
    {
      id: 'm8-csv-inventory',
      moduleId: 'module-8',
      order: 1,
      title: 'Automated CSV Inventory Normalization',
      subtitle: 'Trimming messy spaces, fixing UPPER/lower case, turning "N/A" into NaN, and exporting clean CSVs',
      learningObjective: 'Clean messy CSV text exports and save neat UTF-8 CSV files without stray row numbers.',
      estimatedMinutes: 25,
      difficulty: 'Intermediate',
      track: 'Automation',
      isSimulatedData: true,
      sourceFile: '15_csv_normalizer.py',
      whatIsIt: {
        beginner:
          'CSV Normalization cleans messy spreadsheet exports—trimming stray spaces (`.str.strip()`), fixing capitalization (`.str.title()`), turning `"N/A"` safely into `NaN`, and exporting cleanly with `index=False`.',
        technical:
          'Uses `pd.to_numeric(..., errors="coerce")` and string cleaners so dirty text cells never crash reports.',
      },
      whyItMatters: {
        beginner:
          'Exports from older tools often have `" prod "` vs `"PROD"`, or `"N/A"` inside CPU columns—causing Excel filters and group averages to break.',
        technical:
          '`errors="coerce"` turns broken text into safe `NaN` instead of crashing, and `index=False` keeps extra row-number columns out of your CSV.',
      },
      whereUsed: [
        'Cleaning nightly server CSV exports before Excel reporting',
        'Making category names match (`"prod"` and `"PROD"` -> `"Prod"`)',
      ],
      detailedTheory: {
        beginner: [
          '1. Clean spaces & letter case: `df["Env"] = df["Env"].str.strip().str.title()`.',
          '2. Turn broken text numbers into `NaN`: `pd.to_numeric(df["CPU"], errors="coerce")`.',
          '3. Always pass `index=False` to `.to_csv()` so Pandas does not add an extra `0, 1, 2` column.',
        ],
        technical: [
          'Use `encoding="utf-8-sig"` when saving CSV files for Microsoft Excel so special symbols display cleanly.',
        ],
      },
      syntaxPattern: 'df["Env"] = df["Env"].str.strip().str.title()\ndf["CPU"] = pd.to_numeric(df["CPU"], errors="coerce")\ndf.to_csv("clean_inventory.csv", index=False)',
      code: `import io
import pandas as pd

raw_csv = """Hostname,Env,CPU_Pct
  web-01 , prod , 74.2
  db-01  , PROD , N/A
  app-01 , staging , 88.5
"""

df = pd.read_csv(io.StringIO(raw_csv))
df["Hostname"] = df["Hostname"].str.strip()
df["Env"] = df["Env"].str.strip().str.title()
df["CPU_Pct"] = pd.to_numeric(df["CPU_Pct"], errors="coerce")
df["CPU_Pct"] = df["CPU_Pct"].fillna(df["CPU_Pct"].median())

print(df.to_csv(index=False).strip())`,
      lineExplanations: [
        { line: 4, beginner: 'A messy sample CSV with extra spaces, "prod" vs "PROD", and "N/A".', technical: 'In-memory raw CSV text.' },
        { line: 10, beginner: 'Reads the raw CSV text into a Pandas DataFrame.', technical: 'Parses CSV using io.StringIO.' },
        { line: 12, beginner: 'Trims spaces and turns "prod"/"PROD" cleanly into "Prod".', technical: 'Applies .str.strip().str.title().' },
        { line: 13, beginner: 'Turns "N/A" safely into NaN instead of crashing.', technical: 'pd.to_numeric(errors="coerce") converts non-numbers to NaN.', variables: { coerced_db01: 'NaN -> median 81.35' } },
        { line: 16, beginner: 'Prints clean CSV text with index=False (no extra row numbers).', technical: 'Exports clean CSV string.', output: 'Hostname,Env,CPU_Pct\nweb-01,Prod,74.2\ndb-01,Prod,81.35\napp-01,Staging,88.5' },
      ],
      expectedOutput: `Hostname,Env,CPU_Pct
web-01,Prod,74.2
db-01,Prod,81.35
app-01,Staging,88.5`,
      internalExecution: {
        beginner: 'Pandas reads the messy CSV, trims extra spaces, standardizes "Prod" and "Staging", converts "N/A" into median 81.35, and prints a clean CSV.',
        technical: 'read_csv -> strip/title -> to_numeric(coerce) -> fillna(median) -> to_csv(index=False).',
      },
      realWorldExample: 'Cleaning messy exports from older IT tools automatically before loading them into SQL or Excel.',
      commonMistakes: [
        { mistake: 'Forgetting `index=False` in `df.to_csv()`', fix: 'Without `index=False`, Pandas adds an unwanted `Unnamed: 0` column of row numbers.' },
      ],
      bestPractices: [
        'Always trim `.str.strip()` on text columns before grouping or removing duplicates.',
      ],
      summaryPoints: [
        '`pd.to_numeric(..., errors="coerce")` safely turns broken text like `"N/A"` into `NaN`.',
        'Always save clean CSVs with `index=False`.',
      ],
      interviewQA: [
        { question: 'What does `errors="coerce"` do in `pd.to_numeric()`?', answer: 'Instead of crashing on text like `"N/A"`, it turns invalid cells cleanly into `NaN` so you can fill or drop them.' },
      ],
      connectionToNext: 'Lesson 2 saves cleaned tables into multi-tab `.xlsx` Excel workbooks with colored headers and auto-fit columns.',
      glossaryTermIds: ['db-pandas-excel'],
      sandboxType: 'pandas-explorer',
      architecture: {
        title: 'Messy CSV -> Trim & Case Fix -> Fix Numbers -> Clean CSV Export',
        nodes: [
          { id: 'raw', label: 'Messy CSV', sublabel: 'Spaces + "N/A"', category: 'source', x: 20, y: 110, tooltip: 'Raw text export' },
          { id: 'str', label: 'Clean Text', sublabel: '.strip().title()', category: 'process', x: 265, y: 110, tooltip: 'Fixes Hostname & Env' },
          { id: 'num', label: 'Fix Numbers', sublabel: 'coerce + fillna', category: 'data', x: 515, y: 110, tooltip: 'Turns N/A into median' },
          { id: 'csv', label: 'Clean CSV', sublabel: 'to_csv(index=False)', category: 'output', x: 745, y: 110, tooltip: 'Ready-to-use CSV' },
        ],
        edges: [
          { id: 'e1', source: 'raw', target: 'str', label: 'read_csv' },
          { id: 'e2', source: 'str', target: 'num', label: 'coerce' },
          { id: 'e3', source: 'num', target: 'csv', label: 'export' },
        ],
        steps: [
          {
            id: 'cs1',
            title: 'Trim Spaces & Fix Capitalization',
            activeNodeIds: ['raw', 'str'],
            activeEdgeIds: ['e1'],
            codeLines: [10, 11, 12],
            beginnerNote: 'Loads the raw CSV and cleans stray spaces plus prod/PROD casing.',
            technicalNote: 'Applies .str.strip() and .str.title().',
            variables: { envs: '["Prod", "Prod", "Staging"]' },
          },
          {
            id: 'cs2',
            title: 'Fix "N/A" & Save Clean CSV',
            activeNodeIds: ['num', 'csv'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [13, 14, 16],
            beginnerNote: 'Turns "N/A" into median 81.35 and prints a neat CSV with no extra index column.',
            technicalNote: 'to_numeric(coerce) -> fillna(median) -> to_csv(index=False).',
            variables: { db01_cpu: '81.35' },
            consoleOutput: 'Hostname,Env,CPU_Pct\nweb-01,Prod,74.2\ndb-01,Prod,81.35\napp-01,Staging,88.5',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m8-csv-norm',
          title: 'Coerce Mixed Numeric Telemetry',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Automation',
          prompt: 'Convert `pd.Series(["70", "error", "90"])` with `pd.to_numeric(..., errors="coerce")` and print `.mean()`.',
          starterCode: 'import pandas as pd\ns = pd.Series(["70", "error", "90"])\nnums = pd.to_numeric(s, errors="coerce")\nprint(nums.mean())',
          sampleInput: '["70", "error", "90"]',
          solutionCode: 'import pandas as pd\ns = pd.Series(["70", "error", "90"])\nnums = pd.to_numeric(s, errors="coerce")\nprint(nums.mean())',
          correctAnswer: '80.0',
          hint: '`.mean()` ignores `NaN` automatically once `"error"` is coerced.',
          explanation: 'Coercing corrupted cells preserves accurate numeric averages.',
          expectedOutput: '80.0',
        },
      ],
    },
    {
      id: 'm8-excelwriter-openpyxl',
      moduleId: 'module-8',
      order: 2,
      title: 'Multi-Tab ExcelWriter & openpyxl Formatting',
      subtitle: 'Writing 3 tabs into one Excel file (pd.ExcelWriter) + dark headers, frozen rows & auto-width',
      learningObjective: 'Create polished multi-tab .xlsx Excel workbooks automatically using pd.ExcelWriter and openpyxl.',
      estimatedMinutes: 35,
      difficulty: 'Intermediate',
      track: 'Automation',
      isSimulatedData: true,
      sourceFile: '16_excel_multi_tab_writer.py',
      whatIsIt: {
        beginner:
          '`pd.ExcelWriter` saves multiple tables into separate tabs of ONE `.xlsx` workbook (`All_Servers`, `High_CPU_Alerts`, `Env_Summary`), while `openpyxl` styles bold colored headers, freezes row 1, and auto-widens columns.',
        technical:
          'Uses one `with pd.ExcelWriter(..., engine="openpyxl") as writer:` block so multiple sheets save together cleanly with `openpyxl.styles` formatting.',
      },
      whyItMatters: {
        beginner:
          'Filtering sheets and widening Excel columns by hand every Monday wastes time. One Python script builds a ready-to-send management workbook in under a second.',
        technical:
          'Styling worksheets inside the same `ExcelWriter` block avoids opening and saving the file twice.',
      },
      whereUsed: [
        'Weekly executive server health Excel workbooks',
        'Freezing top header rows and auto-widening columns so text never cuts off',
      ],
      detailedTheory: {
        beginner: [
          '1. Open `with pd.ExcelWriter("ops_report.xlsx", engine="openpyxl") as writer:` once so all tabs stay in the same file.',
          '2. Write each tab: `df.to_excel(writer, sheet_name="All_Servers", index=False)`.',
          '3. Loop through `writer.sheets.values()` to freeze row 1 (`ws.freeze_panes = "A2"`), paint headers navy blue, and widen columns.',
        ],
        technical: [
          '`openpyxl` is installed via `pip install openpyxl` on your computer—open the `Try It` simulator to preview the 3-tab `.xlsx` workbook right in the browser.',
        ],
      },
      syntaxPattern: 'with pd.ExcelWriter("ops_report.xlsx", engine="openpyxl") as writer:\n    summary.to_excel(writer, sheet_name="Env_Summary", index=False)\n    ws = writer.sheets["Env_Summary"]\n    ws.freeze_panes = "A2"',
      code: `import pandas as pd
from openpyxl.styles import Font, PatternFill

servers = pd.DataFrame([
    {"Hostname": "web-01", "Env": "Prod", "CPU_Pct": 68.0},
    {"Hostname": "db-01", "Env": "Prod", "CPU_Pct": 93.4},
    {"Hostname": "qa-01", "Env": "Staging", "CPU_Pct": 82.0},
])
high_cpu = servers[servers["CPU_Pct"] > 80]
env_summary = servers.groupby("Env", as_index=False).agg(
    Servers=("Hostname", "count"), Avg_CPU=("CPU_Pct", "mean")
)

with pd.ExcelWriter("ops_report.xlsx", engine="openpyxl") as writer:
    servers.to_excel(writer, sheet_name="All_Servers", index=False)
    high_cpu.to_excel(writer, sheet_name="High_CPU_Alerts", index=False)
    env_summary.to_excel(writer, sheet_name="Env_Summary", index=False)

    header_fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True)
    for ws in writer.sheets.values():
        ws.freeze_panes = "A2"
        for cell in ws[1]:
            cell.fill = header_fill
            cell.font = header_font
        for col in ws.columns:
            width = max(len(str(c.value or "")) for c in col) + 4
            ws.column_dimensions[col[0].column_letter].width = width`,
      lineExplanations: [
        { line: 9, beginner: 'Creates two extra tables: High_CPU_Alerts (>80%) and Env_Summary.', technical: 'Filters high CPU rows and groups Env averages.' },
        { line: 14, beginner: 'Opens ops_report.xlsx once to write all 3 tabs together.', technical: 'Starts ExcelWriter context using openpyxl.' },
        { line: 15, beginner: 'Writes All_Servers, High_CPU_Alerts, and Env_Summary tabs cleanly.', technical: 'Calls .to_excel(..., index=False) for each sheet.', variables: { tabs: '3 sheets' } },
        { line: 21, beginner: 'Freezes row 1 and paints dark-blue bold headers on every tab.', technical: 'Applies freeze_panes, PatternFill, and Font to row 1.' },
        { line: 26, beginner: 'Auto-widens every column so long server names never show ###.', technical: 'Sets column width to longest text length + 4.', output: 'Generated ops_report.xlsx (3 styled tabs)' },
      ],
      expectedOutput: `Generated ops_report.xlsx with 3 formatted tabs:
- All_Servers (3 rows, frozen header, auto-width)
- High_CPU_Alerts (2 rows > 80%)
- Env_Summary (Prod: 2 hosts / 80.7%, Staging: 1 host / 82.0%)`,
      internalExecution: {
        beginner: 'Pandas writes three sheets inside one ExcelWriter workbook, then openpyxl freezes row 1, paints navy headers, and auto-widens every column before saving.',
        technical: 'ExcelWriter context -> 3x to_excel() -> worksheet style loop -> save on exit.',
      },
      realWorldExample: 'Preview the live 3-tab `.xlsx` Excel workbook created from SQL + Pandas right inside the `Try It` Lab.',
      commonMistakes: [
        { mistake: 'Calling `df.to_excel("ops_report.xlsx")` three separate times without `pd.ExcelWriter`', fix: 'Calling `df.to_excel("file.xlsx")` a second time erases the first sheet! Always use one `with pd.ExcelWriter(...) as writer:` block.' },
      ],
      bestPractices: [
        'Freeze row 1 (`ws.freeze_panes = "A2"`) and auto-size column widths in one shared loop across all tabs.',
      ],
      summaryPoints: [
        'Use `with pd.ExcelWriter(..., engine="openpyxl") as writer:` to put multiple tabs into one workbook.',
        'Style `writer.sheets` with `openpyxl` (`freeze_panes`, `PatternFill`, column widths) before the `with` block closes.',
      ],
      interviewQA: [
        { question: 'Why does calling `df1.to_excel("out.xlsx"); df2.to_excel("out.xlsx")` lose Sheet 1?', answer: 'Each separate `.to_excel()` call creates a brand-new file overwriting the old one; multi-tab files need one `pd.ExcelWriter`.' },
      ],
      connectionToNext: 'Module 09 packages automation scripts cleanly using `pathlib`, `logging`, and `re` regex log parsing.',
      glossaryTermIds: ['db-pandas-excel'],
      sandboxType: 'sql-pipeline',
      architecture: {
        title: '3 DataFrames -> pd.ExcelWriter (3 Tabs) -> openpyxl Styles -> .xlsx File',
        nodes: [
          { id: 'dfs', label: '3 Tables', sublabel: 'All / Alerts / Summary', category: 'source', x: 20, y: 110, tooltip: 'Prepared DataFrames' },
          { id: 'ew', label: 'pd.ExcelWriter', sublabel: 'engine="openpyxl"', category: 'process', x: 265, y: 110, tooltip: 'Saves 3 tabs in 1 workbook' },
          { id: 'oxl', label: 'openpyxl Styles', sublabel: 'Freeze + Navy + Width', category: 'data', x: 520, y: 110, tooltip: 'Polishes look & readability' },
          { id: 'xlsx', label: 'ops_report.xlsx', sublabel: 'Finished workbook', category: 'output', x: 750, y: 110, tooltip: 'Ready to email' },
        ],
        edges: [
          { id: 'e1', source: 'dfs', target: 'ew', label: 'to_excel()' },
          { id: 'e2', source: 'ew', target: 'oxl', label: 'style sheets' },
          { id: 'e3', source: 'oxl', target: 'xlsx', label: 'save file' },
        ],
        steps: [
          {
            id: 'ex1',
            title: 'Write 3 Tabs Inside One ExcelWriter',
            activeNodeIds: ['dfs', 'ew'],
            activeEdgeIds: ['e1'],
            codeLines: [9, 10, 14, 15, 16, 17],
            beginnerNote: 'Adds All_Servers, High_CPU_Alerts, and Env_Summary tabs into one workbook.',
            technicalNote: 'Writes 3 DataFrames inside a single ExcelWriter context.',
            variables: { sheets: '["All_Servers", "High_CPU_Alerts", "Env_Summary"]' },
          },
          {
            id: 'ex2',
            title: 'Freeze Top Row, Paint Headers & Auto-Widen',
            activeNodeIds: ['oxl', 'xlsx'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [19, 21, 22, 26, 28],
            beginnerNote: 'Freezes row 1, adds bold navy headers, and widens every column automatically.',
            technicalNote: 'Loops writer.sheets.values() and resizes columns.',
            variables: { output_file: 'ops_report.xlsx' },
            consoleOutput: 'Generated ops_report.xlsx (3 styled tabs)',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m8-width',
          title: 'Compute Dynamic Excel Column Widths',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Automation',
          prompt: 'Compute recommended column width (`max length + 4`) for `values = ["Hostname", "srv-prod-database-01", "web-01"]`.',
          starterCode: 'values = ["Hostname", "srv-prod-database-01", "web-01"]\nwidth = max(len(str(v)) for v in values) + 4\nprint(width)',
          sampleInput: 'Longest cell = 20 chars',
          solutionCode: 'values = ["Hostname", "srv-prod-database-01", "web-01"]\nwidth = max(len(str(v)) for v in values) + 4\nprint(width)',
          correctAnswer: '24',
          hint: 'Use a generator expression inside `max(...)` + 4.',
          explanation: 'Padding by +4 prevents text truncation in rendered spreadsheets.',
          expectedOutput: '24',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-m8-1',
      kind: 'mcq',
      difficulty: 'Intermediate',
      track: 'Automation',
      question: 'Which pattern writes three DataFrames as separate tabs inside a single `.xlsx` workbook without overwriting earlier sheets?',
      options: [
        'One `with pd.ExcelWriter("report.xlsx", engine="openpyxl") as writer:` block calling `.to_excel(writer, sheet_name=...)`',
        'Three sequential `df.to_excel("report.xlsx", sheet_name=...)` calls',
        'Using `df.to_csv("report.xlsx")` three times',
        'Passing `append=True` to `df.to_excel()`',
      ],
      correctIndex: 0,
      beginnerExplanation: 'Multiple tabs in one `.xlsx` must share a single `pd.ExcelWriter` context manager.',
      technicalExplanation: 'Standalone `DataFrame.to_excel(path)` overwrites the destination file unless given an open `ExcelWriter`.',
    },
    {
      id: 'q-m8-2',
      kind: 'predict-output',
      difficulty: 'Intermediate',
      track: 'Automation',
      question: 'What cell coordinate string is assigned to `ws.freeze_panes` to freeze the top header row (`Row 1`) when scrolling down?',
      options: ['"A2"', '"A1"', '"B1"', '"1A"'],
      correctIndex: 0,
      beginnerExplanation: 'Setting `ws.freeze_panes = "A2"` locks everything above row 2 (Row 1 headers).',
      technicalExplanation: 'openpyxl freezes rows strictly above the cell coordinate passed to `freeze_panes`.',
    },
  ],
};
