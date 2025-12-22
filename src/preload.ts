import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  
  // Project methods
  projects: {
    list: () => ipcRenderer.invoke('projects:list'),
    get: (id: number) => ipcRenderer.invoke('projects:get', id),
    create: (data: { name: string; description?: string }) => ipcRenderer.invoke('projects:create', data),
    update: (id: number, data: { name?: string; description?: string }) => ipcRenderer.invoke('projects:update', id, data),
    delete: (id: number) => ipcRenderer.invoke('projects:delete', id),
  },
  
  // Task methods
  tasks: {
    list: (projectId: number) => ipcRenderer.invoke('tasks:list', projectId),
    get: (id: number) => ipcRenderer.invoke('tasks:get', id),
    create: (data: any) => ipcRenderer.invoke('tasks:create', data),
    update: (id: number, data: any) => ipcRenderer.invoke('tasks:update', id, data),
    bulkUpdate: (updates: Array<{ id: number; data: any }>) => ipcRenderer.invoke('tasks:bulkUpdate', updates),
    delete: (id: number) => ipcRenderer.invoke('tasks:delete', id),
  },
  
  // Dependency methods
  dependencies: {
    getByTask: (taskId: number) => ipcRenderer.invoke('dependencies:getByTask', taskId),
    create: (data: { task_id: number; depends_on_task_id: number; type?: string }) => ipcRenderer.invoke('dependencies:create', data),
    delete: (id: number) => ipcRenderer.invoke('dependencies:delete', id),
  },
});

