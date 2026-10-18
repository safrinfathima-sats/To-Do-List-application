import React from 'react';
import { 
  CheckSquare, 
  Plus, 
  FileSpreadsheet, 
  Image as ImageIcon, 
  BarChart2, 
  ListTodo,
  Terminal,
  Sparkles
} from 'lucide-react';

interface HeaderProps {
  onAddTask: () => void;
  onOpenCsvModal: () => void;
  onOpenOriginalCharts: () => void;
  onOpenPythonScriptModal: () => void;
  currentTab: 'tasks' | 'analytics';
  setCurrentTab: (tab: 'tasks' | 'analytics') => void;
  totalTasks: number;
  completedTasks: number;
}

export const Header: React.FC<HeaderProps> = ({
  onAddTask,
  onOpenCsvModal,
  onOpenOriginalCharts,
  onOpenPythonScriptModal,
  currentTab,
  setCurrentTab,
  totalTasks,
  completedTasks,
}) => {
  return (
    <header className="bg-white border-b border-slate-200/90 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between py-3.5 gap-3">
          {/* Logo & App Info */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <CheckSquare className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                  Smart Categorized To-Do
                </h1>
                <span className="bg-amber-50 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                  <Terminal className="w-2.5 h-2.5" />
                  Python + React
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Backed by <code className="font-mono text-indigo-600 font-semibold">todo_list_full_project.py</code> &amp; <code className="font-mono text-emerald-600 font-semibold">tasks.csv</code>
              </p>
            </div>
          </div>

          {/* Navigation Tabs & Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {/* View switcher tabs */}
            <div className="flex items-center p-1 bg-slate-100/90 rounded-xl border border-slate-200/80 text-xs font-semibold">
              <button
                onClick={() => setCurrentTab('tasks')}
                className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                  currentTab === 'tasks'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ListTodo className="w-3.5 h-3.5" />
                <span>Tasks</span>
              </button>
              <button
                onClick={() => setCurrentTab('analytics')}
                className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                  currentTab === 'analytics'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Analytics</span>
              </button>
            </div>

            {/* Python Script Button */}
            <button
              onClick={onOpenPythonScriptModal}
              title="Inspect original Python backend file (todo_list_full_project.py)"
              className="px-2.5 py-1.5 rounded-xl border border-amber-200 bg-amber-50/60 hover:bg-amber-100/70 text-amber-900 text-xs font-semibold transition flex items-center gap-1.5"
            >
              <Terminal className="w-3.5 h-3.5 text-amber-600" />
              <span>Python .py</span>
            </button>

            {/* Original Python Charts Button */}
            <button
              onClick={onOpenOriginalCharts}
              title="View original matplotlib generated chart artifacts"
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition flex items-center gap-1.5"
            >
              <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
              <span>Plots</span>
            </button>

            {/* CSV Modal Button */}
            <button
              onClick={onOpenCsvModal}
              title="Export or Import tasks.csv"
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>CSV</span>
            </button>

            {/* Add Task Button */}
            <button
              onClick={onAddTask}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
