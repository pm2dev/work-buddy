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
        borderBottom: '1px solid #e0e0e0',
        backgroundColor: isSelected ? '#f0f4ff' : 'white',
        transition: 'background-color 0.1s'
      }}
    >
      {/* Row Number */}
      <div
        style={{
          width: '50px',
          padding: '0.5rem',
          borderRight: '1px solid #e0e0e0',
          textAlign: 'center',
          fontSize: '0.85rem',
          color: '#666',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isSelected ? '#f0f4ff' : '#fafafa'
        }}
      >
        <span>{rowIndex + 1}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          style={{
            marginLeft: '0.25rem',
            padding: '0.125rem 0.375rem',
            fontSize: '0.75rem',
            backgroundColor: '#ff4444',
            color: 'white',
            border: 'none',
            borderRadius: '3px',
            cursor: 'pointer',
            opacity: 0.7
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '1';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '0.7';
          }}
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
              borderRight: '1px solid #e0e0e0',
              minHeight: '2rem',
              backgroundColor: isCellSelected ? '#e8edff' : 'transparent'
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

