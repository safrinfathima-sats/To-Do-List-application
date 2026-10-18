export type Priority = 'High' | 'Medium' | 'Low';
export type CompletionStatus = 'Yes' | 'No';

export interface Task {
  id: string;
  name: string;
  category: string;
  priority: Priority;
  dueDate: string;
  completed: CompletionStatus;
  createdAt?: string;
}

export type StatusFilter = 'All' | 'Completed' | 'Pending';
export type SortOption = 'dueDate-asc' | 'dueDate-desc' | 'priority-desc' | 'priority-asc' | 'name-asc' | 'name-desc';
export type ViewMode = 'table' | 'cards' | 'analytics';
