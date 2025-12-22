import React, { useState, useEffect } from 'react';
import ProjectList from './ProjectList';
import NewProjectForm from './NewProjectForm';
import { Project } from '../preload.d';

interface ProjectSelectionProps {
  onProjectSelect: (project: Project) => void;
}

const ProjectSelection: React.FC<ProjectSelectionProps> = ({ onProjectSelect }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showNewProjectForm, setShowNewProjectForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const projectList = await window.electronAPI.projects.list();
      setProjects(projectList);
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (name: string, description?: string) => {
    try {
      const newProject = await window.electronAPI.projects.create({ name, description });
      setProjects([newProject, ...projects]);
      setShowNewProjectForm(false);
      onProjectSelect(newProject);
    } catch (error) {
      console.error('Failed to create project:', error);
      alert('Failed to create project. Please try again.');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading projects...</div>
      </div>
    );
  }

  if (showNewProjectForm) {
    return (
      <NewProjectForm
        onSubmit={handleCreateProject}
        onCancel={() => setShowNewProjectForm(false)}
      />
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', color: '#333' }}>Work Buddy</h1>
        <button
          onClick={() => setShowNewProjectForm(true)}
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            backgroundColor: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          + New Project
        </button>
      </div>
      <ProjectList projects={projects} onProjectSelect={onProjectSelect} />
    </div>
  );
};

export default ProjectSelection;

