import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Terminal, FileCode, CheckCircle2, Database, Download } from 'lucide-react';
import { triggerDownload } from '../utils/csv';

interface PythonScriptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PythonScriptModal: React.FC<PythonScriptModalProps> = ({ isOpen, onClose }) => {
  const [pythonCode, setPythonCode] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      fetch('/api/python/script')
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setPythonCode(data.code);
          }
        })
        .catch(err => {
          console.error('Failed to load python script', err);
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(pythonCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    triggerDownload(pythonCode, 'todo_list_full_project.py', 'text/x-python;charset=utf-8;');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Python Script: todo_list_full_project.py</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Preserved &amp; Unmodified
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Original Python source code using Pandas, Matplotlib, and shared <code className="font-mono text-indigo-600 font-semibold">tasks.csv</code> backend storage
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

        {/* Info Banner */}
        <div className="p-4 bg-indigo-50/70 border-b border-indigo-100/80 text-xs text-indigo-900 flex items-start gap-3">
          <Database className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold mb-0.5">Shared Backend Architecture</p>
            <p className="text-indigo-800 text-[11px] leading-relaxed">
              Your Python script defines <code className="font-mono bg-white/60 px-1 py-0.5 rounded">FILE_NAME = "tasks.csv"</code>. Both the React interface and the Python file operate on the exact same real-time <code className="font-mono bg-white/60 px-1 py-0.5 rounded">tasks.csv</code> database. Changes made in the web UI immediately write to <code className="font-mono bg-white/60 px-1 py-0.5 rounded">tasks.csv</code>.
            </p>
          </div>
        </div>

        {/* Code Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-950 font-mono text-xs text-slate-200">
          {loading ? (
            <div className="py-12 text-center text-slate-400">Loading Python source file...</div>
          ) : (
            <pre className="leading-relaxed selection:bg-indigo-600 selection:text-white">
              <code>{pythonCode}</code>
            </pre>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 font-mono">
            Location: /todo_list_full_project.py
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy Python Code'}
            </button>
            <button
              onClick={handleDownload}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition"
            >
              <Download className="w-3.5 h-3.5" />
              Download .py File
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
