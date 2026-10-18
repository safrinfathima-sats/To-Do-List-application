import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const CSV_FILE = path.resolve(__dirname, 'tasks.csv');
const PYTHON_FILE = path.resolve(__dirname, 'todo_list_full_project.py');

app.use(express.json());

// Helper: Parse CSV row
function parseCsvRow(text: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (i + 1 < text.length && text[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        fields.push(current);
        current = '';
      } else {
        current += char;
      }
    }
  }
  fields.push(current);
  return fields;
}

function escapeCsvField(val: string): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// Read tasks from tasks.csv
function readTasksFromCsv() {
  if (!fs.existsSync(CSV_FILE)) {
    // initialize if missing
    fs.writeFileSync(CSV_FILE, 'Task Name,Category,Priority,Due Date,Completed\n', 'utf-8');
    return [];
  }

  const raw = fs.readFileSync(CSV_FILE, 'utf-8');
  const lines = raw.trim().split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length <= 1) return [];

  const headers = parseCsvRow(lines[0]).map(h => h.trim().toLowerCase());
  const nameIdx = headers.findIndex(h => h.includes('task') || h.includes('name'));
  const catIdx = headers.findIndex(h => h.includes('cat'));
  const prioIdx = headers.findIndex(h => h.includes('prio'));
  const dueIdx = headers.findIndex(h => h.includes('due') || h.includes('date'));
  const compIdx = headers.findIndex(h => h.includes('complete') || h.includes('status'));

  const tasks = [];
  for (let i = 1; i < lines.length; i++) {
    const row = parseCsvRow(lines[i]);
    if (row.length === 0 || row.every(f => f.trim() === '')) continue;

    const name = nameIdx >= 0 && row[nameIdx] ? row[nameIdx].trim() : (row[0] || '').trim();
    if (!name) continue;

    const category = catIdx >= 0 && row[catIdx] ? row[catIdx].trim() : (row[1] || 'General').trim();
    const priority = prioIdx >= 0 && row[prioIdx] ? row[prioIdx].trim() : 'Medium';
    const dueDate = dueIdx >= 0 && row[dueIdx] ? row[dueIdx].trim() : '';
    const completed = compIdx >= 0 && row[compIdx] ? row[compIdx].trim() : 'No';

    tasks.push({
      id: `task-${i}-${Buffer.from(name).toString('base64').slice(0, 8)}`,
      name,
      category: category ? category.charAt(0).toUpperCase() + category.slice(1) : 'General',
      priority: priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase(),
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      completed: (completed.toLowerCase() === 'yes' || completed.toLowerCase() === 'true') ? 'Yes' : 'No',
    });
  }

  return tasks;
}

// Write tasks to tasks.csv (conforming exactly to Python's FILE_NAME format)
function writeTasksToCsv(tasks: any[]) {
  const headers = ['Task Name', 'Category', 'Priority', 'Due Date', 'Completed'];
  const rows = tasks.map(t => [
    escapeCsvField(t.name),
    escapeCsvField(t.category),
    escapeCsvField(t.priority),
    escapeCsvField(t.dueDate),
    escapeCsvField(t.completed)
  ]);
  const content = [headers.join(','), ...rows.map(r => r.join(','))].join('\n') + '\n';
  fs.writeFileSync(CSV_FILE, content, 'utf-8');
}

// ----------------- API ENDPOINTS -----------------

// GET /api/tasks
app.get('/api/tasks', (req, res) => {
  try {
    const tasks = readTasksFromCsv();
    res.json({ success: true, tasks, source: 'tasks.csv' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/tasks (Add new task)
app.post('/api/tasks', (req, res) => {
  try {
    const { name, category, priority, dueDate, completed } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, error: 'Task Name is required' });
    }
    const tasks = readTasksFromCsv();
    const newTask = {
      id: `task-${Date.now()}`,
      name: name.trim(),
      category: category || 'General',
      priority: priority || 'Medium',
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      completed: completed === 'Yes' ? 'Yes' : 'No'
    };
    tasks.unshift(newTask);
    writeTasksToCsv(tasks);
    res.json({ success: true, task: newTask });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/tasks/:id (Update task)
app.put('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const tasks = readTasksFromCsv();
    const idx = tasks.findIndex(t => t.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }
    tasks[idx] = { ...tasks[idx], ...updates };
    writeTasksToCsv(tasks);
    res.json({ success: true, task: tasks[idx] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/tasks/:id (Delete task)
app.delete('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const tasks = readTasksFromCsv();
    const filtered = tasks.filter(t => t.id !== id);
    writeTasksToCsv(filtered);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/tasks/bulk-complete
app.post('/api/tasks/bulk-complete', (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids)) {
      return res.status(400).json({ success: false, error: 'ids array required' });
    }
    const idSet = new Set(ids);
    const tasks = readTasksFromCsv();
    tasks.forEach(t => {
      if (idSet.has(t.id)) t.completed = 'Yes';
    });
    writeTasksToCsv(tasks);
    res.json({ success: true, tasks });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/tasks/bulk-delete
app.post('/api/tasks/bulk-delete', (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids)) {
      return res.status(400).json({ success: false, error: 'ids array required' });
    }
    const idSet = new Set(ids);
    const tasks = readTasksFromCsv();
    const remaining = tasks.filter(t => !idSet.has(t.id));
    writeTasksToCsv(remaining);
    res.json({ success: true, remainingCount: remaining.length });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/tasks/import
app.post('/api/tasks/import', (req, res) => {
  try {
    const { tasks: imported, mode } = req.body;
    if (!Array.isArray(imported)) {
      return res.status(400).json({ success: false, error: 'tasks array required' });
    }
    const current = mode === 'replace' ? [] : readTasksFromCsv();
    const merged = [...imported, ...current];
    writeTasksToCsv(merged);
    res.json({ success: true, count: merged.length });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/python/info & script content
app.get('/api/python/script', (req, res) => {
  try {
    if (fs.existsSync(PYTHON_FILE)) {
      const scriptCode = fs.readFileSync(PYTHON_FILE, 'utf-8');
      res.json({ 
        success: true, 
        fileName: 'todo_list_full_project.py', 
        path: PYTHON_FILE,
        exists: true,
        code: scriptCode,
        csvStorage: CSV_FILE
      });
    } else {
      res.status(404).json({ success: false, error: 'Python file not found' });
    }
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------- VITE MIDDLEWARE & STATIC SERVING -----------------

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
    console.log(`📁 Shared tasks.csv location: ${CSV_FILE}`);
    console.log(`🐍 Python script preserved at: ${PYTHON_FILE}`);
  });
}

startServer();
