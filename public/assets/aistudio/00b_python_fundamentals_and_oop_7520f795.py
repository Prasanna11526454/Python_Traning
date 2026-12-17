"""
================================================================================
MODULE 00B: DETAILED INTRODUCTION TO PYTHON & OBJECT-ORIENTED PROGRAMMING
================================================================================
Topics Covered:
1. Variables, Data Types & Basic Operators
2. Control Flow Statements (if/elif/else, ternary, for/while loops, break/continue)
3. Core Data Structures:
   - Lists (Mutable sequences)
   - Tuples (Immutable sequences & unpacking)
   - Sets (Unique collections & set operations)
   - Dictionaries (Key-value pairs & comprehensions)
4. Functions (Parameters, defaults, *args, **kwargs, return values, lambda)
5. Object-Oriented Programming (Classes, __init__, encapsulation, inheritance,
   polymorphism, and dunder methods)
================================================================================
"""


# ==============================================================================
# 1. VARIABLES, DATA TYPES & BASIC OPERATORS
# ==============================================================================
def demo_variables_and_types():
    print("\n--- 1. VARIABLES & DATA TYPES ---")
    
    employee_name = "Aarav Sharma"   # str (String)
    employee_age = 29                # int (Integer)
    hourly_rate = 45.50              # float (Floating-point number)
    is_full_time = True              # bool (Boolean)

    # Dynamic typing and f-string formatting
    print(f"Name: {employee_name} ({type(employee_name).__name__})")
    print(f"Age: {employee_age}, Rate: ${hourly_rate:.2f}, Full-Time: {is_full_time}")

    # Arithmetic operators
    hours_worked = 42
    regular_pay = 40 * hourly_rate
    overtime_hours = hours_worked - 40
    overtime_pay = overtime_hours * (hourly_rate * 1.5)
    total_pay = regular_pay + overtime_pay
    print(f"Total Weekly Pay (with {overtime_hours}h overtime): ${total_pay:.2f}")


# ==============================================================================
# 2. CONTROL FLOW STATEMENTS
# ==============================================================================
def demo_control_flow():
    print("\n--- 2. CONTROL FLOW STATEMENTS ---")

    # 2A. Conditional Statements (if / elif / else)
    performance_score = 88

    if performance_score >= 90:
        rating = "Exceeds Expectations"
    elif performance_score >= 75:
        rating = "Meets Expectations"
    elif performance_score >= 60:
        rating = "Needs Improvement"
    else:
        rating = "Unsatisfactory"

    print(f"Score: {performance_score} -> Rating: {rating}")

    # Ternary (Inline) Conditional Expression
    bonus_eligible = "Yes" if performance_score >= 80 else "No"
    print(f"Bonus Eligible: {bonus_eligible}")

    # 2B. For Loops with enumerate(), continue, and break
    tasks = ["Setup Environment", "Clean Data", "SKIP_AUDIT", "Generate Report", "STOP_HERE", "Deploy"]
    print("\nProcessing Tasks:")
    for index, task in enumerate(tasks, start=1):
        if task.startswith("SKIP"):
            print(f"  [{index}] Skipping: {task}")
            continue  # Jump to next iteration
        if task == "STOP_HERE":
            print(f"  [{index}] Halting execution at: {task}")
            break     # Exit the loop completely
        print(f"  [{index}] Completed: {task}")

    # 2C. While Loops
    retry_attempts = 0
    max_retries = 3
    while retry_attempts < max_retries:
        retry_attempts += 1
        print(f"Connection attempt {retry_attempts}/{max_retries}...")


# ==============================================================================
# 3. CORE DATA STRUCTURES (LISTS, TUPLES, SETS, DICTIONARIES)
# ==============================================================================
def demo_data_structures():
    print("\n--- 3. CORE DATA STRUCTURES ---")

    # 3A. LISTS: Ordered, mutable, allows duplicates
    departments = ["Engineering", "Sales", "Marketing"]
    departments.append("Finance")
    departments.insert(1, "HR")
    print(f"List (Mutable): {departments}")

    # 3B. TUPLES: Ordered, IMMUTABLE, allows duplicates (great for fixed records)
    server_config = ("192.168.1.10", 5432, "prod_db")
    # Tuple Unpacking
    host, port, db_name = server_config
    print(f"Tuple Unpacked -> Host: {host}, Port: {port}, DB: {db_name}")
    # Note: server_config[1] = 3306 would raise a TypeError because tuples are immutable

    # 3C. SETS: Unordered, mutable, NO DUPLICATES, fast membership checks
    skills_team_a = {"Python", "SQL", "Docker", "Python"}  # Duplicate 'Python' auto-removed
    skills_team_b = {"SQL", "AWS", "Kubernetes", "Docker"}

    print(f"Set A (Unique): {skills_team_a}")
    print(f"Union (All skills): {skills_team_a | skills_team_b}")
    print(f"Intersection (Common skills): {skills_team_a & skills_team_b}")
    print(f"Difference (Only in Team A): {skills_team_a - skills_team_b}")

    # 3D. DICTIONARIES: Key-Value pairs, fast lookup by key
    employee_profile = {
        "id": 1042,
        "name": "Priya Nair",
        "role": "Data Engineer",
        "skills": ["Python", "SQL", "Spark"]
    }

    # Updating and adding keys
    employee_profile["location"] = "Hyderabad"
    employee_profile["role"] = "Senior Data Engineer"

    # Safe lookup with .get() avoids KeyError if key doesn't exist
    department = employee_profile.get("department", "Not Assigned")
    print(f"Dict Lookup -> Name: {employee_profile['name']}, Dept: {department}")

    # Iterating over key-value pairs
    print("Employee Profile Details:")
    for key, value in employee_profile.items():
        print(f"  {key}: {value}")

    # Dictionary Comprehension
    numbers = [1, 2, 3, 4, 5]
    squares_map = {n: n ** 2 for n in numbers}
    print(f"Dict Comprehension (Squares): {squares_map}")


