
# ✅ Todo List Data Project
# File: todo_list_data_project/main.py

import pandas as pd
import matplotlib.pyplot as plt
from datetime import datetime
import os

# 📁 File to store tasks
FILE_NAME = "tasks.csv"

# 🔧 Create the CSV if it doesn't exist
def initialize_csv():
    if not os.path.exists(FILE_NAME):
        df = pd.DataFrame(columns=["Task Name", "Category", "Priority", "Due Date", "Completed"])
        df.to_csv(FILE_NAME, index=False)

# ✅ Load tasks from CSV
def load_tasks():
    return pd.read_csv(FILE_NAME)

# 💾 Save tasks to CSV
def save_tasks(df):
    df.to_csv(FILE_NAME, index=False)

# ➕ Add a new task
def add_task():
    task_name = input("Enter task name: ")
    category = input("Enter category (e.g., College, Tuition, Personal): ")
    priority = input("Enter priority (High, Medium, Low): ")
    due_date = input("Enter due date (YYYY-MM-DD): ")
    completed = "No"
    df = load_tasks()
    new_task = pd.DataFrame([[task_name, category, priority, due_date, completed]],
                            columns=["Task Name", "Category", "Priority", "Due Date", "Completed"])
    df = pd.concat([df, new_task], ignore_index=True)
    save_tasks(df)
    print("✅ Task added successfully!")

# ✅ Mark task as done
def mark_task_done():
    df = load_tasks()
    print(df[["Task Name", "Completed"]])
    index = int(input("Enter the index of the task to mark as done: "))
    if 0 <= index < len(df):
        df.at[index, "Completed"] = "Yes"
        save_tasks(df)
        print("✅ Task marked as completed!")
    else:
        print("❌ Invalid index.")

# 📋 View all tasks
def view_tasks():
    df = load_tasks()
    if df.empty:
        print("📭 No tasks found.")
    else:
        print("\n📋 Your Tasks:")
        print(df)

# 📊 Generate and show statistics
def show_stats():
    df = load_tasks()
    if df.empty:
        print("📭 No data available for statistics.")
        return

    # Bar chart: Tasks per category
    category_counts = df["Category"].value_counts()
    category_counts.plot(kind="bar", title="Tasks per Category")
    plt.xlabel("Category")
    plt.ylabel("Number of Tasks")
    plt.tight_layout()
    plt.savefig("tasks_per_category.png")
    plt.close()

    # Pie chart: Completed vs Pending
    status_counts = df["Completed"].value_counts()
    status_counts.plot(kind="pie", autopct="%1.1f%%", title="Task Completion Status")
    plt.ylabel("")
    plt.tight_layout()
    plt.savefig("task_completion_status.png")
    plt.close()

    print("📊 Stats saved as 'tasks_per_category.png' and 'task_completion_status.png'")

# 🏁 Main program loop
def main():
    initialize_csv()
    while True:
        print("\n==== Smart Categorized To-Do List ====")
        print("1. Add New Task")
        print("2. Mark Task as Done")
        print("3. View All Tasks")
        print("4. View Stats")
        print("5. Exit")
        choice = input("Choose an option (1-5): ")

        if choice == "1":
            add_task()
        elif choice == "2":
            mark_task_done()
        elif choice == "3":
            view_tasks()
        elif choice == "4":
            show_stats()
        elif choice == "5":
            print("👋 Exiting... Bye!")
            break
        else:
            print("❌ Invalid choice. Try again.")

if __name__ == "__main__":
    main()
