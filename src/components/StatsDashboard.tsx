import React, { useMemo } from 'react';
import { Task } from '../types';
import { 
  CheckCircle2, 
  Clock, 
  ListTodo, 
  TrendingUp, 
  BarChart3, 
  PieChart as PieIcon, 
  AlertCircle,
  FolderKanban
} from 'lucide-react';

interface StatsDashboardProps {
  tasks: Task[];
  onSelectCategory?: (category: string) => void;
  onOpenOriginalCharts?: () => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ 
  tasks, 
  onSelectCategory,
  onOpenOriginalCharts 
}) => {
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed === 'Yes').length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Category breakdown
    const categoryCounts: Record<string, { total: number; completed: number }> = {};
    tasks.forEach(t => {
      const cat = t.category || 'Uncategorized';
      if (!categoryCounts[cat]) {
        categoryCounts[cat] = { total: 0, completed: 0 };
      }
      categoryCounts[cat].total += 1;
      if (t.completed === 'Yes') {
        categoryCounts[cat].completed += 1;
      }
    });

    const categoryEntries = Object.entries(categoryCounts).sort((a, b) => b[1].total - a[1].total);
    const topCategory = categoryEntries.length > 0 ? categoryEntries[0][0] : 'None';
    const maxCategoryCount = categoryEntries.length > 0 ? Math.max(...categoryEntries.map(e => e[1].total)) : 1;

    // Priority breakdown
    const priorityCounts = {
      High: tasks.filter(t => t.priority === 'High').length,
      Medium: tasks.filter(t => t.priority === 'Medium').length,
      Low: tasks.filter(t => t.priority === 'Low').length,
    };

    const highPending = tasks.filter(t => t.priority === 'High' && t.completed === 'No').length;

    return {
      total,
      completed,
      pending,
      completionRate,
      categoryCounts: categoryEntries,
      topCategory,
      maxCategoryCount,
      priorityCounts,
      highPending
    };
  }, [tasks]);

  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
          <BarChart3 className="w-6 h-6" />
        </div>
        <h3 className="font-semibold text-slate-700">No Task Statistics Available</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Add tasks or import a CSV file to view real-time category distributions and completion metrics.
        </p>
      </div>
    );
  }

  // Calculate SVG pie slice coordinates for Task Completion
  const completedPct = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;
  const pendingPct = 100 - completedPct;

  // Donut chart stroke dash calculation (circumference = 2 * pi * 40 = 251.32)
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const completedStroke = (completedPct / 100) * circumference;
  const pendingStroke = circumference - completedStroke;

  return (
    <div className="space-y-6">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Total Tasks</span>
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <ListTodo className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-800 tracking-tight">{stats.total}</span>
            <span className="text-[11px] text-slate-400 font-medium">items</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Completed</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-600 tracking-tight">{stats.completed}</span>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
              {stats.completionRate}%
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Pending</span>
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-amber-600 tracking-tight">{stats.pending}</span>
            <span className="text-[11px] text-slate-400 font-medium">to do</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Top Category</span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-slate-800 truncate" title={stats.topCategory}>
              {stats.topCategory}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Urgent Pending</span>
            <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-rose-600 tracking-tight">{stats.highPending}</span>
            <span className="text-[11px] text-rose-500 font-medium">high priority</span>
          </div>
        </div>
      </div>

      {/* Visual Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Tasks per Category (Equivalent of tasks_per_category.png) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Tasks per Category</h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Distribution across categories (replaces Python <code className="text-indigo-600 font-mono text-[11px]">tasks_per_category.png</code>)
              </p>
            </div>
            {onOpenOriginalCharts && (
              <button
                onClick={onOpenOriginalCharts}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium hover:underline flex items-center gap-1"
              >
                Compare with Python chart
              </button>
            )}
          </div>

          <div className="space-y-3.5 flex-1 flex flex-col justify-center">
            {stats.categoryCounts.map(([cat, counts]) => {
              const percentage = Math.round((counts.total / stats.total) * 100);
              const catCompRate = counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;
              const barWidthPct = Math.max(8, (counts.total / stats.maxCategoryCount) * 100);

              return (
                <div 
                  key={cat} 
                  className="group cursor-pointer hover:bg-slate-50 p-2 rounded-xl transition"
                  onClick={() => onSelectCategory && onSelectCategory(cat)}
                  title={`Filter by ${cat}`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-800 group-hover:text-indigo-600 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                      {cat}
                    </span>
                    <div className="flex items-center gap-3 text-slate-500">
                      <span>{counts.completed} / {counts.total} done ({catCompRate}%)</span>
                      <span className="font-bold text-slate-800 font-mono">{counts.total} tasks</span>
                    </div>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
                    <div 
                      className="bg-indigo-600 h-full rounded-full transition-all duration-500 relative"
                      style={{ width: `${barWidthPct}%` }}
                    >
                      {/* Completed portion highlight */}
                      <div 
                        className="bg-emerald-500 h-full rounded-l-full absolute top-0 left-0 transition-all duration-500"
                        style={{ width: `${catCompRate}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> Completed portion
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block"></span> Pending portion
              </span>
            </div>
            <span>Click any category to filter tasks</span>
          </div>
        </div>

        {/* Chart 2: Task Completion Status (Equivalent of task_completion_status.png) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Task Completion Status</h3>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {stats.total} Total
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Completed vs Pending ratio (replaces Python <code className="text-indigo-600 font-mono text-[11px]">task_completion_status.png</code>)
            </p>

            {/* Circular Donut Diagram */}
            <div className="flex items-center justify-center my-4">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Track */}
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="transparent"
                    stroke="#f1f5f9"
                    strokeWidth="14"
                  />
                  {/* Pending Segment (Amber) */}
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="transparent"
                    stroke="#f59e0b"
                    strokeWidth="14"
                    strokeDasharray={circumference}
                    strokeDashoffset={0}
                    strokeLinecap="round"
                  />
                  {/* Completed Segment (Emerald) */}
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth="14"
                    strokeDasharray={`${completedStroke} ${pendingStroke}`}
                    strokeDashoffset={0}
                    strokeLinecap="round"
                    className="transition-all duration-700 ease-out"
                  />
                </svg>

                {/* Inner Center Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    {stats.completionRate}%
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                    Completed
                  </span>
                </div>
              </div>
            </div>

            {/* Status Legend */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3 flex items-center gap-3">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-emerald-950">Completed</div>
                  <div className="text-xs font-mono text-emerald-700 font-bold">
                    {stats.completed} ({completedPct.toFixed(1)}%)
                  </div>
                </div>
              </div>

              <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-3 flex items-center gap-3">
                <div className="w-3.5 h-3.5 rounded-full bg-amber-500 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-amber-950">Pending</div>
                  <div className="text-xs font-mono text-amber-700 font-bold">
                    {stats.pending} ({pendingPct.toFixed(1)}%)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Priority Breakdown Pill Bar */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center justify-between">
              <span>Priority Levels</span>
              <span className="text-[11px] text-slate-400">High / Medium / Low</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-rose-50 text-rose-700 py-1.5 px-2 rounded-lg font-medium border border-rose-100">
                <span className="block font-bold text-sm text-rose-800">{stats.priorityCounts.High}</span>
                High
              </div>
              <div className="bg-amber-50 text-amber-700 py-1.5 px-2 rounded-lg font-medium border border-amber-100">
                <span className="block font-bold text-sm text-amber-800">{stats.priorityCounts.Medium}</span>
                Medium
              </div>
              <div className="bg-slate-100 text-slate-700 py-1.5 px-2 rounded-lg font-medium border border-slate-200">
                <span className="block font-bold text-sm text-slate-800">{stats.priorityCounts.Low}</span>
                Low
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
