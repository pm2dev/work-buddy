import React, { useState } from 'react';

interface NewProjectFormProps {
  onSubmit: (name: string, description?: string) => Promise<void>;
  onCancel: () => void;
}

const NewProjectForm: React.FC<NewProjectFormProps> = ({ onSubmit, onCancel }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && !isSubmitting) {
      setIsSubmitting(true);
      try {
        await onSubmit(name.trim(), description.trim() || undefined);
      } catch (error) {
        console.error('Error submitting form:', error);
        // Error is handled by the parent component
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      padding: 'var(--spacing-lg)',
      backgroundColor: 'var(--bg-secondary)'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '500px',
        backgroundColor: 'var(--bg-primary)',
        padding: 'var(--spacing-xl)',
        borderRadius: '8px'
      }}>
        <h2 style={{ 
          fontSize: 'var(--font-size-title)',
          fontWeight: 'var(--font-weight-semibold)',
          marginBottom: 'var(--spacing-lg)'
        }}>
          Create New Project
        </h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 'var(--spacing-md)' }}>
            <label>
              Project Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div style={{ marginBottom: 'var(--spacing-lg)' }}>
            <label>
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              style={{
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
            />
          </div>
          <div style={{ 
            display: 'flex', 
            gap: 'var(--spacing-md)', 
            justifyContent: 'flex-end' 
          }}>
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
            >
              {isSubmitting ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewProjectForm;

