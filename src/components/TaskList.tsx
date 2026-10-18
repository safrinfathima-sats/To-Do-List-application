import React, { useState, useMemo } from 'react';
import { Task, Priority, CompletionStatus, StatusFilter, SortOption } from '../types';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  CheckCircle2, 
  Circle, 
  Calendar, 
  Tag, 
  Edit3, 
  Trash2, 
  Plus, 
  CheckSquare, 
  Square,
  AlertCircle,
  LayoutGrid,
  List
} from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  onToggleStatus: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onDeleteMultiple: (taskIds: string[]) => void;
  onCompleteMultiple: (taskIds: string[]) => void;
  onAddNewTask: () => void;
  selectedCategoryFilter: string;
  setSelectedCategoryFilter: (cat: string) => void;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
  onDeleteMultiple,
  onCompleteMultiple,
  onAddNewTask,
  selectedCategoryFilter,
  setSelectedCategoryFilter,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | Priority>('All');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate-asc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Distinct categories from actual tasks
  const distinctCategories = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach(t => {
      if (t.category) set.add(t.category);
    });
    return Array.from(set).sort();
  }, [tasks]);

  // Today for overdue calculation
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Filtered and Sorted Tasks
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = t.name.toLowerCase().includes(q);
          const matchCat = t.category.toLowerCase().includes(q);
          if (!matchName && !matchCat) return false;
        }

        // Category filter
        if (selectedCategoryFilter !== 'All' && t.category !== selectedCategoryFilter) {
          return false;
        }

        // Status filter
        if (statusFilter === 'Completed' && t.completed !== 'Yes') return false;
        if (statusFilter === 'Pending' && t.completed !== 'No') return false;

        // Priority filter
        if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'dueDate-asc') {
          return a.dueDate.localeCompare(b.dueDate);
        }
        if (sortBy === 'dueDate-desc') {
          return b.dueDate.localeCompare(a.dueDate);
        }
        if (sortBy === 'priority-desc') {
          const weight = { High: 3, Medium: 2, Low: 1 };
          return weight[b.priority] - weight[a.priority];
        }
        if (sortBy === 'priority-asc') {
          const weight = { High: 3, Medium: 2, Low: 1 };
          return weight[a.priority] - weight[b.priority];
        }
        if (sortBy === 'name-asc') {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === 'name-desc') {
          return b.name.localeCompare(a.name);
        }
        return 0;
      });
  }, [tasks, searchQuery, selectedCategoryFilter, statusFilter, priorityFilter, sortBy]);

  // Handle Select All
  const handleToggleSelectAll = () => {
    if (selectedIds.size === filteredTasks.length && filteredTasks.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTasks.map(t => t.id)));
    }
  };

  const handleToggleSelectOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleBulkComplete = () => {
    onCompleteMultiple(Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Delete ${selectedIds.size} selected task(s)?`)) {
      onDeleteMultiple(Array.from(selectedIds));
      setSelectedIds(new Set());
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      {/* Controls Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3.5 bg-white">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by name or category..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-xs sm:text-sm transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Stats & View Mode */}
          <div className="flex items-center gap-2 self-end md:self-auto">
            <div className="text-xs text-slate-500 font-medium px-2 hidden sm:block">
              Showing <strong>{filteredTasks.length}</strong> of {tasks.length}
            </div>

            <div className="flex items-center border border-slate-200 rounded-xl p-0.5 bg-slate-50">
              <button
                onClick={() => setViewMode('table')}
                title="Table View"
                className={`p-1.5 rounded-lg transition ${
                  viewMode === 'table' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('cards')}
                title="Cards View"
                className={`p-1.5 rounded-lg transition ${
                  viewMode === 'cards' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={onAddNewTask}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        {/* Filter Pills & Selectors */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          {/* Status Tabs */}
          <div className="flex rounded-lg p-0.5 bg-slate-100 text-xs font-semibold">
            {(['All', 'Pending', 'Completed'] as StatusFilter[]).map((sf) => (
              <button
                key={sf}
                onClick={() => setStatusFilter(sf)}
                className={`px-3 py-1 rounded-md transition ${
                  statusFilter === sf
                    ? 'bg-white text-slate-800 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {sf}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* Category Filter */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-400 text-[11px] font-medium hidden sm:inline">Category:</span>
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Categories</option>
              {distinctCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-400 text-[11px] font-medium hidden sm:inline">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as any)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1 text-xs ml-auto">
            <span className="text-slate-400 text-[11px] font-medium hidden sm:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="dueDate-asc">Due Date (Earliest)</option>
              <option value="dueDate-desc">Due Date (Latest)</option>
              <option value="priority-desc">Priority (High to Low)</option>
              <option value="priority-asc">Priority (Low to High)</option>
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
            </select>
          </div>
        </div>

        {/* Bulk Action Toolbar if items selected */}
        {selectedIds.size > 0 && (
          <div className="flex items-center justify-between p-2.5 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs">
            <span className="font-semibold text-indigo-900">
              {selectedIds.size} task(s) selected
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleBulkComplete}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mark Completed
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium transition flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Selected
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Empty State */}
      {filteredTasks.length === 0 && (
        <div className="py-16 px-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
            <CheckSquare className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-slate-700 text-sm">No tasks match your filter criteria</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
            Try adjusting your search query, changing status or category filters, or add a new task.
          </p>
          <button
            onClick={onAddNewTask}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add New Task
          </button>
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && filteredTasks.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 w-10 text-center">
                  <button
                    onClick={handleToggleSelectAll}
                    className="text-slate-400 hover:text-slate-600 transition"
                    title={selectedIds.size === filteredTasks.length ? 'Deselect all' : 'Select all'}
                  >
                    {selectedIds.size === filteredTasks.length && filteredTasks.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="py-3 px-3 w-12 text-center">Done</th>
                <th className="py-3 px-4">Task Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTasks.map((task) => {
                const isSelected = selectedIds.has(task.id);
                const isCompleted = task.completed === 'Yes';
                const isOverdue = !isCompleted && task.dueDate && task.dueDate < todayStr;

                return (
                  <tr
                    key={task.id}
                    className={`group transition hover:bg-slate-50/80 ${
                      isCompleted ? 'bg-slate-50/40 text-slate-400' : 'text-slate-800'
                    } ${isSelected ? 'bg-indigo-50/40' : ''}`}
                  >
                    {/* Checkbox for bulk actions */}
                    <td className="py-3.5 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectOne(task.id)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                    </td>

                    {/* Status Toggle Button */}
                    <td className="py-3.5 px-3 text-center">
                      <button
                        onClick={() => onToggleStatus(task.id)}
                        className="transition transform active:scale-90"
                        title={isCompleted ? 'Mark as pending' : 'Mark as done'}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 hover:text-emerald-600" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 hover:text-indigo-600" />
                        )}
                      </button>
                    </td>

                    {/* Task Name */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold flex items-center gap-2">
                        <span className={isCompleted ? 'line-through text-slate-400' : 'text-slate-900'}>
                          {task.name}
                        </span>
                        {isOverdue && (
                          <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                            <AlertCircle className="w-2.5 h-2.5" />
                            Overdue
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => setSelectedCategoryFilter(task.category)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 transition"
                      >
                        <Tag className="w-3 h-3 text-slate-400" />
                        {task.category}
                      </button>
                    </td>

                    {/* Priority */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                          task.priority === 'High'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : task.priority === 'Medium'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            task.priority === 'High'
                              ? 'bg-rose-500'
                              : task.priority === 'Medium'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                        />
                        {task.priority}
                      </span>
                    </td>

                    {/* Due Date */}
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-600">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {task.dueDate || 'No date'}
                      </div>
                    </td>

                    {/* Action buttons */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100 transition">
                        <button
                          onClick={() => onEditTask(task)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          title="Edit Task"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete task "${task.name}"?`)) {
                              onDeleteTask(task.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Delete Task"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Cards View */}
      {viewMode === 'cards' && filteredTasks.length > 0 && (
        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredTasks.map((task) => {
            const isCompleted = task.completed === 'Yes';
            const isOverdue = !isCompleted && task.dueDate && task.dueDate < todayStr;

            return (
              <div
                key={task.id}
                className={`p-4 rounded-xl border transition flex flex-col justify-between ${
                  isCompleted
                    ? 'bg-slate-50/70 border-slate-200/60 opacity-75'
                    : 'bg-white border-slate-200/90 hover:border-indigo-300 shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <button
                      onClick={() => setSelectedCategoryFilter(task.category)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 hover:bg-indigo-50 text-slate-700 transition"
                    >
                      <Tag className="w-3 h-3 text-slate-400" />
                      {task.category}
                    </button>

                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        task.priority === 'High'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : task.priority === 'Medium'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>

                  <h5 className={`font-semibold text-sm ${isCompleted ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {task.name}
                  </h5>

                  {isOverdue && (
                    <div className="mt-1 text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Overdue
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1 font-mono text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {task.dueDate}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onToggleStatus(task.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Circle className="w-3.5 h-3.5" />}
                      {isCompleted ? 'Done' : 'Mark Done'}
                    </button>
                    <button
                      onClick={() => onEditTask(task)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete "${task.name}"?`)) onDeleteTask(task.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
