import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { initializeDatabase, closeDatabase } from './database/db';
import * as projectsDB from './database/projects';
import * as tasksDB from './database/tasks';
import * as dependenciesDB from './database/dependencies';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer/index.html'));

  // Open DevTools in development
  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // Initialize database
  initializeDatabase();
  
  // Set up IPC handlers
  setupIpcHandlers();
  
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    closeDatabase();
    app.quit();
  }
});

app.on('before-quit', () => {
  closeDatabase();
});

function setupIpcHandlers(): void {
  // Project handlers
  ipcMain.handle('projects:list', () => {
    return projectsDB.getAllProjects();
  });

  ipcMain.handle('projects:get', (_event, id: number) => {
    return projectsDB.getProjectById(id);
  });

  ipcMain.handle('projects:create', (_event, data: projectsDB.CreateProjectData) => {
    try {
      return projectsDB.createProject(data);
    } catch (error: any) {
      console.error('Error creating project:', error);
      throw new Error(error.message || 'Failed to create project');
    }
  });

  ipcMain.handle('projects:update', (_event, id: number, data: Partial<projectsDB.CreateProjectData>) => {
    return projectsDB.updateProject(id, data);
  });

  ipcMain.handle('projects:delete', (_event, id: number) => {
    return projectsDB.deleteProject(id);
  });

  // Task handlers
  ipcMain.handle('tasks:list', (_event, projectId: number) => {
    return tasksDB.getTasksByProjectId(projectId);
  });

  ipcMain.handle('tasks:get', (_event, id: number) => {
    return tasksDB.getTaskById(id);
  });

  ipcMain.handle('tasks:create', (_event, data: tasksDB.CreateTaskData) => {
    return tasksDB.createTask(data);
  });

  ipcMain.handle('tasks:update', (_event, id: number, data: tasksDB.UpdateTaskData) => {
    return tasksDB.updateTask(id, data);
  });

  ipcMain.handle('tasks:bulkUpdate', (_event, updates: Array<{ id: number; data: tasksDB.UpdateTaskData }>) => {
    return tasksDB.bulkUpdateTasks(updates);
  });

  ipcMain.handle('tasks:delete', (_event, id: number) => {
    return tasksDB.deleteTask(id);
  });

  // Dependency handlers
  ipcMain.handle('dependencies:getByTask', (_event, taskId: number) => {
    return dependenciesDB.getDependenciesByTaskId(taskId);
  });

  ipcMain.handle('dependencies:create', (_event, data: dependenciesDB.CreateDependencyData) => {
    try {
      return dependenciesDB.createDependency(data);
    } catch (error: any) {
      throw new Error(error.message);
    }
  });

  ipcMain.handle('dependencies:delete', (_event, id: number) => {
    return dependenciesDB.deleteDependency(id);
  });
}

