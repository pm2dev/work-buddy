import React, { useState, useEffect } from 'react';
import ProjectSelection from './components/ProjectSelection';
import TaskList from './components/TaskList';

interface Project {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

const App: React.FC = () => {
  const [currentProject, setCurrentProject] = useState<Project | null>(null);

  const handleProjectSelect = (project: Project) => {
    setCurrentProject(project);
  };

  const handleBackToProjects = () => {
    setCurrentProject(null);
  };

  if (currentProject) {
    return <TaskList project={currentProject} onBack={handleBackToProjects} />;
  }

  return <ProjectSelection onProjectSelect={handleProjectSelect} />;
};

export default App;

