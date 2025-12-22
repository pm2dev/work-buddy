import Database from 'better-sqlite3';
import { getDatabase } from './db';

export interface Project {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateProjectData {
  name: string;
  description?: string;
}

export const getAllProjects = (): Project[] => {
  const db = getDatabase();
  return db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all() as Project[];
};

export const getProjectById = (id: number): Project | null => {
  const db = getDatabase();
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as Project | undefined;
  return project || null;
};

export const createProject = (data: CreateProjectData): Project => {
  const db = getDatabase();
  const stmt = db.prepare('INSERT INTO projects (name, description) VALUES (?, ?)');
  const result = stmt.run(data.name, data.description || null);
  
  const project = getProjectById(result.lastInsertRowid as number);
  if (!project) {
    throw new Error('Failed to create project');
  }
  return project;
};

export const updateProject = (id: number, data: Partial<CreateProjectData>): Project | null => {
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

  if (updates.length === 0) {
    return getProjectById(id);
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  const stmt = db.prepare(`UPDATE projects SET ${updates.join(', ')} WHERE id = ?`);
  stmt.run(...values);

  return getProjectById(id);
};

export const deleteProject = (id: number): boolean => {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM projects WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
};

