export interface Project {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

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

export interface Dependency {
  id: number;
  task_id: number;
  depends_on_task_id: number;
  type: string | null;
  created_at: string;
}

export interface ElectronAPI {
  platform: string;
  projects: {
    list: () => Promise<Project[]>;
    get: (id: number) => Promise<Project | null>;
    create: (data: { name: string; description?: string }) => Promise<Project>;
    update: (id: number, data: { name?: string; description?: string }) => Promise<Project | null>;
    delete: (id: number) => Promise<boolean>;
  };
  tasks: {
    list: (projectId: number) => Promise<Task[]>;
    get: (id: number) => Promise<Task | null>;
    create: (data: any) => Promise<Task>;
    update: (id: number, data: any) => Promise<Task | null>;
    bulkUpdate: (updates: Array<{ id: number; data: any }>) => Promise<void>;
    delete: (id: number) => Promise<boolean>;
  };
  dependencies: {
    getByTask: (taskId: number) => Promise<Dependency[]>;
    create: (data: { task_id: number; depends_on_task_id: number; type?: string }) => Promise<Dependency>;
    delete: (id: number) => Promise<boolean>;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

