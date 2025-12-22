import React, { useState, useEffect, useRef } from 'react';
import { Project, Task } from '../preload.d';
import EditableCell from './EditableCell';
import TaskRow from './TaskRow';

interface TaskListProps {
  project: Project;
  onBack: () => void;
}

type ColumnKey = 'name' | 'description' | 'status' | 'priority' | 'start_date' | 'due_date' | 'duration' | 'assignee';

interface Column {
  key: ColumnKey;
  label: string;
  width: number;
}

const COLUMNS: Column[] = [
  { key: 'name', label: 'Task Name', width: 200 },
  { key: 'description', label: 'Description', width: 250 },
  { key: 'status', label: 'Status', width: 120 },
  { key: 'priority', label: 'Priority', width: 120 },
  { key: 'start_date', label: 'Start Date', width: 120 },
  { key: 'due_date', label: 'Due Date', width: 120 },
  { key: 'duration', label: 'Duration', width: 100 },
  { key: 'assignee', label: 'Assignee', width: 150 },
];

const TaskList: React.FC<TaskListProps> = ({ project, onBack }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCell, setSelectedCell] = useState<{ rowIndex: number; columnKey: ColumnKey } | null>(null);
  const [columnWidths, setColumnWidths] = useState<Record<ColumnKey, number>>(
    COLUMNS.reduce((acc, col) => ({ ...acc, [col.key]: col.width }), {} as Record<ColumnKey, number>)
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadTasks();
  }, [project.id]);

  const loadTasks = async () => {
    try {
      const taskList = await window.electronAPI.tasks.list(project.id);
      setTasks(taskList);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCellUpdate = async (taskId: number, columnKey: ColumnKey, value: string | number | null) => {
    const updateData: any = { [columnKey]: value === '' ? null : value };
    
    try {
      const updatedTask = await window.electronAPI.tasks.update(taskId, updateData);
      if (updatedTask) {
        setTasks(tasks.map(t => t.id === taskId ? updatedTask : t));
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleAddRow = async () => {
    try {
      const newTask = await window.electronAPI.tasks.create({
        project_id: project.id,
        name: 'New Task',
      });
      setTasks([...tasks, newTask]);
      setSelectedCell({ rowIndex: tasks.length, columnKey: 'name' });
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleDeleteRow = async (taskId: number) => {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }
    
    try {
      await window.electronAPI.tasks.delete(taskId);
      setTasks(tasks.filter(t => t.id !== taskId));
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const handleColumnResize = (columnKey: ColumnKey, newWidth: number) => {
    setColumnWidths(prev => ({ ...prev, [columnKey]: Math.max(80, newWidth) }));
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        color: 'var(--text-secondary)'
      }}>
        <div>Loading tasks...</div>
      </div>
    );
  }

  const totalWidth = Object.values(columnWidths).reduce((sum, width) => sum + width, 0) + 50; // +50 for row number column

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh', 
      backgroundColor: 'var(--bg-secondary)'
    }}>
      {/* Toolbar Header */}
      <div style={{
        backgroundColor: 'var(--bg-primary)',
        padding: 'var(--spacing-md) var(--spacing-lg)',
        borderBottom: '0.5px solid var(--separator)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
          <button
            onClick={onBack}
            className="btn-secondary"
          >
            ← Back
          </button>
          <h1 style={{ 
            display: 'inline',
            fontSize: 'var(--font-size-title)',
            fontWeight: 'var(--font-weight-semibold)'
          }}>
            {project.name}
          </h1>
        </div>
        <button
          onClick={handleAddRow}
          className="btn-primary"
        >
          + Add Task
        </button>
      </div>

      {/* Spreadsheet */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          overflow: 'auto',
          backgroundColor: 'var(--bg-primary)'
        }}
      >
        <div style={{ width: `${totalWidth}px`, minWidth: '100%' }}>
          {/* Column Headers */}
          <div style={{
            display: 'flex',
            position: 'sticky',
            top: 0,
            zIndex: 10,
            backgroundColor: 'var(--bg-primary)',
            borderBottom: '0.5px solid var(--separator)'
          }}>
            <div style={{
              width: '50px',
              padding: 'var(--spacing-sm)',
              borderRight: '0.5px solid var(--separator)',
              fontWeight: 'var(--font-weight-semibold)',
              backgroundColor: 'var(--bg-primary)',
              textAlign: 'center',
              fontSize: 'var(--font-size-label)',
              color: 'var(--text-secondary)'
            }}>
              #
            </div>
            {COLUMNS.map((column) => (
              <div
                key={column.key}
                style={{
                  width: `${columnWidths[column.key]}px`,
                  padding: 'var(--spacing-sm)',
                  borderRight: '0.5px solid var(--separator)',
                  fontWeight: 'var(--font-weight-semibold)',
                  backgroundColor: 'var(--bg-primary)',
                  position: 'relative',
                  userSelect: 'none',
                  fontSize: 'var(--font-size-label)',
                  color: 'var(--text-secondary)'
                }}
              >
                {column.label}
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 0,
                    bottom: 0,
                    width: '4px',
                    cursor: 'col-resize',
                    backgroundColor: 'transparent'
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    const startX = e.clientX;
                    const startWidth = columnWidths[column.key];
                    
                    const handleMouseMove = (e: MouseEvent) => {
                      const diff = e.clientX - startX;
                      handleColumnResize(column.key, startWidth + diff);
                    };
                    
                    const handleMouseUp = () => {
                      document.removeEventListener('mousemove', handleMouseMove);
                      document.removeEventListener('mouseup', handleMouseUp);
                    };
                    
                    document.addEventListener('mousemove', handleMouseMove);
                    document.addEventListener('mouseup', handleMouseUp);
                  }}
                />
              </div>
            ))}
          </div>

          {/* Task Rows */}
          {tasks.map((task, index) => (
            <TaskRow
              key={task.id}
              task={task}
              rowIndex={index}
              columns={COLUMNS}
              columnWidths={columnWidths}
              isSelected={selectedCell?.rowIndex === index}
              selectedColumn={selectedCell?.columnKey}
              onCellSelect={(columnKey) => setSelectedCell({ rowIndex: index, columnKey: columnKey as ColumnKey })}
              onCellUpdate={(columnKey, value) => handleCellUpdate(task.id, columnKey as ColumnKey, value)}
              onDelete={() => handleDeleteRow(task.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TaskList;

