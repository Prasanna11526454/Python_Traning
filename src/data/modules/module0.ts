import { PythonModule } from '@/src/types/curriculum';

export const MODULE_0: PythonModule = {
  id: 'module-0',
  number: 0,
  slug: 'introduction-and-python-setup',
  title: 'Introduction & Python Setup',
  shortTitle: 'Python Setup',
  tagline: 'How Python runs your code step by step, and how to keep each project’s packages neat with venv and pip.',
  description:
    'Start from scratch in plain English: see how Python reads a .py file and runs it right away, create a private project folder (venv), and install tools safely with pip.',
  difficulty: 'Beginner',
  track: 'IT Operations',
  estimatedTime: '45 min',
  accentColor: '#38BDF8',
  spineColor: '#0284C7',
  iconName: 'Terminal',
  phase: 'Setup & Environment',
  sourceFiles: ['00_interpreter_check.py', '00_venv_pip_setup.sh'],
  objectives: [
    'See how Python turns a plain-text .py file into quick step codes (bytecode) and runs them line by line',
    'Check your Python version and active folder using sys and platform before running automation scripts',
    'Create and turn on a private Virtual Environment (venv) on Linux, macOS, or Windows',
    'Install, check, update, and save exact package versions using pip and requirements.txt',
  ],
  lessons: [
    {
      id: 'm0-how-python-works',
      moduleId: 'module-0',
      order: 1,
      title: 'How Python Works & The Interpreter',
      subtitle: 'Plain text (.py) -> Quick Step Codes (Bytecode) -> Python Engine (PVM) + checking your setup',
      learningObjective: 'Understand how Python runs your script right away and how to check which Python version is active.',
      estimatedMinutes: 20,
      difficulty: 'Beginner',
      track: 'IT Operations',
      isSimulatedData: true,
      sourceFile: '00_interpreter_check.py',
      whatIsIt: {
        beginner:
          'Python is an Interpreted Language (a language that runs directly without an extra build step): you save plain English-like code in a .py file, and Python reads and runs it right away.',
        technical:
          'Behind the scenes, Python checks your spelling (Syntax), turns your text into Bytecode (fast mini-instructions saved in __pycache__), and runs each step inside the Python Virtual Machine (PVM — Python’s built-in engine).',
      },
      whyItMatters: {
        beginner:
          'IT teams often jump between Windows laptops and Linux servers. Checking which Python is running first stops annoying "module not found" errors before they happen.',
        technical:
          'Checking sys.executable and sys.version_info confirms your scheduled task is using the right Python version and project folder.',
      },
      whereUsed: [
        'Quick health checks at the start of server automation scripts',
        'Making sure Python 3.10 or newer is installed before running a tool',
        'Finding out why a package works in one terminal window but fails in another',
      ],
      detailedTheory: {
        beginner: [
          '1. Input -> Work -> Output: Python reads your .py text file, runs each instruction in memory, and prints or saves the answer.',
          '2. Unlike C++ or Java, you do not have to run a separate compile command first—just run python script.py.',
          '3. The built-in sys (system info) and platform (operating system info) tools tell you which Python and OS are running.',
        ],
        technical: [
          'Python saves compiled mini-files (.pyc) inside a __pycache__ folder so importing the same file again starts much faster.',
          'Checking sys.prefix != sys.base_prefix is the cleanest way to test if a private Virtual Environment (venv) is active.',
        ],
      },
      syntaxPattern:
        'import sys, platform\nprint(sys.executable)          # Shows which Python file is running\nin_venv = sys.prefix != sys.base_prefix',
      code: `import sys
import platform

python_version = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
os_name = platform.system() or "Browser-WASM"
in_venv = sys.prefix != sys.base_prefix

preflight = {
    "python": python_version,
    "os": os_name,
    "isolated_venv": in_venv,
    "search_paths": len(sys.path),
}

print(f"Runtime Check -> Python {preflight['python']} on {preflight['os']}")
print(f"Venv Active: {preflight['isolated_venv']} | Module Paths: {preflight['search_paths']}")`,
      lineExplanations: [
        { line: 1, beginner: 'Loads the built-in sys tool so we can ask Python about itself.', technical: 'Imports sys (system details like version, folder path, and search folders).' },
        { line: 2, beginner: 'Loads the built-in platform tool to check your operating system name.', technical: 'Imports platform to read OS details like Windows, Linux, or macOS.' },
        { line: 4, beginner: 'Joins the major, minor, and micro numbers into text like "3.12.7".', technical: 'Reads sys.version_info numbers and formats a clean version string.', variables: { python_version: '"3.12.x"' } },
        { line: 5, beginner: 'Gets your OS name, or uses "Browser-WASM" when running inside this browser lab.', technical: 'Calls platform.system() with a safe backup label if empty.', variables: { os_name: '"Linux" | "Browser-WASM"' } },
        { line: 6, beginner: 'Checks if Python is running inside a private venv folder (True or False).', technical: 'Compares sys.prefix (current folder) with sys.base_prefix (main Python folder).', variables: { in_venv: 'False' } },
        { line: 8, beginner: 'Groups all four check results neatly into one Dictionary (key-value box).', technical: 'Stores version, OS, venv state, and count of import folders in preflight.', variables: { preflight: '{"python": ..., "isolated_venv": False}' } },
        { line: 15, beginner: 'Prints a clear summary line showing your Python version and OS.', technical: 'Uses an f-string (formatted text) to print version and OS.' },
        { line: 16, beginner: 'Prints whether a virtual environment is active and how many folders Python searches.', technical: 'Prints the venv flag and length of sys.path.', output: 'Runtime Check -> Python 3.12.x on Linux\nVenv Active: False | Module Paths: 6' },
      ],
      expectedOutput: `Runtime Check -> Python 3.12.7 on Browser-WASM
Venv Active: False | Module Paths: 6`,
      internalExecution: {
        beginner: 'Python checks your code, reads version and OS info using sys and platform, saves the answers in a dictionary called preflight, and prints two readable lines.',
        technical: 'Source text -> Bytecode -> Python Virtual Machine runs sys/platform lookups and prints formatted output.',
      },
      realWorldExample:
        'Before an overnight server-check script touches live machines, it prints `sys.version_info` and `in_venv` to prove it started from the right setup.',
      commonMistakes: [
        {
          mistake: 'Typing `python script.py` when `python` points to an old Python 2 install',
          fix: 'Run `python3 --version` to check, or point directly to your project’s Python file (`/opt/ops/venv/bin/python`).',
        },
        {
          mistake: 'Naming your own file `sys.py` or `json.py`',
          fix: 'Python looks in your current folder first and gets confused! Name your scripts clearly, like `check_env.py`.',
        },
      ],
      bestPractices: [
        'Check `sys.version_info >= (3, 10)` at the top of team tools so old servers warn you clearly.',
        'Never give your Python file the same name as a built-in module like `sys.py` or `math.py`.',
      ],
      summaryPoints: [
        'Python runs `.py` files straight away using an internal text -> bytecode -> engine pipeline.',
        '`sys` and `platform` let your script check Python’s version, OS, and active folders.',
        '`sys.prefix != sys.base_prefix` tells you if a virtual environment (venv) is turned on.',
      ],
      interviewQA: [
        {
          question: 'How does Python run a `.py` file behind the scenes?',
          answer: 'Python checks your syntax, turns the code into quick mini-instructions called bytecode (`.pyc`), and runs them step by step inside the Python Virtual Machine (PVM).',
        },
      ],
      connectionToNext: 'Now that you know how Python finds tools and runs scripts, Lesson 2 shows how `venv` and `pip` keep every project’s packages neatly separated.',
      glossaryTermIds: ['interpreter-pvm', 'venv-pip'],
      sandboxType: 'venv-cli',
      architecture: {
        title: 'Python Pipeline: Your .py File -> Bytecode -> Python Engine -> Screen Output',
        nodes: [
          { id: 'src', label: '00_interpreter_check.py', sublabel: 'Plain-text Python file', category: 'source', x: 20, y: 110, tooltip: 'Your readable Python script' },
          { id: 'comp', label: 'Bytecode Step', sublabel: 'Checks spelling -> .pyc', category: 'process', x: 265, y: 110, tooltip: 'Turns code into fast mini-steps' },
          { id: 'pvm', label: 'Python Engine (PVM)', sublabel: 'Runs sys + platform', category: 'data', x: 515, y: 110, tooltip: 'Executes each step in memory' },
          { id: 'out', label: 'Console Output', sublabel: 'Prints runtime report', category: 'output', x: 750, y: 110, tooltip: 'Shows version & OS on screen' },
        ],
        edges: [
          { id: 'e1', source: 'src', target: 'comp', label: 'read' },
          { id: 'e2', source: 'comp', target: 'pvm', label: 'bytecode' },
          { id: 'e3', source: 'pvm', target: 'out', label: 'print()' },
        ],
        steps: [
          {
            id: 'hp1',
            title: 'Read File & Import Built-in Tools',
            activeNodeIds: ['src', 'comp'],
            activeEdgeIds: ['e1'],
            codeLines: [1, 2],
            beginnerNote: 'Python checks your code spelling and loads the built-in sys and platform tools.',
            technicalNote: 'Creates quick bytecode and binds sys and platform modules.',
            variables: { stage: 'Bytecode ready' },
            glossaryTermId: 'interpreter-pvm',
          },
          {
            id: 'hp2',
            title: 'Check Version, OS & Venv Status',
            activeNodeIds: ['pvm'],
            activeEdgeIds: ['e2'],
            codeLines: [4, 5, 6, 8],
            beginnerNote: 'Reads the Python version, your OS name, and whether a private venv folder is turned on.',
            technicalNote: 'Checks sys.prefix != sys.base_prefix and counts folders in sys.path.',
            variables: { in_venv: 'False', search_paths: '6' },
          },
          {
            id: 'hp3',
            title: 'Print Clean Environment Check',
            activeNodeIds: ['out'],
            activeEdgeIds: ['e3'],
            codeLines: [15, 16],
            beginnerNote: 'Prints the two friendly summary lines to the console.',
            technicalNote: 'Formats f-strings and sends them to standard output.',
            variables: { status: 'Verified' },
            consoleOutput: 'Runtime Check -> Python 3.12.7 on Browser-WASM\nVenv Active: False | Module Paths: 6',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m0-preflight',
          title: 'Write a Minimum Version Gate',
          type: 'code-challenge',
          difficulty: 'Beginner',
          track: 'IT Operations',
          prompt: 'Check if sys.version_info >= (3, 10) and print "SUPPORTED" if true, otherwise "UPGRADE REQUIRED".',
          starterCode: 'import sys\n\n# Check if Python is at least 3.10\nif sys.version_info >= (3, 10):\n    status = "SUPPORTED"\nelse:\n    status = "UPGRADE REQUIRED"\n\nprint(status)',
          sampleInput: 'sys.version_info (3, 12, ...)',
          solutionCode: 'import sys\n\nstatus = "SUPPORTED" if sys.version_info >= (3, 10) else "UPGRADE REQUIRED"\nprint(status)',
          correctAnswer: 'SUPPORTED',
          hint: 'Tuples compare element-by-element in Python: (3, 12, 0) >= (3, 10) is True.',
          explanation: 'Comparing sys.version_info against (3, 10) cleanly enforces a minimum Python release.',
          expectedOutput: 'SUPPORTED',
        },
      ],
    },
    {
      id: 'm0-venv-pip',
      moduleId: 'module-0',
      order: 2,
      title: 'Virtual Environments (venv) & pip',
      subtitle: 'Creating a private project folder (venv), turning it on, and installing packages with pip',
      learningObjective: 'Create an isolated folder for each project’s packages and save exact versions in requirements.txt.',
      estimatedMinutes: 25,
      difficulty: 'Beginner',
      track: 'Automation',
      sourceFile: '00_venv_pip_setup.sh',
      whatIsIt: {
        beginner:
          'A Virtual Environment (venv — a private folder for one project) holds its own copy of Python tools so installing a library for Script A never breaks Script B.',
        technical:
          'python -m venv creates a self-contained packages folder, while pip (Python’s package installer) downloads tools and saves exact versions into requirements.txt.',
      },
      whyItMatters: {
        beginner:
          'Shared work servers run scripts written at different times. Installing packages into one global Python causes version clashes that can break scheduled jobs.',
        technical:
          'Saving package versions with `pip freeze > requirements.txt` lets every teammate and server install the exact same versions every time.',
      },
      whereUsed: [
        'Setting up a clean workspace before installing pandas or requests',
        'Checking where a package is installed using `pip show <package>`',
        'Setting up matching Python packages on test and live servers',
      ],
      detailedTheory: {
        beginner: [
          '1. Create: `python -m venv venv` builds a private `venv` folder inside your project.',
          '2. Turn On (Activate): Linux/macOS runs `source venv/bin/activate`; Windows PowerShell runs `.\\venv\\Scripts\\Activate.ps1`.',
          '3. Install & Check: `pip install pandas`, `pip list` (see all), `pip show pandas` (check path), `pip install --upgrade requests`.',
          '4. Save & Exit: `pip freeze > requirements.txt` saves your package list; `deactivate` turns the venv off.',
        ],
        technical: [
          'Activating puts `./venv/bin` (or `./venv/Scripts` on Windows) first in your terminal PATH so `python` and `pip` point inside your project.',
          'For scheduled cron jobs, skip activating and call `/opt/ops/venv/bin/python script.py` directly.',
        ],
      },
      syntaxPattern:
        'python -m venv venv\nsource venv/bin/activate\npip install pandas openpyxl\npip freeze > requirements.txt',
      code: `# Terminal Shell Workflow (Practice in the Try It Lab!)
python -m venv venv
source venv/bin/activate
# Windows PowerShell: .\\venv\\Scripts\\Activate.ps1

pip install pandas openpyxl requests
pip list
pip show pandas
pip install --upgrade requests
pip freeze > requirements.txt
deactivate`,
      lineExplanations: [
        { line: 2, beginner: 'Creates a fresh private folder named venv with its own copy of pip.', technical: 'Runs the built-in venv tool to build an isolated folder.' },
        { line: 3, beginner: 'Turns on the venv on Linux/macOS so python and pip work inside this folder.', technical: 'Updates terminal PATH to look inside venv/bin first.' },
        { line: 6, beginner: 'Installs Pandas, OpenPyXL, and Requests inside your venv only.', technical: 'Downloads packages into venv without touching system Python.' },
        { line: 7, beginner: 'Prints a simple table of all packages installed in this venv.', technical: 'Lists installed packages and version numbers.' },
        { line: 8, beginner: 'Shows details for Pandas, including its exact folder location.', technical: 'Verifies Location points inside ./venv, not system folders.' },
        { line: 9, beginner: 'Updates the requests library to the latest safe version.', technical: 'Upgrades the package inside your private venv.' },
        { line: 10, beginner: 'Saves exact package==version lines into a file named requirements.txt.', technical: 'Creates a lockfile so anyone can run pip install -r requirements.txt.' },
        { line: 11, beginner: 'Turns off the venv and returns your terminal back to normal.', technical: 'Restores your original system terminal PATH.' },
      ],
      expectedOutput: `(venv) $ pip show pandas
Name: pandas
Version: 2.2.3
Location: /opt/it-ops-reports/venv/lib/python3.12/site-packages
(venv) $ pip freeze > requirements.txt
pandas==2.2.3
openpyxl==3.1.5
requests==2.32.3`,
      internalExecution: {
        beginner: 'Turning on venv points python and pip to your project folder so every package stays neatly inside and can be saved into requirements.txt.',
        technical: 'activate updates PATH -> pip installs into venv -> pip freeze exports exact version list.',
      },
      realWorldExample:
        'An engineer creates a new server-report project, locks `pandas==2.2.3` in `requirements.txt`, and puts `venv/` inside `.gitignore` so Git stays clean.',
      commonMistakes: [
        {
          mistake: 'Uploading the huge `venv/` folder to GitHub',
          fix: 'Add `venv/` to `.gitignore` and only commit `requirements.txt`. Teammates can rebuild it with `pip install -r requirements.txt`.',
        },
        {
          mistake: 'Running `pip install` when `(venv)` is not turned on yet',
          fix: 'Check for `(venv)` at the start of your terminal line, or run `./venv/bin/pip install ...`.',
        },
      ],
      bestPractices: [
        'Keep your computer’s global Python clean—always install project libraries inside a `venv`.',
        'In automated server schedules (cron), point directly to `/path/to/venv/bin/python`.',
      ],
      summaryPoints: [
        '`python -m venv venv` creates a private workspace so projects never clash.',
        '`pip install`, `pip list`, `pip show`, and `pip freeze > requirements.txt` install, inspect, and save package versions.',
        'Leave `venv/` out of Git and share `requirements.txt` instead.',
      ],
      interviewQA: [
        {
          question: 'What is the difference between `pip list` and `pip freeze`?',
          answer: '`pip list` prints a friendly table for humans to read, while `pip freeze` prints exact `package==version` lines ready to save in `requirements.txt`.',
        },
      ],
      connectionToNext: 'With Python ready to go, Module 01 teaches variables, data types, loops, collections, functions, and safe file handling.',
      glossaryTermIds: ['venv-pip'],
      sandboxType: 'venv-cli',
      architecture: {
        title: 'Create venv -> Turn On -> Install with pip -> Save requirements.txt',
        nodes: [
          { id: 'sys', label: 'System Python', sublabel: 'Kept clean & safe', category: 'source', x: 20, y: 110, tooltip: 'Your computer’s untouched Python' },
          { id: 'venv', label: 'Project venv/', sublabel: 'python -m venv venv', category: 'process', x: 265, y: 110, tooltip: 'Private folder for this project' },
          { id: 'pip', label: 'pip Installer', sublabel: 'install / show / upgrade', category: 'data', x: 510, y: 110, tooltip: 'Manages packages inside venv' },
          { id: 'req', label: 'requirements.txt', sublabel: 'pip freeze > lockfile', category: 'output', x: 745, y: 110, tooltip: 'Saved shopping list of versions' },
        ],
        edges: [
          { id: 'e1', source: 'sys', target: 'venv', label: 'create' },
          { id: 'e2', source: 'venv', target: 'pip', label: 'activate' },
          { id: 'e3', source: 'pip', target: 'req', label: 'pip freeze' },
        ],
        steps: [
          {
            id: 'vn1',
            title: 'Create & Turn On Virtual Environment',
            activeNodeIds: ['sys', 'venv'],
            activeEdgeIds: ['e1'],
            codeLines: [2, 3],
            beginnerNote: 'Builds a private venv folder and turns it on so commands stay inside this project.',
            technicalNote: 'Creates isolated folder and points terminal PATH to venv/bin.',
            variables: { active_env: '(venv)', system_python: 'Isolated' },
            glossaryTermId: 'venv-pip',
          },
          {
            id: 'vn2',
            title: 'Install, Check & Update Packages',
            activeNodeIds: ['pip'],
            activeEdgeIds: ['e2'],
            codeLines: [6, 7, 8, 9],
            beginnerNote: 'Installs pandas, openpyxl, and requests inside venv and checks their versions.',
            technicalNote: 'Places packages inside venv/lib and upgrades requests.',
            variables: { pandas: '2.2.3', openpyxl: '3.1.5', requests: '2.32.3' },
            consoleOutput: 'Name: pandas | Version: 2.2.3 | Location: ./venv/lib/...',
          },
          {
            id: 'vn3',
            title: 'Save Package List & Turn Off venv',
            activeNodeIds: ['req'],
            activeEdgeIds: ['e3'],
            codeLines: [10, 11],
            beginnerNote: 'Writes exact versions into requirements.txt and exits the venv cleanly.',
            technicalNote: 'Exports locked version list and restores normal terminal PATH.',
            variables: { manifest: 'requirements.txt', active_env: 'System' },
            consoleOutput: 'pandas==2.2.3\nopenpyxl==3.1.5\nrequests==2.32.3',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m0-req-parse',
          title: 'Parse a requirements.txt Manifest',
          type: 'code-challenge',
          difficulty: 'Beginner',
          track: 'Automation',
          prompt: 'Given a multi-line requirements string, parse each package name and version into a Python dictionary.',
          starterCode: 'reqs = "pandas==2.2.3\\nopenpyxl==3.1.5\\nrequests==2.32.3"\npinned = {}\nfor line in reqs.splitlines():\n    name, ver = line.split("==")\n    pinned[name] = ver\nprint(pinned)',
          sampleInput: 'pandas==2.2.3 / openpyxl==3.1.5 / requests==2.32.3',
          solutionCode: 'reqs = "pandas==2.2.3\\nopenpyxl==3.1.5\\nrequests==2.32.3"\npinned = dict(line.split("==") for line in reqs.splitlines())\nprint(pinned)',
          correctAnswer: "{'pandas': '2.2.3', 'openpyxl': '3.1.5', 'requests': '2.32.3'}",
          hint: 'Use .splitlines() and split each line on "==".',
          explanation: 'Splitting pinned requirements lines lets automation verify dependency versions programmatically.',
          expectedOutput: "{'pandas': '2.2.3', 'openpyxl': '3.1.5', 'requests': '2.32.3'}",
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-m0-1',
      kind: 'mcq',
      difficulty: 'Beginner',
      track: 'IT Operations',
      question: 'Which Python check reliably determines whether a script is executing inside an active virtual environment (venv)?',
      options: [
        'sys.prefix != sys.base_prefix',
        'platform.system() == "venv"',
        'len(sys.path) == 0',
        'pip.is_active == True',
      ],
      correctIndex: 0,
      beginnerExplanation: 'Inside a venv, `sys.prefix` points to the virtual environment directory while `sys.base_prefix` points to the base Python install.',
      technicalExplanation: 'Comparing `sys.prefix != sys.base_prefix` evaluates True inside virtual environments provisioned by `venv`.',
    },
    {
      id: 'q-m0-2',
      kind: 'fill-blank',
      difficulty: 'Beginner',
      track: 'Automation',
      question: 'Complete the command to export all pinned packages inside an active virtual environment to a manifest file: `pip ______ > requirements.txt`',
      options: ['freeze', 'list', 'show', 'export'],
      correctIndex: 0,
      fillBlankAnswer: 'freeze',
      beginnerExplanation: '`pip freeze` outputs exact `package==version` lines formatted for `requirements.txt`.',
      technicalExplanation: 'Using `pip freeze > requirements.txt` produces a deterministic install manifest.',
    },
    {
      id: 'q-m0-3',
      kind: 'error-id',
      difficulty: 'Beginner',
      track: 'IT Operations',
      question: 'An engineer saves a script named `sys.py` in the project root, and `import sys; print(sys.version_info)` fails with `AttributeError`. What caused the error?',
      options: [
        'The local `sys.py` file shadowed Python’s built-in `sys` module on `sys.path`.',
        '`sys.version_info` requires running inside a virtual environment.',
        '`sys` must be installed with `pip install sys`.',
        'Tuples cannot be printed in Python 3.',
      ],
      correctIndex: 0,
      beginnerExplanation: 'Python searches the current directory first—naming your own file `sys.py` blocks the real built-in `sys` module.',
      technicalExplanation: 'Current working directory precedes standard library entries in `sys.path`, causing local module shadowing.',
    },
  ],
};
