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
          padding: '0.5rem',
          border: '2px solid #667eea',
          outline: 'none',
          fontSize: '0.9rem',
          fontFamily: 'inherit'
        }}
      />
    );
  }

  const displayValue = value === null || value === '' ? (
    <span style={{ color: '#999', fontStyle: 'italic' }}>{placeholder || '—'}</span>
  ) : (
    value
  );

  return (
    <div
      onClick={onStartEdit}
      style={{
        width: '100%',
        height: '100%',
        padding: '0.5rem',
        cursor: 'text',
        display: 'flex',
        alignItems: 'center',
        fontSize: '0.9rem',
        minHeight: '2rem'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#f8f9fa';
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

