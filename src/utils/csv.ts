import { Task, Priority, CompletionStatus } from '../types';

export function tasksToCsv(tasks: Task[]): string {
  const headers = ['Task Name', 'Category', 'Priority', 'Due Date', 'Completed'];
  const rows = tasks.map(t => [
    escapeCsvField(t.name),
    escapeCsvField(t.category),
    escapeCsvField(t.priority),
    escapeCsvField(t.dueDate),
    escapeCsvField(t.completed)
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

function escapeCsvField(val: string): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function parseCsvToTasks(csvText: string): Task[] {
  const lines = csvText.trim().split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length === 0) return [];

  // Parse header
  const headerLine = lines[0];
  const headers = parseCsvRow(headerLine).map(h => h.trim().toLowerCase());

  const nameIdx = headers.findIndex(h => h.includes('task') || h.includes('name') || h.includes('title'));
  const catIdx = headers.findIndex(h => h.includes('cat'));
  const prioIdx = headers.findIndex(h => h.includes('prio'));
  const dueIdx = headers.findIndex(h => h.includes('due') || h.includes('date'));
  const compIdx = headers.findIndex(h => h.includes('complete') || h.includes('status') || h.includes('done'));

  const parsedTasks: Task[] = [];

  for (let i = 1; i < lines.length; i++) {
    const rawRow = parseCsvRow(lines[i]);
    if (rawRow.length === 0 || rawRow.every(f => f.trim() === '')) continue;

    const name = (nameIdx >= 0 && rawRow[nameIdx]) ? rawRow[nameIdx].trim() : (rawRow[0] || '').trim();
    if (!name) continue;

    const rawCat = (catIdx >= 0 && rawRow[catIdx]) ? rawRow[catIdx].trim() : (rawRow[1] || 'General').trim();
    // Capitalize category nicely
    const category = rawCat ? rawCat.charAt(0).toUpperCase() + rawCat.slice(1) : 'General';

    const rawPrio = (prioIdx >= 0 && rawRow[prioIdx]) ? rawRow[prioIdx].trim().toLowerCase() : 'medium';
    let priority: Priority = 'Medium';
    if (rawPrio.startsWith('h')) priority = 'High';
    else if (rawPrio.startsWith('l')) priority = 'Low';

    const rawDue = (dueIdx >= 0 && rawRow[dueIdx]) ? rawRow[dueIdx].trim() : '';
    // Normalize date format if in DD.MM.YY or DD-MM-YYYY to YYYY-MM-DD
    let dueDate = rawDue;
    if (/^\d{1,2}\.\d{1,2}\.\d{2,4}$/.test(rawDue)) {
      const parts = rawDue.split('.');
      const day = parts[0].padStart(2, '0');
      const month = parts[1].padStart(2, '0');
      let year = parts[2];
      if (year.length === 2) year = '20' + year;
      dueDate = `${year}-${month}-${day}`;
    }

    const rawComp = (compIdx >= 0 && rawRow[compIdx]) ? rawRow[compIdx].trim().toLowerCase() : 'no';
    const completed: CompletionStatus = (rawComp === 'yes' || rawComp === 'y' || rawComp === 'true' || rawComp === '1' || rawComp === 'done') ? 'Yes' : 'No';

    parsedTasks.push({
      id: `task-csv-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      category: category || 'General',
      priority,
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      completed,
    });
  }

  return parsedTasks;
}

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
          i++; // Skip next quote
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

export function triggerDownload(content: string, filename: string, mimeType: string = 'text/csv;charset=utf-8;'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
