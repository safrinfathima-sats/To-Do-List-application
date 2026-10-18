import { Task } from '../types';

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    name: 'Submit assignment',
    category: 'College',
    priority: 'High',
    dueDate: '2025-08-10',
    completed: 'No',
  },
  {
    id: 'task-2',
    name: 'Revise Algebra',
    category: 'Tuition',
    priority: 'Medium',
    dueDate: '2025-08-08',
    completed: 'Yes',
  },
  {
    id: 'task-3',
    name: 'Buy groceries',
    category: 'Personal',
    priority: 'Low',
    dueDate: '2025-08-07',
    completed: 'No',
  },
  {
    id: 'task-4',
    name: 'Plan club event',
    category: 'College',
    priority: 'High',
    dueDate: '2025-08-12',
    completed: 'No',
  },
  {
    id: 'task-5',
    name: 'Project submission',
    category: 'College',
    priority: 'Medium',
    dueDate: '2025-08-07',
    completed: 'Yes',
  },
  {
    id: 'task-6',
    name: 'Model exam preparations',
    category: 'College',
    priority: 'High',
    dueDate: '2026-10-28',
    completed: 'No',
  },
  {
    id: 'task-7',
    name: 'Course completion',
    category: 'Personal',
    priority: 'Medium',
    dueDate: '2026-10-30',
    completed: 'No',
  },
];

export const DEFAULT_CATEGORIES = [
  'College',
  'Tuition',
  'Personal',
  'Study',
  'Work',
  'Health',
  'Finance'
];
