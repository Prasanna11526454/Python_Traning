import { PythonModule } from '@/src/types/curriculum';

export const MODULE_6: PythonModule = {
  id: 'module-6',
  number: 6,
  slug: 'flask-rest-api-development',
  title: 'Flask & REST API Development',
  shortTitle: 'Flask APIs',
  tagline: 'Turning Python scripts into web links (routes), reading JSON alerts, and returning clear status codes (200/201/400/404).',
  description:
    'Share your Python automation over the web using Flask: create GET links for dashboards, receive POST JSON alerts from monitoring tools, check inputs safely, and return clear HTTP status codes.',
  difficulty: 'Intermediate',
  track: 'Automation',
  estimatedTime: '60 min',
  accentColor: '#A855F7',
  spineColor: '#9333EA',
  iconName: 'Server',
  phase: 'APIs & Databases',
  sourceFiles: ['11_flask_ops_api.py', '12_webhook_receiver.py'],
  objectives: [
    'Connect web URLs and GET/POST methods to Python functions using @app.route',
    'Read incoming JSON with request.get_json() and send clean JSON replies with jsonify()',
    'Return clear HTTP status codes (200 OK, 201 Created, 400 Bad Input, 404 Not Found)',
    'Build an incident webhook link that checks incoming alerts and assigns P1/P2 priority',
  ],
  lessons: [
    {
      id: 'm6-flask-routes',
      moduleId: 'module-6',
      order: 1,
      title: 'Flask Routes, HTTP Methods & JSON Responses',
      subtitle: 'Connecting web links with @app.route, GET requests, jsonify(), and 200 vs. 404 status codes',
      learningObjective: 'Turn Python functions into web API endpoints that send clean JSON answers and clear status codes.',
      estimatedMinutes: 28,
      difficulty: 'Intermediate',
      track: 'Automation',
      isSimulatedData: true,
      sourceFile: '11_flask_ops_api.py',
      whatIsIt: {
        beginner:
          'Flask turns normal Python functions into web links (`@app.route("/api/v1/servers")`) so dashboards, Slack bots, or other scripts can ask for server data over the web.',
        technical:
          'Maps URL paths and HTTP actions (`GET` to read, `POST` to send data) to Python functions using `jsonify()` and explicit status codes (`200`, `404`).',
      },
      whyItMatters: {
        beginner:
          'Putting your script behind a web link lets dashboards and teammates check server health automatically without logging into any terminal.',
        technical:
          'Sending clear status codes (`200 OK` vs. `404 Not Found`) tells calling apps whether a server was found or missing.',
      },
      whereUsed: [
        'Serving live `/api/v1/health` heartbeat checks for load balancers',
        'Looking up server info by name via `/api/v1/servers/<hostname>`',
      ],
      detailedTheory: {
        beginner: [
          '1. `@app.route("/path", methods=["GET"])` ties a web address to the Python function right below it.',
          '2. `jsonify({...})` turns a Python dictionary into clean JSON text for web browsers and apps.',
          '3. Return `(jsonify({"error": "Not found"}), 404)` when someone asks for a server that does not exist.',
        ],
        technical: [
          'Flask runs as a live web server process—use the interactive Flask API Simulator (`Try It`) to test GET and POST requests right inside this browser.',
        ],
      },
      syntaxPattern: '@app.route("/api/v1/servers/<host>", methods=["GET"])\ndef get_server(host):\n    return jsonify(data), 200',
      code: `from flask import Flask, jsonify

app = Flask(__name__)
SERVERS = {
    "web-01": {"env": "Prod", "cpu": 64.2, "status": "Running"},
    "db-01": {"env": "Prod", "cpu": 93.8, "status": "Running"},
}

@app.route("/api/v1/health", methods=["GET"])
def health_check():
    return jsonify({"service": "it-ops-api", "status": "ok"}), 200

@app.route("/api/v1/servers/<hostname>", methods=["GET"])
def get_server(hostname):
    record = SERVERS.get(hostname)
    if not record:
        return jsonify({"error": f"Server '{hostname}' not found"}), 404
    return jsonify({"hostname": hostname, **record}), 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)`,
      lineExplanations: [
        { line: 1, beginner: 'Imports Flask (to build the web app) and jsonify (to format JSON replies).', technical: 'Loads Flask app builder and JSON response helper.' },
        { line: 3, beginner: 'Creates the Flask web app.', technical: 'Initializes WSGI web app object.' },
        { line: 9, beginner: 'Creates a GET /api/v1/health link that replies "status: ok" with code 200.', technical: 'Health-check route returning 200 OK.' },
        { line: 13, beginner: 'Reads <hostname> straight from the URL link (like /servers/db-01).', technical: 'Dynamic URL path parameter.' },
        { line: 16, beginner: 'If the server is missing, returns a clear JSON error with code 404 (Not Found).', technical: 'Missing-record guard returning HTTP 404.', variables: { status_code: '404 | 200' } },
        { line: 18, beginner: 'Otherwise, returns the server’s details as JSON with code 200 (OK).', technical: 'Unpacks server dictionary into JSON reply.', output: '{"hostname": "db-01", "env": "Prod", "cpu": 93.8, "status": "Running"}' },
      ],
      expectedOutput: `* Running on http://0.0.0.0:5000
GET /api/v1/health -> 200 {"service": "it-ops-api", "status": "ok"}
GET /api/v1/servers/db-01 -> 200 {"hostname": "db-01", "env": "Prod", "cpu": 93.8, "status": "Running"}
GET /api/v1/servers/ghost-01 -> 404 {"error": "Server 'ghost-01' not found"}`,
      internalExecution: {
        beginner: 'Flask matches incoming web links to Python functions, looks up the server in SERVERS, and replies with 200 JSON details or a 404 Not Found error.',
        technical: 'HTTP GET -> route match -> SERVERS.get() -> jsonify() + status code.',
      },
      realWorldExample: 'Giving monitoring dashboards a simple web URL they can call anytime to check a server’s CPU.',
      commonMistakes: [
        { mistake: 'Returning `200 OK` even when the requested server does not exist', fix: 'Return `(jsonify({"error": "..."}), 404)` so calling apps immediately see it was Not Found.' },
      ],
      bestPractices: [
        'Start API URLs with `/api/v1/...` and always return errors as clean JSON, never ugly crash pages.',
      ],
      summaryPoints: [
        '`@app.route()` connects a web link and HTTP method (`GET`/`POST`) to a Python function.',
        'Return clear status codes: `200` (OK), `201` (Created), `400` (Bad Input), `404` (Not Found).',
      ],
      interviewQA: [
        { question: 'Why return `jsonify(data), 404` instead of letting Python raise a `KeyError`?', answer: 'An uncaught `KeyError` sends back a broken `500 Server Error`, whereas returning `404` politely tells the caller that the server name was not found.' },
      ],
      connectionToNext: 'Lesson 2 builds `POST` endpoints that accept JSON alert webhooks, reject bad input (`400`), and create tickets (`201`).',
      glossaryTermIds: ['flask-rest-api'],
      sandboxType: 'flask-api',
      architecture: {
        title: 'Web Client -> GET Request -> Flask Route -> Lookup -> JSON Reply',
        nodes: [
          { id: 'cli', label: 'Dashboard / App', sublabel: 'GET /api/v1/servers/db-01', category: 'source', x: 20, y: 110, tooltip: 'Requests server info' },
          { id: 'rt', label: 'Flask Router', sublabel: '@app.route(..., GET)', category: 'process', x: 265, y: 110, tooltip: 'Matches link to function' },
          { id: 'proc', label: 'Find Server', sublabel: 'SERVERS.get(hostname)', category: 'data', x: 515, y: 110, tooltip: 'Checks if host exists' },
          { id: 'res', label: 'JSON Reply', sublabel: '200 OK / 404 Not Found', category: 'output', x: 750, y: 110, tooltip: 'Sends JSON + status code' },
        ],
        edges: [
          { id: 'e1', source: 'cli', target: 'rt', label: 'HTTP GET' },
          { id: 'e2', source: 'rt', target: 'proc', label: 'hostname' },
          { id: 'e3', source: 'proc', target: 'res', label: 'jsonify()' },
        ],
        steps: [
          {
            id: 'fl1',
            title: 'Match Web Link & Grab Hostname',
            activeNodeIds: ['cli', 'rt'],
            activeEdgeIds: ['e1'],
            codeLines: [13, 14],
            beginnerNote: 'The client asks for /api/v1/servers/db-01, so Flask calls get_server("db-01").',
            technicalNote: 'Matches dynamic <hostname> route parameter.',
            variables: { method: 'GET', hostname: '"db-01"' },
            glossaryTermId: 'flask-rest-api',
          },
          {
            id: 'fl2',
            title: 'Look Up Server & Reply with JSON',
            activeNodeIds: ['proc', 'res'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [15, 16, 17, 18],
            beginnerNote: 'Finds db-01 in SERVERS and sends its telemetry back as JSON with 200 OK (or 404 if missing).',
            technicalNote: 'Returns (jsonify(...), 200).',
            variables: { status_code: '200', cpu: '93.8' },
            consoleOutput: 'GET /api/v1/servers/db-01 -> 200 {"hostname": "db-01", "cpu": 93.8}',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m6-route-sim',
          title: 'Write Pure-Python Request Handler Validation',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Automation',
          prompt: 'Write a pure-Python function `handle_lookup(servers, host)` returning `(200, record)` or `(404, {"error": "not found"})` so you can test the exact route logic in browser Python.',
          starterCode: 'SERVERS = {"db-01": {"cpu": 93.8}}\n\ndef handle_lookup(servers, host):\n    if host not in servers:\n        return 404, {"error": "not found"}\n    return 200, servers[host]\n\nprint(handle_lookup(SERVERS, "db-01"))\nprint(handle_lookup(SERVERS, "unknown"))',
          sampleInput: 'db-01 and unknown',
          solutionCode: 'SERVERS = {"db-01": {"cpu": 93.8}}\n\ndef handle_lookup(servers, host):\n    if host not in servers:\n        return 404, {"error": "not found"}\n    return 200, servers[host]\n\nprint(handle_lookup(SERVERS, "db-01"))\nprint(handle_lookup(SERVERS, "unknown"))',
          correctAnswer: "(200, {'cpu': 93.8})\n(404, {'error': 'not found'})",
          hint: 'Return a tuple `(status_code, payload_dict)`.',
          explanation: 'Keeping route business logic in testable pure functions works everywhere.',
          expectedOutput: "(200, {'cpu': 93.8})\n(404, {'error': 'not found'})",
        },
      ],
    },
    {
      id: 'm6-webhook-receiver',
      moduleId: 'module-6',
      order: 2,
      title: 'POST Webhook Alert Receiver & Validation',
      subtitle: 'Receiving JSON with request.get_json(), rejecting bad input (400), and creating tickets (201)',
      learningObjective: 'Accept POST JSON alerts from monitoring tools, verify required fields, and send back 201 Created receipts.',
      estimatedMinutes: 32,
      difficulty: 'Intermediate',
      track: 'Automation',
      isSimulatedData: true,
      sourceFile: '12_webhook_receiver.py',
      whatIsIt: {
        beginner:
          'Monitoring tools send `POST` Webhooks (automatic JSON alert messages sent over HTTP) whenever a server spikes. Your Flask endpoint checks the JSON, picks P1/P2/P3 priority, and replies `201 Created`.',
        technical:
          'Reads incoming JSON safely with `request.get_json(silent=True)`, rejects missing fields with `400 Bad Request`, and saves tickets returning `201 Created`.',
      },
      whyItMatters: {
        beginner:
          'If an upstream alert sends broken or incomplete JSON, checking fields at the door (`400`) stops your API from crashing with `KeyError`.',
        technical:
          'Checking inputs early ensures only clean, complete alerts reach ticketing systems or databases.',
      },
      whereUsed: [
        'Receiving automated JSON alerts from LogicMonitor or Prometheus',
        'Assigning P1 vs. P2 severity automatically when an alert arrives',
      ],
      detailedTheory: {
        beginner: [
          '1. `data = request.get_json(silent=True) or {}` reads JSON safely without crashing if the message is empty or broken.',
          '2. If `"host"` or `"cpu"` is missing, immediately return `400 Bad Request` with a helpful error message.',
          '3. Return `201 Created` (not just 200) whenever your API creates a brand-new incident ticket.',
        ],
        technical: [
          'HTTP `201` tells the sender "your new record was created", while `400` tells them "your request was missing required fields".',
        ],
      },
      syntaxPattern: 'data = request.get_json(silent=True) or {}\nif "host" not in data:\n    return jsonify({"error": "Missing host"}), 400\nreturn jsonify(incident), 201',
      code: `from flask import Flask, request, jsonify

app = Flask(__name__)
INCIDENTS = []

@app.route("/api/v1/webhook/alert", methods=["POST"])
def receive_alert():
    data = request.get_json(silent=True) or {}
    if "host" not in data or "cpu" not in data:
        return jsonify({"error": "Both 'host' and 'cpu' are required"}), 400

    cpu = float(data["cpu"])
    priority = "P1" if cpu >= 90 else "P2" if cpu >= 75 else "P3"
    incident = {
        "ticket_id": f"INC-{1000 + len(INCIDENTS) + 1}",
        "host": data["host"],
        "cpu": cpu,
        "priority": priority,
    }
    INCIDENTS.append(incident)
    return jsonify(incident), 201`,
      lineExplanations: [
        { line: 6, beginner: 'Listens for POST alert messages at /api/v1/webhook/alert.', technical: 'POST-only webhook route.' },
        { line: 8, beginner: 'Reads the incoming JSON safely (falls back to empty {} if invalid).', technical: 'request.get_json(silent=True) prevents crash on broken JSON.' },
        { line: 9, beginner: 'Checks that both "host" and "cpu" arrived—otherwise replies 400 Bad Request.', technical: 'Input validation guard returning HTTP 400.' },
        { line: 13, beginner: 'Picks P1 (>=90%), P2 (>=75%), or P3 based on CPU%.', technical: 'Assigns ticket priority.' },
        { line: 20, beginner: 'Saves the new ticket and replies with 201 Created.', technical: 'Appends ticket to INCIDENTS and returns 201 JSON.', output: '{"ticket_id": "INC-1001", "host": "db-01", "cpu": 94.5, "priority": "P1"}' },
      ],
      expectedOutput: `POST /api/v1/webhook/alert {"host": "db-01", "cpu": 94.5}
-> 201 Created: {"ticket_id": "INC-1001", "host": "db-01", "cpu": 94.5, "priority": "P1"}

POST /api/v1/webhook/alert {"host": "web-01"}
-> 400 Bad Request: {"error": "Both 'host' and 'cpu' are required"}`,
      internalExecution: {
        beginner: 'Flask reads the POST JSON, checks that host and cpu exist (sending 400 if not), picks P1/P2/P3 priority, saves INC-1001, and replies 201 Created.',
        technical: 'POST JSON -> get_json() -> 400 check -> create INC-1001 -> 201 Created.',
      },
      realWorldExample: 'Send test GET and POST JSON payloads right inside the interactive Flask API Simulator (`Try It`).',
      commonMistakes: [
        { mistake: 'Writing `request.json["host"]` before checking if `request.json` is empty', fix: 'Always use `request.get_json(silent=True) or {}` and verify required keys first.' },
      ],
      bestPractices: [
        'Return `400 Bad Request` for incomplete inputs and `201 Created` when a new ticket is saved.',
      ],
      summaryPoints: [
        'Use `POST` endpoints when receiving JSON payloads to create incidents.',
        'Validate incoming keys (`400`) before processing data.',
      ],
      interviewQA: [
        { question: 'What HTTP status code should a webhook endpoint return when a required JSON key is missing?', answer: '`400 Bad Request`, telling the caller their request is missing required fields.' },
      ],
      connectionToNext: 'Now that webhooks create incidents, Module 07 saves server and alert data permanently inside SQLite and SQL Server databases.',
      glossaryTermIds: ['flask-rest-api'],
      sandboxType: 'flask-api',
      architecture: {
        title: 'Monitor Alert -> POST JSON -> Check Fields -> Priority -> 201 Ticket',
        nodes: [
          { id: 'cli', label: 'Monitoring Alert', sublabel: 'POST /webhook/alert', category: 'source', x: 20, y: 110, tooltip: 'Sends JSON alert' },
          { id: 'val', label: 'Input Check', sublabel: 'get_json() + 400 guard', category: 'process', x: 265, y: 110, tooltip: 'Blocks incomplete alerts' },
          { id: 'cls', label: 'Pick Priority', sublabel: 'P1 (>=90) / P2 / P3', category: 'data', x: 515, y: 110, tooltip: 'Creates INC-1001' },
          { id: 'out', label: '201 Created JSON', sublabel: 'Ticket receipt', category: 'output', x: 750, y: 110, tooltip: 'Confirms ticket saved' },
        ],
        edges: [
          { id: 'e1', source: 'cli', target: 'val', label: 'JSON body' },
          { id: 'e2', source: 'val', target: 'cls', label: 'valid input' },
          { id: 'e3', source: 'cls', target: 'out', label: 'HTTP 201' },
        ],
        steps: [
          {
            id: 'wh1',
            title: 'Check Incoming POST JSON Fields',
            activeNodeIds: ['cli', 'val'],
            activeEdgeIds: ['e1'],
            codeLines: [6, 8, 9, 10],
            beginnerNote: 'Reads JSON safely and sends back 400 Bad Request if host or cpu is missing.',
            technicalNote: 'Validates schema before casting float(cpu).',
            variables: { host: '"db-01"', cpu: '94.5' },
          },
          {
            id: 'wh2',
            title: 'Assign Priority & Return 201 Receipt',
            activeNodeIds: ['cls', 'out'],
            activeEdgeIds: ['e2', 'e3'],
            codeLines: [12, 13, 14, 20, 21],
            beginnerNote: 'Gives 94.5% CPU a P1 priority, creates INC-1001, and replies 201 Created.',
            technicalNote: 'Appends ticket to INCIDENTS and returns 201 JSON.',
            variables: { ticket_id: '"INC-1001"', priority: '"P1"', status_code: '201' },
            consoleOutput: '201 Created -> {"ticket_id": "INC-1001", "host": "db-01", "priority": "P1"}',
          },
        ],
      },
      exercises: [
        {
          id: 'ex-m6-webhook-val',
          title: 'Simulate Webhook Payload Validator',
          type: 'code-challenge',
          difficulty: 'Intermediate',
          track: 'Automation',
          prompt: 'Implement `validate_webhook(data)` returning `400` if `host` or `cpu` is missing, else `201` with `priority="P1"` if `cpu >= 90`.',
          starterCode: 'def validate_webhook(data):\n    if not data or "host" not in data or "cpu" not in data:\n        return 400, {"error": "Missing required fields"}\n    prio = "P1" if float(data["cpu"]) >= 90 else "P2"\n    return 201, {"host": data["host"], "priority": prio}\n\nprint(validate_webhook({"host": "db-01", "cpu": 94.5}))\nprint(validate_webhook({"host": "web-01"}))',
          sampleInput: 'Complete alert vs missing cpu payload',
          solutionCode: 'def validate_webhook(data):\n    if not data or "host" not in data or "cpu" not in data:\n        return 400, {"error": "Missing required fields"}\n    prio = "P1" if float(data["cpu"]) >= 90 else "P2"\n    return 201, {"host": data["host"], "priority": prio}\n\nprint(validate_webhook({"host": "db-01", "cpu": 94.5}))\nprint(validate_webhook({"host": "web-01"}))',
          correctAnswer: "(201, {'host': 'db-01', 'priority': 'P1'})\n(400, {'error': 'Missing required fields'})",
          hint: 'Check `"host" not in data or "cpu" not in data` first.',
          explanation: 'Early input validation returns clean HTTP 400 responses before processing.',
          expectedOutput: "(201, {'host': 'db-01', 'priority': 'P1'})\n(400, {'error': 'Missing required fields'})",
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-m6-1',
      kind: 'mcq',
      difficulty: 'Intermediate',
      track: 'Automation',
      question: 'Which HTTP status code properly indicates that a `POST` webhook created a new incident record?',
      options: ['201 Created', '204 No Content', '400 Bad Request', '404 Not Found'],
      correctIndex: 0,
      beginnerExplanation: '`201 Created` tells callers a new resource (such as `INC-1001`) was created successfully.',
      technicalExplanation: 'RFC HTTP semantics specify `201` for successful resource creation.',
    },
    {
      id: 'q-m6-2',
      kind: 'fill-blank',
      difficulty: 'Intermediate',
      track: 'Automation',
      question: 'Inside a Flask handler, use `request.______(silent=True)` to safely parse incoming JSON without raising a BadRequest exception.',
      options: ['get_json', 'parse_json', 'read_body', 'load_dict'],
      correctIndex: 0,
      fillBlankAnswer: 'get_json',
      beginnerExplanation: '`request.get_json(silent=True)` returns `None` if the request body is invalid JSON instead of throwing an error.',
      technicalExplanation: 'Werkzeug `Request.get_json(silent=True)` returns `None` cleanly on parse failure.',
    },
  ],
};
