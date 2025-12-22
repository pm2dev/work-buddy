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
    return (
      <div style={{ 
        padding: 'var(--spacing-md)',
        color: 'var(--text-secondary)'
      }}>
        Loading dependencies...
      </div>
    );
  }

  return (
    <div style={{ padding: 'var(--spacing-md)' }}>
      <h3 style={{ 
        marginBottom: 'var(--spacing-sm)',
        fontSize: 'var(--font-size-body)',
        fontWeight: 'var(--font-weight-semibold)'
      }}>
        Dependencies
      </h3>
      {dependencies.length === 0 ? (
        <p style={{ 
          fontSize: 'var(--font-size-body)',
          color: 'var(--text-tertiary)'
        }}>
          No dependencies
        </p>
      ) : (
        <ul style={{ 
          listStyle: 'none', 
          padding: 0, 
          marginBottom: 'var(--spacing-sm)'
        }}>
          {dependencies.map((dep) => {
            const dependsOnTask = allTasks.find(t => t.id === dep.depends_on_task_id);
            return (
              <li 
                key={dep.id} 
                style={{ 
                  marginBottom: 'var(--spacing-xs)',
                  fontSize: 'var(--font-size-body)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--spacing-sm)'
                }}
              >
                <span>{dependsOnTask?.name || `Task #${dep.depends_on_task_id}`}</span>
                <button
                  onClick={() => handleRemoveDependency(dep.id)}
                  className="btn-text"
                  style={{
                    fontSize: 'var(--font-size-label)',
                    color: 'var(--text-secondary)',
                    padding: '2px 6px',
                    minWidth: 'auto',
                    minHeight: 'auto'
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
            fontSize: 'var(--font-size-body)'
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

