import { PythonModule } from '@/src/types/curriculum';

export const MODULE_4: PythonModule = {
  id: 'module-4',
  number: 4,
  slug: 'numpy-numerical-computing',
  title: 'NumPy',
  shortTitle: 'NumPy',
  tagline: 'Fast number grids (arrays), whole-grid math, True/False filter masks, and row/column averages.',
  description:
    'Do fast number crunching in Python with NumPy: store server numbers in neat 2D grids, multiply whole tables at once, pick out hot spikes with True/False masks, and compute P95 scores.',
  difficulty: 'Intermediate',
  track: 'Data Analysis',
  estimatedTime: '65 min',
  accentColor: '#06B6D4',
  spineColor: '#0891B2',
  iconName: 'Cpu',
  phase: 'Data & Analytics',
  sourceFiles: ['08_numpy_telemetry_matrix.py'],
  objectives: [
    'Build 1D and 2D NumPy grids (arrays) and check their size (.shape) and number type (.dtype)',
    'Replace slow loops with whole-array math and True/False masks (cpu > 85)',
    'Compute averages per server (axis=1) and per hour (axis=0), plus 95th percentile (P95) scores',
    'Subtract a 1D hourly baseline across an entire 2D grid automatically using Broadcasting',
  ],
  lessons: [
    {
      id: 'm4-numpy-arrays',
      moduleId: 'module-4',
      order: 1,
      title: '1D & 2D Arrays, Shape & Vectorized Math',
      subtitle: 'np.array(), checking .shape and .dtype, and running math on every number at once',
      learningObjective: 'Put server metrics into a 2D NumPy grid and multiply every cell in one fast step.',
      estimatedMinutes: 20,
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      isSimulatedData: true,
      sourceFile: '08_numpy_telemetry_matrix.py',
      whatIsIt: {
        beginner:
          'NumPy stores numbers in compact, uniform grids called an `ndarray` (N-dimensional array) so multiplying or adding runs across thousands of numbers in one instant step.',
        technical:
          'Unlike Python lists that can mix text and numbers slowly, a NumPy array holds one matching number type (`float64`) in fast C memory.',
      },
      whyItMatters: {
        beginner:
          'Regular Python lists need a `for` loop to multiply every item by 1.05. NumPy multiplies the whole grid at once—often 20 to 50 times faster—and powers Pandas underneath.',
        technical:
          'Checking `.shape` `(rows, cols)` and setting `dtype=np.float64` avoids rounding surprises.',
      },
      whereUsed: [
        'Storing hourly CPU grids (rows = servers, columns = hours)',
        'Converting MB to GB across an entire array in one expression (`arr / 1024`)',
      ],
      detailedTheory: {
        beginner: [
          '1. `np.array([62.0, 88.5])` makes a 1D list of numbers; nesting lists makes a 2D grid of rows and columns.',
          '2. `.shape` tells you `(rows, columns)`; `.dtype` shows the number type (`float64`).',
          '3. `arr * 1.05` multiplies every single number in the grid automatically—no loop needed!',
        ],
        technical: [
          'Every element in a NumPy array shares the exact same `dtype` so the CPU can crunch numbers in bulk.',
        ],
      },
      syntaxPattern: 'cpu_matrix = np.array([[62.0, 68.0], [91.5, 94.0]])\nbuffered = cpu_matrix + 5.0',
      code: `import numpy as np

# 3 servers x 4 hourly CPU snapshots (simulated telemetry)
cpu_matrix = np.array([
    [62.0, 64.5, 68.0, 65.0],   # web-01
    [81.0, 84.5, 89.0, 86.0],   # app-01
    [91.0, 93.5, 96.0, 94.5],   # db-01
], dtype=np.float64)

projected_cpu = np.clip(cpu_matrix * 1.05, 0, 100)
print("Shape:", cpu_matrix.shape, "| Dtype:", cpu_matrix.dtype)
print("Projected db-01:", np.round(projected_cpu[2], 1).tolist())`,
      lineExplanations: [
        { line: 4, beginner: 'Creates a 2D grid with 3 server rows and 4 hourly columns.', technical: 'Allocates a (3, 4) float64 NumPy array.' },
        { line: 10, beginner: 'Adds 5% to every cell at once (* 1.05) and caps anything over 100 at 100% with np.clip().', technical: 'Vectorized multiplication + np.clip(0, 100).', variables: { projected_db01: '[95.6, 98.2, 100.0, 99.2]' } },
        { line: 11, beginner: 'Prints the grid size (3 rows, 4 cols) and number type (float64).', technical: 'Reads .shape and .dtype.' },
        { line: 12, beginner: 'Rounds row 2 (db-01) to 1 decimal place and prints it as a list.', technical: 'Slices row index 2 and rounds with np.round().', output: 'Projected db-01: [95.6, 98.2, 100.0, 99.2]' },
      ],
      expectedOutput: `Shape: (3, 4) | Dtype: float64
Projected db-01: [95.6, 98.2, 100.0, 99.2]`,
      internalExecution: {
        beginner: 'NumPy packs 12 numbers into a 3x4 grid, multiplies every number by 1.05 at once, caps peaks at 100, and prints db-01’s forecast.',
        technical: 'Allocates float64 grid -> multiplies by 1.05 -> clips to [0, 100] -> prints row 2.',
      },
      realWorldExample: 'Testing what happens if server traffic grows by +5% across an entire cluster before a big sale event.',
      commonMistakes: [
        { mistake: 'Building an integer array (`int64`) and trying to write `arr *= 1.05` in place', fix: 'Use `dtype=np.float64` for percentage data so decimals fit cleanly without errors.' },
      ],
      bestPractices: [
        'Use `dtype=np.float64` for measurements and let NumPy crunch the whole array without writing `for` loops.',
      ],
      summaryPoints: [
        'NumPy `ndarray` grids hold uniform numbers in fast memory.',
        '`.shape` shows `(rows, cols)` and `.dtype` shows the number type.',
        'Array math (`* 1.05`) runs on every number at once with no loops.',
      ],
      interviewQA: [
        { question: 'Why are NumPy arrays faster than Python lists for numerical telemetry?', answer: 'NumPy arrays store matching numbers tightly side by side and run math across the whole block in compiled C instead of looping item by item in Python.' },
      ],
      connectionToNext: 'Lesson 2 picks out columns and catches hot spikes using True/False masks.',
      glossaryTermIds: ['numpy-vectorization'],
      sandboxType: 'numpy-metrics',
      architecture: {
        title: 'Raw Grid -> NumPy Array -> Whole-Grid Math -> Forecast Row',
        nodes: [
          { id: 'raw', label: 'Nested Lists', sublabel: '3 servers x 4 hours', category: 'source', x: 20, y: 110, tooltip: '12 CPU numbers' },
          { id: 'arr', label: 'np.ndarray', sublabel: 'shape=(3,4) float64', category: 'process', x: 265, y: 110, tooltip: 'Fast uniform number grid' },
          { id: 'vec', label: 'Whole-Grid Math', sublabel: '* 1.05 & np.clip()', category: 'data', x: 515, y: 110, tooltip: 'Runs on all 12 cells at once' },
          { id: 'out', label: 'Forecast Row', sublabel: 'db-01 capped at 100%', category: 'output', x: 745, y: 110, tooltip: 'Rounded capacity projection' },
        ],
        edges: [
          { id: 'e1', source: 'raw', target: 'arr', label: 'np.array()' },
          { id: 'e2', source: 'arr', target: 'vec', label: 'math' },
          { id: 'e3', source: 'vec', target: 'out', label: 'row [2]' },
        ],
        steps: [
          {
            id: 'np1',
            title: 'Create 3x4 NumPy Grid',
            activeNodeIds: ['raw', 'arr'],
            activeEdgeIds: ['e1'],
            codeLines: [4, 11],
            beginnerNote: 'Turns the 3 servers x 4 hours lists into one fast (3, 4) float64 grid.',
            technicalNote: 'Allocates contiguous float64 ndarray.',
            variables: { shape: '(3, 4)', dtype: 'float64' },
            glossaryTermId: 'numpy-vectorization',
          },
          {
            id: 'np2',
            title: 'Multiply Everything by 1.05 & Cap at 100',
            activeNodeIds: ['vec', 'out'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [10, 12],
            beginnerNote: 'Scales every number by +5%, caps peaks at 100%, and prints db-01’s row.',
            technicalNote: 'Applies vectorized ufuncs and slices row 2.',
            variables: { projected_db01: '[95.6, 98.2, 100.0, 99.2]' },
            consoleOutput: 'Shape: (3, 4) | Dtype: float64\nProjected db-01: [95.6, 98.2, 100.0, 99.2]',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m4-vec',
          title: 'Convert MB Array to GB Vectorized',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Data Analysis',
          prompt: 'Divide `mem_mb = np.array([4096, 8192, 16384])` by `1024` in one vectorized operation.',
          starterCode: 'import numpy as np\nmem_mb = np.array([4096, 8192, 16384])\nmem_gb = mem_mb / 1024\nprint(mem_gb.tolist())',
          sampleInput: '[4096, 8192, 16384]',
          solutionCode: 'import numpy as np\nmem_mb = np.array([4096, 8192, 16384])\nmem_gb = mem_mb / 1024\nprint(mem_gb.tolist())',
          correctAnswer: '[4.0, 8.0, 16.0]',
          hint: 'Divide the array directly by `1024`.',
          explanation: 'Element-wise division returns float64 GB values cleanly.',
          expectedOutput: '[4.0, 8.0, 16.0]',
        },
      ],
    },
    {
      id: 'm4-indexing-masking',
      moduleId: 'module-4',
      order: 2,
      title: 'Indexing, Slicing & Boolean Masking',
      subtitle: 'Picking the latest column (matrix[:, -1]) and pulling spikes with True/False masks (cpu > 85)',
      learningObjective: 'Grab any row or column slice and count or extract threshold spikes using a True/False Boolean Mask.',
      estimatedMinutes: 22,
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      isSimulatedData: true,
      sourceFile: '08_numpy_telemetry_matrix.py',
      whatIsIt: {
        beginner:
          '2D slicing (`cpu[:, -1]`) grabs the latest reading for every server, while a Boolean Mask (`cpu > 85`) makes a True/False filter that pulls out every hot number in one line.',
        technical:
          'Combines 2D `[rows, cols]` slicing with vectorized True/False mask filtering (`cpu[mask]`) and `.sum()` counting.',
      },
      whyItMatters: {
        beginner:
          'Comparing a whole grid to `85` gives you a True/False grid instantly—so dashboards can count breaches and list hot readings with zero loops.',
        technical:
          'Because `True` counts as `1` and `False` counts as `0`, `int(hot_mask.sum())` counts all breaches in one command.',
      },
      whereUsed: [
        'Grabbing the newest column (`cpu[:, -1]`) across all servers',
        'Counting how many readings crossed the 85% warning line',
      ],
      detailedTheory: {
        beginner: [
          '1. `cpu[:, -1]` means: take ALL rows (`:`), and only the LAST column (`-1`).',
          '2. `hot_mask = cpu > 85.0` creates a matching grid of `True` and `False`.',
          '3. `cpu[hot_mask]` returns only the `True` numbers; `int(hot_mask.sum())` counts how many `True` cells exist.',
        ],
        technical: [
          'A slice like `cpu[:, -1]` shares memory with the original array, whereas `cpu[hot_mask]` creates a brand-new 1D list of matching numbers.',
        ],
      },
      syntaxPattern: 'latest = cpu[:, -1]\nbreaches = cpu[cpu > 85]\ncount = int((cpu > 85).sum())',
      code: `import numpy as np

cpu = np.array([
    [62.0, 64.5, 68.0, 65.0],
    [81.0, 84.5, 89.0, 86.0],
    [91.0, 93.5, 96.0, 94.5],
])

latest_col = cpu[:, -1]
hot_mask = cpu > 85.0
breach_values = cpu[hot_mask]

print("Latest Snapshot:", latest_col.tolist())
print("Breach Count (>85%):", int(hot_mask.sum()))
print("Hot Readings:", breach_values.tolist())`,
      lineExplanations: [
        { line: 9, beginner: 'Grabs ALL rows (:) and the LAST column (-1) to see each server’s latest CPU.', technical: 'Slices latest column cpu[:, -1].', variables: { latest_col: '[65.0, 86.0, 94.5]' } },
        { line: 10, beginner: 'Checks every cell against 85.0 to build a True/False grid.', technical: 'Creates boolean mask array.' },
        { line: 11, beginner: 'Applies the True/False mask to pull out only values above 85%.', technical: 'Extracts 6 matching floats into breach_values.', variables: { breach_values: '[89.0, 86.0, 91.0, 93.5, 96.0, 94.5]' } },
        { line: 14, beginner: 'Adds up True cells (True=1, False=0) to count 6 total breaches.', technical: 'Counts True cells via .sum().', output: 'Breach Count (>85%): 6' },
      ],
      expectedOutput: `Latest Snapshot: [65.0, 86.0, 94.5]
Breach Count (>85%): 6
Hot Readings: [89.0, 86.0, 91.0, 93.5, 96.0, 94.5]`,
      internalExecution: {
        beginner: 'NumPy grabs the last column [65.0, 86.0, 94.5], creates a >85% True/False mask with 6 True entries, and pulls out those 6 hot readings.',
        technical: 'Column slice -> >85.0 mask -> sum() counts 6 -> extracts hot values.',
      },
      realWorldExample: 'Counting warning breaches across hundreds of servers inside the interactive NumPy Explorer.',
      commonMistakes: [
        { mistake: 'Editing a slice `sub = cpu[:, -1]; sub[0] = 0` without realizing it changes `cpu` too', fix: 'Slices share the original grid’s memory! Call `.copy()` first if you want a separate copy.' },
      ],
      bestPractices: [
        'Use `(mask).sum()` to count matching items directly without building extra lists.',
      ],
      summaryPoints: [
        '`arr[:, -1]` grabs the final column across every row.',
        'Boolean Masks (`arr > 85`) filter and count spikes in one line.',
      ],
      interviewQA: [
        { question: 'Does basic NumPy slicing return a copy or a view?', answer: 'Basic slicing (`arr[:, -1]`) returns a view sharing memory with `arr`, whereas boolean masking (`arr[arr > 85]`) returns a new copy.' },
      ],
      connectionToNext: 'Lesson 3 summarizes rows vs. columns with `axis=1`/`axis=0`, calculates `P95`, and introduces Broadcasting.',
      glossaryTermIds: ['numpy-vectorization'],
      sandboxType: 'numpy-metrics',
      architecture: {
        title: 'CPU Grid -> Latest Column & >85% Mask -> Breach Count & Values',
        nodes: [
          { id: 'mat', label: 'CPU Grid (3x4)', sublabel: '12 CPU numbers', category: 'source', x: 20, y: 110, tooltip: '3 servers x 4 hours' },
          { id: 'sl', label: 'Last Column [:, -1]', sublabel: '[65.0, 86.0, 94.5]', category: 'process', x: 280, y: 40, tooltip: 'Newest reading per server' },
          { id: 'msk', label: 'Mask (cpu > 85)', sublabel: '6 True cells', category: 'data', x: 280, y: 185, tooltip: 'True/False spike filter' },
          { id: 'out', label: 'Hot Readings', sublabel: 'Count=6 extracted', category: 'output', x: 565, y: 110, tooltip: 'Only values above 85%' },
        ],
        edges: [
          { id: 'e1', source: 'mat', target: 'sl', label: 'slice' },
          { id: 'e2', source: 'mat', target: 'msk', label: '> 85.0' },
          { id: 'e3', source: 'msk', target: 'out', label: 'cpu[mask]' },
        ],
        steps: [
          {
            id: 'im1',
            title: 'Grab Latest Column Across All Servers',
            activeNodeIds: ['mat', 'sl'],
            activeEdgeIds: ['e1'],
            codeLines: [3, 9, 13],
            beginnerNote: 'Slices all rows and the last column (-1) to get [65.0, 86.0, 94.5].',
            technicalNote: 'Creates view cpu[:, -1].',
            variables: { latest_col: '[65.0, 86.0, 94.5]' },
          },
          {
            id: 'im2',
            title: 'Filter & Count Spikes Above 85%',
            activeNodeIds: ['msk', 'out'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [10, 11, 14, 15],
            beginnerNote: 'Counts 6 cells above 85% and pulls out those 6 hot numbers.',
            technicalNote: 'hot_mask.sum()=6; cpu[hot_mask] extracts 6 floats.',
            variables: { breach_count: '6' },
            consoleOutput: 'Breach Count (>85%): 6\nHot Readings: [89.0, 86.0, 91.0, 93.5, 96.0, 94.5]',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m4-mask',
          title: 'Count Critical Readings >= 90%',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Data Analysis',
          prompt: 'Count how many cells in `cpu` are `>= 90.0` using boolean masking.',
          starterCode: 'import numpy as np\ncpu = np.array([[65, 89], [91, 95]])\ncrit_count = int((cpu >= 90).sum())\nprint(crit_count)',
          sampleInput: '[[65, 89], [91, 95]]',
          solutionCode: 'import numpy as np\ncpu = np.array([[65, 89], [91, 95]])\ncrit_count = int((cpu >= 90).sum())\nprint(crit_count)',
          correctAnswer: '2',
          hint: 'Evaluate `(cpu >= 90).sum()` and cast to `int(...)`.',
          explanation: 'Boolean summation gives breach counts in a single line.',
          expectedOutput: '2',
        },
      ],
    },
    {
      id: 'm4-aggregations-broadcasting',
      moduleId: 'module-4',
      order: 3,
      title: 'Axis Aggregations, Percentiles & Broadcasting',
      subtitle: 'Row averages (axis=1) vs. column averages (axis=0), P95 percentiles, and Broadcasting',
      learningObjective: 'Compute per-server and per-hour averages, P95 peaks, and compare rows to a baseline using Broadcasting.',
      estimatedMinutes: 23,
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      isSimulatedData: true,
      sourceFile: '08_numpy_telemetry_matrix.py',
      whatIsIt: {
        beginner:
          '`axis=1` averages across each server row, `axis=0` averages down each hourly column, and Broadcasting automatically stretches a 1D baseline so you can subtract it from every row.',
        technical:
          'Computes directional reductions (`axis=0` columns, `axis=1` rows), `np.percentile(..., 95)`, and automatic trailing-shape broadcasting.',
      },
      whyItMatters: {
        beginner:
          'Simple averages can hide short outages—P95 (95th percentile) shows how bad the worst 5% of moments really are.',
        technical:
          'Subtracting a `(4,)` hourly average from a `(3, 4)` grid spots hot outlier servers without copying memory.',
      },
      whereUsed: [
        'Calculating P95 latency or CPU for reliability reports',
        'Seeing how far each server runs above or below the hourly cluster average',
      ],
      detailedTheory: {
        beginner: [
          '1. `axis=1` goes **across** each row -> 1 answer per server.',
          '2. `axis=0` goes **down** each column -> 1 answer per hour.',
          '3. `np.percentile(arr, 95)` finds the number that 95% of readings stay under.',
          '4. Broadcasting lets `(3, 4) - (4,)` subtract the 4-hour average from all 3 server rows cleanly.',
        ],
        technical: [
          'Broadcasting matches sizes starting from the right: `(3, 4)` and `(4,)` match on `4`, so NumPy stretches the `(4,)` row across all `3` rows.',
        ],
      },
      syntaxPattern: 'per_server = cpu.mean(axis=1)\nhourly_avg = cpu.mean(axis=0)\ndelta = cpu - hourly_avg   # (3, 4) - (4,) broadcast',
      code: `import numpy as np

cpu = np.array([
    [62.0, 64.5, 68.0, 65.0],
    [81.0, 84.5, 89.0, 86.0],
    [91.0, 93.5, 96.0, 94.5],
])

per_server_avg = np.round(cpu.mean(axis=1), 1)
hourly_fleet_avg = np.round(cpu.mean(axis=0), 1)
p95_cpu = round(float(np.percentile(cpu, 95)), 1)
delta_from_avg = np.round(cpu - hourly_fleet_avg, 1)  # Broadcasting!

print("Server Avgs:", per_server_avg.tolist())
print("Hourly Avg:", hourly_fleet_avg.tolist(), "| P95:", p95_cpu)
print("db-01 Delta vs Fleet:", delta_from_avg[2].tolist())`,
      lineExplanations: [
        { line: 9, beginner: 'Averages across columns (axis=1) to give 1 average per server.', technical: 'Row-wise mean giving 3 values.', variables: { per_server_avg: '[64.9, 85.1, 93.8]' } },
        { line: 10, beginner: 'Averages down rows (axis=0) to give 1 fleet average per hour.', technical: 'Column-wise mean giving 4 values.', variables: { hourly_fleet_avg: '[78.0, 80.8, 84.3, 81.8]' } },
        { line: 11, beginner: 'Finds the 95th percentile (P95) across all 12 numbers.', technical: 'Computes P95 ceiling (95.2).', variables: { p95_cpu: '95.2' } },
        { line: 12, beginner: 'Subtracts the 4-hour average from all 3 server rows automatically (Broadcasting).', technical: 'Broadcasts (4,) across (3, 4).', output: 'db-01 Delta vs Fleet: [13.0, 12.7, 11.7, 12.7]' },
      ],
      expectedOutput: `Server Avgs: [64.9, 85.1, 93.8]
Hourly Avg: [78.0, 80.8, 84.3, 81.8] | P95: 95.2
db-01 Delta vs Fleet: [13.0, 12.7, 11.7, 12.7]`,
      internalExecution: {
        beginner: 'NumPy calculates each server’s average (axis=1), each hour’s average (axis=0), P95=95.2, and broadcasts the hourly baseline across every server row.',
        technical: 'axis=1 mean -> axis=0 mean -> percentile(95) -> broadcast subtraction.',
      },
      realWorldExample: 'Spotting servers that consistently run ~12% hotter than the rest of the cluster every hour.',
      commonMistakes: [
        { mistake: 'Mixing up `axis=0` and `axis=1`', fix: 'Easy trick: `axis=0` goes **down** rows (1 result per column); `axis=1` goes **across** columns (1 result per row).' },
      ],
      bestPractices: [
        'Always check `np.percentile(..., 95)` alongside `.mean()` so big spikes do not hide behind an average.',
      ],
      summaryPoints: [
        '`axis=1` summarizes across each row (per server); `axis=0` summarizes down each column (per hour).',
        'Broadcasting stretches compatible shapes automatically with zero extra loops.',
      ],
      interviewQA: [
        { question: 'Can you subtract a shape `(4,)` vector from a `(3, 4)` matrix in NumPy?', answer: 'Yes! Matching trailing sizes (`4 == 4`) let NumPy broadcast the 4-number row automatically across all 3 rows.' },
      ],
      connectionToNext: 'Module 05 turns these numbers and tables into clean charts using Matplotlib and Seaborn.',
      glossaryTermIds: ['numpy-vectorization'],
      sandboxType: 'numpy-metrics',
      architecture: {
        title: 'Grid (3x4) -> Row & Column Means -> Broadcast Baseline -> P95',
        nodes: [
          { id: 'mat', label: 'CPU Grid (3x4)', sublabel: 'Servers x Hours', category: 'source', x: 20, y: 110, tooltip: '3x4 cluster grid' },
          { id: 'ax', label: 'Row & Col Means', sublabel: 'axis=1 / axis=0', category: 'process', x: 270, y: 110, tooltip: 'Per-server & per-hour averages' },
          { id: 'bc', label: 'Broadcasting', sublabel: '(3,4) - (4,) delta', category: 'data', x: 520, y: 110, tooltip: 'Difference from fleet average' },
          { id: 'p95', label: 'P95 & Outliers', sublabel: 'db-01 +12% hot', category: 'output', x: 750, y: 110, tooltip: 'Reliability & outlier report' },
        ],
        edges: [
          { id: 'e1', source: 'mat', target: 'ax', label: 'mean(axis)' },
          { id: 'e2', source: 'ax', target: 'bc', label: 'subtract (4,)' },
          { id: 'e3', source: 'bc', target: 'p95', label: 'percentile 95' },
        ],
        steps: [
          {
            id: 'ab1',
            title: 'Compute Server (axis=1) & Hourly (axis=0) Averages',
            activeNodeIds: ['mat', 'ax'],
            activeEdgeIds: ['e1'],
            codeLines: [9, 10, 11],
            beginnerNote: 'Computes averages across each server (axis=1), down each hour (axis=0), and P95 (95.2).',
            technicalNote: 'axis=1 -> (3,); axis=0 -> (4,); P95=95.2.',
            variables: { Server_Avgs: '[64.9, 85.1, 93.8]', P95: '95.2' },
          },
          {
            id: 'ab2',
            title: 'Broadcast Hourly Mean to Find Hot Servers',
            activeNodeIds: ['bc', 'p95'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [12, 14, 15, 16],
            beginnerNote: 'Subtracts the hourly fleet average from all 3 rows at once, showing db-01 runs ~12% hotter.',
            technicalNote: 'Broadcasts (4,) across (3, 4) -> db-01 delta ~+12.5%.',
            variables: { db01_delta: '[13.0, 12.7, 11.7, 12.7]' },
            consoleOutput: 'Server Avgs: [64.9, 85.1, 93.8]\nP95: 95.2 | db-01 Delta: [13.0, 12.7, 11.7, 12.7]',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m4-p95',
          title: 'Compute P95 Latency from Sensor Array',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Data Analysis',
          prompt: 'Compute the 95th percentile of `latencies = np.array([12, 18, 22, 19, 140])`.',
          starterCode: 'import numpy as np\nlatencies = np.array([12, 18, 22, 19, 140])\np95 = round(float(np.percentile(latencies, 95)), 1)\nprint(p95)',
          sampleInput: '[12, 18, 22, 19, 140]',
          solutionCode: 'import numpy as np\nlatencies = np.array([12, 18, 22, 19, 140])\np95 = round(float(np.percentile(latencies, 95)), 1)\nprint(p95)',
          correctAnswer: '116.4',
          hint: 'Call `np.percentile(latencies, 95)`.',
          explanation: 'P95 exposes the 140ms tail spike that a simple mean hides.',
          expectedOutput: '116.4',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-m4-1',
      kind: 'predict-output',
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      question: 'Given `m = np.array([[10, 20], [30, 40]])`, what does `m.mean(axis=0).tolist()` return?',
      options: ['[20.0, 30.0]', '[15.0, 35.0]', '25.0', '[10.0, 40.0]'],
      correctIndex: 0,
      beginnerExplanation: '`axis=0` averages straight down each column: (10+30)/2 = 20.0 and (20+40)/2 = 30.0.',
      technicalExplanation: 'Collapsing axis 0 averages across rows per column -> [20.0, 30.0].',
    },
    {
      id: 'q-m4-2',
      kind: 'fill-blank',
      difficulty: 'Intermediate',
      track: 'Data Analysis',
      question: 'To count how many telemetry values in `cpu` exceed 85%, write: `int((cpu > 85).______())`',
      options: ['sum', 'count', 'len', 'any'],
      correctIndex: 0,
      fillBlankAnswer: 'sum',
      beginnerExplanation: 'In Python and NumPy, `True` counts as `1` and `False` counts as `0`, so `.sum()` counts matching elements.',
      technicalExplanation: 'Summing a boolean ndarray reduces True bits directly in C.',
    },
  ],
};
