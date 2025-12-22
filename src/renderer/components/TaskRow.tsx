import React from 'react';
import { Task } from '../preload.d';
import EditableCell from './EditableCell';

interface Column {
  key: string;
  label: string;
  width: number;
}

interface TaskRowProps {
  task: Task;
  rowIndex: number;
  columns: Column[];
  columnWidths: Record<string, number>;
  isSelected: boolean;
  selectedColumn: string | undefined;
  onCellSelect: (columnKey: string) => void;
  onCellUpdate: (columnKey: string, value: string | number | null) => void;
  onDelete: () => void;
}

const TaskRow: React.FC<TaskRowProps> = ({
  task,
  rowIndex,
  columns,
  columnWidths,
  isSelected,
  selectedColumn,
  onCellSelect,
  onCellUpdate,
  onDelete
}) => {
  const getCellType = (columnKey: string): 'text' | 'date' | 'number' => {
    if (columnKey === 'start_date' || columnKey === 'due_date') {
      return 'date';
    }
    if (columnKey === 'duration') {
      return 'number';
    }
    return 'text';
  };

  const formatDateValue = (dateString: string | null): string => {
    if (!dateString) return '';
    // Convert YYYY-MM-DD to date input format
    return dateString.split('T')[0];
  };

  const getCellValue = (columnKey: string): string | number | null => {
    const value = (task as any)[columnKey];
    if (columnKey === 'start_date' || columnKey === 'due_date') {
      return formatDateValue(value);
    }
    return value;
  };

  return (
    <div
      style={{
        display: 'flex',
        borderBottom: '0.5px solid var(--separator)',
        backgroundColor: isSelected ? 'var(--selection-bg)' : 'var(--bg-primary)',
        transition: 'background-color 0.15s ease'
      }}
    >
      {/* Row Number */}
      <div
        style={{
          width: '50px',
          padding: 'var(--spacing-sm)',
          borderRight: '0.5px solid var(--separator)',
          textAlign: 'center',
          fontSize: 'var(--font-size-label)',
          color: 'var(--text-tertiary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 'var(--spacing-xs)',
          backgroundColor: isSelected ? 'var(--selection-bg)' : 'var(--bg-primary)'
        }}
      >
        <span>{rowIndex + 1}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="btn-text"
          style={{
            fontSize: 'var(--font-size-label)',
            color: 'var(--text-tertiary)',
            padding: '2px 4px',
            minWidth: 'auto',
            minHeight: 'auto',
            opacity: 0.6
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '1';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '0.6';
            e.currentTarget.style.color = 'var(--text-tertiary)';
          }}
          title="Delete row"
        >
          ×
        </button>
      </div>

      {/* Cells */}
      {columns.map((column) => {
        const isCellSelected = isSelected && selectedColumn === column.key;
        return (
          <div
            key={column.key}
            style={{
              width: `${columnWidths[column.key]}px`,
              borderRight: '0.5px solid var(--separator)',
              minHeight: '2rem',
              backgroundColor: isCellSelected ? 'var(--selection-bg)' : 'transparent'
            }}
          >
            <EditableCell
              value={getCellValue(column.key)}
              isEditing={isCellSelected}
              onStartEdit={() => onCellSelect(column.key)}
              onEndEdit={(value) => onCellUpdate(column.key, value)}
              type={getCellType(column.key)}
              placeholder={`Enter ${column.label.toLowerCase()}`}
            />
          </div>
        );
      })}
    </div>
  );
};

export default TaskRow;

