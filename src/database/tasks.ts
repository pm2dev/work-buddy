import Database from 'better-sqlite3';
import { getDatabase } from './db';

export interface Task {
  id: number;
  project_id: number;
  name: string;
  description: string | null;
  status: string | null;
  priority: string | null;
  due_date: string | null;
  start_date: string | null;
  duration: number | null;
  assignee: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskData {
  project_id: number;
  name: string;
  description?: string;
  status?: string;
  priority?: string;
  due_date?: string;
  start_date?: string;
  duration?: number;
  assignee?: string;
}

export interface UpdateTaskData {
  name?: string;
  description?: string;
  status?: string;
  priority?: string;
  due_date?: string;
  start_date?: string;
  duration?: number;
  assignee?: string;
}

export const getTasksByProjectId = (projectId: number): Task[] => {
  const db = getDatabase();
  return db.prepare('SELECT * FROM tasks WHERE project_id = ? ORDER BY created_at ASC').all(projectId) as Task[];
};

export const getTaskById = (id: number): Task | null => {
  const db = getDatabase();
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Task | undefined;
  return task || null;
};

export const createTask = (data: CreateTaskData): Task => {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO tasks (project_id, name, description, status, priority, due_date, start_date, duration, assignee)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    data.project_id,
    data.name,
    data.description || null,
    data.status || null,
    data.priority || null,
    data.due_date || null,
    data.start_date || null,
    data.duration || null,
    data.assignee || null
  );
  
  const task = getTaskById(result.lastInsertRowid as number);
  if (!task) {
    throw new Error('Failed to create task');
  }
  return task;
};

export const updateTask = (id: number, data: UpdateTaskData): Task | null => {
  const db = getDatabase();
  const updates: string[] = [];
  const values: any[] = [];

  if (data.name !== undefined) {
    updates.push('name = ?');
    values.push(data.name);
  }
  if (data.description !== undefined) {
    updates.push('description = ?');
    values.push(data.description);
  }
  if (data.status !== undefined) {
    updates.push('status = ?');
    values.push(data.status);
  }
  if (data.priority !== undefined) {
    updates.push('priority = ?');
    values.push(data.priority);
  }
  if (data.due_date !== undefined) {
    updates.push('due_date = ?');
    values.push(data.due_date);
  }
  if (data.start_date !== undefined) {
    updates.push('start_date = ?');
    values.push(data.start_date);
  }
  if (data.duration !== undefined) {
    updates.push('duration = ?');
    values.push(data.duration);
  }
  if (data.assignee !== undefined) {
    updates.push('assignee = ?');
    values.push(data.assignee);
  }

  if (updates.length === 0) {
    return getTaskById(id);
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  const stmt = db.prepare(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`);
  stmt.run(...values);

  return getTaskById(id);
};

export const bulkUpdateTasks = (updates: Array<{ id: number; data: UpdateTaskData }>): void => {
  const db = getDatabase();
  const transaction = db.transaction(() => {
    for (const update of updates) {
      updateTask(update.id, update.data);
    }
  });
  transaction();
};

export const deleteTask = (id: number): boolean => {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM tasks WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
};

