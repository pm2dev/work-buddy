import React, { useState, useEffect } from 'react';
import { Dependency, Task } from '../preload.d';

interface DependencyManagerProps {
  task: Task;
  allTasks: Task[];
  onDependencyChange?: () => void;
}

const DependencyManager: React.FC<DependencyManagerProps> = ({
  task,
  allTasks,
  onDependencyChange
}) => {
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDependencies();
  }, [task.id]);

  const loadDependencies = async () => {
    try {
      const deps = await window.electronAPI.dependencies.getByTask(task.id);
      setDependencies(deps);
    } catch (error) {
      console.error('Failed to load dependencies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDependency = async (dependsOnTaskId: number) => {
    try {
      await window.electronAPI.dependencies.create({
        task_id: task.id,
        depends_on_task_id: dependsOnTaskId
      });
      await loadDependencies();
      onDependencyChange?.();
    } catch (error: any) {
      alert(error.message || 'Failed to create dependency');
    }
  };

  const handleRemoveDependency = async (dependencyId: number) => {
    try {
      await window.electronAPI.dependencies.delete(dependencyId);
      await loadDependencies();
      onDependencyChange?.();
    } catch (error) {
      console.error('Failed to delete dependency:', error);
    }
  };

  const availableTasks = allTasks.filter(t => 
    t.id !== task.id && 
    !dependencies.some(d => d.depends_on_task_id === t.id)
  );

  if (loading) {
    return <div>Loading dependencies...</div>;
  }

  return (
    <div style={{ padding: '1rem' }}>
      <h3 style={{ marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
        Dependencies
      </h3>
      {dependencies.length === 0 ? (
        <p style={{ fontSize: '0.85rem', color: '#666' }}>No dependencies</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, marginBottom: '0.5rem' }}>
          {dependencies.map((dep) => {
            const dependsOnTask = allTasks.find(t => t.id === dep.depends_on_task_id);
            return (
              <li key={dep.id} style={{ marginBottom: '0.25rem', fontSize: '0.85rem' }}>
                {dependsOnTask?.name || `Task #${dep.depends_on_task_id}`}
                <button
                  onClick={() => handleRemoveDependency(dep.id)}
                  style={{
                    marginLeft: '0.5rem',
                    padding: '0.125rem 0.375rem',
                    fontSize: '0.75rem',
                    backgroundColor: '#ff4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '3px',
                    cursor: 'pointer'
                  }}
                >
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {availableTasks.length > 0 && (
        <select
          onChange={(e) => {
            if (e.target.value) {
              handleAddDependency(parseInt(e.target.value));
              e.target.value = '';
            }
          }}
          style={{
            padding: '0.25rem 0.5rem',
            fontSize: '0.85rem',
            border: '1px solid #ddd',
            borderRadius: '4px'
          }}
        >
          <option value="">Add dependency...</option>
          {availableTasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
};

export default DependencyManager;

