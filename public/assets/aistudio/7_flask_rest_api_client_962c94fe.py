import flask, requests

def main():
    response = requests.get(
        "http://localhost:5000/api/tasks/1"
    )

    task = response.json()
    print(task)

if __name__ == "__main__":
    main()