import Database from 'better-sqlite3';
import { getDatabase } from './db';

export interface Dependency {
  id: number;
  task_id: number;
  depends_on_task_id: number;
  type: string | null;
  created_at: string;
}

export interface CreateDependencyData {
  task_id: number;
  depends_on_task_id: number;
  type?: string;
}

export const getDependenciesByTaskId = (taskId: number): Dependency[] => {
  const db = getDatabase();
  return db.prepare('SELECT * FROM dependencies WHERE task_id = ?').all(taskId) as Dependency[];
};

export const getDependenciesByDependsOnTaskId = (taskId: number): Dependency[] => {
  const db = getDatabase();
  return db.prepare('SELECT * FROM dependencies WHERE depends_on_task_id = ?').all(taskId) as Dependency[];
};

export const createDependency = (data: CreateDependencyData): Dependency => {
  const db = getDatabase();
  
  // Check for circular dependencies
  const existing = db.prepare('SELECT * FROM dependencies WHERE task_id = ? AND depends_on_task_id = ?').get(
    data.depends_on_task_id,
    data.task_id
  );
  if (existing) {
    throw new Error('Circular dependency detected');
  }

  const stmt = db.prepare('INSERT INTO dependencies (task_id, depends_on_task_id, type) VALUES (?, ?, ?)');
  const result = stmt.run(data.task_id, data.depends_on_task_id, data.type || null);
  
  const dependency = db.prepare('SELECT * FROM dependencies WHERE id = ?').get(result.lastInsertRowid) as Dependency | undefined;
  if (!dependency) {
    throw new Error('Failed to create dependency');
  }
  return dependency;
};

export const deleteDependency = (id: number): boolean => {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM dependencies WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
};

export const deleteDependencyByTaskIds = (taskId: number, dependsOnTaskId: number): boolean => {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM dependencies WHERE task_id = ? AND depends_on_task_id = ?');
  const result = stmt.run(taskId, dependsOnTaskId);
  return result.changes > 0;
};

