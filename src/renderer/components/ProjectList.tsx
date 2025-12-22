import React from 'react';
import { Project } from '../preload.d';

interface ProjectListProps {
  projects: Project[];
  onProjectSelect: (project: Project) => void;
}

const ProjectList: React.FC<ProjectListProps> = ({ projects, onProjectSelect }) => {
  if (projects.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: 'var(--spacing-xl) var(--spacing-md)',
        color: 'var(--text-secondary)'
      }}>
        <p style={{ 
          fontSize: 'var(--font-size-title)', 
          marginBottom: 'var(--spacing-md)',
          fontWeight: 'var(--font-weight-semibold)'
        }}>
          No projects yet
        </p>
        <p style={{ color: 'var(--text-tertiary)' }}>
          Create your first project to get started!
        </p>
      </div>
    );
  }

  return (
    <div style={{
      backgroundColor: 'var(--bg-primary)',
      borderRadius: '8px',
      overflow: 'hidden'
    }}>
      {projects.map((project, index) => (
        <div
          key={project.id}
          onClick={() => onProjectSelect(project)}
          style={{
            padding: 'var(--spacing-md) var(--spacing-lg)',
            cursor: 'pointer',
            transition: 'background-color 0.15s ease',
            borderBottom: index < projects.length - 1 ? '0.5px solid var(--separator)' : 'none',
            backgroundColor: 'var(--bg-primary)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--hover-bg)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
          }}
        >
          <h2 style={{ 
            marginBottom: 'var(--spacing-xs)',
            fontSize: 'var(--font-size-body)',
            fontWeight: 'var(--font-weight-semibold)'
          }}>
            {project.name}
          </h2>
          {project.description && (
            <p style={{ 
              color: 'var(--text-secondary)', 
              fontSize: 'var(--font-size-body)',
              marginBottom: 'var(--spacing-sm)',
              lineHeight: 1.4
            }}>
              {project.description}
            </p>
          )}
          <div style={{ 
            fontSize: 'var(--font-size-label)', 
            color: 'var(--text-tertiary)'
          }}>
            Created: {new Date(project.created_at).toLocaleDateString()}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProjectList;

