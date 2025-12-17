export interface Todo {
  _id: string;
  name: string;
  description: string;
  dueDate: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  createdAt: string;
  updatedAt: string;
  priority: 'Low' | 'Medium' | 'High';
  tags: string[];
}

export interface CreateTodoData {
  name: string;
  description: string;
  dueDate: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  priority: 'Low' | 'Medium' | 'High';
  tags: string[];
}

export interface UpdateTodoData {
  name: string;
  description: string;
  dueDate: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  priority: 'Low' | 'Medium' | 'High';
  tags: string[];
}

export interface SearchTodoData {
  search?: string;
  status?: 'Not Started' | 'In Progress' | 'Completed';
  priority?: 'Low' | 'Medium' | 'High';
  sortBy?: 'name' | 'dueDate' | 'createdAt' | 'priority' | 'status';
  ascending?: boolean;
}
