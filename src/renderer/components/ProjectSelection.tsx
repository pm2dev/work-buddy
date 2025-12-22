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
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        color: 'var(--text-secondary)'
      }}>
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
        <h1>Work Buddy</h1>
        <button
          onClick={() => setShowNewProjectForm(true)}
          className="btn-primary"
        >
          + New Project
        </button>
      </div>

      {/* Content Area */}
      <div style={{ 
        flex: 1, 
        overflow: 'auto',
        padding: 'var(--spacing-lg)',
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto'
      }}>
        <ProjectList projects={projects} onProjectSelect={onProjectSelect} />
      </div>
    </div>
  );
};

export default ProjectSelection;

