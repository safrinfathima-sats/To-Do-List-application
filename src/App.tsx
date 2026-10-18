import React, { useState, useEffect, useCallback } from 'react';
import { Task } from './types';
import { INITIAL_TASKS } from './data/initialTasks';
import { Header } from './components/Header';
import { StatsDashboard } from './components/StatsDashboard';
import { TaskList } from './components/TaskList';
import { TaskModal } from './components/TaskModal';
import { CsvModal } from './components/CsvModal';
import { OriginalChartsModal } from './components/OriginalChartsModal';
import { PythonScriptModal } from './components/PythonScriptModal';
import { 
  Sparkles, 
  Terminal, 
  ArrowRight, 
  Database,
  CheckCircle2,
  FileCode2
} from 'lucide-react';

const STORAGE_KEY = 'smart_todo_tasks_v1';

export function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load tasks from localStorage', e);
    }
    return INITIAL_TASKS;
  });

  const [currentTab, setCurrentTab] = useState<'tasks' | 'analytics'>('tasks');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  const [serverSynced, setServerSynced] = useState<boolean>(false);

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [isOriginalChartsModalOpen, setIsOriginalChartsModalOpen] = useState(false);
  const [isPythonScriptModalOpen, setIsPythonScriptModalOpen] = useState(false);

  // Load from backend /api/tasks (which reads tasks.csv)
  const fetchTasksFromServer = useCallback(async () => {
    try {
      const res = await fetch('/api/tasks');
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.tasks) && data.tasks.length > 0) {
          setTasks(data.tasks);
          setServerSynced(true);
          return;
        }
      }
    } catch (e) {
      // Backend api might not be available in static build, fallback to localStorage
      console.log('Using local client state for tasks');
    }
  }, []);

  useEffect(() => {
    fetchTasksFromServer();
  }, [fetchTasksFromServer]);

  // Persist tasks in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks', e);
    }
  }, [tasks]);

  // Toggle task status
  const handleToggleStatus = async (taskId: string) => {
    const target = tasks.find(t => t.id === taskId);
    if (!target) return;
    const nextCompleted = target.completed === 'Yes' ? 'No' : 'Yes';

    // Optimistic UI update
    setTasks(prev =>
      prev.map(t => (t.id === taskId ? { ...t, completed: nextCompleted } : t))
    );

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: nextCompleted }),
      });
    } catch (e) {
      // silently keep optimistic state
    }
  };

  // Save (create or update) task
  const handleSaveTask = async (taskData: Omit<Task, 'id'> & { id?: string }) => {
    if (taskData.id) {
      // Edit
      setTasks(prev =>
        prev.map(t => (t.id === taskData.id ? { ...t, ...taskData } as Task : t))
      );
      try {
        await fetch(`/api/tasks/${taskData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskData),
        });
      } catch (e) {}
    } else {
      // Add
      const newTask: Task = {
        ...taskData,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      };
      setTasks(prev => [newTask, ...prev]);
      try {
        await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTask),
        });
      } catch (e) {}
    }
  };

  // Delete single task
  const handleDeleteTask = async (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    try {
      await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
    } catch (e) {}
  };

  // Bulk delete
  const handleDeleteMultiple = async (taskIds: string[]) => {
    const idSet = new Set(taskIds);
    setTasks(prev => prev.filter(t => !idSet.has(t.id)));
    try {
      await fetch('/api/tasks/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: taskIds }),
      });
    } catch (e) {}
  };

  // Bulk complete
  const handleCompleteMultiple = async (taskIds: string[]) => {
    const idSet = new Set(taskIds);
    setTasks(prev =>
      prev.map(t => (idSet.has(t.id) ? { ...t, completed: 'Yes' } : t))
    );
    try {
      await fetch('/api/tasks/bulk-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: taskIds }),
      });
    } catch (e) {}
  };

  // CSV Import
  const handleImportTasks = async (newTasks: Task[], mode: 'replace' | 'append') => {
    if (mode === 'replace') {
      setTasks(newTasks);
    } else {
      setTasks(prev => [...newTasks, ...prev]);
    }
    try {
      await fetch('/api/tasks/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: newTasks, mode }),
      });
    } catch (e) {}
  };

  // Reset to default
  const handleResetToDefault = async () => {
    setTasks(INITIAL_TASKS);
    setSelectedCategoryFilter('All');
    try {
      await fetch('/api/tasks/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: INITIAL_TASKS, mode: 'replace' }),
      });
    } catch (e) {}
  };

  const openNewTaskModal = () => {
    setTaskToEdit(null);
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (task: Task) => {
    setTaskToEdit(task);
    setIsTaskModalOpen(true);
  };

  const existingCategories = Array.from(new Set(tasks.map(t => t.category))).filter(Boolean);
  const completedCount = tasks.filter(t => t.completed === 'Yes').length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* App Header */}
      <Header
        onAddTask={openNewTaskModal}
        onOpenCsvModal={() => setIsCsvModalOpen(true)}
        onOpenOriginalCharts={() => setIsOriginalChartsModalOpen(true)}
        onOpenPythonScriptModal={() => setIsPythonScriptModalOpen(true)}
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        totalTasks={tasks.length}
        completedTasks={completedCount}
      />

      {/* Backend & Architecture Status Banner */}
      <div className="bg-amber-500/10 border-b border-amber-200/60 px-4 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between text-xs gap-2">
          <div className="flex items-center gap-2 text-amber-950 font-medium">
            <Terminal className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <span>
              <strong>Python Backend Status:</strong> <code className="font-mono text-amber-800">todo_list_full_project.py</code> is preserved in root. Shared database: <code className="font-mono text-amber-800">tasks.csv</code>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPythonScriptModalOpen(true)}
              className="text-amber-800 hover:text-amber-950 font-semibold underline flex items-center gap-1 text-[11px]"
            >
              <FileCode2 className="w-3 h-3" /> View original Python code
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {currentTab === 'tasks' && (
          <div className="space-y-6">
            <StatsDashboard
              tasks={tasks}
              onSelectCategory={(cat) => setSelectedCategoryFilter(cat)}
              onOpenOriginalCharts={() => setIsOriginalChartsModalOpen(true)}
            />

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-800">Task Records</h2>
                  {selectedCategoryFilter !== 'All' && (
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full font-semibold border border-indigo-100 flex items-center gap-1">
                      Filtered: {selectedCategoryFilter}
                      <button
                        onClick={() => setSelectedCategoryFilter('All')}
                        className="ml-1 hover:text-indigo-900"
                      >
                        &times;
                      </button>
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-500 flex items-center gap-1.5 hidden sm:flex">
                  <Database className="w-3 h-3 text-emerald-600" />
                  Synced with <code className="font-mono text-slate-700">tasks.csv</code>
                </div>
              </div>

              <TaskList
                tasks={tasks}
                onToggleStatus={handleToggleStatus}
                onEditTask={openEditTaskModal}
                onDeleteTask={handleDeleteTask}
                onDeleteMultiple={handleDeleteMultiple}
                onCompleteMultiple={handleCompleteMultiple}
                onAddNewTask={openNewTaskModal}
                selectedCategoryFilter={selectedCategoryFilter}
                setSelectedCategoryFilter={setSelectedCategoryFilter}
              />
            </div>
          </div>
        )}

        {currentTab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 text-xs font-semibold backdrop-blur-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  Data Science &amp; Task Patterns
                </div>
                <h2 className="text-xl font-bold tracking-tight">Interactive Analytics &amp; Visualizations</h2>
                <p className="text-xs text-indigo-200 max-w-xl">
                  Inspect task distributions across categories (College, Tuition, Personal) and completion ratios. Mirrors the calculations from <code className="font-mono text-indigo-100">todo_list_full_project.py</code> using Pandas and Matplotlib.
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setIsPythonScriptModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-semibold backdrop-blur-sm border border-amber-400/30 transition flex items-center gap-1.5"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  Inspect Python Script
                </button>
                <button
                  onClick={() => setIsOriginalChartsModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm border border-white/20 transition flex items-center gap-1.5"
                >
                  Original Plots
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <StatsDashboard
              tasks={tasks}
              onSelectCategory={(cat) => {
                setSelectedCategoryFilter(cat);
                setCurrentTab('tasks');
              }}
              onOpenOriginalCharts={() => setIsOriginalChartsModalOpen(true)}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Smart Categorized To-Do List</span>
            <span>&bull;</span>
            <span className="font-mono text-[11px]">todo_list_full_project.py preserved in root</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsPythonScriptModalOpen(true)}
              className="hover:text-indigo-600 transition flex items-center gap-1"
            >
              <Terminal className="w-3 h-3" />
              Python Script
            </button>
            <button
              onClick={() => setIsCsvModalOpen(true)}
              className="hover:text-indigo-600 transition flex items-center gap-1"
            >
              CSV Sync
            </button>
            <button
              onClick={handleResetToDefault}
              className="hover:text-indigo-600 transition"
            >
              Reset Data
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        initialTask={taskToEdit}
        existingCategories={existingCategories}
      />

      <CsvModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        tasks={tasks}
        onImportTasks={handleImportTasks}
        onResetToDefault={handleResetToDefault}
      />

      <OriginalChartsModal
        isOpen={isOriginalChartsModalOpen}
        onClose={() => setIsOriginalChartsModalOpen(false)}
      />

      <PythonScriptModal
        isOpen={isPythonScriptModalOpen}
        onClose={() => setIsPythonScriptModalOpen(false)}
      />
    </div>
  );
}

export default App;
