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
        padding: '4rem 2rem',
        color: '#666'
      }}>
        <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>No projects yet</p>
        <p>Create your first project to get started!</p>
      </div>
    );
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '1.5rem'
    }}>
      {projects.map((project) => (
        <div
          key={project.id}
          onClick={() => onProjectSelect(project)}
          style={{
            backgroundColor: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            cursor: 'pointer',
            transition: 'transform 0.2s, box-shadow 0.2s',
            border: '1px solid #e0e0e0'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
          }}
        >
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#333' }}>
            {project.name}
          </h2>
          {project.description && (
            <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '1rem' }}>
              {project.description}
            </p>
          )}
          <div style={{ fontSize: '0.85rem', color: '#999' }}>
            Created: {new Date(project.created_at).toLocaleDateString()}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProjectList;

