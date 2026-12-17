"""
Module 5: Building a REST API using Flask
Topics covered:
- Creating Flask routes (GET, POST, DELETE)
- Handling JSON payloads and HTTP status codes (200, 201, 400, 404)
- Running a local development server

How to run:
    python 04_flask_rest_api_server.py
Server will start at: http://127.0.0.1:5000
"""

from flask import Flask, jsonify, request

app = Flask(__name__)

# In-memory database for training demonstration
tasks = [
    {"id": 1, "title": "Set up Python virtual environment", "completed": True},
    {"id": 2, "title": "Build Pandas Excel automation script", "completed": False},
]


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to the Python Training REST API!",
        "endpoints": {
            "GET /api/tasks": "List all tasks",
            "GET /api/tasks/<id>": "Get a single task by ID",
            "POST /api/tasks": "Create a new task (JSON body: {'title': '...'})",
            "DELETE /api/tasks/<id>": "Delete a task by ID"
        }
    }), 200


@app.route("/api/tasks", methods=["GET"])
def get_tasks():
    return jsonify({"count": len(tasks), "tasks": tasks}), 200


@app.route("/api/tasks/<int:task_id>", methods=["GET"])
def get_task(task_id: int):
    task = next((t for t in tasks if t["id"] == task_id), None)
    if not task:
        return jsonify({"error": f"Task with ID {task_id} not found"}), 404
    return jsonify(task), 200


@app.route("/api/post_tasks", methods=["POST"])
def create_task():
    data = request.get_json()
    if not data or "title" not in data:
        return jsonify({"error": "Request body must contain 'title'"}), 400

    new_id = max((t["id"] for t in tasks), default=0) + 1
    new_task = {
        "id": new_id,
        "title": data["title"],
        "completed": data.get("completed", False)
    }
    tasks.append(new_task)
    return jsonify(new_task), 201


@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id: int):
    global tasks
    task = next((t for t in tasks if t["id"] == task_id), None)
    if not task:
        return jsonify({"error": f"Task with ID {task_id} not found"}), 404

    tasks = [t for t in tasks if t["id"] != task_id]
    return jsonify({"message": f"Task {task_id} deleted successfully"}), 200


if __name__ == "__main__":
    print("Starting Flask API Server on http://127.0.0.1:5000 ...")
    app.run(debug=True, port=5000)
