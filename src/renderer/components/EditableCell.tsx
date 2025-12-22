import React, { useState, useRef, useEffect } from 'react';

interface EditableCellProps {
  value: string | number | null;
  isEditing: boolean;
  onStartEdit: () => void;
  onEndEdit: (value: string | number | null) => void;
  type?: 'text' | 'date' | 'number';
  placeholder?: string;
}

const EditableCell: React.FC<EditableCellProps> = ({
  value,
  isEditing,
  onStartEdit,
  onEndEdit,
  type = 'text',
  placeholder = ''
}) => {
  const [editValue, setEditValue] = useState<string>(value?.toString() || '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    setEditValue(value?.toString() || '');
  }, [value]);

  const handleBlur = () => {
    let finalValue: string | number | null = editValue.trim();
    
    if (type === 'number') {
      finalValue = finalValue === '' ? null : parseFloat(finalValue) || null;
    } else if (type === 'date') {
      finalValue = finalValue === '' ? null : finalValue;
    } else {
      finalValue = finalValue === '' ? null : finalValue;
    }
    
    onEndEdit(finalValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleBlur();
    } else if (e.key === 'Escape') {
      setEditValue(value?.toString() || '');
      onEndEdit(value);
    }
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type={type === 'date' ? 'date' : type === 'number' ? 'number' : 'text'}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        style={{
          width: '100%',
          height: '100%',
          padding: 'var(--spacing-sm)',
          border: '1px solid var(--accent-blue)',
          outline: 'none',
          fontSize: 'var(--font-size-body)',
          fontFamily: 'inherit',
          borderRadius: '2px',
          boxShadow: '0 0 0 3px var(--focus-ring)'
        }}
      />
    );
  }

  const displayValue = value === null || value === '' ? (
    <span style={{ color: 'var(--text-tertiary)' }}>{placeholder || '—'}</span>
  ) : (
    value
  );

  return (
    <div
      onClick={onStartEdit}
      style={{
        width: '100%',
        height: '100%',
        padding: 'var(--spacing-sm)',
        cursor: 'text',
        display: 'flex',
        alignItems: 'center',
        fontSize: 'var(--font-size-body)',
        minHeight: '2rem',
        transition: 'background-color 0.15s ease'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--hover-bg)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      {displayValue}
    </div>
  );
};

export default EditableCell;

