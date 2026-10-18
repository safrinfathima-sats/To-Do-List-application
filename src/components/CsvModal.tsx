import React, { useState } from 'react';
import { Task } from '../types';
import { tasksToCsv, parseCsvToTasks, triggerDownload } from '../utils/csv';
import { INITIAL_TASKS } from '../data/initialTasks';
import { 
  X, 
  Download, 
  Upload, 
  Copy, 
  Check, 
  FileSpreadsheet, 
  RefreshCw, 
  AlertCircle,
  FileText
} from 'lucide-react';

interface CsvModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  onImportTasks: (newTasks: Task[], mode: 'replace' | 'append') => void;
  onResetToDefault: () => void;
}

export const CsvModal: React.FC<CsvModalProps> = ({
  isOpen,
  onClose,
  tasks,
  onImportTasks,
  onResetToDefault,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import' | 'reset'>('export');
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [importMode, setImportMode] = useState<'replace' | 'append'>('append');
  const [previewTasks, setPreviewTasks] = useState<Task[]>([]);
  const [importError, setImportError] = useState('');

  if (!isOpen) return null;

  const currentCsv = tasksToCsv(tasks);

  const handleCopy = () => {
    navigator.clipboard.writeText(currentCsv);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    triggerDownload(currentCsv, 'tasks.csv');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportText(content);
      processCsvText(content);
    };
    reader.readAsText(file);
  };

  const processCsvText = (text: string) => {
    try {
      const parsed = parseCsvToTasks(text);
      if (parsed.length === 0) {
        setImportError('No valid task rows could be parsed from the provided CSV data.');
        setPreviewTasks([]);
      } else {
        setImportError('');
        setPreviewTasks(parsed);
      }
    } catch (err: any) {
      setImportError(`Failed to parse CSV: ${err.message || 'Malformed syntax'}`);
      setPreviewTasks([]);
    }
  };

  const handleImportSubmit = () => {
    if (previewTasks.length === 0) {
      setImportError('Please provide or upload valid CSV tasks first.');
      return;
    }
    onImportTasks(previewTasks, importMode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">CSV Data Management</h2>
              <p className="text-xs text-slate-500">
                Matches the original Python project storage (<code className="font-mono text-emerald-600 font-semibold">tasks.csv</code>)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab navigation */}
        <div className="flex border-b border-slate-200 px-6 pt-2 bg-slate-50/30 gap-4 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('export')}
            className={`pb-2.5 border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'export'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`pb-2.5 border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'import'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Import CSV
          </button>
          <button
            onClick={() => setActiveTab('reset')}
            className={`pb-2.5 border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'reset'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset to Sample Data
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {/* TAB 1: EXPORT */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Current Task Data ({tasks.length} tasks)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Formatted with standard headers: <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">Task Name,Category,Priority,Due Date,Completed</code>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download tasks.csv
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-900 text-slate-100 p-3.5 font-mono text-xs overflow-x-auto max-h-56 leading-relaxed">
                <pre>{currentCsv || '# No tasks currently present'}</pre>
              </div>

              <div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                💡 <strong>Compatibility:</strong> You can download this file and directly load it into the original Python script or Excel / Google Sheets without changes.
              </div>
            </div>
          )}

          {/* TAB 2: IMPORT */}
          {activeTab === 'import' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Upload CSV File
                </label>
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-xl cursor-pointer bg-slate-50/50 hover:bg-indigo-50/30 transition">
                    <div className="flex flex-col items-center justify-center pt-2 pb-2">
                      <Upload className="w-6 h-6 text-slate-400 mb-1" />
                      <p className="text-xs text-slate-600">
                        <span className="font-semibold text-indigo-600">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-[10px] text-slate-400">tasks.csv or todo_list.csv</p>
                    </div>
                    <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Or Paste CSV Text</span>
                  {previewTasks.length > 0 && (
                    <span className="text-emerald-600 font-bold">{previewTasks.length} tasks parsed</span>
                  )}
                </label>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value);
                    processCsvText(e.target.value);
                  }}
                  placeholder="Task Name,Category,Priority,Due Date,Completed&#10;Submit assignment,College,High,2025-08-10,No"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              {importError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{importError}</span>
                </div>
              )}

              {previewTasks.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-semibold text-slate-700">Preview Parsed Tasks</h5>
                    <div className="flex items-center gap-3 text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="importMode"
                          checked={importMode === 'append'}
                          onChange={() => setImportMode('append')}
                          className="text-indigo-600"
                        />
                        <span>Append to existing</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="importMode"
                          checked={importMode === 'replace'}
                          onChange={() => setImportMode('replace')}
                          className="text-indigo-600"
                        />
                        <span>Replace all</span>
                      </label>
                    </div>
                  </div>

                  <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold sticky top-0">
                        <tr>
                          <th className="py-2 px-3">Task Name</th>
                          <th className="py-2 px-3">Category</th>
                          <th className="py-2 px-3">Priority</th>
                          <th className="py-2 px-3">Due Date</th>
                          <th className="py-2 px-3">Done</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {previewTasks.slice(0, 5).map((t, i) => (
                          <tr key={i} className="hover:bg-slate-50/50">
                            <td className="py-1.5 px-3 font-medium text-slate-800">{t.name}</td>
                            <td className="py-1.5 px-3 text-slate-600">{t.category}</td>
                            <td className="py-1.5 px-3">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                t.priority === 'High' ? 'bg-rose-100 text-rose-700' :
                                t.priority === 'Medium' ? 'bg-amber-100 text-amber-700' :
                                'bg-emerald-100 text-emerald-700'
                              }`}>
                                {t.priority}
                              </span>
                            </td>
                            <td className="py-1.5 px-3 font-mono text-slate-600">{t.dueDate}</td>
                            <td className="py-1.5 px-3">{t.completed}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {previewTasks.length > 5 && (
                    <p className="text-[11px] text-slate-400 italic text-right">
                      ...and {previewTasks.length - 5} more rows
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: RESET */}
          {activeTab === 'reset' && (
            <div className="space-y-4 py-2">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
                <RefreshCw className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm mb-1">Reset to Original Repository Data</h4>
                  <p className="text-amber-800 leading-relaxed">
                    This will load the initial sample tasks from the original repository's <code className="font-mono font-bold">tasks.csv</code> and <code className="font-mono font-bold">todo_list.csv</code> (including college, tuition, and personal tasks).
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="font-semibold text-slate-700">Sample Tasks Included ({INITIAL_TASKS.length}):</div>
                <ul className="list-disc list-inside text-slate-600 space-y-1">
                  {INITIAL_TASKS.map((t) => (
                    <li key={t.id}>
                      <span className="font-medium text-slate-800">{t.name}</span> ({t.category} &bull; {t.priority} &bull; {t.dueDate})
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => {
                    onResetToDefault();
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-xs transition flex items-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Confirm Reset to Sample Data
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <div className="text-[11px] text-slate-500">
            Total active tasks in app: <strong>{tasks.length}</strong>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 rounded-xl transition"
            >
              Close
            </button>
            {activeTab === 'import' && (
              <button
                onClick={handleImportSubmit}
                disabled={previewTasks.length === 0}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-xs transition flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                Import {previewTasks.length > 0 ? `${previewTasks.length} Tasks` : ''}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