# ==============================================================================
# 4. FUNCTIONS
# ==============================================================================
def calculate_invoice(client_name, *item_prices, tax_rate=0.18, **metadata):
    """
    Demonstrates:
    - Positional parameter: client_name
    - Arbitrary positional args (*args): item_prices (collected as a tuple)
    - Default keyword parameter: tax_rate
    - Arbitrary keyword args (**kwargs): metadata (collected as a dict)
    """
    subtotal = sum(item_prices)
    tax_amount = subtotal * tax_rate
    grand_total = subtotal + tax_amount

    return {
        "client": client_name,
        "item_count": len(item_prices),
        "subtotal": round(subtotal, 2),
        "tax": round(tax_amount, 2),
        "total": round(grand_total, 2),
        "metadata": metadata
    }


def demo_functions():
    print("\n--- 4. FUNCTIONS ---")

    invoice = calculate_invoice(
        "Acme Corp",
        150.00, 299.50, 75.00,
        tax_rate=0.18,
        currency="USD",
        issued_by="BillingBot"
    )
    print(f"Generated Invoice: {invoice}")

    # Lambda (Anonymous) Functions for inline sorting
    products = [
        ("Laptop", 1200),
        ("Mouse", 25),
        ("Monitor", 350)
    ]
    sorted_by_price = sorted(products, key=lambda item: item[1])
    print(f"Sorted Products (via lambda): {sorted_by_price}")


# ==============================================================================
# 5. OBJECT-ORIENTED PROGRAMMING (OOP)
# ==============================================================================
class BankAccount:
    """Base class demonstrating encapsulation, methods, and dunder methods."""

    # Class attribute shared across all instances
    bank_name = "Global Trust Bank"

    def __init__(self, account_holder, initial_balance=0.0):
        self.account_holder = account_holder
        # Protected attribute convention (single underscore) for encapsulation
        self._balance = float(initial_balance)

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit amount must be positive.")
        self._balance += amount
        print(f"[{self.account_holder}] Deposited ${amount:.2f}. New Balance: ${self._balance:.2f}")

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("Withdrawal amount must be positive.")
        if amount > self._balance:
            print(f"[{self.account_holder}] Insufficient funds for ${amount:.2f} withdrawal.")
            return False
        self._balance -= amount
        print(f"[{self.account_holder}] Withdrew ${amount:.2f}. New Balance: ${self._balance:.2f}")
        return True

    def get_balance(self):
        return self._balance

    def __str__(self):
        """Dunder method controlling user-friendly print() output."""
        return f"{self.bank_name} | Holder: {self.account_holder} | Balance: ${self._balance:.2f}"


class SavingsAccount(BankAccount):
    """Child class demonstrating Inheritance and Method Overriding (Polymorphism)."""

    def __init__(self, account_holder, initial_balance=0.0, interest_rate=0.04, min_balance=500.0):
        # Call parent constructor using super()
        super().__init__(account_holder, initial_balance)
        self.interest_rate = interest_rate
        self.min_balance = min_balance

    def apply_annual_interest(self):
        interest = self._balance * self.interest_rate
        self.deposit(interest)
        print(f"[{self.account_holder}] Applied {self.interest_rate * 100:.1f}% annual interest.")

    def withdraw(self, amount):
        """Override parent withdraw() to enforce minimum balance rule."""
        if (self._balance - amount) < self.min_balance:
            print(
                f"[{self.account_holder}] Denied: Withdrawal of ${amount:.2f} breaches "
                f"minimum balance of ${self.min_balance:.2f}."
            )
            return False
        return super().withdraw(amount)


def demo_oop():
    print("\n--- 5. OBJECT-ORIENTED PROGRAMMING (OOP) ---")

    # Instantiate base class
    checking = BankAccount("Rohan Verma", 1000.00)
    print(checking)
    checking.deposit(250.00)
    checking.withdraw(400.00)

    print()

    # Instantiate child class
    savings = SavingsAccount("Ananya Rao", initial_balance=2000.00, interest_rate=0.05, min_balance=500.00)
    print(savings)
    savings.apply_annual_interest()
    savings.withdraw(1800.00)  # Denied due to overridden withdraw() min_balance check
    savings.withdraw(1000.00)  # Allowed


# ==============================================================================
# MAIN EXECUTION ENTRY POINT
# ==============================================================================
if __name__ == "__main__":
    demo_variables_and_types()
    demo_control_flow()
    demo_data_structures()
    demo_functions()
    demo_oop()
