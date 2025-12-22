import Database from 'better-sqlite3';
import * as path from 'path';
import { app } from 'electron';
import { createSchema } from './schema';

let db: Database.Database | null = null;

export const initializeDatabase = (): Database.Database => {
  if (db) {
    return db;
  }

  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'work-buddy.db');
  
  db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  
  createSchema(db);
  
  return db;
};

export const getDatabase = (): Database.Database => {
  if (!db) {
    return initializeDatabase();
  }
  return db;
};

export const closeDatabase = (): void => {
  if (db) {
    db.close();
    db = null;
  }
};

