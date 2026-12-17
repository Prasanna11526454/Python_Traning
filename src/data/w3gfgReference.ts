export interface LessonTypeItem {
  typeName: string;
  category: string;
  easyMeaning: string;
  example: string;
}

export interface ReferenceLink {
  source: 'W3Schools' | 'GeeksforGeeks';
  title: string;
  url: string;
}

export interface StarterExample {
  title: string;
  code: string;
  explanation: string;
}

export interface W3GfgGuide {
  analogy: string;
  starterExample: StarterExample;
  rememberThis: string[];
  typesUsed: LessonTypeItem[];
  stepByStep: string[];
  references: ReferenceLink[];
}

export const LESSON_W3_GFG_GUIDES: Record<string, W3GfgGuide> = {
  // MODULE 00: Introduction & Python Setup
  'm0-how-python-works': {
    analogy:
      'Think of the Python interpreter (the program that reads and runs your code) like a live translator at a conference who reads your script sentence by sentence and turns it into action right away.',
    starterExample: {
      title: 'Quick Starter: Check Your Python Version',
      code: `import sys

print("Hello from Python!")
print("Version:", sys.version_info.major, sys.version_info.minor)`,
      explanation:
        'You do not need a special build step. Save your code in a .py file and Python reads, translates, and runs each line for you.',
    },
    rememberThis: [
      'Python runs code from top to bottom, one line at a time.',
      'Never name your own file sys.py or json.py—Python might load your file instead of the built-in tool.',
      'Use python3 --version in your terminal to check which Python version is installed.',
    ],
    typesUsed: [
      {
        typeName: 'sys.version_info',
        category: 'Version Numbers',
        easyMeaning: 'Shows your Python major, minor, and patch numbers (like 3, 12, 7).',
        example: 'sys.version_info >= (3, 10)',
      },
      {
        typeName: 'sys.prefix',
        category: 'Folder Path',
        easyMeaning: 'Shows which Python folder is running right now so you know if a virtual environment (private project folder) is active.',
        example: 'sys.prefix != sys.base_prefix',
      },
    ],
    stepByStep: [
      'Write plain English-like Python code inside a .py file.',
      'Python checks your grammar (syntax) and turns the text into fast mini-instructions called bytecode (hidden helper code Python understands quickly).',
      'The Python Virtual Machine (PVM — Python’s built-in engine) runs those mini-instructions line by line and prints the output.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Getting Started & Syntax',
        url: 'https://www.w3schools.com/python/python_getstarted.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'How Python Interpreter Works',
        url: 'https://www.geeksforgeeks.org/internal-working-of-python/',
      },
    ],
  },
  'm0-venv-pip': {
    analogy:
      'Think of a virtual environment (venv) like giving each cooking recipe its own clean mixing bowl, so ingredients for one dish never ruin another.',
    starterExample: {
      title: 'Quick Starter: Create & Save Project Packages',
      code: `# 1. Create a private folder called "venv"
python -m venv venv
# 2. Install a tool only inside this folder
pip install requests
# 3. Save the list of installed tools
pip freeze > requirements.txt`,
      explanation:
        'These three commands create a safe workspace for one project, install a helper package, and save its version list so teammates get the exact same setup.',
    },
    rememberThis: [
      'Always activate your venv before running pip install so packages stay inside your project.',
      'Never upload the big venv/ folder to Git—only share the small requirements.txt text file.',
      'Type deactivate when you are done working in that virtual environment.',
    ],
    typesUsed: [
      {
        typeName: 'venv',
        category: 'Private Folder',
        easyMeaning: 'Creates an isolated (separate) Python folder for one project.',
        example: 'python -m venv venv',
      },
      {
        typeName: 'requirements.txt',
        category: 'Shopping List',
        easyMeaning: 'A simple text file listing every package name and exact version your project needs.',
        example: 'pip freeze > requirements.txt',
      },
    ],
    stepByStep: [
      'Create a private project folder using python -m venv venv.',
      'Turn it on (activate it) so your terminal uses the local Python copy.',
      'Install needed libraries with pip install and double-check them with pip show.',
      'Save the exact versions into requirements.txt with pip freeze.',
    ],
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

  // MODULE 01: Python Fundamentals
  'm1-variables': {
    analogy:
      'Think of a variable (a named value in memory) like a labeled storage box—the sticker on the outside is the variable name, and what you put inside is the data.',
    starterExample: {
      title: 'Quick Starter: Labels & Boxes',
      code: `city = "Seattle"       # str (text in quotes)
temp = 72              # int (whole number)
price = 19.99          # float (decimal number)
is_open = True         # bool (True or False)
print(city, temp, price, is_open)`,
      explanation:
        'You create a variable simply by choosing a name and using = to put a value inside it. Python automatically recognizes text, whole numbers, decimals, and True/False flags.',
    },
    rememberThis: [
      'Text always needs quotes ("hello"), while numbers do not (42 or 91.8).',
      'Use float("91.8") or int("16") to turn text into numbers before doing math.',
      'None means "empty on purpose" and is different from 0 or "".',
    ],
    typesUsed: [
      {
        typeName: 'str',
        category: 'Text',
        easyMeaning: 'Words or labels wrapped in quotes, like a server name.',
        example: 'server_name = "srv-prod-web01"',
      },
      {
        typeName: 'int / float',
        category: 'Numbers',
        easyMeaning: 'int holds whole numbers (16); float holds decimals (87.4).',
        example: 'cpu_cores = 16; cpu_usage = 87.4',
      },
      {
        typeName: 'bool / NoneType',
        category: 'Flags / Empty',
        easyMeaning: 'bool is Yes/No (True or False); None means no value yet.',
        example: 'is_healthy = True; last_incident = None',
      },
    ],
    stepByStep: [
      'Store values in clearly named variables using lowercase words and underscores.',
      'Convert incoming text numbers into real numbers with float() or int() before doing math.',
      'Combine labels and values neatly inside an f-string (formatted text starting with f"...").',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Variables, Data Types & Casting',
        url: 'https://www.w3schools.com/python/python_datatypes.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python Data Types Explained',
        url: 'https://www.geeksforgeeks.org/python-data-types/',
      },
    ],
  },
  'm1-control-flow': {
    analogy:
      'Think of if/elif/else like traffic lights at a crossroads, and a loop (repeating steps for every item) like checking items off a grocery checklist one by one.',
    starterExample: {
      title: 'Quick Starter: Simple Score Check Loop',
      code: `scores = [95, 72, 84]
for s in scores:
    if s >= 90:
        print(s, "-> Great!")
    else:
        print(s, "-> Keep going")`,
      explanation:
        'The for loop picks one score at a time, and the if/else block chooses which message to print based on whether the test is True or False.',
    },
    rememberThis: [
      'Always check the biggest threshold first (cpu > 90 before cpu > 75), or smaller checks will catch everything first.',
      'Use `is None` instead of `== None` when testing if a value is missing.',
      'Use `continue` to skip just one item, and `break` to stop the whole loop immediately.',
    ],
    typesUsed: [
      {
        typeName: 'if / elif / else',
        category: 'Decisions',
        easyMeaning: 'Tests rules from top to bottom and runs the first block that is True.',
        example: 'if cpu > 90: print("CRITICAL")',
      },
      {
        typeName: 'for / continue / break',
        category: 'Loops',
        easyMeaning: 'Repeats steps for each item, skips one item (continue), or exits early (break).',
        example: 'for host, cpu in servers:',
      },
    ],
    stepByStep: [
      'Check if a server is in maintenance or missing a number, and skip it cleanly with continue.',
      'Test the highest alert limit (> 90%) first, then medium (> 75%), then healthy.',
      'Stop scanning immediately with break if a critical outage is found.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python If...Else & For Loops',
        url: 'https://www.w3schools.com/python/python_conditions.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python Loops & Control Statements',
        url: 'https://www.geeksforgeeks.org/loops-and-loop-control-statements-in-python/',
      },
    ],
  },
  'm1-data-structures': {
    analogy:
      'Think of collections like organizers: a List is a notepad you can edit, a Tuple is a laminated card you cannot change, a Set is a guest list with no duplicates, and a Dict is a phonebook linking names to details.',
    starterExample: {
      title: 'Quick Starter: List, Set & Dictionary',
      code: `fruits = ["apple", "banana", "apple"]
unique = set(fruits)              # removes duplicates
prices = {"apple": 2, "banana": 1}
print(unique)
print("Apple cost:", prices.get("apple", 0))`,
      explanation:
        'set() keeps only unique names, while a dictionary ({key: value}) lets you look up any price safely with .get().',
    },
    rememberThis: [
      'Use {} for a dictionary, and write set() when you want an empty set.',
      'Use dict.get("key", default) instead of dict["key"] so missing keys never crash your program.',
      'String tools like .strip() and .split("|") return brand-new cleaned text.',
    ],
    typesUsed: [
      {
        typeName: 'list [] / tuple ()',
        category: 'Ordered Groups',
        easyMeaning: 'Lists can grow and change; tuples stay locked forever (great for fixed ports).',
        example: 'locked_ports = (80, 443)',
      },
      {
        typeName: 'set / dict {}',
        category: 'Unique & Key-Value',
        easyMeaning: 'Sets remove repeats automatically; dicts store labeled pairs like JSON.',
        example: 'unique = set(hosts); payload.get("region", "prod")',
      },
    ],
    stepByStep: [
      'Trim extra spaces with .strip() and break log text into pieces with .split("|").',
      'Remove duplicate server names in one line using set().',
      'Store alert info inside a dictionary and read optional keys safely with .get().',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Lists, Tuples, Sets & Dictionaries',
        url: 'https://www.w3schools.com/python/python_lists.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python Data Structures Guide',
        url: 'https://www.geeksforgeeks.org/python-data-structures/',
      },
    ],
  },
  'm1-functions': {
    analogy:
      'Think of a function (a reusable mini-program) like a coffee machine: put ingredients in (parameters), press start, and get a drink back (return), while try/except acts like a safety tray catching spills.',
    starterExample: {
      title: 'Quick Starter: Reusable Function & Safe Math',
      code: `def greet(name, role="Admin"):
    return f"Hello {name} ({role})"

try:
    print(greet("Sam"))
except Exception as err:
    print("Oops:", err)`,
      explanation:
        'def creates a reusable helper named greet, and try/except catches unexpected errors so the script stays calm instead of crashing.',
    },
    rememberThis: [
      'Return data from a function with `return` instead of only printing it, so other code can reuse it.',
      'Always open files using `with open(...)`—it closes the file automatically even if an error happens.',
      'Only catch specific errors (like OSError or ValueError) so real bugs do not hide silently.',
    ],
    typesUsed: [
      {
        typeName: '*args / **kwargs',
        category: 'Extra Inputs',
        easyMeaning: 'Lets a function accept any number of extra values (*args) or named settings (**kwargs).',
        example: 'def build(host, *tags, **meta): ...',
      },
      {
        typeName: 'try / except / finally',
        category: 'Error Safety Net',
        easyMeaning: 'Tries risky code, handles problems in except, and always runs cleanup in finally.',
        example: 'with open(path, "w") as fh: ...',
      },
    ],
    stepByStep: [
      'Accept flexible tags and metadata inside a clean function and return a dictionary.',
      'Wrap file saving inside try/except so permission errors are caught nicely.',
      'Use `else` for success messages and `finally` for guaranteed cleanup.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Functions & Try...Except',
        url: 'https://www.w3schools.com/python/python_functions.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python Functions, *args & File Handling',
        url: 'https://www.geeksforgeeks.org/python-functions/',
      },
    ],
  },

  // MODULE 02: Object-Oriented Programming
  'm2-classes-objects': {
    analogy:
      'Think of a class (a custom blueprint) like a cookie cutter, and objects (instances built from it) like the individual cookies—each shares the same shape, yet can have its own frosting and toppings.',
    starterExample: {
      title: 'Quick Starter: A Simple Dog Blueprint',
      code: `class Dog:
    def __init__(self, name):
        self.name = name

    def bark(self):
        return f"{self.name} says Woof!"

pet = Dog("Buddy")
print(pet.bark())`,
      explanation:
        '__init__ runs automatically when you make Dog("Buddy"), storing "Buddy" on that specific object as self.name.',
    },
    rememberThis: [
      'Every normal method inside a class must take `self` (the current object) as its first input.',
      'Put per-object values (like `self.cpu`) inside `__init__`, and shared counters (like `fleet_count`) on the class.',
      'Use `@classmethod` when building objects from a dictionary or JSON config.',
    ],
    typesUsed: [
      {
        typeName: 'class / __init__',
        category: 'Blueprint & Setup',
        easyMeaning: 'class defines the blueprint; __init__ fills in each new object’s starting details.',
        example: 'web01 = Server("web-01", 64.5)',
      },
      {
        typeName: '@classmethod / @staticmethod',
        category: 'Class Helpers',
        easyMeaning: '@classmethod builds objects from dicts; @staticmethod is a plain helper attached to the class.',
        example: 'Server.from_dict({"host": "db-01", "cpu": 93.2})',
      },
    ],
    stepByStep: [
      'Create the Server blueprint with a shared fleet counter and an __init__ setup method.',
      'Check that CPU numbers are between 0 and 100 using a small helper method.',
      'Create two Server objects and ask each one to print its own status line.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Classes and Objects',
        url: 'https://www.w3schools.com/python/python_classes.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python OOPs Concepts for Beginners',
        url: 'https://www.geeksforgeeks.org/python-oops-concepts/',
      },
    ],
  },
  'm2-inheritance-polymorphism': {
    analogy:
      'Think of inheritance (reusing a parent blueprint) like vehicles: Cars and Trucks share wheels and engines from Vehicle, while polymorphism (same command, different action) lets you say "honk()" to either one and hear its own horn.',
    starterExample: {
      title: 'Quick Starter: Parent & Child Classes',
      code: `class Animal:
    def speak(self):
        return "..."

class Cat(Animal):
    def speak(self):
        return "Meow"

print(Cat().speak())`,
      explanation:
        'Cat inherits from Animal so it gets all Animal features automatically, and replaces speak() with its own behavior.',
    },
    rememberThis: [
      'Call `super().__init__(...)` inside a child class so the parent sets up shared fields without repeating code.',
      'Polymorphism simply means different object types can answer the same method name (like `.check_health()`) in their own way.',
    ],
    typesUsed: [
      {
        typeName: 'super()',
        category: 'Parent Helper',
        easyMeaning: 'Asks the parent class to run its setup code first.',
        example: 'super().__init__(hostname)',
      },
      {
        typeName: 'Method Override',
        category: 'Polymorphism',
        easyMeaning: 'A child class writes its own custom version of a parent method.',
        example: 'for asset in fleet: asset.check_health()',
      },
    ],
    stepByStep: [
      'Create a shared parent blueprint called InfraAsset for common hostname details.',
      'Build Server and NetworkDevice child classes on top of InfraAsset using super().',
      'Loop through a mixed list of servers and switches calling .check_health() on every item.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Inheritance & Polymorphism',
        url: 'https://www.w3schools.com/python/python_inheritance.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Inheritance & Polymorphism in Python',
        url: 'https://www.geeksforgeeks.org/polymorphism-in-python/',
      },
    ],
  },
  'm2-encapsulation-abstraction': {
    analogy:
      'Think of encapsulation (protecting internal data) like a car’s dashboard: you press the gas pedal instead of poking wires under the hood, and @property checks that no one sets CPU to -50% or 500%.',
    starterExample: {
      title: 'Quick Starter: Guarding a Value with @property',
      code: `class Battery:
    def __init__(self, pct):
        self._pct = pct
    @property
    def pct(self):
        return self._pct
    @pct.setter
    def pct(self, val):
        if 0 <= val <= 100:
            self._pct = val`,
      explanation:
        '@property lets code read `b.pct` normally while silently checking bounds whenever someone tries to change it.',
    },
    rememberThis: [
      'One underscore (`_cpu`) politely warns other coders: "internal field—use the property instead."',
      'Abstract Base Classes (`ABC`) act like checklists forcing every child class to implement required methods.',
    ],
    typesUsed: [
      {
        typeName: '@property',
        category: 'Safety Gate',
        easyMeaning: 'Checks new values before saving them so invalid numbers are blocked.',
        example: '@cpu.setter def cpu(self, val): ...',
      },
      {
        typeName: 'abc.ABC',
        category: 'Required Rule',
        easyMeaning: 'Forces every child class to build required methods before it can run.',
        example: 'class InfraAsset(ABC): ...',
      },
    ],
    stepByStep: [
      'Define an abstract rule forcing every asset class to provide a check_health() method.',
      'Protect internal fields with _cpu and private serial numbers with __serial.',
      'Reject invalid negative CPU values safely inside @cpu.setter.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Classes & Properties',
        url: 'https://www.w3schools.com/python/python_classes.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Encapsulation & Abstract Classes in Python',
        url: 'https://www.geeksforgeeks.org/abstract-classes-in-python/',
      },
    ],
  },

  // MODULE 03: Pandas
  'm3-series-dataframes': {
    analogy:
      'Think of a Pandas DataFrame (a 2D data table) like a smart Excel spreadsheet inside Python, and a Series like a single column from that spreadsheet.',
    starterExample: {
      title: 'Quick Starter: A Tiny 2-Row Table',
      code: `import pandas as pd

data = {"Name": ["Alice", "Bob"], "Score": [90, 85]}
df = pd.DataFrame(data)
print(df)`,
      explanation:
        'Pass a simple dictionary of lists into pd.DataFrame() to create a clean table with named columns and row numbers.',
    },
    rememberThis: [
      'Use `.loc[row_name, col_name]` when picking cells by their text labels.',
      'Use `.iloc[row_num, col_num]` when picking cells by their 0-based number positions.',
      'With `.iloc[0:2]`, Python stops BEFORE row 2 (giving rows 0 and 1).',
    ],
    typesUsed: [
      {
        typeName: 'pd.Series / DataFrame',
        category: 'Smart Tables',
        easyMeaning: 'Series = 1 column of values; DataFrame = full table of rows and columns.',
        example: 'df = pd.DataFrame(records).set_index("Hostname")',
      },
      {
        typeName: '.loc[] / .iloc[]',
        category: 'Cell Pickers',
        easyMeaning: '.loc[] looks up by name ("db-01"); .iloc[] looks up by number position (0, 1).',
        example: 'df.loc["db-01", "CPU_Pct"]',
      },
    ],
    stepByStep: [
      'Load a list of server dictionaries into a 2D Pandas DataFrame.',
      'Set Hostname as the row label (index) so you can find any server by name.',
      'Compare picking data by label (.loc[]) versus picking by number position (.iloc[]).',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Pandas DataFrames Tutorial',
        url: 'https://www.w3schools.com/python/pandas/pandas_dataframes.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Selecting Data with .loc and .iloc',
        url: 'https://www.geeksforgeeks.org/indexing-and-selecting-data-with-pandas/',
      },
    ],
  },
  'm3-read-inspect': {
    analogy:
      'Think of inspecting a new dataset like checking a delivery box before unpacking: you count how many items arrived, check if anything is missing, and look at the labels.',
    starterExample: {
      title: 'Quick Starter: Check Table Size & Missing Values',
      code: `import pandas as pd

df = pd.DataFrame({"Item": ["Pen", "Book"], "Qty": [5, None]})
print("Size:", df.shape)
print("Missing:\n", df.isnull().sum())`,
      explanation:
        '.shape tells you (rows, columns), and .isnull().sum() counts how many empty cells (None or NaN) are in each column.',
    },
    rememberThis: [
      'Always run `df.isnull().sum()` right after loading a file so missing numbers do not surprise you later.',
      'Pass `usecols=[...]` to `pd.read_csv()` if you only need a few columns from a huge file.',
    ],
    typesUsed: [
      {
        typeName: 'read_csv / read_excel',
        category: 'File Loaders',
        easyMeaning: 'Opens CSV or Excel spreadsheets straight into a Pandas table.',
        example: 'pd.read_csv("s.csv", usecols=["Hostname", "CPU_Pct"])',
      },
      {
        typeName: '.isnull().sum()',
        category: 'Blank Counter',
        easyMeaning: 'Counts empty cells per column, while .value_counts() counts how often each word appears.',
        example: 'df["Status"].value_counts()',
      },
    ],
    stepByStep: [
      'Check the table size (.shape) and each column’s data type (.dtypes).',
      'Count missing cells across every column using .isnull().sum().',
      'Count how many servers are Running vs. Stopped with .value_counts().',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Pandas Analyzing DataFrames',
        url: 'https://www.w3schools.com/python/pandas/pandas_analyzing.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Pandas DataFrame Inspection Guide',
        url: 'https://www.geeksforgeeks.org/pandas-tutorial/',
      },
    ],
  },
  'm3-filter-clean': {
    analogy:
      'Think of data cleaning like tidying up a contact list: you remove duplicate entries for the same person, fill in missing details, and filter down to the VIPs you need.',
    starterExample: {
      title: 'Quick Starter: Fill Blanks & Filter Rows',
      code: `import pandas as pd

df = pd.DataFrame({"Name": ["A", "B"], "Score": [80, None]})
df["Score"] = df["Score"].fillna(df["Score"].median())
high = df[df["Score"] > 75]
print(high)`,
      explanation:
        'fillna() replaces missing cells with a safe middle number, and df[condition] keeps only rows that pass your test.',
    },
    rememberThis: [
      'In Pandas filters, use `&` (AND) and `|` (OR) instead of the words `and` / `or`.',
      'Always put parentheses around each condition: `df[(cond1) & (cond2)]`.',
      'Use `drop_duplicates(subset=["Hostname"], keep="last")` to keep the newest reading per server.',
    ],
    typesUsed: [
      {
        typeName: 'drop_duplicates',
        category: 'Remove Repeats',
        easyMeaning: 'Keeps only the newest row for each Hostname (keep="last").',
        example: 'df.drop_duplicates(subset=["Hostname"], keep="last")',
      },
      {
        typeName: 'fillna / & Filter',
        category: 'Clean & Pick',
        easyMeaning: 'Fills blank numbers and filters rows matching multiple rules at once.',
        example: 'df[(df["Env"]=="Prod") & (df["CPU_Pct"]>80)]',
      },
    ],
    stepByStep: [
      'Drop old duplicate readings so each server appears only once.',
      'Fill missing CPU values cleanly using the column’s middle value (median).',
      'Filter down to Production servers running above 80% CPU.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Pandas Cleaning Empty Cells & Duplicates',
        url: 'https://www.w3schools.com/python/pandas/pandas_cleaning_empty_cells.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Working with Missing Data in Pandas',
        url: 'https://www.geeksforgeeks.org/working-with-missing-data-in-pandas/',
      },
    ],
  },
  'm3-sort-group': {
    analogy:
      'Think of groupby() like sorting receipts into folders by month and totaling each folder, while np.select() is a fast rubber stamp that marks every row "HIGH", "MEDIUM", or "OK" at once.',
    starterExample: {
      title: 'Quick Starter: Group & Average by Team',
      code: `import pandas as pd

df = pd.DataFrame({"Team": ["A", "A", "B"], "Pts": [10, 20, 15]})
summary = df.groupby("Team", as_index=False).agg(Avg_Pts=("Pts", "mean"))
print(summary)`,
      explanation:
        'groupby("Team") puts all Team A rows together and all Team B rows together, then .agg() calculates the average for each group.',
    },
    rememberThis: [
      'Pass `as_index=False` to `groupby()` so your grouping column stays a regular easy-to-use column.',
      'Use `np.select()` instead of looping row by row—it labels thousands of rows in a split second.',
    ],
    typesUsed: [
      {
        typeName: 'np.select()',
        category: 'Fast Labels',
        easyMeaning: 'Tests rules across an entire column at once and stamps CRITICAL, WARNING, or OK.',
        example: 'np.select([c>90, c>75], ["CRIT","WARN"], default="OK")',
      },
      {
        typeName: 'groupby().agg()',
        category: 'Summary Table',
        easyMeaning: 'Groups rows by Environment and calculates count, average, and peak in one step.',
        example: 'df.groupby("Env", as_index=False).agg(...)',
      },
    ],
    stepByStep: [
      'Label every server CRITICAL, WARNING, or OK in one fast pass with np.select().',
      'Group rows by Environment (Prod vs. Staging) with groupby("Env", as_index=False).',
      'Calculate server count, average CPU, and peak CPU, then sort highest first.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Pandas Tutorial & Aggregations',
        url: 'https://www.w3schools.com/python/pandas/default.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Pandas GroupBy Explained Simply',
        url: 'https://www.geeksforgeeks.org/pandas-groupby/',
      },
    ],
  },

  // MODULE 04: NumPy
  'm4-numpy-arrays': {
    analogy:
      'Think of a NumPy array (a fast grid of numbers) like a carton of eggs where every slot holds the exact same type of item, so you can paint or weigh the whole carton in one move instead of one egg at a time.',
    starterExample: {
      title: 'Quick Starter: Multiply Every Number at Once',
      code: `import numpy as np

prices = np.array([10.0, 20.0, 30.0])
with_tax = prices * 1.10
print(with_tax)`,
      explanation:
        'With NumPy, multiplying `prices * 1.10` updates every number in the array automatically—no `for` loop needed!',
    },
    rememberThis: [
      'All items in one NumPy array must share the same data type (usually float64 for decimals).',
      'Check `.shape` to see `(rows, columns)` anytime you work with a 2D number grid.',
    ],
    typesUsed: [
      {
        typeName: 'np.ndarray',
        category: 'Number Grid',
        easyMeaning: 'A fast 1D list or 2D grid of same-type numbers.',
        example: 'np.array([[62.0, 68.0]], dtype=np.float64)',
      },
      {
        typeName: '.shape / .dtype',
        category: 'Grid Info',
        easyMeaning: '.shape shows rows and columns; .dtype shows the number type (like float64).',
        example: 'cpu_matrix.shape',
      },
    ],
    stepByStep: [
      'Pack server CPU numbers into a 2D NumPy grid (3 servers x 4 hours).',
      'Multiply the entire grid by 1.05 in one line and cap values at 100%.',
      'Print the grid shape and projected numbers for db-01.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'NumPy Creating Arrays & Basics',
        url: 'https://www.w3schools.com/python/numpy/numpy_creating_arrays.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python NumPy Tutorial',
        url: 'https://www.geeksforgeeks.org/numpy-tutorial/',
      },
    ],
  },
  'm4-indexing-masking': {
    analogy:
      'Think of boolean masking (filtering with True/False) like placing a paper stencil over a grid of numbers so only the hot spikes above 85% peek through.',
    starterExample: {
      title: 'Quick Starter: Filter High Numbers',
      code: `import numpy as np

nums = np.array([40, 88, 92, 60])
hot = nums[nums > 85]
print("Hot:", hot, "| Count:", len(hot))`,
      explanation:
        '`nums > 85` checks every value and keeps only the ones where the test is True.',
    },
    rememberThis: [
      'In 2D slicing `cpu[:, -1]`, the colon `:` means "all rows" and `-1` means "the very last column".',
      'In Python and NumPy, `True` equals `1` and `False` equals `0`, so `(cpu > 85).sum()` counts matches instantly.',
    ],
    typesUsed: [
      {
        typeName: '[:, -1] Slice',
        category: 'Grid Picker',
        easyMeaning: 'Grabs all server rows for just the latest time column.',
        example: 'latest = cpu[:, -1]',
      },
      {
        typeName: 'Boolean Mask',
        category: 'True/False Filter',
        easyMeaning: 'Picks only numbers matching a rule (like > 85.0) without writing a loop.',
        example: 'cpu[cpu > 85.0]',
      },
    ],
    stepByStep: [
      'Grab the latest snapshot column across every server using cpu[:, -1].',
      'Build a True/False grid marking every cell above 85%.',
      'Count how many True cells exist and extract just those high readings.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'NumPy Array Slicing & Filtering',
        url: 'https://www.w3schools.com/python/numpy/numpy_array_filter.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Boolean Indexing in NumPy',
        url: 'https://www.geeksforgeeks.org/boolean-indexing-in-numpy/',
      },
    ],
  },
  'm4-aggregations-broadcasting': {
    analogy:
      'Think of broadcasting (auto-matching sizes during math) like subtracting a single curve of hourly temperatures from every city in a table—NumPy stretches the smaller list across every row automatically.',
    starterExample: {
      title: 'Quick Starter: Row Averages vs. Column Averages',
      code: `import numpy as np

grid = np.array([[10, 20], [30, 40]])
print("Down columns (axis=0):", grid.mean(axis=0))
print("Across rows  (axis=1):", grid.mean(axis=1))`,
      explanation:
        'axis=0 averages down each column, while axis=1 averages across each row.',
    },
    rememberThis: [
      'Memory trick: `axis=0` goes DOWN columns; `axis=1` goes ACROSS rows.',
      'Use `np.percentile(arr, 95)` to measure top-end spikes that plain averages can hide.',
    ],
    typesUsed: [
      {
        typeName: 'axis=1 / axis=0',
        category: 'Direction Rule',
        easyMeaning: 'axis=1 summarizes each server row; axis=0 summarizes each hourly column.',
        example: 'cpu.mean(axis=1)',
      },
      {
        typeName: 'Broadcasting',
        category: 'Auto-Align Math',
        easyMeaning: 'Lets you subtract a 1D hourly list from a 2D server table without loops.',
        example: 'cpu - cpu.mean(axis=0)',
      },
    ],
    stepByStep: [
      'Calculate each server’s average across time (axis=1) and each hour’s average across servers (axis=0).',
      'Find the 95th percentile ceiling (P95) across the whole cluster.',
      'Subtract the hourly average from every server row to see which machines run hotter than normal.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'NumPy ufuncs & Aggregations',
        url: 'https://www.w3schools.com/python/numpy/numpy_ufunc.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'NumPy Array Broadcasting Explained',
        url: 'https://www.geeksforgeeks.org/numpy-array-broadcasting/',
      },
    ],
  },

  // MODULE 05: Matplotlib & Seaborn
  'm5-matplotlib-core': {
    analogy:
      'Think of Matplotlib like drawing on a clean sheet of poster paper: first set the paper size, draw your lines and warning markers, add a clear title and labels, and then save a snapshot.',
    starterExample: {
      title: 'Quick Starter: Draw & Label a Line Chart',
      code: `import matplotlib.pyplot as plt

hours = [1, 2, 3]
cpu = [65, 82, 94]
plt.plot(hours, cpu, marker="o")
plt.title("Server CPU")
plt.savefig("cpu.png")`,
      explanation:
        'plt.plot() connects your X and Y points, plt.title() names the chart, and plt.savefig() saves it as an image file.',
    },
    rememberThis: [
      'Use Line charts for trends over time, Bar charts for comparing servers, and Donut charts for status shares.',
      'Always call `plt.close()` after saving a chart in an automated script so memory does not fill up.',
    ],
    typesUsed: [
      {
        typeName: 'plt.plot / axhline',
        category: 'Lines & Limits',
        easyMeaning: 'Draws trend lines and adds a dashed horizontal warning line (like 90% CPU).',
        example: 'plt.axhline(90, linestyle="--")',
      },
      {
        typeName: 'plt.savefig / close',
        category: 'Save & Clean Up',
        easyMeaning: 'Saves the chart to a PNG image and clears it from memory.',
        example: 'plt.savefig("cpu.png", dpi=150); plt.close()',
      },
    ],
    stepByStep: [
      'Pick the right chart type (Line, Bar, or Donut) for your question.',
      'Plot your CPU measurements and draw a dashed red line at 90% for the critical limit.',
      'Add title, axis labels, and legend, then save the PNG and close the figure.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Matplotlib Pyplot Basics',
        url: 'https://www.w3schools.com/python/matplotlib_pyplot.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Matplotlib Tutorial for Beginners',
        url: 'https://www.geeksforgeeks.org/matplotlib-tutorial/',
      },
    ],
  },
  'm5-seaborn-stats': {
    analogy:
      'Think of Seaborn like Matplotlib with smart styling built in—give it a tidy table (like a tall grocery receipt with one item per line) and it automatically colors and groups bars, boxes, and heatmaps.',
    starterExample: {
      title: 'Quick Starter: Grouped Bar Chart with Seaborn',
      code: `import pandas as pd, seaborn as sns

df = pd.DataFrame({"Team": ["Prod", "Dev"], "CPU": [88, 35]})
sns.barplot(data=df, x="Team", y="CPU")`,
      explanation:
        'Simply tell Seaborn which table (`data=df`) and which columns go on `x` and `y`—it picks clean colors and labels automatically.',
    },
    rememberThis: [
      'Use `df.melt()` to reshape wide columns (CPU and Memory side by side) into one "Metric" column for Seaborn `hue=`.',
      'Heatmaps (`sns.heatmap`) quickly show which metrics rise and fall together.',
    ],
    typesUsed: [
      {
        typeName: 'df.melt()',
        category: 'Reshape Table',
        easyMeaning: 'Turns wide metric columns into tidy rows so Seaborn can group colors with hue=.',
        example: 'df.melt(id_vars="Env", var_name="Metric", value_name="Value")',
      },
      {
        typeName: 'sns.barplot / boxplot',
        category: 'Smart Charts',
        easyMeaning: 'Draws grouped bars, outlier boxes, and color-coded heatmaps in one line.',
        example: 'sns.barplot(data=tidy, x="Env", y="Value", hue="Metric")',
      },
    ],
    stepByStep: [
      'Reshape wide CPU and Memory columns into a tall tidy table using df.melt().',
      'Pass x, y, and hue="Metric" to Seaborn to draw side-by-side comparison bars.',
      'Inspect outlier spreads with boxplots and metric relationships with a heatmap.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Matplotlib Plotting & Subplots',
        url: 'https://www.w3schools.com/python/matplotlib_plotting.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python Seaborn Tutorial',
        url: 'https://www.geeksforgeeks.org/python-seaborn-tutorial/',
      },
    ],
  },

  // MODULE 06: Flask & REST APIs
  'm6-flask-routes': {
    analogy:
      'Think of a Flask REST API (a web service returning data) like a restaurant drive-thru window: a program sends a request to a specific URL address, and your Python function hands back clean JSON data with a status code.',
    starterExample: {
      title: 'Quick Starter: A 5-Line Flask Web Route',
      code: `from flask import Flask, jsonify

app = Flask(__name__)

@app.get("/ping")
def ping():
    return jsonify({"ok": True}), 200`,
      explanation:
        '@app.get("/ping") connects the `/ping` web address to your Python function, which replies with JSON and HTTP status `200` (OK).',
    },
    rememberThis: [
      'HTTP status codes are quick traffic signals: `200` = OK, `201` = Created, `400` = Bad Input, `404` = Not Found.',
      'Always use `jsonify(...)` so browsers and dashboards receive valid JSON.',
    ],
    typesUsed: [
      {
        typeName: '@app.route',
        category: 'URL Link',
        easyMeaning: 'Connects a web URL address directly to a Python function.',
        example: '@app.route("/api/v1/health", methods=["GET"])',
      },
      {
        typeName: 'jsonify() + status',
        category: 'Web Reply',
        easyMeaning: 'Sends back a JSON dictionary along with a status number like 200 or 404.',
        example: 'return jsonify({"error": "Not found"}), 404',
      },
    ],
    stepByStep: [
      'Create a Flask app object to handle incoming web requests.',
      'Attach a /health URL and a dynamic /servers/<hostname> URL to Python functions.',
      'Return JSON data with status 200 when found, or a polite 404 error when missing.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python JSON Tutorial',
        url: 'https://www.w3schools.com/python/python_json.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Build a REST API Using Flask',
        url: 'https://www.geeksforgeeks.org/python-build-a-rest-api-using-flask/',
      },
    ],
  },
  'm6-webhook-receiver': {
    analogy:
      'Think of a POST webhook (an automated alert message sent to your URL) like a security alarm calling your front desk: you check that the message is complete (400 if missing info) and log a new ticket (201 Created).',
    starterExample: {
      title: 'Quick Starter: Receive JSON in Flask',
      code: `from flask import Flask, jsonify, request

@app.post("/alert")
def alert():
    data = request.get_json(silent=True) or {}
    return jsonify({"received": data}), 201`,
      explanation:
        'request.get_json(silent=True) safely reads incoming JSON data without crashing even if the caller sends something blank.',
    },
    rememberThis: [
      'Always pass `silent=True` to `request.get_json()` and check required keys before reading them.',
      'Return `400` when the caller forgot a field, and `201` when your API creates a new ticket or record.',
    ],
    typesUsed: [
      {
        typeName: 'request.get_json()',
        category: 'Incoming Data',
        easyMeaning: 'Turns incoming JSON alert text into a normal Python dictionary safely.',
        example: 'data = request.get_json(silent=True) or {}',
      },
      {
        typeName: '400 / 201 Codes',
        category: 'Result Signals',
        easyMeaning: '400 means the caller sent incomplete info; 201 means a new ticket was created.',
        example: 'return jsonify(incident), 201',
      },
    ],
    stepByStep: [
      'Read incoming POST alert JSON safely with request.get_json(silent=True).',
      'Check that both `host` and `cpu` were provided, returning 400 if anything is missing.',
      'Pick priority P1/P2/P3 from CPU level and reply with status 201 Created.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Try...Except & JSON Validation',
        url: 'https://www.w3schools.com/python/python_json.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Flask HTTP GET & POST Methods',
        url: 'https://www.geeksforgeeks.org/flask-http-methods-handle-get-post-requests/',
      },
    ],
  },

  // MODULE 07: SQL & Database Connectivity
  'm7-sql-sqlite': {
    analogy:
      'Think of SQLite like a neat filing cabinet stored inside a single file on your computer: you open a connection, ask a helper (cursor) to file or fetch cards using SQL, and lock the drawer (commit & close) when finished.',
    starterExample: {
      title: 'Quick Starter: Save & Read a Row in SQLite',
      code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE notes (id INT, msg TEXT)")
conn.execute("INSERT INTO notes VALUES (?, ?)", (1, "OK"))
print(conn.execute("SELECT * FROM notes").fetchall())`,
      explanation:
        'Using `?` placeholders lets SQLite safely drop values into your SQL query without mixing user input into SQL commands.',
    },
    rememberThis: [
      "NEVER use Python f-strings (`f\"WHERE host='{h}'\"`) inside SQL—always use `?` placeholders to block SQL injection (hackers sneaking commands into text inputs).",
      'A 1-item tuple in Python needs a trailing comma: `(80.0,)`.',
      'Always call `conn.commit()` to save changes permanently and close the connection in `finally:`.',
    ],
    typesUsed: [
      {
        typeName: 'sqlite3.connect()',
        category: 'Database File',
        easyMeaning: 'Opens a built-in SQL database file (no separate database server needed).',
        example: 'conn = sqlite3.connect("ops.db")',
      },
      {
        typeName: '? Tuple Params',
        category: 'Safe Query Slots',
        easyMeaning: 'Safe blank slots (`?`) where values get plugged in cleanly.',
        example: 'cur.execute("SELECT * FROM s WHERE cpu > ?", (80.0,))',
      },
    ],
    stepByStep: [
      'Open an in-memory SQLite database and create a `servers` table.',
      'Insert multiple server rows at once with `executemany()` and save with `commit()`.',
      'Query busy servers safely using a `?` placeholder and close the connection cleanly.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'SQL Tutorial & SELECT/INSERT Basics',
        url: 'https://www.w3schools.com/sql/',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python SQLite Database Tutorial',
        url: 'https://www.geeksforgeeks.org/python-sqlite/',
      },
    ],
  },
  'm7-sqlserver-pandas': {
    analogy:
      'Think of `pd.read_sql_query()` like ordering takeout straight onto your dinner plate: Python asks the database for only the rows you need and hands them to you directly as a clean Pandas table.',
    starterExample: {
      title: 'Quick Starter: Load SQL Results into Pandas',
      code: `import os, sqlite3, pandas as pd

db_path = os.getenv("OPS_DB", ":memory:")
conn = sqlite3.connect(db_path)
df = pd.read_sql_query("SELECT 1 AS ok", conn)
print(df)`,
      explanation:
        'os.getenv() reads secret settings from outside your code, and pd.read_sql_query() turns SQL results straight into a DataFrame.',
    },
    rememberThis: [
      'Never write real database passwords inside `.py` files—load them from environment variables using `os.getenv()`.',
      'Filter rows inside SQL (`WHERE cpu > ?`) before loading into Pandas so you do not waste memory on unneeded rows.',
    ],
    typesUsed: [
      {
        typeName: 'os.getenv()',
        category: 'Safe Settings',
        easyMeaning: 'Reads server names and passwords from system settings instead of hardcoding them.',
        example: 'os.getenv("SQL_HOST")',
      },
      {
        typeName: 'pd.read_sql_query()',
        category: 'SQL to Table',
        easyMeaning: 'Runs a safe SQL query and gives you back a ready-to-use Pandas DataFrame.',
        example: 'pd.read_sql_query(sql, conn, params=(70.0,))',
      },
    ],
    stepByStep: [
      'Read connection settings safely with os.getenv() instead of typing passwords in code.',
      'Run a parameterized SQL query asking only for servers above 70% CPU.',
      'Receive the results directly inside a Pandas DataFrame ready for analysis.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python MySQL & SQL Queries',
        url: 'https://www.w3schools.com/python/python_mysql_getstarted.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Connect Python to SQL Server & Pandas',
        url: 'https://www.geeksforgeeks.org/how-to-connect-to-sql-server-using-python/',
      },
    ],
  },

  // MODULE 08: Excel & CSV Automation
  'm8-csv-inventory': {
    analogy:
      'Think of cleaning a messy CSV file like washing muddy vegetables before cooking: you trim stray spaces, fix inconsistent capitalization, replace bad text like "N/A" with empty numbers, and save a spotless file.',
    starterExample: {
      title: 'Quick Starter: Turn Messy Text Numbers Clean',
      code: `import pandas as pd

s = pd.Series(["85.5", "N/A", "92.0"])
nums = pd.to_numeric(s, errors="coerce")
print(nums.fillna(nums.median()).tolist())`,
      explanation:
        'errors="coerce" turns invalid text like "N/A" into NaN (Not a Number) instead of crashing, so you can fill or drop it smoothly.',
    },
    rememberThis: [
      'Always use `index=False` inside `to_csv("out.csv", index=False)` so Excel does not get an extra blank `0, 1, 2` column.',
      'Clean whitespace (`.str.strip()`) before filtering by text like `"Prod"`.',
    ],
    typesUsed: [
      {
        typeName: 'pd.to_numeric',
        category: 'Safe Number Fixer',
        easyMeaning: 'Converts text numbers into real floats and turns bad text ("N/A") into NaN cleanly.',
        example: 'pd.to_numeric(s, errors="coerce")',
      },
      {
        typeName: 'to_csv(index=False)',
        category: 'Clean Export',
        easyMeaning: 'Saves your cleaned table to a CSV file without extra row numbers.',
        example: 'df.to_csv("clean.csv", index=False)',
      },
    ],
    stepByStep: [
      'Trim extra spaces and standardize text casing (like "prod" -> "Prod").',
      'Convert messy text numbers with pd.to_numeric(..., errors="coerce") and fill gaps.',
      'Export the spotless inventory using index=False.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Pandas Read & Clean CSV Files',
        url: 'https://www.w3schools.com/python/pandas/pandas_csv.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Working with CSV Files in Python',
        url: 'https://www.geeksforgeeks.org/working-with-csv-files-in-python/',
      },
    ],
  },
  'm8-excelwriter-openpyxl': {
    analogy:
      'Think of `pd.ExcelWriter` with `openpyxl` like having an assistant build a multi-tab Excel binder, color the header row navy blue, freeze the top bar, and widen every column so nothing gets cut off as `###`.',
    starterExample: {
      title: 'Quick Starter: Write Two Tabs to One Excel File',
      code: `import pandas as pd

with pd.ExcelWriter("report.xlsx", engine="openpyxl") as w:
    df_all.to_excel(w, sheet_name="All", index=False)
    df_hot.to_excel(w, sheet_name="Alerts", index=False)`,
      explanation:
        'Opening one `ExcelWriter` context lets you write multiple DataFrames as separate tabs inside the exact same `.xlsx` workbook.',
    },
    rememberThis: [
      'Writing sheets separately with `df.to_excel("file.xlsx")` overwrites earlier tabs—always group them inside one `with pd.ExcelWriter(...)` block.',
      'Set `ws.freeze_panes = "A2"` so header rows stay visible while scrolling.',
    ],
    typesUsed: [
      {
        typeName: 'pd.ExcelWriter',
        category: 'Multi-Tab Builder',
        easyMeaning: 'Saves several DataFrames as different sheets inside one Excel workbook.',
        example: 'with pd.ExcelWriter("ops.xlsx", engine="openpyxl") as w:',
      },
      {
        typeName: 'openpyxl.styles',
        category: 'Polish & Fit',
        easyMeaning: 'Adds header colors, frozen top rows, and auto-sized column widths.',
        example: 'ws.freeze_panes = "A2"',
      },
    ],
    stepByStep: [
      'Prepare your main inventory, high-CPU alerts, and environment summary tables.',
      'Write all three tables into one Excel workbook using `pd.ExcelWriter`.',
      'Style headers, freeze row 1, and widen columns automatically.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Pandas Read & Export Data',
        url: 'https://www.w3schools.com/python/pandas/pandas_csv.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Write Multiple Sheets with Pandas & OpenPyXL',
        url: 'https://www.geeksforgeeks.org/how-to-write-pandas-dataframes-to-multiple-excel-sheets/',
      },
    ],
  },

  // MODULE 09: IT Ops Automation
  'm9-pathlib-logging': {
    analogy:
      'Think of `pathlib.Path` like a universal GPS that builds valid folder paths on both Windows and Mac/Linux using `/`, and `logging` like a black-box flight recorder that stamps every event with its time and importance.',
    starterExample: {
      title: 'Quick Starter: Build a Safe Path & Log Message',
      code: `from pathlib import Path
import logging

logging.basicConfig(level=logging.INFO)
log_file = Path("logs") / "app.log"
logging.info("Saving to %s", log_file)`,
      explanation:
        'Using `/` between Path objects automatically picks `\\` on Windows or `/` on Linux, and `logging.info` adds clear level labels.',
    },
    rememberThis: [
      'Use `Path("folder") / "file.json"` instead of gluing strings with `"+"` and `"\\\\"`.',
      'Use `logging.info()` / `logging.warning()` instead of `print()` in real automation scripts so messages get timestamps and severity tags.',
    ],
    typesUsed: [
      {
        typeName: 'pathlib.Path',
        category: 'Smart Paths',
        easyMeaning: 'Joins folder and file names cleanly on any operating system using `/`.',
        example: 'Path("ops_logs") / "health.json"',
      },
      {
        typeName: 'logging',
        category: 'Event Recorder',
        easyMeaning: 'Records timestamped INFO, WARNING, and ERROR messages cleanly.',
        example: 'logging.warning("High CPU on %s", host)',
      },
    ],
    stepByStep: [
      'Turn on Python’s logging system with timestamps and severity levels.',
      'Build today’s report file path cleanly with `Path("ops_logs") / ...`.',
      'Format a JSON audit entry and log a warning when disk space is tight.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python File Handling & OS Paths',
        url: 'https://www.w3schools.com/python/python_file_handling.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Pathlib Module & Logging in Python',
        url: 'https://www.geeksforgeeks.org/pathlib-module-in-python/',
      },
    ],
  },
  'm9-regex-healthchecks': {
    analogy:
      'Think of Regex (Regular Expressions — text search patterns) like a smart cookie-cutter template for messy text: drop it over a noisy log line and it pops out the exact hostname, CPU, and status fields.',
    starterExample: {
      title: 'Quick Starter: Extract a Number from Text',
      code: `import re

line = "Server web-01 CPU=94%"
match = re.search(r"CPU=(\\d+)", line)
if match:
    print("Found CPU:", match.group(1))`,
      explanation:
        '`(\\d+)` matches one or more digits after `CPU=`, and `match.group(1)` gives you `"94"` cleanly.',
    },
    rememberThis: [
      'Always start regex strings with `r"..."` (a raw string) so backslashes like `\\d` are not misunderstood.',
      'Always check `if not match: continue` before reading `.groupdict()`—otherwise an unmatched line raises an AttributeError.',
    ],
    typesUsed: [
      {
        typeName: 're.compile',
        category: 'Pattern Search',
        easyMeaning: 'Prepares a search template once so scanning thousands of log lines stays fast.',
        example: 're.compile(r"host=(?P<host>\\S+)")',
      },
      {
        typeName: 'groupdict()',
        category: 'Auto Dictionary',
        easyMeaning: 'Turns named regex matches straight into a clean Python dictionary.',
        example: 'if m: row = m.groupdict()',
      },
    ],
    stepByStep: [
      'Compile a regex template with named pockets like `(?P<host>...)` and `(?P<cpu>...)`.',
      'Scan each log line and safely skip noise lines where `match` is None.',
      'Turn matched server spikes above 90% into structured P1 JSON alerts.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python RegEx (Regular Expressions)',
        url: 'https://www.w3schools.com/python/python_regex.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python RegEx Examples & Guide',
        url: 'https://www.geeksforgeeks.org/regular-expression-python-examples/',
      },
    ],
  },

  // MODULE 10: Real-World Python Projects
  'm10-proj-cpu-monitor': {
    analogy:
      'Think of this project like a fitness tracker for servers: it takes a day’s worth of CPU heart-rate readings, calculates each server’s average and peak, and marks who needs rest.',
    starterExample: {
      title: 'Quick Starter: Average & Peak of a List',
      code: `samples = [70.0, 92.0, 84.0]
avg = sum(samples) / len(samples)
peak = max(samples)
print(f"Avg={avg:.1f}%, Peak={peak}%")`,
      explanation:
        'Combining `sum()`, `len()`, and `max()` gives you an instant health summary for any list of readings.',
    },
    rememberThis: [
      'Check `if not samples: continue` before dividing by `len(samples)` so an empty list never causes a ZeroDivisionError.',
      'Test the highest severity rule (`>= 90`) before lower ones (`>= 75`).',
    ],
    typesUsed: [
      {
        typeName: 'dict[str, list]',
        category: 'Server History',
        easyMeaning: 'Maps each hostname to its list of recent CPU percentages.',
        example: 'avg = sum(samples) / len(samples)',
      },
    ],
    stepByStep: [
      'Loop over each server and its list of CPU readings.',
      'Calculate average and peak CPU, then classify as CRITICAL, WARNING, or OK.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Dictionaries & Loops',
        url: 'https://www.w3schools.com/python/python_dictionaries.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Iterating Over Dictionaries in Python',
        url: 'https://www.geeksforgeeks.org/iterate-over-a-dictionary-in-python/',
      },
    ],
  },
  'm10-proj-memory-analysis': {
    analogy:
      'Think of spotting a memory leak (RAM slowly filling up without releasing) like watching water rise in a sink every hour—checking step-by-step differences with `np.diff()` shows if it only goes up.',
    starterExample: {
      title: 'Quick Starter: Check Hourly Rise with np.diff()',
      code: `import numpy as np

ram = np.array([40, 44, 49, 55])
deltas = np.diff(ram)
print("Steps:", deltas, "| Rising?", bool(np.all(deltas > 0)))`,
      explanation:
        '`np.diff()` subtracts each reading from the one after it; if every change is positive, memory is climbing steadily.',
    },
    rememberThis: [
      '`np.diff(arr)` always returns one fewer item than the original array because it measures the gaps between neighbors.',
      'Combining `np.all(np.diff(arr) > 0)` checks an entire trend in one simple test.',
    ],
    typesUsed: [
      {
        typeName: 'np.diff()',
        category: 'Change Tracker',
        easyMeaning: 'Measures how much a number went up or down between each snapshot.',
        example: 'np.all(np.diff(mem) > 0)',
      },
    ],
    stepByStep: [
      'Compare used RAM against total RAM for each server using NumPy arrays.',
      'Use `np.diff()` to flag any server whose RAM climbed every single interval.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'NumPy Array Math & Differences',
        url: 'https://www.w3schools.com/python/numpy/numpy_ufunc_differences.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'numpy.diff() in Python',
        url: 'https://www.geeksforgeeks.org/numpy-diff-in-python/',
      },
    ],
  },
  'm10-proj-server-availability': {
    analogy:
      'Think of an availability SLA checker like taking roll call in class: each server answers whether it is UP or DOWN, and you calculate what percent of the fleet showed up.',
    starterExample: {
      title: 'Quick Starter: Calculate Percent Online',
      code: `online = [True, True, False, True]
sla = (sum(online) / len(online)) * 100
print(f"Fleet Availability: {sla:.1f}%")`,
      explanation:
        'Since `True` counts as 1 and `False` counts as 0, `sum(online)` instantly counts how many machines are reachable.',
    },
    rememberThis: [
      'Representing each device as a small `AssetProbe` class keeps its name, status, and response time neatly bundled together.',
      'Protect percentage division with `if not fleet:` so empty inventories never divide by zero.',
    ],
    typesUsed: [
      {
        typeName: 'AssetProbe Class',
        category: 'Device Object',
        easyMeaning: 'Bundles each server’s name, up/down state, and response time into one object.',
        example: 'uptime = sum(n.is_up for n in fleet) / len(fleet) * 100',
      },
    ],
    stepByStep: [
      'Create probe objects for each server in the fleet.',
      'Print UP/DOWN status lines and calculate overall fleet SLA percentage.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Classes & Methods',
        url: 'https://www.w3schools.com/python/python_classes.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Object-Oriented Programming in Python',
        url: 'https://www.geeksforgeeks.org/python-oops-concepts/',
      },
    ],
  },
  'm10-proj-log-parser': {
    analogy:
      'Think of a log parser like a gold panner sifting river gravel: it lets healthy INFO lines wash away and keeps only the important ERROR and WARN nuggets in a clean JSON list.',
    starterExample: {
      title: 'Quick Starter: Filter Error Lines',
      code: `logs = ["INFO ok", "ERROR disk full", "WARN high cpu"]
bad = [line for line in logs if "ERROR" in line or "WARN" in line]
print(bad)`,
      explanation:
        'A list comprehension (`[x for x in list if ...]`) filters matching lines in one clean, readable sentence.',
    },
    rememberThis: [
      'Using named regex groups like `(?P<host>...)` lets `.groupdict()` build your JSON dictionary automatically.',
      'Skip unmatching lines cleanly so malformed text never breaks your pipeline.',
    ],
    typesUsed: [
      {
        typeName: 'Regex + List Filter',
        category: 'Log Sifter',
        easyMeaning: 'Pulls level, host, and message out of ERROR/WARN lines into JSON dicts.',
        example: '[m.groupdict() for l in logs if (m := PAT.search(l))]',
      },
    ],
    stepByStep: [
      'Compile a regex pattern looking specifically for ERROR and WARN log lines.',
      'Skip healthy INFO messages and turn matching lines into structured JSON records.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python RegEx & List Comprehension',
        url: 'https://www.w3schools.com/python/python_regex.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Log Parsing with Python RegEx',
        url: 'https://www.geeksforgeeks.org/regular-expression-python-examples/',
      },
    ],
  },
  'm10-proj-alert-classifier': {
    analogy:
      'Think of alert triage like a hospital emergency room desk: the same fever gets treated differently for a newborn (Production) than a healthy adult (Dev), so critical systems page an engineer immediately.',
    starterExample: {
      title: 'Quick Starter: Two-Factor Priority Rule',
      code: `tier, cpu = "Prod", 92
if tier == "Prod" and cpu >= 90:
    print("P1 -> Page On-Call")
else:
    print("P3 -> Log Ticket")`,
      explanation:
        'Combining `and` checks lets you weigh both server importance (`tier`) and severity (`cpu`) together.',
    },
    rememberThis: [
      'Putting triage rules inside one clean function makes them easy to test and reuse across tools.',
      'Checking highest priority (`P1`) first prevents urgent alerts from being downgraded.',
    ],
    typesUsed: [
      {
        typeName: 'Priority Rules',
        category: 'Decision Tree',
        easyMeaning: 'Combines environment tier and CPU/disk numbers to assign P1, P2, or P3.',
        example: 'if tier == "Prod" and cpu >= 90: priority = "P1"',
      },
    ],
    stepByStep: [
      'Check each alert’s tier (Prod vs. Dev) alongside its CPU and disk percentages.',
      'Assign P1, P2, or P3 and route each alert to the right response team.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Conditions & Logical Operators',
        url: 'https://www.w3schools.com/python/python_conditions.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python If-Elif-Else Decision Making',
        url: 'https://www.geeksforgeeks.org/python-if-else/',
      },
    ],
  },
  'm10-proj-incident-report': {
    analogy:
      'Think of a shift handover summary like a shift nurse’s clipboard: it counts closed cases, calculates average fix time, and highlights anything still open for the next person.',
    starterExample: {
      title: 'Quick Starter: Filter Closed Items & Average Time',
      code: `mins = [30, 50]
avg_fix = sum(mins) / len(mins)
print("Average fix time:", avg_fix, "mins")`,
      explanation:
        'Separating resolved tickets into their own list lets you compute clean averages without mixing in unfinished ones.',
    },
    rememberThis: [
      'MTTR simply stands for Mean Time To Resolve (average minutes from outage start to fix).',
      'Always check `if resolved:` before dividing so a day with 0 closed tickets never crashes.',
    ],
    typesUsed: [
      {
        typeName: 'List Comprehension',
        category: 'Ticket Filter',
        easyMeaning: 'Splits Resolved tickets from Open tickets to calculate average fix time.',
        example: 'mttr = sum(i["mins"] for i in resolved) / len(resolved)',
      },
    ],
    stepByStep: [
      'Separate closed incidents from open incidents.',
      'Compute average fix time (MTTR) and print a clean handover summary.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python List Comprehension',
        url: 'https://www.w3schools.com/python/python_lists_comprehension.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python List Comprehension Guide',
        url: 'https://www.geeksforgeeks.org/python-list-comprehension/',
      },
    ],
  },
  'm10-proj-csv-inventory': {
    analogy:
      'Think of this ETL (Extract, Transform, Load — read, clean, summarize) pipeline like sorting mixed mail bags into neat zip-code bundles with a count on each bundle.',
    starterExample: {
      title: 'Quick Starter: Read CSV Text with StringIO',
      code: `from io import StringIO
import pandas as pd

csv_text = "Host,CPU\\nweb-01,80\\ndb-01,95"
df = pd.read_csv(StringIO(csv_text))
print(df)`,
      explanation:
        'StringIO lets Pandas read a multi-line string just as if it were a real `.csv` file on disk.',
    },
    rememberThis: [
      'Drop duplicate host entries with `keep="last"` before computing group averages so busy servers are not double-counted.',
      'Fill missing numeric values with `.median()` before grouping.',
    ],
    typesUsed: [
      {
        typeName: 'drop_duplicates + agg',
        category: 'Clean & Group',
        easyMeaning: 'Keeps the latest row per server, fills blanks, and summarizes by Environment.',
        example: 'df.drop_duplicates(subset=["Hostname"], keep="last")',
      },
    ],
    stepByStep: [
      'Load raw CSV text into a DataFrame and keep only the newest row per host.',
      'Fill missing CPU cells and group average CPU by Environment.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Pandas Cleaning Data & CSVs',
        url: 'https://www.w3schools.com/python/pandas/pandas_cleaning.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Pandas GroupBy & Data Cleaning',
        url: 'https://www.geeksforgeeks.org/pandas-groupby/',
      },
    ],
  },
  'm10-proj-excel-automation': {
    analogy:
      'Think of mapping DataFrames into a workbook dictionary like labeling tab dividers in a binder before handing it to ExcelWriter to print.',
    starterExample: {
      title: 'Quick Starter: Map Sheet Names in a Dictionary',
      code: `sheets = {"All": ["row1", "row2"], "Alerts": ["row2"]}
for tab, rows in sheets.items():
    print(f"Tab {tab}: {len(rows)} rows")`,
      explanation:
        'Storing sheet names and tables inside a dictionary lets one clean loop export and format every tab consistently.',
    },
    rememberThis: [
      'Filter your alert tab (`CPU_Pct >= 85`) before writing so managers see problems right away on a separate tab.',
      'Format headers and freeze panes inside a loop over `writer.sheets`.',
    ],
    typesUsed: [
      {
        typeName: 'Sheet Dictionary',
        category: 'Tab Blueprint',
        easyMeaning: 'Maps each Excel sheet name ("All_Servers", "Alerts") to its Pandas DataFrame.',
        example: 'sheets = {"All": df, "Alerts": alerts}',
      },
    ],
    stepByStep: [
      'Create separate tables for all servers, high-CPU alerts, and environment summaries.',
      'Map them into a dictionary ready for one `pd.ExcelWriter` export.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Dictionaries & Loops',
        url: 'https://www.w3schools.com/python/python_dictionaries.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Export Multiple DataFrames to Excel',
        url: 'https://www.geeksforgeeks.org/how-to-write-pandas-dataframes-to-multiple-excel-sheets/',
      },
    ],
  },
  'm10-proj-flask-webhook': {
    analogy:
      'Think of an adapter function like a universal travel plug: your Flask webhook checks incoming alerts once, and the adapter plugs cleanly into a simulated ServiceNow ticket queue (or the real API later).',
    starterExample: {
      title: 'Quick Starter: Validate Keys & Call a Helper',
      code: `payload = {"host": "db-01", "cpu": 95}
if "host" not in payload:
    print("400 Bad Request")
else:
    print("201 Ticket Created for", payload["host"])`,
      explanation:
        'Checking required keys right away protects your downstream ticket helper from incomplete payloads.',
    },
    rememberThis: [
      'Keeping external API calls in a small adapter function makes local testing safe without needing live company credentials.',
      'Return HTTP `400` on missing fields and `201` when a ticket is created.',
    ],
    typesUsed: [
      {
        typeName: 'Adapter Function',
        category: 'Clean Connector',
        easyMeaning: 'Separates web validation from sending the ticket to ServiceNow.',
        example: 'send_to_servicenow_stub(ticket)',
      },
    ],
    stepByStep: [
      'Check incoming webhook alert data for missing `host` or `cpu` fields.',
      'Assign P1/P2 priority and pass the ticket to the ServiceNow helper stub.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python JSON Parsing',
        url: 'https://www.w3schools.com/python/python_json.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Flask REST API Webhook Guide',
        url: 'https://www.geeksforgeeks.org/python-build-a-rest-api-using-flask/',
      },
    ],
  },
  'm10-proj-sql-pipeline': {
    analogy:
      'Think of this full pipeline like a factory conveyor belt: telemetry arrives from VMware, gets stored safely in SQLite, gets filtered into Pandas, and triggers alerts for busy hosts.',
    starterExample: {
      title: 'Quick Starter: Store & Query with SQLite + Pandas',
      code: `import sqlite3, pandas as pd

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE s (host TEXT, cpu REAL)")
conn.execute("INSERT INTO s VALUES (?, ?)", ("db-01", 94.0))
print(pd.read_sql_query("SELECT * FROM s", conn))`,
      explanation:
        'SQLite stores the records safely, and `pd.read_sql_query()` brings filtered rows right back into Pandas.',
    },
    rememberThis: [
      'Breaking big pipelines into small steps (Fetch -> Save in SQL -> Query to Pandas -> Alert) makes debugging simple.',
      'Always use `?` placeholders when filtering SQL queries.',
    ],
    typesUsed: [
      {
        typeName: 'SQLite + Pandas',
        category: 'Full Pipeline',
        easyMeaning: 'Saves simulated VMware metrics in SQL and loads high-CPU hosts straight into Pandas.',
        example: 'pd.read_sql_query(sql, conn, params=(80.0,))',
      },
    ],
    stepByStep: [
      'Fetch simulated VMware server metrics from an adapter helper.',
      'Save them into SQLite, query hosts >= 80% CPU into Pandas, and format alerts.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'SQL Tutorial & Parameterized Queries',
        url: 'https://www.w3schools.com/sql/',
      },
      {
        source: 'GeeksforGeeks',
        title: 'SQLite with Pandas DataFrames',
        url: 'https://www.geeksforgeeks.org/python-sqlite/',
      },
    ],
  },
  'm10-enterprise-oauth-deepdive': {
    analogy:
      'Think of an OAuth2 connector (secure login token helper) like a hotel keycard: instead of handing over your master password, your app gets a temporary pass that opens only approved doors.',
    starterExample: {
      title: 'Quick Starter: List Configured Connectors',
      code: `connectors = ["ServiceNow", "LogicMonitor", "VMware"]
for name in connectors:
    print("Connector ready:", name)`,
      explanation:
        'Using clean adapter names lets your main pipeline treat every external system consistently.',
    },
    rememberThis: [
      'Never paste real OAuth secrets or API tokens directly inside Python code—load them from environment variables.',
      'Practice every pattern safely with simulated adapters before connecting live production systems.',
    ],
    typesUsed: [
      {
        typeName: 'Connector Blueprint',
        category: 'Coming Soon',
        easyMeaning: 'Shows how OAuth2 logins and paged API connectors plug into your existing adapters.',
        example: 'ADAPTERS = ["ServiceNow", "LogicMonitor", "VMware"]',
      },
    ],
    stepByStep: [
      'Review how simulated stubs map one-to-one to real OAuth2 clients.',
      'Preview retry loops and page-by-page API fetching coming in future lessons.',
    ],
    references: [
      {
        source: 'W3Schools',
        title: 'Python Try...Except & Modules',
        url: 'https://www.w3schools.com/python/python_modules.asp',
      },
      {
        source: 'GeeksforGeeks',
        title: 'Python Requests & API Authentication',
        url: 'https://www.geeksforgeeks.org/python-requests-tutorial/',
      },
    ],
  },
};
