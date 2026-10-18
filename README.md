# Smart Categorized To-Do List Application

A modern, responsive React web application rewritten from the original Python (`pandas` + `matplotlib`) CLI to-do data project. It preserves all original business logic, categorization, priority levels, CSV data models, and analytical statistics while providing an interactive user interface.

## 🚀 Features

- **Categorized Task Management**: Organize tasks under categories like *College*, *Tuition*, *Personal*, *Study*, *Work*, or custom user-defined categories.
- **Priority & Due Date Tracking**: Assign High, Medium, or Low priorities with visual indicators and due date overdue warnings.
- **Completion Tracking**: Seamlessly toggle between Completed ("Yes") and Pending ("No") with live progress updates.
- **Interactive Data Analytics**:
  - **Tasks per Category**: Real-time bar chart reflecting task volume and completion rate per category (replaces `tasks_per_category.png`).
  - **Task Completion Status**: Interactive donut / pie chart displaying the ratio of completed vs pending tasks (replaces `task_completion_status.png`).
  - **Priority Breakdown**: High, Medium, and Low distribution.
- **Full CSV Support (`tasks.csv` / `todo_list.csv`)**:
  - Export active tasks directly to standard `tasks.csv` matching the original format: `Task Name,Category,Priority,Due Date,Completed`.
  - Import CSV files via drag-and-drop or copy-paste with preview and verification.
  - Reset to original default sample dataset anytime.
- **Original Artifact Viewer**: View the original Python Matplotlib generated chart images side-by-side with dynamic interactive charts.
- **Local Persistence**: Automatic synchronization with browser `localStorage`.

## 🛠️ Tech Stack

- **Framework**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Dev Server**: Vite running on port 3000

## 🏃 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```
