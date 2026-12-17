import { PythonModule } from '@/src/types/curriculum';

export const MODULE_2: PythonModule = {
  id: 'module-2',
  number: 2,
  slug: 'object-oriented-programming',
  title: 'Object-Oriented Programming (OOP)',
  shortTitle: 'OOP',
  tagline: 'Blueprints (Classes), real objects, Inheritance (super()), Polymorphism, and protective setters (@property).',
  description:
    'Organize servers, switches, and incidents cleanly using Object-Oriented Programming: build blueprints with __init__, share setup with super(), check mixed devices in one loop, and block bad numbers with @property.',
  difficulty: 'Intermediate',
  track: 'IT Operations',
  estimatedTime: '75 min',
  accentColor: '#8B5CF6',
  spineColor: '#7C3AED',
  iconName: 'Boxes',
  phase: 'Core Foundations',
  sourceFiles: ['04_oop_classes.py', '05_oop_polymorphism_abc.py'],
  objectives: [
    'Build Server blueprints (Classes) with __init__(), per-object data, and shared class counters',
    'Create helper factories with @classmethod (from_dict) and utility checks with @staticmethod',
    'Share parent setup using Inheritance and super(), and run one .check_health() loop over mixed devices',
    'Guard values against impossible numbers using @property setters and abc.ABC rules',
  ],
  lessons: [
    {
      id: 'm2-classes-objects',
      moduleId: 'module-2',
      order: 1,
      title: 'Classes, Objects, Attributes & Methods',
      subtitle: 'Blueprints (Class) vs. real items (Object), __init__(), @classmethod & @staticmethod',
      learningObjective: 'Group a server’s data and actions into one clean Class blueprint using __init__(), @classmethod, and @staticmethod.',
      estimatedMinutes: 22,
      difficulty: 'Intermediate',
      track: 'IT Operations',
      isSimulatedData: true,
      sourceFile: '04_oop_classes.py',
      whatIsIt: {
        beginner:
          'A Class is a blueprint (like a template for a `Server`), and an Object is a real item built from it (like `web01` or `db01`) carrying its own data and actions.',
        technical:
          'Uses `__init__()` to set up each object’s personal variables (`self.cpu`), shared class counters (`Server.fleet_count`), `@classmethod` factories (`from_dict`), and `@staticmethod` helper checks.',
      },
      whyItMatters: {
        beginner:
          'Instead of tracking separate lists for names, IPs, and CPUs, every `Server` object keeps its own details and `.status_line()` action together in one neat bundle.',
        technical:
          'Adding `@classmethod` (`from_dict`) lets your script turn JSON dictionaries straight into validated `Server` objects cleanly.',
      },
      whereUsed: [
        'Modeling Server, Incident, and Employee records cleanly',
        'Counting how many servers exist using one shared class counter',
        'Building objects directly from JSON dictionaries via @classmethod',
      ],
      detailedTheory: {
        beginner: [
          '1. `__init__(self, ...)` runs automatically every time you create a new server like `Server("web-01", 64.5)`.',
          '2. `self.hostname` belongs to ONE server; `Server.fleet_count` is shared by ALL servers.',
          '3. `@classmethod` receives `cls` to build objects from dictionaries; `@staticmethod` is a simple helper check that does not need `self` or `cls`.',
        ],
        technical: [
          'Regular methods automatically receive `self` (the object), while `@classmethod` automatically receives `cls` (the blueprint class).',
          'Always update shared counters on `Server.fleet_count`, not `self.fleet_count` (which would create a separate personal copy).',
        ],
      },
      syntaxPattern: 'class Server:\n    fleet_count = 0\n    def __init__(self, host, cpu):\n        self.host = host\n        Server.fleet_count += 1',
      code: `class Server:
    fleet_count = 0                                # Class attribute

    def __init__(self, hostname: str, cpu: float):
        self.hostname = hostname                   # Instance attribute
        self.cpu = cpu if self.is_valid_pct(cpu) else 0.0
        Server.fleet_count += 1

    @staticmethod
    def is_valid_pct(val: float) -> bool:
        return 0.0 <= val <= 100.0

    @classmethod
    def from_dict(cls, cfg: dict):
        return cls(cfg["host"], cfg["cpu"])

    def status_line(self) -> str:
        state = "CRITICAL" if self.cpu > 90 else "HEALTHY"
        return f"[{self.hostname}] {state} ({self.cpu}%)"

web01 = Server("web-01", 64.5)
db01 = Server.from_dict({"host": "db-01", "cpu": 93.2})
print(web01.status_line())
print(db01.status_line(), "| Total:", Server.fleet_count)`,
      lineExplanations: [
        { line: 1, beginner: 'Starts the Server blueprint.', technical: 'Declares class Server.' },
        { line: 2, beginner: 'Shared counter keeping track of total servers created.', technical: 'Class attribute Server.fleet_count.' },
        { line: 4, beginner: 'Setup function (__init__) that stores each server’s name and valid CPU.', technical: 'Initializes instance fields and adds 1 to fleet_count.' },
        { line: 9, beginner: 'Simple helper check: makes sure CPU is between 0% and 100%.', technical: '@staticmethod helper needing neither self nor cls.' },
        { line: 13, beginner: 'Shortcut builder that makes a Server straight from a JSON dictionary.', technical: '@classmethod factory calling cls(host, cpu).' },
        { line: 17, beginner: 'Action method that formats this server’s status text.', technical: 'Reads self.cpu and self.hostname.' },
        { line: 21, beginner: 'Creates web01 normally and db01 from a dictionary.', technical: 'Creates two Server objects; Server.fleet_count becomes 2.', variables: { 'Server.fleet_count': '2' } },
        { line: 23, beginner: 'Prints both servers’ status lines plus the shared total (2).', technical: 'Calls .status_line() on each object.', output: '[web-01] HEALTHY (64.5%)\n[db-01] CRITICAL (93.2%) | Total: 2' },
      ],
      expectedOutput: `[web-01] HEALTHY (64.5%)
[db-01] CRITICAL (93.2%) | Total: 2`,
      internalExecution: {
        beginner: 'Server creates web01 using __init__ and db01 using from_dict, checks both CPUs with is_valid_pct, counts fleet_count=2, and prints their status lines.',
        technical: 'Class Server -> __init__ sets object fields -> from_dict calls cls() -> status_line() formats output.',
      },
      realWorldExample: 'Turning incoming JSON server lists from a company inventory directly into clean `Server` objects with `Server.from_dict(row)`.',
      commonMistakes: [
        { mistake: 'Forgetting `self` as the first input on a class method like `def status_line():`', fix: 'Python passes the object automatically, so always write `self` first (`def status_line(self):`).' },
        { mistake: 'Putting an editable list `tags = []` at the top of the class instead of inside `__init__`', fix: 'Put `self.tags = []` inside `__init__` so every server gets its own list instead of sharing one!' },
      ],
      bestPractices: [
        'Use `@classmethod` (`from_dict`, `from_json`) to build objects cleanly from files or APIs.',
        'Create per-object lists or dictionaries inside `__init__`, never at class level.',
      ],
      summaryPoints: [
        '`__init__` sets up each new object; `self` points to that specific object.',
        '`@classmethod` takes `cls` to build objects; `@staticmethod` is a standalone helper check.',
      ],
      interviewQA: [
        { question: 'When do you use `@classmethod` vs. `@staticmethod`?', answer: 'Use `@classmethod` when a method needs the class (`cls`) to create new objects, and `@staticmethod` for simple helper checks that do not need `self` or `cls`.' },
      ],
      connectionToNext: 'Lesson 2 shows how child blueprints reuse parent code with Inheritance (`super()`) and Polymorphism.',
      glossaryTermIds: ['oop-polymorphism'],
      sandboxType: 'oop-server',
      architecture: {
        title: 'Server Blueprint -> Real Server Objects -> status_line() -> Output',
        nodes: [
          { id: 'cls', label: 'class Server', sublabel: '__init__, from_dict, count', category: 'source', x: 20, y: 110, tooltip: 'Server blueprint' },
          { id: 'obj1', label: 'web01 Object', sublabel: 'cpu = 64.5%', category: 'process', x: 280, y: 40, tooltip: 'First Server instance' },
          { id: 'obj2', label: 'db01 Object', sublabel: 'cpu = 93.2%', category: 'data', x: 280, y: 185, tooltip: 'Built via from_dict()' },
          { id: 'res', label: 'Status Output', sublabel: 'HEALTHY vs CRITICAL', category: 'output', x: 565, y: 110, tooltip: 'Status lines + Total: 2' },
        ],
        edges: [
          { id: 'e1', source: 'cls', target: 'obj1', label: 'Server()' },
          { id: 'e2', source: 'cls', target: 'obj2', label: 'from_dict()' },
          { id: 'e3', source: 'obj1', target: 'res', label: 'status_line()' },
          { id: 'e4', source: 'obj2', target: 'res', label: 'status_line()' },
        ],
        steps: [
          {
            id: 'co1',
            title: 'Set Up Blueprint & Helper Methods',
            activeNodeIds: ['cls'],
            activeEdgeIds: [],
            codeLines: [1, 2, 4, 9, 13],
            beginnerNote: 'Defines the Server blueprint, the 0–100% check, and the from_dict shortcut.',
            technicalNote: 'Creates class Server with fleet_count=0 and helper methods.',
            variables: { fleet_count: '0' },
          },
          {
            id: 'co2',
            title: 'Build web01 & db01 Objects',
            activeNodeIds: ['obj1', 'obj2'],
            activeEdgeIds: ['e1', 'e2'],
            codeLines: [21, 22],
            beginnerNote: 'Builds two separate Server objects and updates the shared fleet_count to 2.',
            technicalNote: 'Calls Server() and Server.from_dict() -> cls().',
            variables: { 'web01.cpu': '64.5', 'db01.cpu': '93.2', fleet_count: '2' },
          },
          {
            id: 'co3',
            title: 'Print Each Server’s Status',
            activeNodeIds: ['res'],
            activeEdgeIds: ['e3', 'e4'],
            codeLines: [17, 23, 24],
            beginnerNote: 'Calls .status_line() on each server using its own self.cpu number.',
            technicalNote: 'Prints HEALTHY for web01 and CRITICAL for db01.',
            variables: { total: '2' },
            consoleOutput: '[web-01] HEALTHY (64.5%)\n[db-01] CRITICAL (93.2%) | Total: 2',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m2-incident-cls',
          title: 'Add a Pager Escalation Method',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'IT Operations',
          prompt: 'Complete `Incident.is_p1()` so it returns True when `severity == "P1"`.',
          starterCode: 'class Incident:\n    def __init__(self, key, severity):\n        self.key = key\n        self.severity = severity\n    def is_p1(self):\n        return self.severity == "P1"\n\ninc = Incident("INC009", "P1")\nprint(inc.key, inc.is_p1())',
          sampleInput: 'Incident("INC009", "P1")',
          solutionCode: 'class Incident:\n    def __init__(self, key, severity):\n        self.key = key\n        self.severity = severity\n    def is_p1(self):\n        return self.severity == "P1"\n\ninc = Incident("INC009", "P1")\nprint(inc.key, inc.is_p1())',
          correctAnswer: 'INC009 True',
          hint: 'Return the boolean comparison `self.severity == "P1"`.',
          explanation: 'Instance methods encapsulate domain rules cleanly inside the object.',
          expectedOutput: 'INC009 True',
        },
      ],
    },
    {
      id: 'm2-inheritance-polymorphism',
      moduleId: 'module-2',
      order: 2,
      title: 'Inheritance, super() & Polymorphism',
      subtitle: 'Sharing parent setup with super(), customizing checks, and checking mixed devices in one loop',
      learningObjective: 'Reuse shared code with super() and run one uniform .check_health() loop over different hardware types.',
      estimatedMinutes: 25,
      difficulty: 'Intermediate',
      track: 'IT Operations',
      isSimulatedData: true,
      sourceFile: '05_oop_polymorphism_abc.py',
      whatIsIt: {
        beginner:
          'Inheritance (passing shared traits from a parent class to child classes) lets `Server` and `NetworkDevice` share hostname setup, while Polymorphism (same method name, custom behavior) lets one loop call `.check_health()` on both.',
        technical:
          'Child classes reuse parent initialization via `super().__init__()` and override `.check_health()` so one loop handles every device type cleanly.',
      },
      whyItMatters: {
        beginner:
          'Without polymorphism, adding a new firewall or switch forces you to write messy `if/elif` type checks all over your codebase.',
        technical:
          'Uniform `.check_health()` interfaces let monitoring loops grow to new hardware types without changing the main loop.',
      },
      whereUsed: [
        'Checking mixed Servers, Switches, and Firewalls inside one loop',
        'Extending base Ticket or Asset classes with device-specific fields',
      ],
      detailedTheory: {
        beginner: [
          '1. Child classes write `class Server(InfraAsset):` and let the parent set shared fields via `super().__init__(hostname)`.',
          '2. Method Overriding means writing a custom `check_health()` inside the child class to replace the parent’s generic version.',
          '3. Polymorphism lets `for asset in fleet: asset.check_health()` automatically pick the right check for each device.',
        ],
        technical: [
          'Python follows a clear search path called MRO (Method Resolution Order) to look up methods from child to parent.',
        ],
      },
      syntaxPattern: 'class Server(InfraAsset):\n    def __init__(self, host, cpu):\n        super().__init__(host)\n    def check_health(self): ...',
      code: `class InfraAsset:
    def __init__(self, hostname: str):
        self.hostname = hostname

    def check_health(self) -> str:
        return "UNKNOWN"

class Server(InfraAsset):
    def __init__(self, hostname: str, cpu: float):
        super().__init__(hostname)
        self.cpu = cpu

    def check_health(self) -> str:
        return f"CRITICAL ({self.cpu}%)" if self.cpu > 90 else f"HEALTHY ({self.cpu}%)"

class NetworkDevice(InfraAsset):
    def __init__(self, hostname: str, packet_loss: float):
        super().__init__(hostname)
        self.packet_loss = packet_loss

    def check_health(self) -> str:
        return f"DEGRADED ({self.packet_loss}% loss)" if self.packet_loss > 2.0 else "HEALTHY (0% loss)"

fleet = [Server("db-01", 93.5), NetworkDevice("core-sw-01", 3.2)]
for asset in fleet:
    print(f"[{asset.hostname}] -> {asset.check_health()}")`,
      lineExplanations: [
        { line: 1, beginner: 'Parent blueprint holding the hostname shared by all hardware.', technical: 'Base class InfraAsset.' },
        { line: 8, beginner: 'Server inherits from InfraAsset and sends hostname up via super().', technical: 'Child class calling super().__init__(hostname).' },
        { line: 13, beginner: 'Customizes check_health() for Server to inspect CPU.', technical: 'Server-specific method override.' },
        { line: 16, beginner: 'NetworkDevice also inherits from InfraAsset.', technical: 'Second child class sharing InfraAsset.' },
        { line: 21, beginner: 'Customizes check_health() for NetworkDevice to inspect packet loss.', technical: 'NetworkDevice-specific method override.' },
        { line: 24, beginner: 'Puts a Server and a NetworkDevice together in one fleet list.', technical: 'Mixed-type list of InfraAsset objects.', variables: { fleet: '[Server(db-01), NetworkDevice(core-sw-01)]' } },
        { line: 26, beginner: 'Calls .check_health() on each item—Python automatically picks the right check!', technical: 'Polymorphic loop prints each device’s custom health message.', output: '[db-01] -> CRITICAL (93.5%)\n[core-sw-01] -> DEGRADED (3.2% loss)' },
      ],
      expectedOutput: `[db-01] -> CRITICAL (93.5%)
[core-sw-01] -> DEGRADED (3.2% loss)`,
      internalExecution: {
        beginner: 'Both child classes call super().__init__() to save hostname, then the loop calls each object’s own custom check_health().',
        technical: 'super().__init__() sets hostname -> loop dispatches Server.check_health() then NetworkDevice.check_health().',
      },
      realWorldExample: 'Checking mixed servers and network switches in the interactive OOP Simulator with one simple `.check_health()` loop.',
      commonMistakes: [
        { mistake: 'Writing `__init__` in a child class and forgetting `super().__init__(...)`', fix: 'Always call `super().__init__(hostname)` so the parent sets up `self.hostname`.' },
      ],
      bestPractices: [
        'Use polymorphism (`.check_health()`) instead of `if type(x) == Server:` checks.',
      ],
      summaryPoints: [
        '`super().__init__()` reuses parent setup without repeating code.',
        'Polymorphism lets one loop call `.check_health()` on mixed devices cleanly.',
      ],
      interviewQA: [
        { question: 'Why is `super()` better than calling `InfraAsset.__init__(self, ...)` directly?', answer: '`super()` follows Python’s lookup order automatically and avoids calling a parent setup twice in complex class trees.' },
      ],
      connectionToNext: 'Lesson 3 adds safety gates (`@property`) to block bad values and strict contracts (`abc.ABC`).',
      glossaryTermIds: ['oop-polymorphism'],
      sandboxType: 'oop-server',
      architecture: {
        title: 'InfraAsset Parent -> Child Devices -> One .check_health() Loop -> Output',
        nodes: [
          { id: 'base', label: 'InfraAsset', sublabel: 'Shared hostname setup', category: 'source', x: 20, y: 110, tooltip: 'Parent blueprint' },
          { id: 'srv', label: 'Server', sublabel: 'super() + cpu > 90%', category: 'process', x: 280, y: 40, tooltip: 'Checks CPU%' },
          { id: 'net', label: 'NetworkDevice', sublabel: 'super() + loss > 2%', category: 'data', x: 280, y: 185, tooltip: 'Checks packet loss' },
          { id: 'out', label: 'Fleet Sweep', sublabel: 'asset.check_health()', category: 'output', x: 565, y: 110, tooltip: 'One clean loop for all devices' },
        ],
        edges: [
          { id: 'e1', source: 'base', target: 'srv', label: 'inherits' },
          { id: 'e2', source: 'base', target: 'net', label: 'inherits' },
          { id: 'e3', source: 'srv', target: 'out', label: 'CRITICAL' },
          { id: 'e4', source: 'net', target: 'out', label: 'DEGRADED' },
        ],
        steps: [
          {
            id: 'ip1',
            title: 'Create Child Devices Using super()',
            activeNodeIds: ['base', 'srv', 'net'],
            activeEdgeIds: ['e1', 'e2'],
            codeLines: [1, 8, 10, 16, 18, 24],
            beginnerNote: 'Creates db-01 and core-sw-01, both reusing InfraAsset to save their hostname.',
            technicalNote: 'super().__init__() sets self.hostname on both objects.',
            variables: { 'db-01.cpu': '93.5', 'core-sw-01.loss': '3.2' },
            glossaryTermId: 'oop-polymorphism',
          },
          {
            id: 'ip2',
            title: 'Run One .check_health() Loop Over Both',
            activeNodeIds: ['out'],
            activeEdgeIds: ['e3', 'e4'],
            codeLines: [13, 21, 25, 26],
            beginnerNote: 'The loop calls .check_health()—db-01 checks CPU while core-sw-01 checks packet loss.',
            technicalNote: 'Polymorphism automatically runs each child class’s custom method.',
            variables: { alerts: '2' },
            consoleOutput: '[db-01] -> CRITICAL (93.5%)\n[core-sw-01] -> DEGRADED (3.2% loss)',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m2-poly-storage',
          title: 'Add a StorageArray Subclass',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'IT Operations',
          prompt: 'Create `StorageArray(InfraAsset)` overriding `check_health()` to alert when `used_pct > 85`.',
          starterCode: 'class InfraAsset:\n    def __init__(self, hostname):\n        self.hostname = hostname\n\nclass StorageArray(InfraAsset):\n    def __init__(self, hostname, used_pct):\n        super().__init__(hostname)\n        self.used_pct = used_pct\n    def check_health(self):\n        return f"HIGH DISK ({self.used_pct}%)" if self.used_pct > 85 else "OK"\n\nprint(StorageArray("san-01", 91).check_health())',
          sampleInput: 'StorageArray("san-01", 91)',
          solutionCode: 'class InfraAsset:\n    def __init__(self, hostname):\n        self.hostname = hostname\n\nclass StorageArray(InfraAsset):\n    def __init__(self, hostname, used_pct):\n        super().__init__(hostname)\n        self.used_pct = used_pct\n    def check_health(self):\n        return f"HIGH DISK ({self.used_pct}%)" if self.used_pct > 85 else "OK"\n\nprint(StorageArray("san-01", 91).check_health())',
          correctAnswer: 'HIGH DISK (91%)',
          hint: 'Call `super().__init__(hostname)` and implement `check_health(self)`.',
          explanation: 'Adding new hardware subclasses requires zero changes to the caller sweep loop.',
          expectedOutput: 'HIGH DISK (91%)',
        },
      ],
    },
    {
      id: 'm2-encapsulation-abstraction',
      moduleId: 'module-2',
      order: 3,
      title: 'Encapsulation (@property) & Abstraction (ABC)',
      subtitle: 'Safety gates (@property), private fields (_cpu, __serial), and strict parent rules (abc.ABC)',
      learningObjective: 'Block invalid values with @property setters and require every child class to implement needed methods via abc.ABC.',
      estimatedMinutes: 28,
      difficulty: 'Intermediate',
      track: 'IT Operations',
      isSimulatedData: true,
      sourceFile: '05_oop_polymorphism_abc.py',
      whatIsIt: {
        beginner:
          'Encapsulation (hiding and guarding internal data) puts a safety gate (`@property`) on CPU% so impossible numbers like -10% or 250% get blocked, while Abstraction (`abc.ABC`) forces every child device to include `.check_health()`.',
        technical:
          'Combines `_protected` naming, `__private` name hiding, `@property` getter/setter validation, and `abc.ABC` / `@abstractmethod` required method contracts.',
      },
      whyItMatters: {
        beginner:
          'A faulty sensor sending CPU = 999% or a teammate forgetting to write `.check_health()` on a new device class can break overnight alerts. These guards catch mistakes right away.',
        technical:
          'Validating values at the setter gate and checking abstract rules at creation time stops bad state from spreading.',
      },
      whereUsed: [
        'Blocking impossible CPU or memory percentages inside @property setters',
        'Requiring every monitoring plugin class to provide `.check_health()` using abc.ABC',
        'Tucking sensitive hardware serial numbers behind `__serial`',
      ],
      detailedTheory: {
        beginner: [
          '1. `_cpu` (one underscore) is a polite note saying "internal use only"; `__serial` (two underscores) hides the name from accidental outside edits.',
          '2. `@property` lets you read `srv.cpu` normally, while `@cpu.setter` runs a check whenever someone writes `srv.cpu = ...`.',
          '3. `abc.ABC` + `@abstractmethod` stops Python from creating an object if a child class forgot to write a required method.',
        ],
        technical: [
          'Double underscores (`__serial`) rename the field internally to `_ClassName__serial` so child classes do not clash with it.',
          'Trying to create an object from a child class that missed an `@abstractmethod` raises a `TypeError` right away.',
        ],
      },
      syntaxPattern: 'class Asset(ABC):\n    @abstractmethod\n    def check_health(self) -> str: ...\n\n@property\ndef cpu(self): return self._cpu',
      code: `from abc import ABC, abstractmethod

class InfraAsset(ABC):
    def __init__(self, hostname: str, serial: str):
        self.hostname = hostname
        self.__serial = serial

    @abstractmethod
    def check_health(self) -> str:
        pass

class Server(InfraAsset):
    def __init__(self, hostname: str, serial: str, cpu: float):
        super().__init__(hostname, serial)
        self._cpu = 0.0
        self.cpu = cpu                              # Triggers @cpu.setter

    @property
    def cpu(self) -> float:
        return self._cpu

    @cpu.setter
    def cpu(self, value: float):
        if not 0.0 <= value <= 100.0:
            raise ValueError(f"Invalid CPU {value}%")
        self._cpu = value

    def check_health(self) -> str:
        return f"{self.hostname}: CPU={self._cpu}%"

srv = Server("api-01", "SN-900", 78.5)
print(srv.check_health())`,
      lineExplanations: [
        { line: 3, beginner: 'Abstract parent blueprint requiring every child class to build check_health().', technical: 'Inherits from abc.ABC.' },
        { line: 6, beginner: 'Hides the hardware serial number using double underscores (__serial).', technical: 'Protected via name mangling (_InfraAsset__serial).' },
        { line: 8, beginner: 'Marks check_health() as mandatory for every child class.', technical: '@abstractmethod rule.' },
        { line: 16, beginner: 'Sets self.cpu so the @cpu.setter safety gate checks 78.5 right away.', technical: 'Sends initial value through the @cpu.setter validator.' },
        { line: 22, beginner: 'Safety gate: stops any number below 0 or above 100 with a ValueError.', technical: 'Checks 0.0 <= value <= 100.0 before saving to self._cpu.' },
        { line: 31, beginner: 'Builds a valid Server (78.5%) and prints its health check.', technical: 'Confirms validation passed and prints check_health().', output: 'api-01: CPU=78.5%' },
      ],
      expectedOutput: `api-01: CPU=78.5%`,
      internalExecution: {
        beginner: 'ABC confirms Server implemented check_health(), the @cpu.setter checks that 78.5 is between 0 and 100, and check_health() prints api-01: CPU=78.5%.',
        technical: 'ABCMeta verifies check_health() -> super().__init__ hides __serial -> @cpu.setter validates 78.5.',
      },
      realWorldExample: 'Blocking negative or >100% sensor glitches from ruining team dashboards by guarding `Server.cpu` with `@property`.',
      commonMistakes: [
        { mistake: 'Writing `self.cpu = value` INSIDE `@cpu.setter` instead of `self._cpu = value`', fix: 'Writing `self.cpu = value` inside its own setter makes Python call itself forever until it crashes! Store the real value in `self._cpu`.' },
      ],
      bestPractices: [
        'Run initial `__init__` values through `self.cpu = cpu` so new objects get the exact same safety check.',
      ],
      summaryPoints: [
        '`@property` gives clean access (`srv.cpu`) while `@attr.setter` checks new values.',
        '`abc.ABC` + `@abstractmethod` guarantees child classes never forget required methods.',
      ],
      interviewQA: [
        { question: 'Why does writing `self.cpu = value` inside `@cpu.setter` crash?', answer: 'It keeps calling the setter over and over in an endless loop (`RecursionError`). Always save the real value into `self._cpu`.' },
      ],
      connectionToNext: 'Now that you can model single servers cleanly, Module 03 introduces Pandas to analyze tables of hundreds of servers at once.',
      glossaryTermIds: ['oop-polymorphism'],
      sandboxType: 'oop-server',
      architecture: {
        title: 'ABC Rule -> @property Safety Gate -> Protected Server -> Output',
        nodes: [
          { id: 'abc', label: 'InfraAsset (ABC)', sublabel: '@abstractmethod rule', category: 'source', x: 20, y: 110, tooltip: 'Requires check_health()' },
          { id: 'gate', label: '@cpu.setter Gate', sublabel: '0.0 <= val <= 100.0', category: 'process', x: 270, y: 110, tooltip: 'Blocks impossible numbers' },
          { id: 'priv', label: 'Protected State', sublabel: '_cpu & __serial', category: 'data', x: 515, y: 110, tooltip: 'Safely stored values' },
          { id: 'out', label: 'check_health()', sublabel: 'api-01: CPU=78.5%', category: 'output', x: 745, y: 110, tooltip: 'Verified health output' },
        ],
        edges: [
          { id: 'e1', source: 'abc', target: 'gate', label: 'validate' },
          { id: 'e2', source: 'gate', target: 'priv', label: 'self._cpu' },
          { id: 'e3', source: 'priv', target: 'out', label: 'safe read' },
        ],
        steps: [
          {
            id: 'ea1',
            title: 'Verify ABC Rule & Hide Serial',
            activeNodeIds: ['abc'],
            activeEdgeIds: [],
            codeLines: [3, 6, 8],
            beginnerNote: 'InfraAsset confirms Server wrote check_health() and tucks away __serial safely.',
            technicalNote: 'ABC checks abstract methods before creating the object.',
            variables: { __serial: '"SN-900"' },
          },
          {
            id: 'ea2',
            title: 'Check 78.5 Through @cpu.setter Gate',
            activeNodeIds: ['gate', 'priv'],
            activeEdgeIds: ['e1', 'e2'],
            codeLines: [16, 22, 23, 26],
            beginnerNote: 'Checks that 78.5 sits between 0 and 100, then saves it inside self._cpu.',
            technicalNote: 'Setter accepts 78.5 and stores backing _cpu.',
            variables: { _cpu: '78.5', valid: 'True' },
          },
          {
            id: 'ea3',
            title: 'Print Verified Health Line',
            activeNodeIds: ['out'],
            activeEdgeIds: ['e3'],
            codeLines: [28, 31, 32],
            beginnerNote: 'Reads the safe _cpu value and prints api-01: CPU=78.5%.',
            technicalNote: 'Outputs clean status from encapsulated state.',
            variables: { output: 'api-01: CPU=78.5%' },
            consoleOutput: 'api-01: CPU=78.5%',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m2-prop-guard',
          title: 'Test @property Validation Rejection',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'IT Operations',
          prompt: 'Verify that setting `cpu = 120` raises a `ValueError` caught cleanly by `try/except ValueError`.',
          starterCode: 'class GuardedServer:\n    def __init__(self, cpu):\n        self._cpu = 0\n        self.cpu = cpu\n    @property\n    def cpu(self): return self._cpu\n    @cpu.setter\n    def cpu(self, v):\n        if not 0 <= v <= 100: raise ValueError("Out of range")\n        self._cpu = v\n\ntry:\n    GuardedServer(120)\nexcept ValueError as err:\n    print("Blocked:", err)',
          sampleInput: 'cpu = 120',
          solutionCode: 'class GuardedServer:\n    def __init__(self, cpu):\n        self._cpu = 0\n        self.cpu = cpu\n    @property\n    def cpu(self): return self._cpu\n    @cpu.setter\n    def cpu(self, v):\n        if not 0 <= v <= 100: raise ValueError("Out of range")\n        self._cpu = v\n\ntry:\n    GuardedServer(120)\nexcept ValueError as err:\n    print("Blocked:", err)',
          correctAnswer: 'Blocked: Out of range',
          hint: 'Assign `self.cpu = cpu` inside `__init__` so the setter runs on creation.',
          explanation: 'Encapsulation catches bad sensor values at the gate before corrupting analytics.',
          expectedOutput: 'Blocked: Out of range',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-m2-1',
      kind: 'mcq',
      difficulty: 'Intermediate',
      track: 'IT Operations',
      question: 'Which decorator lets you build a `Server` object directly from a dictionary (`Server.from_dict(cfg)`)?',
      options: ['@classmethod', '@staticmethod', '@abstractmethod', '@property'],
      correctIndex: 0,
      beginnerExplanation: '`@classmethod` receives `cls` as its first parameter so it can construct and return `cls(...)`.',
      technicalExplanation: 'Factory constructors use `@classmethod` so subclasses inherit the factory automatically.',
    },
    {
      id: 'q-m2-2',
      kind: 'error-id',
      difficulty: 'Intermediate',
      track: 'IT Operations',
      question: 'What happens if a subclass `Firewall(InfraAsset)` forgets to override an `@abstractmethod` named `check_health`?',
      options: [
        'Python raises `TypeError` as soon as you try to instantiate `Firewall(...)`.',
        'Python silently skips calling `check_health()`.',
        'It automatically copies `Server.check_health()`.',
        'Python raises `SyntaxError` at import time.',
      ],
      correctIndex: 0,
      beginnerExplanation: 'Abstract classes require every concrete child class to implement all `@abstractmethod` methods before objects can be created.',
      technicalExplanation: '`ABCMeta.__call__` checks `__abstractmethods__` and raises `TypeError` on instantiation.',
    },
  ],
};
