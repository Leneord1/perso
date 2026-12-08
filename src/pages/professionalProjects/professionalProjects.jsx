import React from 'react';
import '../../global.css';
import ProjectTable from '../../components/ProjectTable.jsx';
import { githubProfileUrl, professionalProjectRows } from '../../data/githubProjects.js';

function ProfessionalProjects() {
  return (
    <main className="page">
      <h1>Professional projects</h1>
      <p>
        Software projects from my résumé and engineering coursework. More repositories are on{' '}
        <a href={githubProfileUrl} className="link" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>.
      </p>
      <ProjectTable rows={professionalProjectRows} />
    </main>
  );
}

export default ProfessionalProjects;
