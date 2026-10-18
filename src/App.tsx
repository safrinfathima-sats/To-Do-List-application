import React, { useState, useEffect } from 'react';
import { Task } from './types';
import { INITIAL_TASKS } from './data/initialTasks';
import { Header } from './components/Header';
import { StatsDashboard } from './components/StatsDashboard';
import { TaskList } from './components/TaskList';
import { TaskModal } from './components/TaskModal';
import { CsvModal } from './components/CsvModal';
import { OriginalChartsModal } from './components/OriginalChartsModal';
import { 
  CheckCircle2, 
  Sparkles, 
  Plus, 
  FileText, 
  Download, 
  Database,
  ArrowRight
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

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [isOriginalChartsModalOpen, setIsOriginalChartsModalOpen] = useState(false);

  // Persist tasks in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks', e);
    }
  }, [tasks]);

  // Task actions
  const handleToggleStatus = (taskId: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          const nextCompleted = t.completed === 'Yes' ? 'No' : 'Yes';
          return { ...t, completed: nextCompleted };
        }
        return t;
      })
    );
  };

  const handleSaveTask = (taskData: Omit<Task, 'id'> & { id?: string }) => {
    if (taskData.id) {
      // Edit
      setTasks(prev =>
        prev.map(t => (t.id === taskData.id ? { ...t, ...taskData } as Task : t))
      );
    } else {
      // Add
      const newTask: Task = {
        ...taskData,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      };
      setTasks(prev => [newTask, ...prev]);
    }
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleDeleteMultiple = (taskIds: string[]) => {
    const idSet = new Set(taskIds);
    setTasks(prev => prev.filter(t => !idSet.has(t.id)));
  };

  const handleCompleteMultiple = (taskIds: string[]) => {
    const idSet = new Set(taskIds);
    setTasks(prev =>
      prev.map(t => (idSet.has(t.id) ? { ...t, completed: 'Yes' } : t))
    );
  };

  const handleImportTasks = (newTasks: Task[], mode: 'replace' | 'append') => {
    if (mode === 'replace') {
      setTasks(newTasks);
    } else {
      // Append while avoiding exact duplicate IDs
      setTasks(prev => [...newTasks, ...prev]);
    }
  };

  const handleResetToDefault = () => {
    setTasks(INITIAL_TASKS);
    setSelectedCategoryFilter('All');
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
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        totalTasks={tasks.length}
        completedTasks={completedCount}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Banner with brief context & Quick Stats */}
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

                <div className="text-xs text-slate-500 hidden sm:block">
                  Synced with in-memory &amp; CSV format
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
            <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 text-xs font-semibold backdrop-blur-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  Data Science &amp; Task Patterns
                </div>
                <h2 className="text-xl font-bold tracking-tight">Interactive Analytics &amp; Visualizations</h2>
                <p className="text-xs text-indigo-200 max-w-xl">
                  Inspect task distributions across categories (College, Tuition, Personal) and completion velocity. Equivalent to the Python pandas + matplotlib pipeline.
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setIsOriginalChartsModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm border border-white/20 transition flex items-center gap-2"
                >
                  View Original Static Plots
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
            <span>Rewritten from Python (pandas + matplotlib) to modern React SPA</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsCsvModalOpen(true)}
              className="hover:text-indigo-600 transition flex items-center gap-1"
            >
              <Download className="w-3 h-3" />
              Download tasks.csv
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
    </div>
  );
}

export default App;
