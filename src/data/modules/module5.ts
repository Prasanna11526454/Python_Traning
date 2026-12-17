import { PythonModule } from '@/src/types/curriculum';

export const MODULE_5: PythonModule = {
  id: 'module-5',
  number: 5,
  slug: 'matplotlib-and-seaborn-visualization',
  title: 'Matplotlib & Seaborn Visualization',
  shortTitle: 'Charts & Visuals',
  tagline: 'Picking the right chart, drawing lines/bars/donuts in Matplotlib, and reshaping wide tables with df.melt() for Seaborn.',
  description:
    'Turn clean server metrics into clear charts: learn when to pick a Line, Bar, Donut, Boxplot, or Heatmap, customize Matplotlib figures with alert lines, and reshape tables with df.melt() for Seaborn.',
  difficulty: 'Intermediate',
  track: 'Data Analysis',
  estimatedTime: '80 min',
  accentColor: '#EC4899',
  spineColor: '#DB2777',
  iconName: 'BarChart3',
  phase: 'Data & Analytics',
  sourceFiles: ['09_matplotlib_charts.py', '10_seaborn_dashboards.py'],
  objectives: [
    'Pick the clearest chart for trends (Line), comparisons (Bar), shares (Donut), and spreads (Boxplot)',
    'Draw Matplotlib charts with titles, axis labels, dashed 90% alert lines, and savefig()',
    'Unpivot wide tables with df.melt() so Seaborn draws side-by-side grouped charts and heatmaps easily',
  ],
  lessons: [
    {
      id: 'm5-matplotlib-core',
      moduleId: 'module-5',
      order: 1,
      title: 'Chart Selection & Matplotlib Core Plotting',
      subtitle: 'Line, Bar, Horizontal Bar, and Donut charts, red 90% alert lines, and saving clean PNG files',
      learningObjective: 'Pick the right chart type for your data and draw styled Matplotlib plots with threshold lines.',
      estimatedMinutes: 25,
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      isSimulatedData: true,
      sourceFile: '09_matplotlib_charts.py',
      whatIsIt: {
        beginner:
          'Matplotlib (`import matplotlib.pyplot as plt`) draws charts piece by piece—like sketching a line graph, adding a red dashed 90% danger line, labeling the axes, and saving a crisp PNG image.',
        technical:
          'Builds 2D charts (`plot`, `bar`, `barh`, `pie`), adds `axhline()` threshold markers, cleans spacing with `tight_layout()`, and saves image files via `savefig()`.',
      },
      whyItMatters: {
        beginner:
          'Huge tables hide spikes—putting a red dashed 90% danger line on an hourly CPU line chart lets anyone spot trouble in one second.',
        technical:
          'Calling `plt.tight_layout()`, `plt.savefig(..., dpi=150)`, and `plt.close()` prevents cut-off labels and keeps server scripts memory-safe.',
      },
      whereUsed: [
        'Hourly CPU trend line charts (`plt.plot`)',
        'Comparing server counts (`plt.bar`) or showing healthy vs. stopped share (`plt.pie` Donut)',
      ],
      detailedTheory: {
        beginner: [
          '1. Pick the right chart: Time trend -> Line (`plt.plot`); Group comparison -> Bar (`plt.bar`); Parts of a whole -> Donut (`plt.pie(..., wedgeprops={"width": 0.4})`).',
          '2. Always add `title`, `xlabel`, `ylabel`, `grid()`, and `legend()` so readers understand the chart immediately.',
          '3. Always call `plt.savefig(...)` BEFORE `plt.show()`, and call `plt.close()` when done.',
        ],
        technical: [
          'Setting `matplotlib.use("Agg")` lets server scripts save PNGs silently without needing a desktop window.',
        ],
      },
      syntaxPattern: 'plt.figure(figsize=(8, 4))\nplt.plot(hours, cpu, marker="o", label="Prod CPU")\nplt.axhline(90, color="#EF4444", linestyle="--")\nplt.savefig("cpu.png", dpi=150); plt.close()',
      code: `import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

hours = ["08:00", "10:00", "12:00", "14:00"]
prod_cpu = [64, 79, 93, 85]

plt.figure(figsize=(8, 4))
plt.plot(hours, prod_cpu, color="#4388FF", marker="o", linewidth=2.5, label="Prod CPU %")
plt.axhline(90, color="#EF4444", linestyle="--", label="Critical Threshold (90%)")
plt.title("Hourly Production Server CPU Trend")
plt.xlabel("Time (UTC)")
plt.ylabel("CPU Usage (%)")
plt.grid(True, linestyle="--", alpha=0.3)
plt.legend()
plt.tight_layout()
plt.savefig("hourly_cpu_trend.png", dpi=150)
plt.close()
print("Saved hourly_cpu_trend.png cleanly")`,
      lineExplanations: [
        { line: 2, beginner: 'Tells Matplotlib to draw images quietly in the background (no popup window needed).', technical: 'Sets the non-interactive Agg image backend.' },
        { line: 8, beginner: 'Starts a new 8x4 inch blank chart canvas.', technical: 'Creates a Figure sized (8, 4).' },
        { line: 9, beginner: 'Plots the hourly CPU line with dot markers at each time point.', technical: 'Draws blue Line2D curve with circle markers.' },
        { line: 10, beginner: 'Adds a red dashed horizontal danger line at 90% CPU.', technical: 'Draws horizontal threshold at y=90 using axhline().' },
        { line: 16, beginner: 'Adjusts margins, saves a sharp 150 DPI PNG file, and closes the canvas.', technical: 'Calls tight_layout(), savefig(), and close().', output: 'Saved hourly_cpu_trend.png cleanly' },
      ],
      expectedOutput: `Saved hourly_cpu_trend.png cleanly`,
      internalExecution: {
        beginner: 'Matplotlib sets up the background drawing engine, plots the hourly CPU line and red 90% line, adds titles and legend, saves hourly_cpu_trend.png, and closes cleanly.',
        technical: 'Agg backend -> Figure -> plot() + axhline(90) -> tight_layout -> savefig -> close().',
      },
      realWorldExample: 'Creating an hourly CPU chart automatically every morning to attach to an IT team summary email.',
      commonMistakes: [
        { mistake: 'Calling `plt.show()` before `plt.savefig()`', fix: '`plt.show()` wipes the canvas clean when closed—always call `plt.savefig()` first!' },
      ],
      bestPractices: [
        'Put `matplotlib.use("Agg")` at the top of server scripts that run without a screen.',
        'Add a dashed danger line (`plt.axhline(90)`) so spikes jump right off the page.',
      ],
      summaryPoints: [
        'Use Line charts for time trends, Bars for comparisons, and Donuts (`wedgeprops={"width": 0.4}`) for shares.',
        'Save with `tight_layout()` + `savefig()`, then close with `plt.close()`.',
      ],
      interviewQA: [
        { question: 'Why call `plt.close()` after `plt.savefig()` in a batch script?', answer: 'Closing frees memory and stops the next chart from accidentally drawing on top of the previous one.' },
      ],
      connectionToNext: 'Lesson 2 moves to Seaborn for one-line grouped bar charts, distributions, heatmaps, and `df.melt()`.',
      glossaryTermIds: ['matplotlib-core'],
      sandboxType: 'charts-lab',
      architecture: {
        title: 'Hourly Data -> Line + 90% Alert Line -> Labels & Legend -> Save PNG',
        nodes: [
          { id: 'data', label: 'Hourly Data', sublabel: 'hours & prod_cpu', category: 'source', x: 20, y: 110, tooltip: 'Time & CPU lists' },
          { id: 'plot', label: 'plot() + axhline()', sublabel: 'Line + 90% danger line', category: 'process', x: 265, y: 110, tooltip: 'Draws curve & red threshold' },
          { id: 'style', label: 'Labels & Legend', sublabel: 'grid + tight_layout', category: 'data', x: 515, y: 110, tooltip: 'Makes chart clear to read' },
          { id: 'png', label: 'savefig() & close()', sublabel: 'hourly_cpu_trend.png', category: 'output', x: 745, y: 110, tooltip: 'Saves sharp 150 DPI PNG' },
        ],
        edges: [
          { id: 'e1', source: 'data', target: 'plot', label: 'pyplot' },
          { id: 'e2', source: 'plot', target: 'style', label: 'polish' },
          { id: 'e3', source: 'style', target: 'png', label: 'save PNG' },
        ],
        steps: [
          {
            id: 'mc1',
            title: 'Draw CPU Line & Red 90% Threshold',
            activeNodeIds: ['data', 'plot'],
            activeEdgeIds: ['e1'],
            codeLines: [5, 6, 8, 9, 10],
            beginnerNote: 'Creates an 8x4 canvas, draws the hourly CPU line, and adds the red dashed 90% warning line.',
            technicalNote: 'Plots Line2D curve and axhline(90).',
            variables: { peak_cpu: '93', threshold: '90' },
            glossaryTermId: 'matplotlib-core',
          },
          {
            id: 'mc2',
            title: 'Add Labels, Save PNG & Close',
            activeNodeIds: ['style', 'png'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [11, 14, 15, 16, 17, 18, 19],
            beginnerNote: 'Adds title, axis names, grid, and legend, saves the PNG cleanly, and closes the figure.',
            technicalNote: 'Exports hourly_cpu_trend.png via Agg backend.',
            variables: { output: 'hourly_cpu_trend.png' },
            consoleOutput: 'Saved hourly_cpu_trend.png cleanly',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m5-donut',
          title: 'Build a Fleet Health Donut Chart Script',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Data Analysis',
          prompt: 'Generate a Matplotlib Donut chart of Running (18) vs. Stopped (2) hosts using `wedgeprops={"width": 0.4}` and save to `fleet_donut.png`.',
          starterCode: 'import matplotlib\nmatplotlib.use("Agg")\nimport matplotlib.pyplot as plt\n\nplt.figure(figsize=(5, 5))\nplt.pie([18, 2], labels=["Running", "Stopped"], autopct="%1.0f%%", wedgeprops={"width": 0.4})\nplt.title("Fleet Status Share")\nplt.savefig("fleet_donut.png", dpi=150)\nplt.close()\nprint("Donut saved")',
          sampleInput: 'Running=18, Stopped=2',
          solutionCode: 'import matplotlib\nmatplotlib.use("Agg")\nimport matplotlib.pyplot as plt\n\nplt.figure(figsize=(5, 5))\nplt.pie([18, 2], labels=["Running", "Stopped"], autopct="%1.0f%%", wedgeprops={"width": 0.4})\nplt.title("Fleet Status Share")\nplt.savefig("fleet_donut.png", dpi=150)\nplt.close()\nprint("Donut saved")',
          correctAnswer: 'Donut saved',
          hint: 'Use `wedgeprops={"width": 0.4}` inside `plt.pie(...)`.',
          explanation: 'Setting ring width converts a standard pie chart into a clean Donut chart.',
          expectedOutput: 'Donut saved',
        },
      ],
    },
    {
      id: 'm5-seaborn-stats',
      moduleId: 'module-5',
      order: 2,
      title: 'Seaborn Statistical Plots & df.melt()',
      subtitle: 'Reshaping wide tables with df.melt() and drawing grouped bars, boxplots & heatmaps in Seaborn',
      learningObjective: 'Turn wide metric columns into tidy rows with df.melt() so Seaborn can plot grouped bars and correlations.',
      estimatedMinutes: 30,
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      isSimulatedData: true,
      sourceFile: '10_seaborn_dashboards.py',
      whatIsIt: {
        beginner:
          'Seaborn is a chart library built on top of Matplotlib that reads Pandas column names straight away (`x="Env", y="Value", hue="Metric"`), especially after stacking columns with `df.melt()`.',
        technical:
          'Combines wide-to-long `df.melt()` reshaping with clean statistical visuals (`barplot`, `countplot`, `histplot`, `boxplot`, `heatmap`).',
      },
      whyItMatters: {
        beginner:
          'Spreadsheets often put `CPU_Pct` and `Mem_Pct` side by side. `df.melt()` stacks them into one `Metric` column so Seaborn can draw side-by-side color bars in one line.',
        technical:
          'Seaborn also makes it easy to spot outlier spikes (`boxplot`), check spreads (`histplot`), and view correlations (`heatmap`).',
      },
      whereUsed: [
        'Side-by-side CPU vs. Memory bar charts by Environment (`df.melt()` + `sns.barplot`)',
        'Outlier detection (`sns.boxplot`), alert tallies (`sns.countplot`), and correlation (`sns.heatmap`)',
      ],
      detailedTheory: {
        beginner: [
          '1. `df.melt(id_vars="Env", value_vars=["CPU_Pct", "Mem_Pct"], var_name="Metric", value_name="Value")` stacks wide columns into neat rows.',
          '2. Category charts: `sns.barplot` (averages), `sns.countplot` (automatic frequency counts).',
          '3. Spread & Relationship charts: `sns.histplot(kde=True)`, `sns.boxplot` (spots outliers), `sns.scatterplot`, `sns.heatmap(df.corr(), annot=True)`.',
        ],
        technical: [
          'Calling `sns.set_theme(style="whitegrid")` once gives every chart crisp gridlines and clean colors.',
        ],
      },
      syntaxPattern: 'tidy = df.melt(id_vars="Env", value_vars=["CPU_Pct", "Mem_Pct"], var_name="Metric", value_name="Value")\nsns.barplot(data=tidy, x="Env", y="Value", hue="Metric")',
      code: `import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "Env": ["Prod", "Staging", "Dev"],
    "CPU_Pct": [88.5, 62.0, 34.0],
    "Mem_Pct": [82.0, 58.0, 41.0],
})

tidy = df.melt(
    id_vars="Env",
    value_vars=["CPU_Pct", "Mem_Pct"],
    var_name="Metric",
    value_name="Value",
)

sns.set_theme(style="whitegrid")
plt.figure(figsize=(7, 4))
sns.barplot(data=tidy, x="Env", y="Value", hue="Metric")
plt.title("Avg CPU vs Memory by Environment")
plt.tight_layout()
plt.savefig("env_comparison.png", dpi=150)
plt.close()

# Correlation & Distributions:
# sns.heatmap(df[["CPU_Pct", "Mem_Pct"]].corr(), annot=True, cmap="Blues")`,
      lineExplanations: [
        { line: 5, beginner: 'A wide 3-row table with CPU_Pct and Mem_Pct in separate columns.', technical: 'Wide-form DataFrame grouped by Env.' },
        { line: 11, beginner: 'Stacks CPU_Pct and Mem_Pct into a neat Metric + Value list (6 rows).', technical: 'df.melt() converts 3 wide rows into 6 tidy rows.', variables: { tidy_rows: '6' } },
        { line: 18, beginner: 'Turns on Seaborn’s clean whitegrid chart theme.', technical: 'Sets global whitegrid styling.' },
        { line: 20, beginner: 'Draws side-by-side bars colored automatically by Metric (`hue="Metric"`).', technical: 'Plots grouped barplot and saves env_comparison.png.', output: 'Rendered grouped barplot -> env_comparison.png' },
        { line: 27, beginner: 'Shows how one line draws a color-coded correlation heatmap.', technical: 'df.corr() -> sns.heatmap(annot=True).' },
      ],
      expectedOutput: `Rendered grouped barplot (6 tidy rows) -> env_comparison.png`,
      internalExecution: {
        beginner: 'df.melt() stacks the 3-row wide table into 6 neat rows so sns.barplot(..., hue="Metric") draws side-by-side CPU and Memory bars automatically.',
        technical: 'Wide table -> melt() reshape -> Seaborn grouped barplot -> PNG save.',
      },
      realWorldExample: 'Exploring `df.melt()` + grouped bar, scatter, count, line, and donut charts inside the interactive Chart Studio.',
      commonMistakes: [
        { mistake: 'Passing a wide table straight to `sns.barplot(hue="Metric")` without calling `df.melt()` first', fix: 'Stack wide metric columns with `df.melt()` first so `Metric` exists as a column.' },
      ],
      bestPractices: [
        'Use `df.melt()` whenever you want Seaborn `hue=` to compare two or more numeric columns side by side.',
        'Pair bar charts with `sns.boxplot()` or `sns.histplot()` so hidden latency spikes stand out.',
      ],
      summaryPoints: [
        '`df.melt()` stacks wide columns into tidy long rows so Seaborn `hue=` works effortlessly.',
        'Use `countplot` for tallies, `histplot`/`boxplot` for spreads, and `scatterplot`/`heatmap` for relationships.',
      ],
      interviewQA: [
        { question: 'Why does Seaborn frequently pair with `df.melt()`?', answer: 'Seaborn expects one column for category names (`Metric`) and one for values (`Value`) so `hue="Metric"` can color-split bars automatically.' },
      ],
      connectionToNext: 'Module 06 moves from charts to building live Flask web APIs and webhook receivers for incoming alerts.',
      glossaryTermIds: ['seaborn-melt'],
      sandboxType: 'charts-lab',
      architecture: {
        title: 'Wide Table -> df.melt() Tidy Rows -> Seaborn Grouped Chart -> PNG',
        nodes: [
          { id: 'wide', label: 'Wide Table', sublabel: 'CPU_Pct | Mem_Pct', category: 'source', x: 20, y: 110, tooltip: '3 wide environment rows' },
          { id: 'melt', label: 'df.melt()', sublabel: 'Metric + Value (6 rows)', category: 'process', x: 270, y: 110, tooltip: 'Stacks columns into tidy rows' },
          { id: 'sns', label: 'sns.barplot()', sublabel: 'x=Env, y=Value, hue=Metric', category: 'data', x: 525, y: 110, tooltip: 'Draws grouped bars automatically' },
          { id: 'out', label: 'Saved Chart', sublabel: 'env_comparison.png', category: 'output', x: 750, y: 110, tooltip: 'Clean PNG visual' },
        ],
        edges: [
          { id: 'e1', source: 'wide', target: 'melt', label: 'unpivot' },
          { id: 'e2', source: 'melt', target: 'sns', label: 'tidy df' },
          { id: 'e3', source: 'sns', target: 'out', label: 'savefig()' },
        ],
        steps: [
          {
            id: 'sb1',
            title: 'Stack Wide Columns with df.melt()',
            activeNodeIds: ['wide', 'melt'],
            activeEdgeIds: ['e1'],
            codeLines: [5, 11, 12, 13, 14, 15],
            beginnerNote: 'Converts 3 wide rows into 6 neat rows with Metric and Value columns.',
            technicalNote: 'id_vars="Env" keeps Environment paired with each melted metric.',
            variables: { input_rows: '3', tidy_rows: '6' },
            glossaryTermId: 'seaborn-melt',
          },
          {
            id: 'sb2',
            title: 'Draw Grouped Seaborn Chart & Save',
            activeNodeIds: ['sns', 'out'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [18, 20, 23, 24],
            beginnerNote: 'Draws CPU vs. Memory bars side by side for each environment and saves env_comparison.png.',
            technicalNote: 'Uses hue="Metric" to separate CPU_Pct and Mem_Pct.',
            variables: { chart: 'sns.barplot(hue="Metric")' },
            consoleOutput: 'Rendered grouped barplot (6 tidy rows) -> env_comparison.png',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m5-melt',
          title: 'Reshape Wide Metrics with df.melt()',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Data Analysis',
          prompt: 'Use `df.melt(id_vars="Host", var_name="Metric", value_name="Pct")` on a 2-row wide server table and print the resulting row count (`len(tidy)`).',
          starterCode: 'import pandas as pd\ndf = pd.DataFrame({"Host": ["web-01", "db-01"], "CPU": [72, 91], "Disk": [55, 84]})\ntidy = df.melt(id_vars="Host", var_name="Metric", value_name="Pct")\nprint(len(tidy), list(tidy.columns))',
          sampleInput: '2 hosts x 2 metrics (CPU, Disk)',
          solutionCode: 'import pandas as pd\ndf = pd.DataFrame({"Host": ["web-01", "db-01"], "CPU": [72, 91], "Disk": [55, 84]})\ntidy = df.melt(id_vars="Host", var_name="Metric", value_name="Pct")\nprint(len(tidy), list(tidy.columns))',
          correctAnswer: "4 ['Host', 'Metric', 'Pct']",
          hint: 'Pass `id_vars="Host"` to keep Host fixed while melting CPU and Disk.',
          explanation: '2 hosts x 2 metrics yields 4 tidy rows.',
          expectedOutput: "4 ['Host', 'Metric', 'Pct']",
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-m5-1',
      kind: 'mcq',
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      question: 'Which Seaborn chart automatically counts category frequencies (like number of CRITICAL vs. WARNING alerts) without requiring you to compute `.value_counts()` first?',
      options: ['sns.countplot', 'sns.scatterplot', 'sns.lineplot', 'sns.heatmap'],
      correctIndex: 0,
      beginnerExplanation: '`sns.countplot(data=df, x="Severity")` tallies category occurrences automatically.',
      technicalExplanation: 'Countplot computes categorical value counts internally along the specified axis.',
    },
    {
      id: 'q-m5-2',
      kind: 'mcq',
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      question: 'Which chart best reveals median, quartiles, and statistical outliers in server response latency?',
      options: ['sns.boxplot', 'plt.pie', 'sns.countplot', 'plt.plot'],
      correctIndex: 0,
      beginnerExplanation: 'Boxplots display the median, interquartile range (IQR), and outlier points cleanly.',
      technicalExplanation: '`sns.boxplot` highlights Q1/median/Q3 and extreme outlier whiskers.',
    },
  ],
};
